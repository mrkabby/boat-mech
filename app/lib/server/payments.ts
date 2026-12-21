import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import type { z } from 'zod';
import { checkoutSchema } from '../checkout';
import { adminDb } from '../firebaseAdmin';
import { site } from '../site';
import type { Order, OrderItem } from '../../types';

type Checkout = z.infer<typeof checkoutSchema>;
type PaymentOrder = Omit<Order, 'id'> & {
  amountMinor: number;
  currency: 'GHS';
  checkoutKey: string;
  authorizationUrl?: string;
  paystackTransactionId?: number;
};

export class CheckoutError extends Error {}

export function paystackSecret() {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !/^sk_(?:test|live)_\S+$/.test(secret) ||
      (secret.startsWith('sk_live_') && process.env.PAYSTACK_ENABLE_LIVE !== 'true')) {
    throw new CheckoutError('Online payment is currently unavailable. Please contact Boatmech.');
  }
  return secret;
}

async function paystack<T>(path: string, secret: string, body?: object): Promise<T> {
  const response = await fetch(`https://api.paystack.co/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json();
  if (!response.ok || result.status !== true || !result.data) {
    throw new Error(`Paystack request failed: ${response.status}`);
  }
  return result.data;
}

export async function initializePayment(uid: string, email: string, checkout: Checkout) {
  const secret = paystackSecret();
  const origin = process.env.CHECKOUT_ORIGIN;
  if (!origin) throw new CheckoutError('Online payment is currently unavailable.');
  const callback = new URL('/order-success', origin);
  const { attempt, items, delivery } = checkout;
  callback.searchParams.set('reference', attempt);
  const orderRef = adminDb.collection('orders').doc(attempt);
  if (delivery.region !== site.onlineDeliveryRegion) throw new CheckoutError('Contact Boatmech for a delivery quote outside Greater Accra.');
  const checkoutKey = createHash('sha256').update(JSON.stringify({ items, delivery })).digest('hex');
  const order = await adminDb.runTransaction(async transaction => {
    const existing = (await transaction.get(orderRef)).data() as PaymentOrder | undefined;
    if (existing) {
      if (existing.userId !== uid || existing.checkoutKey !== checkoutKey || existing.paymentStatus !== 'pending') {
        throw new CheckoutError('This checkout attempt cannot be reused. Check your order history.');
      }
      return existing;
    }

    const products = await transaction.getAll(...items.map(item => adminDb.collection('products').doc(item.id)));
    let amountMinor = Math.round(site.deliveryFee * 100);
    const lines: OrderItem[] = items.map((item, index) => {
      const product = products[index].data();
      if (!product || product.quoteOnly === true || !Number.isSafeInteger(product.stock) || product.stock < item.quantity) {
        throw new CheckoutError('An item is no longer available in that quantity. Please review your cart.');
      }
      if (typeof product.price !== 'number' || !Number.isFinite(product.price) || product.price <= 0 ||
          Math.round(product.price * 100) !== Math.round(item.price * 100)) {
        throw new CheckoutError('An item price changed. Remove that item and add it again from the shop.');
      }
      const unitMinor = Math.round(product.price * 100);
      amountMinor += unitMinor * item.quantity;
      return {
        productId: item.id, productName: product.name, price: unitMinor / 100, quantity: item.quantity,
        ...(product.imageUrl ? { imageUrl: product.imageUrl } : {}),
      };
    });
    if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) throw new CheckoutError('Invalid order total.');

    const data = {
      userId: uid, userEmail: email, items: lines, totalAmount: amountMinor / 100, amountMinor,
      currency: 'GHS' as const, checkoutKey, status: 'pending' as const,
      paymentMethod: 'Paystack', paymentStatus: 'pending' as const,
      shippingAddress: {
        fullName: delivery.fullName, phoneNumber: delivery.phone, city: delivery.city,
        addressLine1: [delivery.area, delivery.region].join(', '),
        addressLine2: [delivery.gpsAddress, delivery.landmark, delivery.additionalDirections].filter(Boolean).join(' · '),
        postalCode: '', country: 'Ghana',
      },
    };
    transaction.create(orderRef, {
      ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
    });
    return data;
  });

  if ('authorizationUrl' in order && order.authorizationUrl) return order.authorizationUrl;
  const session = await paystack<{ authorization_url: string; reference: string }>('transaction/initialize', secret, {
    reference: attempt,
    amount: order.amountMinor,
    currency: order.currency,
    email,
    callback_url: callback.toString(),
  });
  const url = new URL(session.authorization_url);
  if (session.reference !== attempt || url.origin !== 'https://checkout.paystack.com') {
    throw new Error('Unexpected Paystack checkout response');
  }
  await orderRef.update({ authorizationUrl: url.toString() });
  return url.toString();
}

export async function reconcilePayment(reference: string) {
  const orderRef = adminDb.collection('orders').doc(reference);
  const initial = (await orderRef.get()).data() as PaymentOrder | undefined;
  if (!initial || initial.paymentStatus !== 'pending') return;

  const secret = paystackSecret();
  const payment = await paystack<{
    id: number; reference: string; status: string; amount: number; currency: string; domain: string;
  }>(`transaction/verify/${encodeURIComponent(reference)}`, secret);
  if (payment.status !== 'success') return;
  if (!Number.isSafeInteger(payment.id) || payment.reference !== reference || payment.amount !== initial.amountMinor ||
      payment.currency !== initial.currency || payment.domain !== (secret.startsWith('sk_test_') ? 'test' : 'live')) {
    throw new Error('Payment verification did not match the order');
  }

  await adminDb.runTransaction(async transaction => {
    const order = (await transaction.get(orderRef)).data() as PaymentOrder | undefined;
    if (!order || order.paymentStatus !== 'pending') return;
    const products = await transaction.getAll(...order.items.map(item => adminDb.collection('products').doc(item.productId)));
    const available = products.every((product, index) => {
      const stock = product.get('stock');
      return Number.isSafeInteger(stock) && stock >= order.items[index].quantity;
    });
    if (available) {
      products.forEach((product, index) => {
        transaction.update(product.ref, { stock: FieldValue.increment(-order.items[index].quantity) });
      });
    }
    transaction.update(orderRef, {
      paymentStatus: 'paid',
      paystackTransactionId: payment.id,
      status: available ? 'processing' : 'pending',
      fulfillmentIssue: !available,
      ...(available ? {} : { notes: 'Payment verified but some stock is unavailable. Arrange fulfillment or a refund before shipping.' }),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
}

export async function recordFullRefund(orderId: string, refundReference: string) {
  const orderRef = adminDb.collection('orders').doc(orderId);
  const order = (await orderRef.get()).data() as PaymentOrder | undefined;
  if (order?.paymentStatus === 'refunded') return;
  if (order?.paymentStatus !== 'paid' || !order.paystackTransactionId) {
    throw new CheckoutError('This order has no verified Paystack payment.');
  }

  const secret = paystackSecret();
  const refunds = await paystack<Array<{
    transaction: number; amount: number; status: string; currency: string; reference: string; domain: string;
  }>>(`refund?reference=${encodeURIComponent(refundReference)}`, secret);
  const refund = refunds.find(record => record.reference === refundReference &&
    record.transaction === order.paystackTransactionId && record.status === 'processed' &&
    record.amount === order.amountMinor && record.currency === order.currency &&
    record.domain === (secret.startsWith('sk_test_') ? 'test' : 'live'));
  if (!refund) throw new CheckoutError('No processed full refund matches this order and refund reference.');

  await adminDb.runTransaction(async transaction => {
    const current = (await transaction.get(orderRef)).data() as PaymentOrder | undefined;
    if (current?.paymentStatus !== 'paid' || current.paystackTransactionId !== order.paystackTransactionId) return;
    transaction.update(orderRef, {
      status: 'cancelled',
      paymentStatus: 'refunded',
      fulfillmentIssue: false,
      notes: `Full refund verified in Paystack: ${refundReference}. Adjust stock only if items are available to sell again.`,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
}

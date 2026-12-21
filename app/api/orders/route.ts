import { NextResponse } from 'next/server';
import { referenceSchema } from '../../lib/checkout';
import { adminDb } from '../../lib/firebaseAdmin';
import { requestUser } from '../../lib/server/auth';
import { reconcilePayment } from '../../lib/server/payments';
import type { Order } from '../../types';

function customerOrder(id: string, order: Order) {
  return {
    id,
    items: order.items,
    totalAmount: order.totalAmount,
    status: order.status,
    paymentStatus: order.paymentStatus,
    trackingNumber: order.trackingNumber,
    createdAt: order.createdAt.toDate().toISOString(),
  };
}

export async function GET(request: Request) {
  const user = await requestUser(request);
  if (!user) return new Response(null, { status: 401 });
  const reference = new URL(request.url).searchParams.get('reference');
  const orders = adminDb.collection('orders');
  try {
    if (reference !== null) {
      if (!referenceSchema.safeParse(reference).success) return new Response(null, { status: 400 });
      const ref = orders.doc(reference);
      let order = (await ref.get()).data() as Order | undefined;
      if (!order || order.userId !== user.uid) return new Response(null, { status: 404 });
      if (order.paymentStatus === 'pending') {
        // A temporary provider failure must not hide the customer's existing order.
        await reconcilePayment(reference).catch(error => console.error('Checkout return verification failed', error));
        order = (await ref.get()).data() as Order | undefined;
      }
      if (!order || order.userId !== user.uid) return new Response(null, { status: 404 });
      const url = (order as Order & { authorizationUrl?: string }).authorizationUrl;
      return NextResponse.json({
        ...customerOrder(ref.id, order),
        ...(order.paymentStatus === 'pending' && url?.startsWith('https://checkout.paystack.com/') ? { paymentUrl: url } : {}),
      });
    }
    const snapshot = await orders.where('userId', '==', user.uid).get();
    const results = snapshot.docs.map(doc => customerOrder(doc.id, doc.data() as Order));
    results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return NextResponse.json(results);
  } catch (error) {
    console.error('Could not load customer orders', error);
    return new Response(null, { status: 500 });
  }
}

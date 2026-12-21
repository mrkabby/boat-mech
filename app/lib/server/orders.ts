import { adminDb } from '../firebaseAdmin';
import { Order, SerializedOrder } from '../../types';
import * as admin from 'firebase-admin';
import { writeAuditLog } from './audit';

export async function getOrders(): Promise<SerializedOrder[]> {
  try {
    const ordersSnapshot = await adminDb
      .collection('orders')
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();

    const orders: SerializedOrder[] = [];
    
    ordersSnapshot.forEach((doc) => {
      const data = doc.data() as Omit<Order, 'id'>;
      orders.push({
        id: doc.id,
        ...data,
        createdAt: (data.createdAt as admin.firestore.Timestamp).toDate(),
        updatedAt: (data.updatedAt as admin.firestore.Timestamp).toDate(),
      });
    });

    return orders;
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw new Error('Failed to fetch orders');
  }
}

export async function updateOrderStatus(
  orderId: string, 
  status: Order['status'],
  trackingNumber?: string,
  actor?: admin.auth.UserRecord
): Promise<void> {
  try {
    const orderRef = adminDb.collection('orders').doc(orderId);
    if (!['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      throw new Error('Invalid order status');
    }
    const tracking = trackingNumber?.trim();
    if (tracking && tracking.length > 120) throw new Error('Tracking number is too long');
    await adminDb.runTransaction(async transaction => {
      const order = (await transaction.get(orderRef)).data() as Order | undefined;
      if (!order) throw new Error('Order not found');
      if (order.paymentMethod === 'Paystack') {
        if (order.paymentStatus !== 'paid') throw new Error('Order payment is not confirmed');
        if (status === 'cancelled') throw new Error('Verify the full refund to cancel this paid order');
        if (order.fulfillmentIssue && status !== 'processing' && status !== 'pending') {
          throw new Error('Resolve the stock issue before shipping');
        }
        if (order.fulfillmentIssue && status === 'processing') {
          const products = await transaction.getAll(...order.items.map(item => adminDb.collection('products').doc(item.productId)));
          if (!products.every((product, index) => {
            const stock = product.get('stock');
            return Number.isSafeInteger(stock) && stock >= order.items[index].quantity;
          })) throw new Error('There is still insufficient stock for this order');
          products.forEach((product, index) => {
            transaction.update(product.ref, { stock: admin.firestore.FieldValue.increment(-order.items[index].quantity) });
          });
          transaction.update(orderRef, { fulfillmentIssue: false, notes: admin.firestore.FieldValue.delete() });
        }
      }
      transaction.update(orderRef, {
        status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        ...(tracking ? { trackingNumber: tracking } : {}),
      });
    });
    if (actor) await writeAuditLog({ actor, action: 'status_change', entityType: 'order', entityId: orderId, changes: { status, trackingNumber: tracking ?? null } });
    console.log(`Successfully updated order ${orderId} status to ${status}`);
  } catch (error) {
    console.error('Error updating order status:', error);
    throw new Error(`Failed to update order status: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getOrderById(orderId: string): Promise<SerializedOrder | null> {
  try {
    const orderDoc = await adminDb.collection('orders').doc(orderId).get();
    
    if (!orderDoc.exists) {
      return null;
    }

    const data = orderDoc.data() as Omit<Order, 'id'>;
    return {
      id: orderDoc.id,
      ...data,
      createdAt: (data.createdAt as admin.firestore.Timestamp).toDate(),
      updatedAt: (data.updatedAt as admin.firestore.Timestamp).toDate(),
    };
  } catch (error) {
    console.error('Error fetching order:', error);
    throw new Error('Failed to fetch order');
  }
}

export async function deleteOrder(orderId: string, actor?: admin.auth.UserRecord): Promise<void> {
  try {
    const ref = adminDb.collection('orders').doc(orderId);
    await adminDb.runTransaction(async transaction => {
      const order = (await transaction.get(ref)).data() as Order | undefined;
      if (order?.paymentMethod === 'Paystack' || order?.paymentStatus === 'paid' || order?.paymentStatus === 'refunded') {
        throw new Error('Payment records cannot be deleted');
      }
      transaction.delete(ref);
    });
    if (actor) await writeAuditLog({ actor, action: 'delete', entityType: 'order', entityId: orderId });
    console.log(`Successfully deleted order ${orderId}`);
  } catch (error) {
    console.error('Error deleting order:', error);
    throw new Error(`Failed to delete order: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

"use server";

import { requireAdmin } from '../lib/server/auth';
import { CheckoutError, recordFullRefund } from '../lib/server/payments';
import { referenceSchema } from '../lib/checkout';

import { updateOrderStatus, deleteOrder } from '../lib/server/orders';
import { revalidatePath } from 'next/cache';
import { SerializedOrder } from '../types';

export async function recordRefundAction(orderId: string, refundReference: string): Promise<string | null> {
  await requireAdmin();
  if (!referenceSchema.safeParse(orderId).success || !/^[a-z0-9_.-]{1,80}$/i.test(refundReference)) {
    return 'Enter the Paystack refund reference.';
  }
  try {
    await recordFullRefund(orderId, refundReference);
    revalidatePath('/admin/orders');
    revalidatePath('/admin');
    return null;
  } catch (error) {
    if (error instanceof CheckoutError) return error.message;
    console.error('Could not verify refund', error);
    return 'Could not verify the refund. Check Paystack and try again.';
  }
}

export async function updateOrderStatusAction(
  orderId: string, 
  status: SerializedOrder['status'],
  trackingNumber?: string
): Promise<void> {
  const actor = await requireAdmin();
  try {
    await updateOrderStatus(orderId, status, trackingNumber, actor);
    revalidatePath('/admin/orders');
  } catch (error) {
    console.error('Error in updateOrderStatusAction:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to update order status');
  }
}

export async function deleteOrderAction(orderId: string): Promise<void> {
  const actor = await requireAdmin();
  try {
    await deleteOrder(orderId, actor);
    revalidatePath('/admin/orders');
  } catch (error) {
    console.error('Error in deleteOrderAction:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to delete order');
  }
}

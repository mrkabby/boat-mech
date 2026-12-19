import { FieldValue } from 'firebase-admin/firestore';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { adminDb } from '../../lib/firebaseAdmin';
import { productInput } from '../../lib/product-input';
import { currentAdmin } from '../../lib/server/auth';

export async function POST(request: Request) {
  if (!await currentAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const input = productInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: 'Invalid product' }, { status: 400 });
  const product = await adminDb.collection('products').add({
    ...input.data,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  revalidatePath('/');
  revalidatePath('/shop');
  return NextResponse.json({ id: product.id }, { status: 201 });
}

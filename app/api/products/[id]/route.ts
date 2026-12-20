import { FieldValue } from 'firebase-admin/firestore';
import { productInput } from '../../../lib/product-input';
import { revalidatePath } from 'next/cache';
import { currentAdmin } from '../../../lib/server/auth';
import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '../../../lib/firebaseAdmin';
import { writeAuditLog } from '../../../lib/server/audit';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const productDoc = await adminDb.collection('products').doc(id).get();
    
    if (!productDoc.exists) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    
    const product = {
      id: productDoc.id,
      ...productDoc.data()
    };
    
    return NextResponse.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const actor = await currentAdmin();
  if (!actor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const input = productInput.safeParse(body);
    if (!input.success) return NextResponse.json({ error: 'Invalid product' }, { status: 400 });
    const productRef = adminDb.collection('products').doc(id);
    const result = await adminDb.runTransaction(async transaction => {
      const current = await transaction.get(productRef);
      if (!current.exists) return 404;
      const { stock, ...details } = input.data;
      const changesStock = stock !== body.originalStock;
      if (changesStock && current.get('stock') !== body.originalStock) return 409;
      transaction.update(productRef, {
        ...details,
        ...(changesStock ? { stock } : {}),
        updatedAt: FieldValue.serverTimestamp(),
      });
      return 200;
    });
    if (result !== 200) {
      return NextResponse.json({ error: result === 409 ? 'Stock changed. Reload before editing.' : 'Product not found' }, { status: result });
    }
    await writeAuditLog({ actor, action: 'update', entityType: 'product', entityId: id, entityLabel: input.data.name, changes: input.data });
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath(`/products/${id}`);
    return NextResponse.json({
      message: 'Product updated successfully',
      id 
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const actor = await currentAdmin();
  if (!actor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const { id } = await params;
    
    // Check if product exists
    const productDoc = await adminDb.collection('products').doc(id).get();
    if (!productDoc.exists) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    
    // Delete the product
    await adminDb.collection('products').doc(id).delete();
    await writeAuditLog({ actor, action: 'delete', entityType: 'product', entityId: id, entityLabel: productDoc.get('name') });
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath(`/products/${id}`);
    
    return NextResponse.json({ 
      message: 'Product deleted successfully',
      id 
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { checkoutSchema } from '../../lib/checkout';
import { requestUser } from '../../lib/server/auth';
import { CheckoutError, initializePayment } from '../../lib/server/payments';

export async function POST(request: Request) {
  const user = await requestUser(request);
  if (!user?.email) return NextResponse.json({ error: 'Sign in to check out.' }, { status: 401 });
  const checkout = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!checkout.success) return NextResponse.json({ error: 'Check your cart and delivery fields.' }, { status: 400 });
  try {
    const url = await initializePayment(user.uid, user.email, checkout.data);
    return NextResponse.json({ url });
  } catch (error) {
    if (error instanceof CheckoutError) return NextResponse.json({ error: error.message }, { status: 409 });
    console.error('Could not initialize checkout', error);
    return NextResponse.json({ error: 'Could not open payment. Check your orders before trying again.' }, { status: 502 });
  }
}

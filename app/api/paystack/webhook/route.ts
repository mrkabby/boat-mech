import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { referenceSchema } from '../../../lib/checkout';
import { paystackSecret, reconcilePayment } from '../../../lib/server/payments';

export async function POST(request: Request) {
  const signature = request.headers.get('x-paystack-signature') ?? '';
  if (!/^[a-f0-9]{128}$/i.test(signature)) return new Response(null, { status: 401 });
  try {
    const body = await request.text();
    const digest = createHmac('sha512', paystackSecret()).update(body).digest();
    if (!timingSafeEqual(digest, Buffer.from(signature, 'hex'))) return new Response(null, { status: 401 });
    const event = JSON.parse(body);
    const reference = referenceSchema.safeParse(event.data?.reference);
    if (event.event === 'charge.success' && reference.success) await reconcilePayment(reference.data);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Could not process Paystack webhook', error);
    return new Response(null, { status: 500 });
  }
}

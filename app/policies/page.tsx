import Link from 'next/link';
import { formatPrice } from '../lib/format';
import { site, whatsappLink } from '../lib/site';

export const metadata = { title: 'Delivery, returns and privacy | Boatmech' };

export default function PoliciesPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-12">
      <h1 className="text-3xl font-bold">Delivery, returns and privacy</h1>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Delivery and pickup</h2>
        <p>Online orders can be delivered in {site.onlineDeliveryRegion} for {formatPrice(site.deliveryFee)}. Equipment marked quote-only is not sold through online checkout. Contact us for delivery outside Greater Accra, freight, installation, or a pickup arrangement.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Returns, refunds and warranty</h2>
        <p>Contact Boatmech with your order reference before sending equipment back. If equipment arrives damaged or incorrect, tell us what happened and include photos where possible. Ask for the warranty terms for the specific model before purchasing. These instructions do not limit any rights you have under applicable law.</p>
        <p>If Boatmech confirms a refund for a Paystack payment, you can check its status in <Link className="underline" href="/orders">Your orders</Link>.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Privacy</h2>
        <p>We use account, order, and delivery contact information to process and support your orders. Firebase provides account and order storage. Paystack processes online payments; card details are entered on Paystack, not in this store. If you choose to contact us on WhatsApp, your message is sent through WhatsApp.</p>
        <p>Email <a className="underline" href={`mailto:${site.email}`}>{site.email}</a> for questions about your information.</p>
      </section>
      <a className="font-semibold underline" href={whatsappLink()}>Contact Boatmech on WhatsApp</a>
    </article>
  );
}

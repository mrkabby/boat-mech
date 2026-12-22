import type { Metadata } from 'next';
import { MapPin, Phone, Mail, Clock, MessageCircle, Wrench } from 'lucide-react';
import { site, whatsappLink } from '../lib/site';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Call, WhatsApp or visit ${site.name} on ${site.address.line1}, Accra for generators and industrial equipment.`,
};

const faqs = [
  {
    q: 'How do I know which generator size I need?',
    a: 'Send us a list of the appliances or machines you want to run (or your electricity bill) and we will recommend the right kVA.',
  },
  {
    q: 'How can I pay?',
    a: 'Online with Mobile Money or card through Paystack, or in person at our Spintex showroom.',
  },
  {
    q: 'Do you deliver and install?',
    a: 'Yes — we arrange delivery and can advise on installation. Contact us with your location for a quote.',
  },
  {
    q: 'Do you service and repair generators?',
    a: `Yes. Our workshop handles servicing, repairs and spare parts: ${site.workshop}.`,
  },
];

export default function ContactPage() {
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`;

  const channels = [
    { icon: Phone, label: 'Call us', value: site.phoneDisplay, href: site.phoneHref },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with sales', href: whatsappLink('Hello Boatmech, ') },
    { icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="container relative py-16 md:py-20">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Contact</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold md:text-5xl">Let&apos;s power your next project.</h1>
          <p className="mt-4 max-w-xl text-white/65">
            Quotes, sizing advice, delivery or after-sales service — reach us the way that suits you.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {channels.map(({ icon: Icon, label, value, href }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur transition hover:border-accent/50 hover:bg-white/10"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs text-white/55">{label}</span>
                  <span className="font-semibold">{value}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="container grid gap-8 py-16 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border bg-card">
            <iframe
              title="Boatmech Enterprise on the map"
              src={mapSrc}
              className="h-72 w-full border-0 md:h-80"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="grid gap-6 p-6 sm:grid-cols-2">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <div>
                  <p className="font-semibold">Showroom</p>
                  <p className="text-sm text-muted-foreground">
                    {site.address.line1}
                    <br />
                    {site.address.line2}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <div>
                  <p className="font-semibold">Opening hours</p>
                  {site.hours.map((h) => (
                    <p key={h.days} className="text-sm text-muted-foreground">
                      {h.days}: {h.time}
                    </p>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 sm:col-span-2">
                <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <div>
                  <p className="font-semibold">Workshop</p>
                  <p className="text-sm text-muted-foreground">{site.workshop}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ContactForm />
      </section>

      <section className="bg-secondary/60 py-16">
        <div className="container">
          <h2 className="text-3xl font-bold">Frequently asked</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-2xl border bg-card p-6 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-lg leading-none transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

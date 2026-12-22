import Link from 'next/link';
import { Phone, MapPin, Mail, Clock, MessageCircle } from 'lucide-react';
import { Logo } from '../Logo';
import { site, whatsappLink } from '../../lib/site';

const shopLinks = [
  { href: '/shop?category=Generators', label: 'Generators' },
  { href: '/shop?category=Mowers', label: 'Mowers' },
  { href: '/shop?category=Pressure%20Washers', label: 'Pressure Washers' },
  { href: '/shop?category=Water%20Pumps', label: 'Water Pumps' },
  { href: '/shop?category=Demolition%20Breakers', label: 'Demolition Breakers' },
  { href: '/shop?category=Ladders', label: 'Ladders' },
];

const companyLinks = [
  { href: '/generators', label: 'Generator services' },
  { href: '/solar', label: 'Solar solutions' },
  { href: '/about', label: 'About us' },
  { href: '/contact', label: 'Contact' },
  { href: '/orders', label: 'My orders' },
  { href: '/policies', label: 'Delivery, returns and privacy' },
  { href: '/cart', label: 'Cart' },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      {/* CTA band */}
      <div className="border-b border-white/10">
        <div className="container flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center">
          <div>
            <h3 className="text-2xl font-bold md:text-3xl">Not sure what size generator you need?</h3>
            <p className="mt-2 text-white/60">Tell us your load and we&apos;ll recommend the right kVA — free.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappLink('Hello Boatmech, I need help choosing a generator.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-foreground transition hover:brightness-105"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
            <a
              href={site.phoneHref}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 font-semibold transition hover:bg-white/10"
            >
              <Phone className="h-4 w-4" /> {site.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      <div className="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo inverted />
          <p className="max-w-xs text-sm leading-relaxed text-white/60">{site.description}</p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">Shop</h4>
          <ul className="space-y-2.5 text-sm">
            {shopLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/75 transition hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">Company</h4>
          <ul className="space-y-2.5 text-sm">
            {companyLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/75 transition hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">Visit us</h4>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                {site.address.line1}
                <br />
                {site.address.line2}
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <a href={site.phoneHref} className="hover:text-accent">{site.phoneDisplay}</a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <a href={`mailto:${site.email}`} className="hover:text-accent">{site.email}</a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                {site.hours.map((h) => (
                  <span key={h.days} className="block">
                    {h.days}: {h.time}
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-2 py-6 text-xs text-white/45 sm:flex-row">
          <p>© {year} {site.name}. All rights reserved.</p>
          <p>Secure payments by Paystack · Mobile Money & Cards accepted</p>
        </div>
      </div>
    </footer>
  );
}

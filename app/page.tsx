import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import {
  ArrowRight,
  ArrowUpRight,
  Zap,
  Factory,
  HardHat,
  Droplets,
  Drill,
  Wrench,
  BadgeCheck,
  Smartphone,
  Gauge,
  MessageCircle,
  MapPin,
  Phone,
  Home as HomeIcon,
  Building2,
  Hospital,
  Warehouse,
  Sun,
} from 'lucide-react';
import { getProducts } from './lib/server/products';
import { ProductCard } from './components/products/ProductCard';
import { Button } from './components/ui/button';
import type { SerializedProduct } from './types';
import { site, whatsappLink } from './lib/site';
import { isStoreCategory } from './lib/constants/products';

export const metadata: Metadata = {
  title: `${site.name} – Generators & Solar Solutions in Accra`,
  description: site.description,
};

export const dynamic = 'force-dynamic';

const HERO_IMAGE = '/hero-industrial.png';

const categoryFallbacks: Record<string, string> = {
  Generators: '/hero-generator.png',
  Mowers: '/mower.webp',
  'Pressure Washers': '/pressure-washer.webp',
  'Water Pumps': '/water-pump.webp',
  'Demolition Breakers': '/breaker.webp',
  Ladders: '/ladder.png',
};

const categories = [
  { name: 'Generators', blurb: '10 kVA – 2,000 kVA diesel & petrol sets', icon: Zap, span: 'md:col-span-2 md:row-span-2', featured: true },
  { name: 'Mowers', blurb: 'Lawn and grounds care', icon: Factory },
  { name: 'Pressure Washers', blurb: 'Cleaning equipment', icon: Droplets },
  { name: 'Water Pumps', blurb: 'Water and transfer pumps', icon: Droplets },
  { name: 'Demolition Breakers', blurb: 'Heavy-duty breaking tools', icon: Drill },
  { name: 'Ladders', blurb: 'Access equipment', icon: HardHat },
];

const powerRanges = [
  { range: '10 – 30 kVA', use: 'Homes, shops & small offices', icon: HomeIcon },
  { range: '40 – 150 kVA', use: 'Offices, hotels & filling stations', icon: Building2 },
  { range: '200 – 500 kVA', use: 'Factories, hospitals & schools', icon: Hospital },
  { range: '600 – 2,000 kVA', use: 'Heavy industry & estates', icon: Warehouse },
];

const reasons = [
  { icon: BadgeCheck, title: 'Genuine equipment', text: 'Brand-new and verified units from trusted manufacturers — no guesswork.' },
  { icon: Gauge, title: 'Expert sizing', text: 'Tell us your load. We recommend the right kVA so you don’t overpay or under-power.' },
  { icon: Wrench, title: 'Generator repairs', text: 'Expert generator repairs, servicing and parts from our workshop in Lashibi, Tema.' },
  { icon: Smartphone, title: 'Pay your way', text: 'Mobile Money or card, secured by Paystack. Pickup or delivery.' },
];

const loyalCustomers = [
  'Sunu Insurance, Spintex', 'Amandi, Tema Industrial Area', 'Romco Ltd, Tema Industrial Area, Prampram',
  'Endpoint Homeopathic Clinic, Accra and Kumasi', 'Crystal House, Tema Community 10', 'Equity Assurance, Cantonment',
  'Tupperware, Spintex', 'Xpert Security, Spintex', 'KGM Industries, Spintex', 'Dynatech, Spintex',
  'EAP Consult, Accra', 'The Redeemed Church of God, Achimota', 'Hotel Berlin, Spintex',
  'Damasar Construction Ltd, Adjiringanor East Legon', 'Kwasi Nyantakyi, former GFA President',
  'Nhyira Kwadwo Spot, Spintex', 'NASK Herbal Clinic',
];

export default async function HomePage() {
  const categoryImages = new Map<string, string>();
  let featured: SerializedProduct[] = [];
  try {
    const products = (await getProducts()).filter((product) => isStoreCategory(product.category));
    featured = products.slice(0, 8);
    for (const { category, imageUrl } of products) {
      if (imageUrl && !categoryImages.has(category) && !/unsplash|placeholder|product-fallback/i.test(imageUrl)) {
        categoryImages.set(category, imageUrl);
      }
    }
  } catch (error) {
    console.error('Error fetching products:', error);
  }

  return (
    <div>
      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden border-b bg-primary text-primary-foreground">
        <Image src={HERO_IMAGE} alt="Industrial generator yard" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/20" />

        <div className="container relative grid items-center gap-8 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-3 py-1.5 text-sm font-medium text-white/80 backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-brand" /> {site.address.line1}, Accra · Serving all of Ghana
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.05] sm:text-5xl xl:text-6xl">
              Reliable power,
              <br />
              <span className="text-accent">
                10 kVA to 2,000 kVA.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Generators and solar solutions for reliable power, plus a focused range of practical equipment — backed by sizing advice and workshop support.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/shop?category=Generators">
                  Shop generators <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/solar"><Sun /> Explore solar</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={whatsappLink('Hello Boatmech, I would like a quote.')} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> Get a quote
                </a>
              </Button>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-3 border-t border-white/15 pt-8 sm:gap-6">
              {[
                ['10–1,000', 'kVA range'],
                ['MoMo', '& card payments'],
                ['Workshop', 'after-sales care'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="font-display text-xl font-bold text-white">{v}</dt>
                  <dd className="mt-1 text-sm text-white/60">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden animate-fade-up [animation-delay:150ms] lg:block">
            <div className="ml-auto max-w-sm rounded-2xl border border-white/15 bg-black/25 p-6 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between gap-3 rounded-lg bg-white/10 p-4">
                <div>
                  <p className="text-xs text-white/60">Need help choosing?</p>
                  <p className="font-semibold text-white">Talk to a power specialist</p>
                </div>
                <a href={site.phoneHref} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground transition hover:scale-105" aria-label="Call Boatmech">
                  <Phone className="h-5 w-5" />
                </a>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-white/70">From standby power for your home to prime power for heavy industry, we help you buy with confidence.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-16">
        <div className="grid gap-8 rounded-2xl bg-secondary/60 p-8 md:grid-cols-[1.4fr_1fr] md:items-center md:p-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Solar solutions</p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Plan a smarter way to power your space.</h2>
            <p className="mt-4 text-muted-foreground">Explore panels, inverters, batteries and complete solar systems tailored to your home or business.</p>
            <Button asChild className="mt-6"><Link href="/solar">Explore our solar service <ArrowRight /></Link></Button>
          </div>
          <div className="relative min-h-64 overflow-hidden rounded-2xl md:min-h-80">
            <Image src="https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=1200&auto=format&fit=crop" alt="Solar panels in sunlight" fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* ───────── Categories ───────── */}
      <section className="container py-20">
        <SectionHeading eyebrow="Browse" title="Shop by category" href="/shop" linkLabel="View all" />
        <div className="mt-10 grid auto-rows-[240px] grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {categories.map(({ name, blurb, icon: Icon, span, featured: isFeatured }) => (
            <Link
              key={name}
              href={`/shop?category=${encodeURIComponent(name)}`}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border p-6 transition-all hover:-translate-y-1 hover:shadow-lg ${span ?? ''} ${
                isFeatured ? 'bg-primary text-primary-foreground' : 'bg-card hover:border-foreground/10'
              }`}
            >
              <Image src={categoryImages.get(name) ?? categoryFallbacks[name]} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/5" />
              <span
                className={`relative grid h-12 w-12 place-items-center rounded-2xl transition-transform group-hover:scale-110 ${
                  isFeatured ? 'bg-accent text-accent-foreground' : 'bg-white/90 text-foreground'
                }`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <div className="relative flex items-end justify-between gap-4">
                <div>
                  <h3 className={`font-bold text-white ${isFeatured ? 'text-3xl md:text-4xl' : 'text-lg'}`}>{name}</h3>
                  <p className="mt-1 text-sm text-white/70">{blurb}</p>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── Power finder ───────── */}
      <section className="bg-secondary/60 py-20">
        <div className="container">
          <SectionHeading eyebrow="Generator guide" title="What size do you need?" subtitle="A quick guide to common generator sizes. Message us your load and we'll confirm the exact kVA." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {powerRanges.map(({ range, use, icon: Icon }, i) => (
              <a
                key={range}
                href={whatsappLink(`Hello Boatmech, I'm interested in a ${range} generator for: `)}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden rounded-xl border bg-card p-6 transition-all hover:border-brand/40 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-6 w-6 text-muted-foreground transition group-hover:text-brand" />
                  <span className="flex gap-1">
                    {Array.from({ length: 4 }).map((_, b) => (
                      <span key={b} className={`h-4 w-1.5 rounded-full ${b <= i ? 'bg-accent' : 'bg-muted'}`} />
                    ))}
                  </span>
                </div>
                <p className="mt-8 font-display text-3xl font-bold">{range}</p>
                <p className="mt-2 text-sm text-muted-foreground">{use}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                  Ask for a quote <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Featured ───────── */}
      <section className="container py-20">
        <SectionHeading eyebrow="In stock now" title="Featured equipment" href="/shop" linkLabel="Shop all" />
        {featured.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-xl border border-dashed p-12 text-center text-muted-foreground">
            New stock is on its way. In the meantime,{' '}
            <a href={whatsappLink()} className="font-semibold text-brand hover:underline">
              ask us on WhatsApp
            </a>{' '}
            what&apos;s available.
          </div>
        )}
      </section>

      {/* ───────── Why us ───────── */}
      <section className="container pb-20">
        <div className="grid gap-10 rounded-xl border bg-card p-8 md:p-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Why Boatmech</p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Power equipment you can count on.</h2>
            <p className="mt-4 text-muted-foreground">
              From a 10 kVA standby set for your home to a 2,000 kVA prime-power unit for a factory, we help you buy right and keep it running.
            </p>
            <Button asChild className="mt-8">
              <Link href="/about">
                About us <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {reasons.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-muted/60 p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-card text-brand shadow-sm">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Showroom ───────── */}
      <section className="bg-secondary/60 py-20">
        <div className="container">
          <SectionHeading eyebrow="Trusted by" title="Our loyal customers" subtitle="A few of the businesses and institutions that trust Boatmech for equipment sales and maintenance." />
          <div className="mt-10 overflow-hidden rounded-2xl border bg-card">
            <div className="flex w-max animate-[marquee_45s_linear_infinite] gap-4 p-6 hover:[animation-play-state:paused]">
              {[...loyalCustomers, ...loyalCustomers].map((customer, index) => (
                <div key={`${customer}-${index}`} className="flex min-w-[220px] items-center rounded-xl border bg-background px-5 py-4 text-sm font-medium shadow-sm">
                  <span className="mr-3 h-2 w-2 shrink-0 rounded-full bg-accent" />
                  {customer}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container pb-24">
        <div className="relative overflow-hidden rounded-xl bg-accent p-8 text-accent-foreground md:p-12">
          <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-3xl font-bold md:text-4xl">Visit our Spintex showroom</h2>
              <p className="mt-3 max-w-lg text-accent-foreground/75">
                Find us at {site.address.line1}, close to the Hisense showroom. See generators running before you buy. Our team will walk you through options, fuel use and installation.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Button asChild size="lg">
                <Link href="/contact">
                  <MapPin /> Get directions
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-accent-foreground/20 bg-white/40 hover:bg-white/60">
                <a href={site.phoneHref}>
                  <Phone /> Call us
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-bold md:text-4xl">{title}</h2>
        {subtitle && <p className="mt-3 max-w-2xl text-muted-foreground">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="group inline-flex items-center gap-1.5 text-sm font-semibold hover:text-brand">
          {linkLabel} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

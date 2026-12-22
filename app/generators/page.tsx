import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { site, whatsappLink } from '../lib/site';

export const metadata: Metadata = {
  title: 'Generator sales, servicing and repairs',
  description: 'Choose a generator for your home or business, arrange installation or request repairs from Boatmech in Accra.',
};

export default function GeneratorsPage() {
  return (
    <>
      <section className="bg-primary text-white">
        <div className="container grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Generator services</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">
              Generator sales, installation and repairs
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              Tell us which appliances or machines need to stay on during an outage.
              We’ll help you choose a generator, compare fuel costs and plan installation at your site.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-foreground" href="/shop?category=Generators">
                Shop generators <ArrowRight className="h-5 w-5" />
              </Link>
              <a className="font-medium underline underline-offset-4" href="#repairs">Need a repair?</a>
            </div>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
            <Image src="/hero-industrial.png" alt="Generator equipment" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>
      <section id="repairs" className="container grid scroll-mt-24 items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
        <Image src="/generator-repair.webp" alt="Technician inspecting a diesel generator engine" width={1536} height={1024} sizes="(min-width: 1024px) 50vw, 100vw" className="w-full rounded-2xl" />
        <div className="lg:pl-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Workshop support</p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">Generator repairs and maintenance</h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            If your generator won’t start, shuts down unexpectedly or produces no power,
            send us the model, your location and a description of the fault.
            We’ll discuss the next steps for inspection and repair.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            For routine servicing, include the running hours and last service date if you know them.
          </p>
          <a className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
            href={whatsappLink('Hello Boatmech, I need generator servicing or repairs.\nModel: \nLocation: \nIssue or service needed: ')}
            target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-5 w-5" /> Request service on WhatsApp
          </a>
          <p className="mt-4">Or call <a href={site.phoneHref} className="font-medium underline">{site.phoneDisplay}</a></p>
        </div>
      </section>
    </>
  );
}

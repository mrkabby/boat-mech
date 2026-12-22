import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { ArrowRight, ClipboardCheck, MessageCircle, Sun, Wrench } from 'lucide-react';
import { site, whatsappLink } from '../lib/site';

export const metadata: Metadata = {
  title: 'Solar Solutions | Boatmech Enterprise',
  description: 'Explore solar power solutions for homes and businesses in Ghana: consultation, system sizing, panels, inverters, batteries, installation and ongoing support.',
};

const solutions = [
  { image: '/solar-panels.webp', alt: 'Sunlight reflecting off rooftop solar panels', title: 'Solar panels', text: 'Capture sunlight with panels selected for your roof space, energy needs and site conditions.' },
  { image: '/solar-inverter.webp', alt: 'Wall-mounted solar inverter with a digital display', title: 'Inverters', text: 'Convert solar energy into usable power and manage the flow between panels, batteries and the grid.' },
  { image: '/solar-battery.webp', alt: 'Stacked home battery modules with charge indicators', title: 'Battery storage', text: 'Store energy for evenings and outages, with capacity planned around your essential loads.' },
  { image: '/solar-system.webp', alt: 'Home with a solar array fitted to the roof', title: 'Complete systems', text: 'A coordinated solution for homes or businesses, from initial load review through installation and handover.' },
];

const steps = [
  { icon: ClipboardCheck, title: 'Tell us what you need', text: 'Share your location, electricity use, key appliances and backup-power goals.' },
  { icon: Sun, title: 'Get a tailored recommendation', text: 'We discuss a suitable panel, inverter and battery configuration for your usage and budget.' },
  { icon: Wrench, title: 'Installation and support', text: 'Ask our team about site assessment, installation scope, handover and ongoing support.' },
];

export default function SolarPage() {
  return <main>
    <section className="bg-primary text-white">
      <div className="container grid gap-10 py-20 md:py-28 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Solar as a service</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">Solar power designed around your life.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">From panels and inverters to battery storage and complete systems, Boatmech helps homes and businesses plan a practical solar solution in Ghana.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-foreground" href={whatsappLink('Hello Boatmech, I would like to discuss a solar solution.')} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-5 w-5" /> Request a solar consultation</a>
            <Link className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 font-semibold" href="/contact">Contact us <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
        <div className="relative min-h-80 overflow-hidden rounded-3xl border border-white/15 shadow-2xl lg:min-h-[480px]">
          <Image src="https://images.unsplash.com/photo-1509391366360-2e959784a276?q=85&w=1600&auto=format&fit=crop" alt="Solar panels catching daylight" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/70 to-transparent" />
          <p className="absolute bottom-6 left-6 right-6 text-sm font-medium text-white md:text-base">Solar panels, storage and systems planned for your needs.</p>
        </div>
      </div>
    </section>
    <section className="container py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">What we offer</p>
      <h2 className="mt-3 text-3xl font-bold md:text-4xl">The pieces of a complete solar solution</h2>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {solutions.map(({ image, alt, title, text }) => (
          <article key={title} className="overflow-hidden rounded-2xl border bg-card">
            <Image
              src={image}
              alt={alt}
              width={556}
              height={695}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="aspect-[4/5] w-full object-cover"
            />
            <div className="p-6">
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
    <section className="bg-secondary/60 py-20"><div className="container"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Our approach</p><h2 className="mt-3 text-3xl font-bold md:text-4xl">From first question to a working system</h2><div className="mt-10 grid gap-5 md:grid-cols-3">{steps.map(({ icon: Icon, title, text }, index) => <article key={title} className="rounded-2xl bg-card p-7"><span className="text-sm font-bold text-brand">0{index + 1}</span><Icon className="mt-5 h-8 w-8 text-brand" /><h3 className="mt-5 text-xl font-semibold">{title}</h3><p className="mt-3 text-muted-foreground">{text}</p></article>)}</div></div></section>
    <section className="container py-20"><div className="rounded-2xl bg-primary p-8 text-white md:p-12"><h2 className="text-3xl font-bold">Let&apos;s size your solar system together.</h2><p className="mt-3 max-w-2xl text-white/70">Tell us what you want to power and when you need it. We&apos;ll discuss options and the next steps for your property. Solar is handled as a consultation-led service, not an off-the-shelf checkout item.</p><a className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-foreground" href={whatsappLink('Hello Boatmech, please help me plan a solar system. My location and energy needs are: ')} target="_blank" rel="noopener noreferrer">Discuss my project <ArrowRight className="h-4 w-4" /></a><p className="mt-5 text-sm text-white/60">Or call <a className="underline" href={site.phoneHref}>{site.phoneDisplay}</a>.</p></div></section>
  </main>;
}

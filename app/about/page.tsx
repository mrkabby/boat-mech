import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BadgeCheck, Gauge, Wrench, Handshake, Zap, Factory, HardHat, Sun, Users } from 'lucide-react';
import { Button } from '../components/ui/button';
import { site } from '../lib/site';

export const metadata: Metadata = {
  title: 'About',
  description: `${site.name} supplies generators (10–2,000 kVA) and industrial equipment from ${site.address.line1}, Accra.`,
};

const values = [
  { icon: BadgeCheck, title: 'Quality first', text: 'We stock equipment we would run ourselves — built for Ghana\u2019s heat, dust and long hours.' },
  { icon: Gauge, title: 'Honest advice', text: 'We size your generator to your real load, not the biggest unit on the floor.' },
  { icon: Wrench, title: 'Here after the sale', text: 'Our workshop in Lashibi, Tema keeps your equipment serviced and running.' },
  { icon: Handshake, title: 'Built on relationships', text: 'Homeowners, contractors and factories come back because we pick up the phone.' },
];

const offer = [
  { icon: Zap, title: 'Generators', text: 'Diesel and petrol sets from 10 kVA standby units to 1,000 kVA prime-power installations.' },
  { icon: Sun, title: 'Solar solutions', text: 'Solar panels, inverters, batteries and complete solar power systems for homes and businesses.' },
  { icon: Factory, title: 'Industrial equipment', text: 'Compressors, welding machines, pumps and plant for workshops and factories.' },
  { icon: HardHat, title: 'Construction equipment', text: 'Demolition breakers, mixers and power tools for sites of every size.' },
];

const team = [
  { name: 'Team member placeholder', role: 'Sales & customer support' },
  { name: 'Team member placeholder', role: 'Technical services' },
  { name: 'Team member placeholder', role: 'Operations & projects' },
];

const mission = 'To provide the best and quality products and services to our customers both in Ghana and beyond through value driven expertise.';
const vision = 'Our vision is to be a household name internationally in the provision of quality services to customers through continuous improvement, sustainability and innovation driven by the integrity, teamwork and creativity of our people.';

export default function AboutPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="container relative py-20 md:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">About Boatmech</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            Keeping Ghana&apos;s homes and industries powered.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/65">
            {site.name} supplies generators, complete solar solutions and industrial equipment on {site.address.line1}, Accra. We sell, advise on and
            support the systems that keep homes and businesses running when the grid can&apos;t.
          </p>
        </div>
      </section>

      <section className="container grid gap-6 py-20 md:grid-cols-2 lg:grid-cols-4">
        {offer.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-3xl border bg-card p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
              <Icon className="h-6 w-6" />
            </span>
            <h2 className="mt-6 text-xl font-bold">{title}</h2>
            <p className="mt-2 text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>

      <section className="container py-20">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Our people</p>
          <h2 className="mt-2 text-3xl font-bold md:text-4xl">Meet the team</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">Our team is here to help with equipment sales, solar projects and dependable after-sales support.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {team.map(member => (
            <div key={member.role} className="rounded-3xl border bg-card p-6">
              <div className="grid h-20 w-20 place-items-center rounded-full bg-muted text-brand"><Users className="h-8 w-8" /></div>
              <h3 className="mt-5 text-lg font-semibold">{member.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{member.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-muted/50 py-20">
        <div className="container grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border bg-card p-8 md:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Our mission</p>
            <h2 className="mt-3 text-2xl font-bold md:text-3xl">Quality products, dependable service.</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{mission}</p>
          </div>
          <div className="rounded-3xl border bg-primary p-8 text-primary-foreground md:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Our vision</p>
            <h2 className="mt-3 text-2xl font-bold md:text-3xl">A trusted name in quality service.</h2>
            <p className="mt-4 leading-relaxed text-white/70">{vision}</p>
          </div>
        </div>
      </section>

      <section className="bg-secondary/60 py-20">
        <div className="container">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">What we stand for</p>
          <h2 className="mt-2 text-3xl font-bold md:text-4xl">How we work</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-3xl border bg-card p-6">
                <Icon className="h-6 w-6 text-brand" />
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-primary p-10 text-primary-foreground md:flex-row md:items-center md:p-14">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Ready to get powered up?</h2>
            <p className="mt-2 text-white/65">Browse the catalogue or talk to us about your project.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="accent">
              <Link href="/shop">Shop now <ArrowRight /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10">
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../components/ui/button';
import { whatsappLink } from '../lib/site';

const field =
  'h-12 w-full rounded-xl border border-input bg-card px-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/15';

// There is no email backend yet, so the form hands the enquiry to WhatsApp.
export function ContactForm() {
  const [form, setForm] = useState({ name: '', phone: '', topic: 'Generator quote', message: '' });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = `Hello Boatmech,\n\nName: ${form.name}\nPhone: ${form.phone}\nTopic: ${form.topic}\n\n${form.message}`;
    window.open(whatsappLink(text), '_blank', 'noopener,noreferrer');
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-3xl border bg-card p-6 md:p-8">
      <div>
        <h2 className="text-2xl font-bold">Send an enquiry</h2>
        <p className="mt-1 text-sm text-muted-foreground">We&apos;ll reply on WhatsApp, usually within business hours.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">
          Full name
          <input required value={form.name} onChange={set('name')} className={field} placeholder="Kwame Mensah" />
        </label>
        <label className="space-y-1.5 text-sm font-medium">
          Phone
          <input required type="tel" value={form.phone} onChange={set('phone')} className={field} placeholder="024 000 0000" />
        </label>
      </div>
      <label className="block space-y-1.5 text-sm font-medium">
        What do you need?
        <select value={form.topic} onChange={set('topic')} className={field}>
          <option>Generator quote</option>
          <option>Industrial / construction equipment</option>
          <option>Servicing or repair</option>
          <option>Order support</option>
          <option>Something else</option>
        </select>
      </label>
      <label className="block space-y-1.5 text-sm font-medium">
        Message
        <textarea
          required
          rows={5}
          value={form.message}
          onChange={set('message')}
          className={`${field} h-auto py-3`}
          placeholder="e.g. I need a generator to run 3 ACs, a fridge and lights at my shop in Tema."
        />
      </label>
      <Button type="submit" size="lg" variant="accent" className="w-full">
        <Send /> Send via WhatsApp
      </Button>
    </form>
  );
}

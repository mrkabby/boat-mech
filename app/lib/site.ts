// Central business details used across the storefront.
// Update these in one place when anything changes.
export const site = {
  name: 'Boatmech Enterprise',
  shortName: 'Boatmech',
  tagline: 'Generators, solar & industrial power solutions',
  description:
    'Boatmech Enterprise supplies generators, complete solar solutions, industrial and construction equipment, pumps and power tools in Accra, Ghana, with expert repair support.',
  phoneDisplay: '+233 24 450 4773',
  phoneHref: 'tel:+233244504773',
  whatsappNumber: '233244504773',
  email: 'info@boatmech.com',
  address: {
    line1: 'Spintex Road',
    line2: 'Nungua / Ledzokuku-Krowor, Accra',
    country: 'Ghana',
  },
  workshop: 'Boatmech Workshop, Lashibi (Coastal Estates), Tema',
  hours: [
    { days: 'Mon – Fri', time: '8:00 AM – 6:00 PM' },
    { days: 'Saturday', time: '9:00 AM – 4:00 PM' },
    { days: 'Sunday', time: 'Closed' },
  ],
  mapQuery: 'Boatmech Enterprise Spintex Road Accra',
  // Flat delivery fee in GH₵ (also charged in CheckoutForm)
  deliveryFee: 15,
  onlineDeliveryRegion: 'Greater Accra',
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

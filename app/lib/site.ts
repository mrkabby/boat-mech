// Central business details used across the storefront.
// Update these in one place when anything changes.
export const site = {
  name: 'Boatmech Enterprise',
  shortName: 'Boatmech',
  tagline: 'Generators, solar & industrial power solutions',
  description:
    'Boatmech Enterprise supplies generators and selected equipment in Accra, Ghana, and provides solar power solutions and generator support.',
  phoneDisplay: '050 945 0862',
  phoneHref: 'tel:+233509450862',
  whatsappNumber: '233509450862',
  email: 'info@boatmech.com',
  address: {
    line1: 'Spintex Road, Rainbow Junction',
    line2: 'Close to the Hisense showroom, Accra',
    country: 'Ghana',
  },
  workshop: 'Boatmech Workshop, Lashibi (Coastal Estates), Tema',
  hours: [
    { days: 'Mon – Fri', time: '8:00 AM – 6:00 PM' },
    { days: 'Saturday', time: '9:00 AM – 4:00 PM' },
    { days: 'Sunday', time: 'Closed' },
  ],
  mapQuery: 'Boatmech Enterprise, Rainbow Junction, Spintex Road, Accra, Ghana',
  // Flat delivery fee in GH₵ (also charged in CheckoutForm)
  deliveryFee: 15,
  onlineDeliveryRegion: 'Greater Accra',
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

import { z } from 'zod';

export const deliverySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/),
  gpsAddress: z.string().trim().max(80),
  landmark: z.string().trim().max(160),
  area: z.string().trim().min(1).max(120),
  city: z.string().trim().min(1).max(120),
  region: z.string().trim().min(1).max(120),
  additionalDirections: z.string().trim().max(500),
});

export type DeliveryDetails = z.infer<typeof deliverySchema>;
export const referenceSchema = z.string().regex(/^bm-[a-f0-9]{32}$/);

export const checkoutSchema = z.object({
  attempt: referenceSchema,
  delivery: deliverySchema,
  items: z.array(z.object({
    id: z.string().min(1).max(150).regex(/^[^/]+$/),
    quantity: z.number().int().min(1).max(1000),
    price: z.number().finite().positive(),
  })).min(1).max(50).refine(items => new Set(items.map(item => item.id)).size === items.length),
});

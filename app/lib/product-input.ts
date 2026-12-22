import { z } from 'zod';
import { productCategories } from './constants/products';

export const productInput = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(10).max(20000),
  price: z.number().finite().min(0).max(100_000_000),
  stock: z.number().int().min(0).max(1_000_000),
  category: z.enum(productCategories),
  quoteOnly: z.boolean().optional(),
  sku: z.string().trim().max(100).optional(),
  imageUrl: z.union([z.literal(''), z.string().url().max(2048)]).optional(),
  imageHint: z.string().trim().max(100).optional(),
  cloudinaryPublicId: z.string().max(250).optional(),
}).refine(product => product.quoteOnly === true || product.price > 0, { message: 'A checkout product needs a positive price.' });

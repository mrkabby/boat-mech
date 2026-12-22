import type { Metadata } from 'next';
import { ProductList } from '../components/products/ProductList';
import { getProducts } from '../lib/server/products';
import type { SerializedProduct } from '../types';

export const metadata: Metadata = {
  title: 'Shop',
  description:
    'Shop generators, mowers, pressure washers, water pumps, demolition breakers and ladders from Boatmech Enterprise, Accra.',
};

export const dynamic = 'force-dynamic';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category = 'All', q = '' } = await searchParams;

  let products: SerializedProduct[] = [];
  const error: string | null = null;
  try {
    products = await getProducts();
  } catch (err) {
    console.error('Failed to fetch products:', err);
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="container relative py-14 md:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Catalogue</p>
          <h1 className="mt-3 text-4xl font-bold md:text-5xl">
            {category !== 'All' ? category : 'Shop all equipment'}
          </h1>
          <p className="mt-3 max-w-2xl text-white/65">
            Explore generators, mowers, pressure washers, water pumps, demolition breakers and ladders. Solar solutions are available through our dedicated service.
          </p>
        </div>
      </section>

      <div className="container pb-20">
        <ProductList key={`${category}|${q}`} products={products} initialCategory={category} initialQuery={q} error={error} />
      </div>
    </div>
  );
}

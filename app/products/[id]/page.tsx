import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Star, Truck, ShieldCheck, Wrench, ChevronRight, MessageCircle, Phone, Smartphone } from 'lucide-react';
import { getProductById, getProducts } from '../../lib/server/products';
import { AddToCartButton } from '../../components/products/AddToCartButton';
import { ProductCard } from '../../components/products/ProductCard';
import { formatPrice } from '../../lib/format';
import { site, whatsappLink } from '../../lib/site';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: 'Product not found' };
  return {
    title: product.name,
    description: product.description,
    openGraph: { title: product.name, description: product.description, images: [product.imageUrl] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  let related: Awaited<ReturnType<typeof getProducts>> = [];
  try {
    related = (await getProducts()).filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  } catch {
    related = [];
  }

  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= 5;
  const enquiry = whatsappLink(`Hello Boatmech, I'm interested in: ${product.name} (${product.quoteOnly ? 'Price on request' : formatPrice(product.price)}). Is it available?`);

  return (
    <div className="space-y-20">
      <div>
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="hover:text-foreground">Shop</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-foreground">
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Image */}
          <div className="lg:sticky lg:top-32 lg:self-start">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border bg-muted">
              {product.imageUrl && (
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-8 md:p-12"
                  data-ai-hint={product.imageHint}
                />
              )}
              <span className="absolute left-5 top-5 rounded-full bg-card/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide shadow-sm backdrop-blur">
                {product.category}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold leading-tight md:text-4xl">{product.name}</h1>
              {product.rating ? (
                <div className="flex items-center gap-2 text-sm">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < Math.round(product.rating!) ? 'fill-accent text-accent' : 'text-border'}`} />
                    ))}
                  </div>
                  <span className="text-muted-foreground">
                    {product.rating.toFixed(1)} · {product.reviews || 0} reviews
                  </span>
                </div>
              ) : null}
              <div className="flex flex-wrap items-center gap-4">
                <p className="font-display text-4xl font-bold">{product.quoteOnly ? 'Price on request' : formatPrice(product.price)}</p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    !inStock ? 'bg-destructive/10 text-destructive' : lowStock ? 'bg-accent/20 text-accent-foreground' : 'bg-success/15 text-success'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {!inStock ? 'Out of stock' : lowStock ? `Only ${product.stock} left` : 'In stock'}
                </span>
              </div>
            </div>

            <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>

            <div className="space-y-3 rounded-3xl border bg-card p-5">
              {!product.quoteOnly && <AddToCartButton product={product} disabled={!inStock} />}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={enquiry}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#25D366]/10 text-sm font-semibold text-[#128C4A] transition hover:bg-[#25D366]/20"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
                <a
                  href={site.phoneHref}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-muted text-sm font-semibold transition hover:bg-secondary"
                >
                  <Phone className="h-4 w-4" /> Call to order
                </a>
              </div>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, title: 'Genuine product', text: 'Verified before sale' },
                { icon: Truck, title: 'Pickup or delivery', text: 'From Spintex, Accra' },
                { icon: Smartphone, title: 'MoMo or card', text: 'Secured by Paystack' },
                { icon: Wrench, title: 'After-sales support', text: 'Servicing at our workshop' },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-center gap-3 rounded-2xl bg-muted/60 p-4">
                  <Icon className="h-5 w-5 shrink-0 text-brand" />
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="text-xs text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="divide-y rounded-3xl border text-sm">
              {[
                ['Category', product.category],
                ['Availability', product.quoteOnly ? 'Contact us for a quote' : inStock ? `${product.stock} units` : 'Out of stock'],
                ['Product ID', product.id],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-5 py-3.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="truncate font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold md:text-3xl">More in {product.category}</h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

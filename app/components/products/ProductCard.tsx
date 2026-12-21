"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Plus, Star, Check } from 'lucide-react';
import { useState } from 'react';
import type { SerializedProduct } from '../../types/index';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/format';
import { whatsappLink } from '../../lib/site';
import { cn } from '../../lib/utils';

interface ProductCardProps {
  product: SerializedProduct;
}

const categoryFallbacks: Record<string, string> = {
  Generators: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=900&auto=format&fit=crop',
  'Industrial Equipment': 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=900&auto=format&fit=crop',
  'Construction Equipment': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=900&auto=format&fit=crop',
  Pumps: 'https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?q=80&w=900&auto=format&fit=crop',
  'Power Tools': 'https://images.unsplash.com/photo-1504148455328-c376907d081c?q=80&w=900&auto=format&fit=crop',
};

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= 5;

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-foreground/10 hover:shadow-[0_20px_40px_-20px_rgb(15_23_42/0.25)]">
      <Link href={`/products/${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        <Image
            src={product.imageUrl || categoryFallbacks[product.category] || '/product-fallback.svg'}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={product.imageUrl ? 'object-contain bg-white p-6 transition-transform duration-500 group-hover:scale-105' : 'object-cover transition-transform duration-500 group-hover:scale-105'}
            data-ai-hint={product.imageHint}
            onError={(event) => {
              event.currentTarget.src = '/product-fallback.svg';
            }}
          />
        <span className="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground shadow-sm backdrop-blur">
          {product.category}
        </span>
        {!inStock && (
          <span className="absolute right-3 top-3 rounded-full bg-foreground px-2.5 py-1 text-[11px] font-semibold text-background">
            Sold out
          </span>
        )}
        {lowStock && (
          <span className="absolute right-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">
            Only {product.stock} left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1.5">
          <Link href={`/products/${product.id}`}>
            <h3 className="line-clamp-2 font-display text-[17px] font-semibold leading-snug transition-colors group-hover:text-brand">
              {product.name}
            </h3>
          </Link>
          <p className="line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        </div>

        {product.rating ? (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" />
            <span className="font-medium text-foreground">{product.rating.toFixed(1)}</span>
            <span>({product.reviews || 0})</span>
          </div>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Price</p>
            <p className="font-display text-xl font-bold">{product.quoteOnly ? 'On request' : formatPrice(product.price)}</p>
          </div>
          {product.quoteOnly ? (
            <a href={whatsappLink(`Hello Boatmech, please quote ${product.name}.`)} className="rounded-full border px-3 py-2 text-sm font-semibold">
              Get a quote
            </a>
          ) : <button
            onClick={handleAdd}
            disabled={!inStock}
            aria-label={`Add ${product.name} to cart`}
            className={cn(
              'grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all hover:scale-105 hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100',
              added && 'bg-success text-white hover:bg-success hover:text-white'
            )}
          >
            {added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          </button>}
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

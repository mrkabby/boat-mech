"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Plus, Minus } from 'lucide-react';
import type { CartItem } from '../../types/index';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/format';

export function CartItemCard({ item }: { item: CartItem }) {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="flex gap-4 py-5 sm:gap-5">
      <Link
        href={`/products/${item.id}`}
        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border bg-muted sm:h-28 sm:w-28"
      >
        {item.imageUrl && (
          <Image src={item.imageUrl} alt={item.name} fill sizes="112px" className="object-contain p-2" data-ai-hint={item.imageHint} />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{item.category}</p>
            <Link href={`/products/${item.id}`} className="line-clamp-2 font-semibold hover:text-brand">
              {item.name}
            </Link>
            <p className="mt-0.5 text-sm text-muted-foreground">{formatPrice(item.price)} each</p>
          </div>
          <button
            onClick={() => removeFromCart(item.id)}
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
            aria-label={`Remove ${item.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex h-10 items-center rounded-full border border-input bg-card">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= item.stock}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="font-display text-lg font-bold">{formatPrice(item.price * item.quantity)}</p>
        </div>
      </div>
    </div>
  );
}

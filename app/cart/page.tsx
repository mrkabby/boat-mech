"use client";

import Link from 'next/link';
import { ShoppingBag, ArrowRight, ShieldCheck, Smartphone } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { CartItemCard } from '../components/cart/CartItemCard';
import { Button } from '../components/ui/button';
import { formatPrice } from '../lib/format';
import { site } from '../lib/site';

export default function CartPage() {
  const { cartItems, getCartTotal, clearCart, getItemCount, isLoading } = useCart();

  if (isLoading) {
    return <div className="mx-auto h-64 max-w-5xl animate-pulse rounded-3xl bg-muted" />;
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-3xl bg-muted">
          <ShoppingBag className="h-9 w-9 text-muted-foreground" />
        </span>
        <h1 className="mt-6 text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Browse generators, pumps and equipment to get started.</p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/shop">
            Start shopping <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const total = subtotal + site.deliveryFee;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">Your cart</h1>
          <p className="mt-1 text-muted-foreground">{getItemCount()} item{getItemCount() === 1 ? '' : 's'}</p>
        </div>
        <button onClick={clearCart} className="cursor-pointer text-sm font-medium text-muted-foreground hover:text-destructive">
          Clear cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="divide-y rounded-3xl border bg-card px-5 sm:px-6">
          {cartItems.map((item) => (
            <CartItemCard key={item.id} item={item} />
          ))}
        </div>

        <aside className="h-fit space-y-5 rounded-3xl border bg-card p-6 lg:sticky lg:top-32">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="font-medium">{formatPrice(site.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t pt-3 text-base">
              <dt className="font-semibold">Total</dt>
              <dd className="font-display text-xl font-bold">{formatPrice(total)}</dd>
            </div>
          </dl>
          <Button asChild size="lg" variant="accent" className="w-full">
            <Link href="/checkout">
              Checkout <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/shop">Continue shopping</Link>
          </Button>
          <div className="space-y-2 border-t pt-4 text-xs text-muted-foreground">
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-success" /> Secure payment by Paystack</p>
            <p className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-brand" /> Mobile Money & cards accepted</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

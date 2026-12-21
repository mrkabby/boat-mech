'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { auth } from '../../firebase';
import { formatPrice } from '../../lib/format';
import type { Order } from '../../types';
import { Button } from '../ui/button';

type CustomerOrder = Pick<Order, 'id' | 'items' | 'totalAmount' | 'status' | 'paymentStatus' | 'trackingNumber'> & {
  createdAt: string;
  paymentUrl?: string;
};

export function CustomerOrders({ reference }: { reference?: string }) {
  const { user, isLoading } = useAuth();
  const { cartItems, clearCart, isLoading: cartLoading } = useCart();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [refresh, setRefresh] = useState(0);
  const uid = user?.id;

  useEffect(() => {
    const current = auth.currentUser;
    if (!uid || current?.uid !== uid) return;
    const controller = new AbortController();
    setState('loading');
    setOrders([]);

    async function loadOrders() {
      if (!current) return;
      const url = reference === undefined ? '/api/orders' : `/api/orders?reference=${encodeURIComponent(reference)}`;
      try {
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${await current.getIdToken()}` },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Order request failed');
        const data = await response.json();
        if (controller.signal.aborted) return;
        setOrders(reference === undefined ? data : [data]);
        setState('ready');
      } catch {
        if (!controller.signal.aborted) setState('error');
      }
    }

    void loadOrders();
    return () => controller.abort();
  }, [uid, reference, refresh]);

  const paid = orders[0]?.paymentStatus === 'paid';
  useEffect(() => {
    if (!reference || !paid || cartLoading) return;
    const key = `checkout:${reference}`;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
      const current = cartItems.map(({ id, quantity, price }) => ({ id, quantity, price }));
      if (saved?.uid === uid && JSON.stringify(saved.items) === JSON.stringify(current)) clearCart();
      if (saved?.uid === uid && saved.attemptKey) sessionStorage.removeItem(saved.attemptKey);
      sessionStorage.removeItem(key);
    } catch {
      // The order receipt remains usable without browser storage.
    }
  }, [reference, paid, cartLoading, cartItems, clearCart, uid]);

  const title = reference === undefined ? 'Your orders' : 'Order confirmation';
  const returnPath = reference === undefined ? '/orders' : `/order-success?reference=${encodeURIComponent(reference)}`;

  return (
    <section className="mx-auto max-w-3xl space-y-5 px-4 py-12">
      <h1 className="text-3xl font-bold">{title}</h1>
      {isLoading ? <p role="status">Loading your account…</p> : !user ? (
        <Button asChild><Link href={`/login?redirect=${encodeURIComponent(returnPath)}`}>Sign in to view your order</Link></Button>
      ) : state === 'loading' ? <p role="status">Checking your orders…</p> : state === 'error' ? (
        <>
          <p>We couldn’t load this order. Check that you’re signed in to the account used for checkout.</p>
          <Button onClick={() => setRefresh(refresh + 1)}>Try again</Button>
        </>
      ) : orders.length === 0 ? <p>You haven’t placed an order yet.</p> : orders.map(order => (
        <article className="space-y-4 rounded-xl border bg-card p-5" key={order.id}>
          <div>
            <h2 className="font-semibold">Order {order.id}</h2>
            <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('en-GH')}</p>
          </div>
          <p>Payment: <strong className="capitalize">{order.paymentStatus}</strong> · Fulfillment: <strong className="capitalize">{order.status}</strong></p>
          {order.trackingNumber && <p>Tracking number: {order.trackingNumber}</p>}
          <ul className="space-y-2 border-y py-3">
            {order.items.map(item => (
              <li key={item.productId} className="flex justify-between gap-4">
                <span>{item.productName} × {item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="font-semibold">Total: {formatPrice(order.totalAmount)}</p>
          {reference !== undefined && order.paymentStatus === 'paid' && order.status === 'pending' && (
            <p>Payment is confirmed. Boatmech will confirm item availability before dispatch.</p>
          )}
          {order.paymentStatus === 'pending' && (
            reference === undefined
              ? <Link className="underline" href={`/order-success?reference=${encodeURIComponent(order.id)}`}>Check payment</Link>
              : <div className="space-y-2">
                <p>If you’ve already paid, check this order again before making another payment.</p>
                <Button variant="outline" onClick={() => setRefresh(refresh + 1)}>Check payment again</Button>
                {order.paymentUrl && <a className="ml-3 underline" href={order.paymentUrl}>Resume payment</a>}
              </div>
          )}
        </article>
      ))}
      <div className="flex gap-4">
        <Link href="/shop" className="underline">Back to shop</Link>
        {reference !== undefined && <Link href="/orders" className="underline">Your orders</Link>}
      </div>
    </section>
  );
}

"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Plus, Minus, Check } from 'lucide-react';
import { Button } from '../ui/button';
import { useCart } from '../../context/CartContext';
import type { SerializedProduct } from '../../types';

interface AddToCartButtonProps {
  product: SerializedProduct;
  disabled?: boolean;
}

export function AddToCartButton({ product, disabled = false }: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();
  const isDisabled = disabled || product.stock === 0;

  const handleAdd = () => {
    addToCart(product, quantity); // the cart context shows the toast
    setAdded(true);
    setQuantity(1);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <div className="flex h-12 items-center rounded-full border border-input bg-card">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1 || isDisabled}
            className="grid h-12 w-12 cursor-pointer place-items-center rounded-full hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            disabled={quantity >= product.stock || isDisabled}
            className="grid h-12 w-12 cursor-pointer place-items-center rounded-full hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <Button onClick={handleAdd} disabled={isDisabled} size="lg" className="flex-1">
          {added ? <Check /> : <ShoppingBag />}
          {product.stock === 0 ? 'Out of stock' : added ? 'Added — add more' : 'Add to cart'}
        </Button>
      </div>
      {added && (
        <Button asChild variant="accent" size="lg" className="w-full">
          <Link href="/cart">View cart & checkout</Link>
        </Button>
      )}
      {quantity === product.stock && product.stock > 0 && (
        <p className="text-sm text-muted-foreground">Maximum available: {product.stock}</p>
      )}
    </div>
  );
}

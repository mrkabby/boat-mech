"use client";

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import type { SerializedProduct } from '../../types/index';
import { ProductCard } from './ProductCard';
import { sampleCategories } from '../../lib/constants/products';
import { cn } from '../../lib/utils';

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'name';

interface ProductListProps {
  products: SerializedProduct[];
  initialCategory?: string;
  initialQuery?: string;
  error?: string | null;
}

export function ProductList({ products, initialCategory = 'All', initialQuery = '', error }: ProductListProps) {
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sort, setSort] = useState<SortKey>('newest');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Show categories that are in use, plus the standard list.
  const categories = useMemo(() => {
    const used = new Set(products.map((p) => p.category).filter(Boolean));
    const ordered = sampleCategories.filter((c) => c === 'All' || used.has(c));
    used.forEach((c) => !ordered.includes(c) && ordered.push(c));
    if (!ordered.includes(selectedCategory)) ordered.push(selectedCategory);
    return ordered;
  }, [products, selectedCategory]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: products.length };
    products.forEach((p) => (map[p.category] = (map[p.category] || 0) + 1));
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesSearch =
        !term ||
        p.name?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term) ||
        p.category?.toLowerCase().includes(term);
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory && (!inStockOnly || p.stock > 0);
    });
    switch (sort) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'name':
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list;
    }
  }, [products, searchTerm, selectedCategory, sort, inStockOnly]);

  const hasFilters = searchTerm || selectedCategory !== 'All' || inStockOnly;

  if (error) {
    return (
      <div className="mx-auto my-16 max-w-md rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <p className="font-semibold text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="sticky top-16 z-30 -mx-4 space-y-4 border-b bg-background px-4 py-4 sm:-mx-6 sm:px-6 md:top-[108px]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, kVA, brand…"
              className="h-11 w-full rounded-full border border-input bg-card pl-10 pr-10 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/15"
              aria-label="Search products"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <label className="flex h-11 cursor-pointer items-center gap-2 rounded-full border border-input bg-card px-4 text-sm">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--brand)]"
              />
              In stock
            </label>
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-11 cursor-pointer appearance-none rounded-full border border-input bg-card pl-10 pr-5 text-sm outline-none focus:border-ring"
                aria-label="Sort products"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
          </div>
        </div>

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={cn(
                'flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition',
                selectedCategory === c
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground'
              )}
            >
              {c}
              <span className={cn('text-xs', selectedCategory === c ? 'text-primary-foreground/60' : 'text-muted-foreground/70')}>
                {counts[c] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p>
          Showing <span className="font-semibold text-foreground">{filtered.length}</span> of {products.length} products
        </p>
        {hasFilters && (
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
              setInStockOnly(false);
            }}
            className="cursor-pointer font-medium text-brand hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product, i) => (
            <div key={product.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed py-20 text-center">
          <PackageSearch className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h2 className="text-xl font-semibold">No products found</h2>
          <p className="mt-1 max-w-sm text-muted-foreground">
            {products.length > 0
              ? 'Try another search or category — or ask us on WhatsApp, we may have it in the warehouse.'
              : 'New stock is on its way. Check back soon.'}
          </p>
        </div>
      )}
    </div>
  );
}

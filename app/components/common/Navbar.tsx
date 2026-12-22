"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import {
  ShoppingBag,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  Search,
  Phone,
  MapPin,
  Clock,
} from 'lucide-react';
import { Logo } from '../Logo';
import { Button } from '../ui/button';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar, AvatarFallback } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { cn } from '../../lib/utils';
import { site } from '../../lib/site';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/generators', label: 'Generators' },
  { href: '/solar', label: 'Solar solutions' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { getItemCount } = useCart();
  const { user, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const cartItemCount = mounted ? getItemCount() : 0;
  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setOpen(false);
  };

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : !href.includes('?') && pathname?.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Utility bar */}
      <div className="hidden bg-primary text-primary-foreground/80 md:block">
        <div className="container flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent" /> {site.address.line1}, Accra
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-accent" /> {site.hours[0].days} · {site.hours[0].time}
            </span>
          </div>
          <a href={site.phoneHref} className="flex items-center gap-1.5 font-medium text-primary-foreground hover:text-accent">
            <Phone className="h-3.5 w-3.5 text-accent" /> {site.phoneDisplay}
          </a>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={cn(
          'border-b bg-card transition-shadow',
          scrolled && 'shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)]'
        )}
      >
        <div className="container flex h-16 items-center gap-6 md:h-[72px]">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                  isActive(link.href) && 'bg-muted text-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <form onSubmit={onSearch} className="relative ml-auto hidden max-w-sm flex-1 md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search generators, pumps, breakers…"
              className="h-10 w-full rounded-full border border-input bg-muted/60 pl-10 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-4 focus:ring-ring/15"
              aria-label="Search products"
            />
          </form>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Link
              href="/cart"
              className="relative grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-muted"
              aria-label={`Cart, ${cartItemCount} items`}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground ring-2 ring-background">
                  {cartItemCount}
                </span>
              )}
            </Link>

            <div className="hidden md:block">
              {isLoading ? (
                <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="rounded-full p-0.5 ring-offset-2 transition hover:ring-2 hover:ring-border" aria-label="Account menu">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-primary font-semibold text-primary-foreground">{initial}</AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-60 rounded-xl p-1.5" align="end">
                    <DropdownMenuLabel className="px-2.5 py-2 font-normal">
                      <p className="truncate text-sm font-semibold">{user.name || 'My account'}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="cursor-pointer rounded-lg">
                      <Link href="/profile">
                        <UserIcon className="mr-2 h-4 w-4" /> Profile & orders
                      </Link>
                    </DropdownMenuItem>
                    {(user.role === 'admin' || user.role === 'superadmin') && (
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg">
                        <Link href="/admin">
                          <LayoutDashboard className="mr-2 h-4 w-4" /> Admin dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="cursor-pointer rounded-lg text-destructive focus:text-destructive">
                      <LogOut className="mr-2 h-4 w-4" /> Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button asChild size="sm">
                  <Link href="/login">Sign in</Link>
                </Button>
              )}
            </div>

            <button
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-muted lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="border-t bg-background lg:hidden">
            <div className="container space-y-4 py-4">
              <form onSubmit={onSearch} className="relative md:hidden">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products…"
                  className="h-11 w-full rounded-full border border-input bg-muted/60 pl-10 pr-4 text-sm outline-none focus:border-ring"
                  aria-label="Search products"
                />
              </form>
              <nav className="grid gap-1">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted">
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="grid gap-1 border-t pt-4">
                {user ? (
                  <>
                    <Link href="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted">
                      <UserIcon className="h-4 w-4" /> Profile & orders
                    </Link>
                    {(user.role === 'admin' || user.role === 'superadmin') && (
                      <Link href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted">
                        <LayoutDashboard className="h-4 w-4" /> Admin dashboard
                      </Link>
                    )}
                    <button
                      onClick={logout}
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-muted"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </>
                ) : (
                  <Button asChild>
                    <Link href="/login">Sign in</Link>
                  </Button>
                )}
                <a href={site.phoneHref} className="mt-2 flex items-center gap-2 px-3 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4 text-brand" /> {site.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

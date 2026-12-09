"use client";

import { Navbar } from './common/Navbar';
import { Footer } from './common/Footer';
import { WhatsAppFab } from './common/WhatsAppFab';
import { usePathname } from 'next/navigation';
import { cn } from '../lib/utils';

// Pages that render their own full-bleed sections.
const FULL_BLEED = ['/', '/about', '/contact', '/shop'];

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const isAdminRoute = pathname.startsWith('/admin');
  const isFullBleed = FULL_BLEED.includes(pathname);

  if (isAdminRoute) {
    return <main className="flex-grow">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className={cn('flex-grow', !isFullBleed && 'container py-10')}>{children}</main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}

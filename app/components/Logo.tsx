import Image from 'next/image';
import Link from 'next/link';
import { cn } from '../lib/utils';

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn('flex items-center gap-2.5', className)} aria-label="Boatmech home">
      <Image
        src="/boatmech-logo.png"
        alt=""
        width={48}
        height={48}
        className="size-12 shrink-0 rounded-full object-contain"
      />
      <span className="flex flex-col leading-none">
        <span className={cn('font-display text-xl font-bold tracking-tight', inverted ? 'text-white' : 'text-foreground')}>
          Boatmech
        </span>
        <span className={cn('text-[10px] font-medium uppercase tracking-[0.2em]', inverted ? 'text-white/60' : 'text-muted-foreground')}>
          Enterprise
        </span>
      </span>
    </Link>
  );
}

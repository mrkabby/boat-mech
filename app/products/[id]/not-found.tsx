import Link from 'next/link';
import { PackageSearch } from 'lucide-react';
import { Button } from '../../components/ui/button';

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-3xl bg-muted">
        <PackageSearch className="h-9 w-9 text-muted-foreground" />
      </span>
      <h1 className="mt-6 text-3xl font-bold">Product not found</h1>
      <p className="mt-2 text-muted-foreground">This item may have sold out or been removed from our catalogue.</p>
      <div className="mt-8 flex gap-3">
        <Button asChild variant="outline"><Link href="/">Home</Link></Button>
        <Button asChild><Link href="/shop">Browse the shop</Link></Button>
      </div>
    </div>
  );
}

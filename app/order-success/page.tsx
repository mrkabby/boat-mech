import { CustomerOrders } from '../components/checkout/CustomerOrders';

export default async function OrderConfirmation({
  searchParams,
}: { searchParams: Promise<{ reference?: string; trxref?: string }> }) {
  const { reference, trxref } = await searchParams;
  return <CustomerOrders reference={reference ?? trxref ?? ''} />;
}

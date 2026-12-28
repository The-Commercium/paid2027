import { onSale } from '@/lib/pay';
import Till from './till';

export const dynamic = 'force-dynamic';
export default function Page() {
  return <Till onSale={onSale} price={process.env.PACK_PRICE ?? '$7'} />;
}

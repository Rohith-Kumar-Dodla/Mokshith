import { useOutletContext } from 'react-router-dom';
import useCart from './useCart';

export default function useVendorCart() {
  const shared = useOutletContext()?.shoppingCart;
  const local = useCart({ autoLoad: !shared });
  return shared ?? local;
}

import { useOutletContext } from 'react-router-dom';
import useWishlist from '../../hooks/useWishlist';

export default function useVendorWishlist() {
  const shared = useOutletContext()?.wishlist;
  const local = useWishlist({ autoLoad: !shared });
  return shared || local;
}

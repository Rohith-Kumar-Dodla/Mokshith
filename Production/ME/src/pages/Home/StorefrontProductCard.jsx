import { EntryLink } from './StorefrontAccess';
import { useState } from 'react';
import { ArrowUpRight, Heart, Minus, Plus, ShoppingCart } from 'lucide-react';
import { clampCartQuantity, getCartAddErrorMessage, getDefaultCartQuantity, isProductSelectable } from '../../utils/bulkAddToCartUtils';
import { resolveEffectiveUnitPrice } from '../../utils/pricingCalculator';
import CatalogImage from './CatalogImage';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function StorefrontProductCard({ product, commerce }) {
  const minimum = getDefaultCartQuantity(product);
  const canBuy = isProductSelectable(product) && product.stock >= minimum;
  const [selection, setSelection] = useState(minimum);
  const [feedback, setFeedback] = useState(null);
  const quantity = canBuy ? clampCartQuantity(product, selection) : minimum;
  const pricing = resolveEffectiveUnitPrice({ apiPricing: null, product, quantity });
  const mrp = Number(product.mrp);
  const saved = commerce?.savedIds.has(product.id);

  async function addToCart() {
    try {
      const cart = await commerce.addToCart(product.id, quantity);
      if (cart) setFeedback({ message: 'Added to cart.' });
    } catch (error) {
      setFeedback({ message: getCartAddErrorMessage(error), error: true });
    }
  }

  async function toggleWishlist() {
    try {
      if (saved) await commerce.removeFromWishlist(product.id);
      else await commerce.addToWishlist(product.id);
      setFeedback({ message: saved ? 'Removed from wishlist.' : 'Saved to wishlist.' });
    } catch (error) {
      setFeedback({ message: getCartAddErrorMessage(error), error: true });
    }
  }

  return (
    <article className="dd-product" id={`product-${product.id}`}>
      <div className="dd-product-image">
        <EntryLink to={`/vendor/products/${product.id}`} className="dd-product-image-link" aria-label={`View ${product.name}`}>
          <CatalogImage src={product.imageUrl} alt="" />
        </EntryLink>
        {commerce && (
          <button type="button" className="dd-save" disabled={commerce.wishlistBusy}
            aria-label={`Wishlist: ${product.name}`} aria-pressed={saved} onClick={toggleWishlist}>
            <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="dd-product-body">
        <p className="dd-product-category">{product.category}</p>
        <h3><EntryLink to={`/vendor/products/${product.id}`}>{product.name}</EntryLink></h3>
        <p className="dd-product-unit">{product.unit} <span aria-hidden="true">·</span> Min. order {minimum}</p>
        <p className="dd-price">
          <strong>{currency.format(commerce ? pricing.unitPrice : product.price)}</strong>
          {mrp > product.price && <del aria-label={`MRP ${currency.format(mrp)}`}>{currency.format(mrp)}</del>}
        </p>
        <p className={`dd-stock${canBuy ? '' : ' dd-stock-low'}`}>
          {canBuy ? 'In stock' : product.stock > 0 ? 'Below minimum order stock' : 'Out of stock'}
          {canBuy && product.promotionEligibility?.bulk && ' · Bulk pricing available'}
        </p>
        {commerce ? (
          <div className="dd-product-controls">
            <div className="dd-quantity" role="group" aria-label={`Quantity for ${product.name}`}>
              <button type="button" aria-label={`Decrease quantity for ${product.name}`} disabled={!canBuy || quantity <= minimum}
                onClick={() => setSelection(quantity - 1)}><Minus size={14} aria-hidden="true" /></button>
              <output>{quantity}</output>
              <button type="button" aria-label={`Increase quantity for ${product.name}`} disabled={!canBuy || quantity >= product.stock}
                onClick={() => setSelection(quantity + 1)}><Plus size={14} aria-hidden="true" /></button>
            </div>
            <button type="button" className="dd-button dd-button-primary dd-add" disabled={!canBuy || commerce.cartBusy}
              aria-label={`Add ${product.name} to cart`} onClick={addToCart}><ShoppingCart size={16} aria-hidden="true" /> Add</button>
          </div>
        ) : (
          <div className="dd-product-controls">
            {canBuy && commerce === null
              ? <EntryLink className="dd-text-link dd-order-link">Sign in to order <ArrowUpRight size={15} aria-hidden="true" /></EntryLink>
              : <EntryLink to={`/vendor/products/${product.id}`} className="dd-text-link dd-order-link">View product <ArrowUpRight size={15} aria-hidden="true" /></EntryLink>}
          </div>
        )}
        {commerce && <p className="dd-feedback" role="status" data-error={feedback?.error}>{feedback?.message}</p>}
      </div>
    </article>
  );
}

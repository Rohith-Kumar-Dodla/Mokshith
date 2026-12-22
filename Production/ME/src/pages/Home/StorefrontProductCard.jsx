import { EntryLink } from './StorefrontAccess';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Minus, Plus, ShoppingCart } from 'lucide-react';
import { clampCartQuantity, getCartAddErrorMessage, getDefaultCartQuantity, isProductSelectable } from '../../utils/bulkAddToCartUtils';
import { resolveEffectiveUnitPrice } from '../../utils/pricingCalculator';
import useProductPricing from '../../hooks/useProductPricing';
import CatalogImage from './CatalogImage';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function StorefrontProductCard({ product, commerce, brandName, showPackDetails = false, bulkTier, sectionId = 'product', vendorPricing = false, directLink = false, linkState, onOpenProduct, list = false }) {
  const ProductLink = directLink ? Link : EntryLink;
  const minimum = getDefaultCartQuantity(product);
  const canBuy = isProductSelectable(product) && product.stock >= minimum;
  const [selection, setSelection] = useState(bulkTier ? Math.max(minimum, bulkTier.minQty) : minimum);
  const [feedback, setFeedback] = useState(null);
  const quantity = canBuy ? clampCartQuantity(product, selection) : minimum;
  const initialQuote = bulkTier?.quote && quantity === bulkTier.minQty ? bulkTier.quote : null;
  const needsQuote = vendorPricing && canBuy && product.activePromotions?.length > 0 && !initialQuote;
  const livePricing = useProductPricing(product, needsQuote ? quantity : 0);
  const pricing = resolveEffectiveUnitPrice({ apiPricing: initialQuote || livePricing.apiPricing, product, quantity });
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
      const result = saved ? await commerce.removeFromWishlist(product.id) : await commerce.addToWishlist(product.id);
      if (result !== false) setFeedback({ message: saved ? 'Removed from wishlist.' : 'Saved to wishlist.' });
    } catch (error) {
      setFeedback({ message: getCartAddErrorMessage(error), error: true });
    }
  }

  return (
    <article className="dd-product" id={`${sectionId}-${product.id}`} data-product-card data-product-id={product.id} data-list={list}>
      <div className="dd-product-image">
        <ProductLink to={`/vendor/products/${product.id}`} state={linkState} onClick={onOpenProduct} className="dd-product-image-link" aria-label={`View ${product.name}`}>
          <CatalogImage src={product.imageUrl} alt="" />
        </ProductLink>
      </div>
      <div className="dd-product-body">
        <p className="dd-product-category">{product.category}</p>
        {brandName && <p className="dd-product-unit">{brandName}</p>}
        <h3><ProductLink to={`/vendor/products/${product.id}`} state={linkState} onClick={onOpenProduct}>{product.name}</ProductLink></h3>
        <p className="dd-product-unit">{product.unit} <span aria-hidden="true">·</span> Min. order {minimum}</p>
        {showPackDetails && product.packSize && <p className="dd-product-unit">{product.packSize}</p>}
        <p className="dd-price">
          <strong>{currency.format(commerce ? pricing.unitPrice : product.price)}</strong>
          {bulkTier && pricing.unitPrice < product.price ? <del>{currency.format(product.price)}</del> : mrp > product.price && <del aria-label={`MRP ${currency.format(mrp)}`}>{currency.format(mrp)}</del>}
        </p>
        {bulkTier && <p className="dd-product-unit">{bulkTier.quote ? `At ${bulkTier.minQty} units:` : bulkTier.maxQty != null ? `${bulkTier.minQty}–${bulkTier.maxQty} at` : `${bulkTier.minQty}+ at`} {currency.format(bulkTier.price)} per unit
          {bulkTier.discount != null && ` · ${bulkTier.discount}% off`}
          {bulkTier.quote?.bulkPromotion?.name && ` · ${bulkTier.quote.bulkPromotion.name}`}</p>}
        {needsQuote && livePricing.pricingLoading && <p className="dd-product-unit" role="status">Checking offer price…</p>}
        {showPackDetails && commerce && pricing.discount > 0 && <p className="dd-product-unit">Save {currency.format(pricing.discount)} per unit at this quantity</p>}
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
            <div className="dd-shopping-actions">
              <button type="button" className="dd-button dd-like" disabled={commerce.wishlistBusy}
                aria-label={`Wishlist: ${product.name}`} aria-pressed={saved} onClick={toggleWishlist}>
                <Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" /> {saved ? 'Liked' : 'Like'}
              </button>
              <button type="button" className="dd-button dd-button-primary dd-add" disabled={!canBuy || commerce.cartBusy}
                aria-label={`Add ${product.name} to cart`} onClick={addToCart}><ShoppingCart size={16} aria-hidden="true" /> Add
              </button>
            </div>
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

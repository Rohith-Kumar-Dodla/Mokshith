import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiMinus, FiPlus, FiShoppingCart } from 'react-icons/fi';
import CatalogImage from '../../pages/Home/CatalogImage';
import { getProductImageKey } from '../../utils/productMapper';
import { resolveEffectiveUnitPrice } from '../../utils/pricingCalculator';
import { clampCartQuantity, getDefaultCartQuantity, getProductId, isProductSelectable } from '../../utils/bulkAddToCartUtils';
import { getAvailableBulkTier } from '../../utils/vendorDiscovery';
import VendorCard from './VendorCard';

export default function ProductCard({
  product, onAddToCart, onAddToWishlist, onViewDetails, onToggleSelect, onOpenProduct,
  selectable = false, selected = false, saved = false, hideAddToCart = false, busy = false,
  list = false, linkState, showBulkSavings = false,
}) {
  const id = getProductId(product);
  const minimum = getDefaultCartQuantity(product);
  const available = isProductSelectable(product) && (product.stock == null || product.stock >= minimum);
  const [requested, setRequested] = useState(minimum);
  const quantity = available ? clampCartQuantity(product, requested) : minimum;
  const { unitPrice } = resolveEffectiveUnitPrice({ product, quantity });
  const firstTier = getAvailableBulkTier(product);
  const detail = '/vendor/products/' + id;

  const media = <>
      {onViewDetails ? <button type="button" className="vc-card-image w-full" onClick={() => onViewDetails(product)} aria-label={'View ' + product.name}>
        <CatalogImage key={getProductImageKey(product)} src={product.imageUrl || product.image} alt="" />
      </button> : <Link className="vc-card-image" to={detail} state={linkState} onClick={onOpenProduct} aria-label={'View ' + product.name}>
        <CatalogImage key={getProductImageKey(product)} src={product.imageUrl || product.image} alt="" />
      </Link>}
      {selectable && <label className="vc-card-select">
        <input type="checkbox" aria-label={'Select ' + product.name} checked={selected} disabled={!available} onChange={() => onToggleSelect?.(product)} />
      </label>}
      {onAddToWishlist && <button className="vc-card-save vc-icon" type="button" aria-pressed={saved} disabled={busy}
        aria-label={(saved ? 'Remove from wishlist: ' : 'Add to wishlist: ') + product.name}
        onClick={() => onAddToWishlist(product)}><FiHeart fill={saved ? 'currentColor' : 'none'} aria-hidden="true" /></button>}
  </>;

  const title = <Link to={detail} state={linkState} onClick={onOpenProduct}>{product.name}</Link>;

  return <VendorCard media={media} title={title} data-product-card data-product-id={id} data-selected={selected} data-list={list}>
      <p className="vc-card-meta">{[product.category, product.brand, product.packSize || product.unit].filter(Boolean).join(' · ')}</p>
      <div className="vc-price"><strong>{'₹' + unitPrice.toFixed(2)}</strong><small>/{product.unit || 'unit'}</small>
        {Number(product.mrp) > unitPrice && <s aria-label="MRP">{'₹' + Number(product.mrp).toFixed(2)}</s>}
      </div>
      <p className="vc-card-meta">MOQ: {minimum} · {available ? 'Available' : 'Unavailable'}</p>
      <div className="vc-card-offers">
        {firstTier ? <p className="vc-bulk-note">Bulk discount · {firstTier.minQty}+ at {'₹' + Number(firstTier.price).toFixed(2)}</p>
          : product.promotionEligibility?.bulk && <p className="vc-bulk-note">Bulk discount available</p>}
        {showBulkSavings && firstTier && <small className="vc-bulk-saving">Save {'₹' + (Number(product.price) - Number(firstTier.price)).toFixed(2)} per {product.unit || 'unit'}</small>}
        {product.promotionEligibility?.special && <p className="vc-bulk-note">Eligible for a special offer</p>}
      </div>
      {!hideAddToCart && <div className="vc-card-controls">
        <div className="vc-stepper" role="group" aria-label={'Quantity for ' + product.name}>
          <button type="button" aria-label="Decrease quantity" disabled={!available || quantity <= minimum}
            onClick={() => setRequested(quantity - 1)}><FiMinus /></button>
          <span aria-live="polite">{quantity}</span>
          <button type="button" aria-label="Increase quantity" disabled={!available || (product.stock != null && quantity >= product.stock)}
            onClick={() => setRequested(quantity + 1)}><FiPlus /></button>
        </div>
        <button className="vc-button" type="button" disabled={!available || busy}
          onClick={() => onAddToCart?.({ ...product, selectedQuantity: quantity })}>
          <FiShoppingCart aria-hidden="true" />{available ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>}
  </VendorCard>;
}

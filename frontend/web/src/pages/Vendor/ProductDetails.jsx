import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiChevronRight, FiHeart, FiMinus, FiPlus, FiShoppingCart, FiZoomIn } from 'react-icons/fi';
import CatalogImage from '../Home/CatalogImage';
import CommerceDialog from '../../components/vendor/CommerceDialog';
import BulkPricingTable from '../../components/vendor/BulkPricingTable';
import ProductCard from '../Home/StorefrontProductCard';
import { StorefrontError, StorefrontNotice, StorefrontSkeleton, useStorefrontActions } from '../../components/vendor/StorefrontFeedback';
import useProductDetails from '../../hooks/useProductDetails';
import useProductPricing from '../../hooks/useProductPricing';
import { clampCartQuantity, getDefaultCartQuantity, isProductSelectable } from '../../utils/bulkAddToCartUtils';
import { displayProductSku, getProductImageKey } from '../../utils/productMapper';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import '../Home/home.css';
import './shopping.css';

const amount = value => '₹' + Number(value).toFixed(2);

export default function ProductDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { product, relatedProducts = [], supplierProducts = [], supplier, supplierLoading, selectSupplier, loading, error, refetch } = useProductDetails(id);
  const minimum = getDefaultCartQuantity(product);
  const [selection, setSelection] = useState({ id: null, value: 1 });
  const quantity = selection.id === id ? selection.value : minimum;
  const available = isProductSelectable(product) && (product.stock == null || product.stock >= minimum);
  const validQuantity = quantity !== '' && Number.isInteger(Number(quantity)) && Number(quantity) >= minimum
    && (product?.stock == null || Number(quantity) <= product.stock);
  const pricing = useProductPricing(product, validQuantity ? Number(quantity) : 0);
  const actions = useStorefrontActions();
  const [selectedImage, setSelectedImage] = useState(0);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    setSelectedImage(0);
    setZoom(false);
    window.scrollTo(0, 0);
  }, [id]);

  if (loading || (product?.id && product.id !== id)) return <StorefrontSkeleton label="Loading product details" count={2} />;
  if (error || !product) return <div className="vc-flow vc-flow-tight">
    <StorefrontError title={error?.toLowerCase().includes('not found') || !error ? 'Product not found' : 'Product unavailable'}
      message={error} retry={refetch} />
    <Link to="/vendor/products" className="vc-link">Back to Products</Link>
  </div>;

  const catalogFrom = location.state?.catalogFrom;
  const safeBack = typeof catalogFrom === 'string' && /^\/vendor\/products(?:\?|$)/.test(catalogFrom);
  const categoryUrl = product.categoryId ? '/vendor/products?categoryId=' + encodeURIComponent(product.categoryId) : '/vendor/products';
  const photos = [...new Set([product.imageUrl || product.image, ...(product.images || [])].filter(value => typeof value === 'string' && value).map(resolveUploadUrl))];
  const image = photos[selectedImage] || photos[0];
  const nextTier = product.bulkPricing?.find(tier => tier.minQty > quantity && tier.price > 0
    && tier.price < pricing.unitPrice && (product.stock == null || tier.minQty <= product.stock));
  const isSaved = actions.saved.has(product.id);
  const attributes = [
    ['Category', product.category], ['Brand', product.brand], ['Pack size', product.packSize],
    ['Unit', product.unit], ['Minimum order', minimum], ['SKU', displayProductSku(product.sku)], ['Manufacturer', product.manufacturer],
    ['Weight', product.weight > 0 ? product.weight : null], ['Material', product.material], ['Packaging', product.packaging],
    ['Shelf life', product.shelfLife], ['Country of origin', product.countryOfOrigin],
    ['GST rate', product.gst != null && Number.isFinite(Number(product.gst)) ? Number(product.gst) + '%' : null],
  ].filter(([, value]) => value);
  const changeQuantity = value => {
    if (value === '') {
      setSelection({ id, value: '' });
      return;
    }
    setSelection({ id, value: clampCartQuantity(product, value) });
  };
  const finalQuantity = clampCartQuantity(product, quantity);
  const pricePending = pricing.pricingLoading;
  const related = [...relatedProducts, ...supplierProducts];
  const commerce = { savedIds: actions.saved, cartBusy: actions.busy, wishlistBusy: actions.busy,
    addToCart: (id, quantity) => actions.purchase({ ...related.find(item => item.id === id), selectedQuantity: quantity }),
    addToWishlist: id => actions.toggleSaved(related.find(item => item.id === id)), removeFromWishlist: id => actions.toggleSaved(related.find(item => item.id === id)) };

  return <div className="dd-home vc-flow vd-shopping vd-detail-page">
    <div className="vc-section">
      <nav aria-label="Breadcrumb" className="vc-breadcrumb"><Link to="/vendor/dashboard">Home</Link><FiChevronRight />
        <Link to="/vendor/categories">Categories</Link><FiChevronRight />
        {product.category && <><Link to={categoryUrl}>{product.category}</Link><FiChevronRight /></>}
        <span aria-current="page">{product.name}</span>
      </nav>
      {safeBack && <button type="button" className="vc-link vc-back" onClick={() => navigate(-1)}>
        <FiArrowLeft aria-hidden="true" />Back to results
      </button>}
      <div className="vc-product-detail">
        <section className="vc-gallery" aria-label="Product images">
          <div className="vc-gallery-main">
            <CatalogImage key={getProductImageKey(product) + selectedImage} src={image} alt={product.name} />
            {image && <button type="button" className="vc-icon vc-zoom" aria-label="Enlarge product image" onClick={() => setZoom(true)}><FiZoomIn /></button>}
          </div>
          {photos.length > 1 && <div className="vc-thumbs" aria-label="Image thumbnails">
            {photos.map((photo, index) => <button key={photo + index} type="button" aria-label={'Show image ' + (index + 1)}
              aria-pressed={index === selectedImage} onClick={() => setSelectedImage(index)}><CatalogImage src={photo} alt="" /></button>)}
          </div>}
        </section>

        <section className="vc-buy vc-panel">
          {(product.category || product.brand) && <p>{[product.category, product.brand].filter(Boolean).join(' · ')}</p>}
          <h1>{product.name}</h1>
          {displayProductSku(product.sku) && <p>SKU {displayProductSku(product.sku)}</p>}
          {product.description && <p className="vd-description-preview">{product.description.split('\n')[0]}</p>}
          <span className={'vd-stock-tag' + (available ? '' : ' vd-stock-unavailable')}>{available ? `${product.stock} available` : 'Currently unavailable'}</span>
          <div className="vc-price"><strong>{amount(validQuantity ? pricing.unitPrice : product.price)}</strong><small>per {product.unit || 'item'}</small>
            {validQuantity && pricing.unitPrice < product.price ? <s aria-label="Regular unit price">{amount(product.price)}</s>
              : Number(product.mrp) > product.price && <s aria-label="MRP">{amount(product.mrp)}</s>}</div>
          <p>{[product.packSize, 'Minimum order: ' + minimum, available ? 'Available to order' : 'Unavailable'].filter(Boolean).join(' · ')}</p>

          {product.activePromotions?.length > 0 && <div className="vc-offers">
            {product.activePromotions.map((offer, index) => {
              const value = offer.discountType === 'PERCENTAGE' ? offer.value + '%' : amount(offer.value);
              return <p className="vc-bulk-note" key={offer._id || offer.id || index}>
                {value} off{offer.discountApplication === 'PER_UNIT' ? ' per unit' : ''}{offer.minimumQuantity > 0 ? ' from ' + offer.minimumQuantity + ' units' : ''}
              </p>;
            })}
          </div>}
          <BulkPricingTable bulkPricing={product.bulkPricing} basePrice={product.price} currentQuantity={quantity} unit={product.unit} />
          {nextTier && available && quantity !== '' && <p>Add {nextTier.minQty - quantity} more to reach {amount(nextTier.price)} per {product.unit || 'item'}.</p>}

          {available && <div className="vc-buy-actions">
            <div className="vc-stepper" role="group" aria-label="Order quantity">
              <button type="button" aria-label="Decrease quantity" disabled={finalQuantity <= minimum}
                onClick={() => changeQuantity(finalQuantity - 1)}><FiMinus /></button>
              <input type="number" aria-label="Quantity" min={minimum} max={product.stock} value={quantity}
                aria-invalid={!validQuantity} onChange={event => setSelection({ id, value: event.target.value })} />
              <button type="button" aria-label="Increase quantity" disabled={product.stock != null && finalQuantity >= product.stock}
                onClick={() => changeQuantity(finalQuantity + 1)}><FiPlus /></button>
            </div>
            <button className="vc-button" type="button" disabled={actions.busy || !validQuantity}
              onClick={() => actions.purchase({ ...product, selectedQuantity: finalQuantity })}>
              <FiShoppingCart aria-hidden="true" />Add to Cart
            </button>
            <button type="button" className="vc-outline" disabled={actions.busy || !validQuantity} onClick={async () => {
              const result = await actions.purchase({ ...product, selectedQuantity: finalQuantity });
              if (result) navigate('/vendor/checkout');
            }}>Add &amp; Checkout</button>
            <button className="vc-outline vc-icon" type="button" aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
              disabled={actions.busy} aria-pressed={isSaved} onClick={() => actions.toggleSaved(product)}>
              <FiHeart aria-hidden="true" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>}
          {!available && <div className="vc-buy-actions">
            <button type="button" className="vc-button" disabled>Out of Stock</button>
            <button className="vc-outline" type="button" aria-pressed={isSaved}
              disabled={actions.busy} onClick={() => actions.toggleSaved(product)}>{isSaved ? 'Remove from wishlist' : 'Save product'}</button>
          </div>}

          {available && !validQuantity && <p role="alert">Enter a whole quantity of at least {minimum}{product.stock != null ? ' that is available to order' : ''}.</p>}
          {available && validQuantity && <div className="vc-estimate" aria-live="polite">
            <div><span>Estimated total before tax</span><strong>{pricePending ? 'Updating…' : amount(pricing.total)}</strong></div>
            {!pricePending && pricing.totalDiscount > 0 && <p>Estimated savings {amount(pricing.totalDiscount)}</p>}
            {pricing.pricingError && <p>Live pricing is unavailable. Confirm the price in your cart.</p>}
          </div>}
        </section>
      </div>
    </div>
    {product.description && <section className="vc-panel vc-information vd-description"><h2>Product Description</h2><p>{product.description}</p></section>}
    {attributes.length > 0 && <section className="vc-panel vc-information">
      <h2>Product Specifications</h2>
      <dl>{attributes.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>}
    {relatedProducts.length > 0 && <section className="vc-section">
      <div className="vc-section-head"><h2>Products Related to This Item</h2><Link to={categoryUrl} className="vc-link">See More</Link></div>
      <div className="dd-product-grid vd-product-grid">{relatedProducts.map(item => <ProductCard key={item.id} product={item} directLink vendorPricing brandName={item.brand} commerce={commerce} sectionId="related" />)}</div>
    </section>}
    {supplier && <section className="vc-section">
      <div className="vc-section-head"><div><h2>More Products From This Supplier</h2><p>{supplier.companyName || supplier.supplierName}</p></div>
        <Link to={'/vendor/products?supplierId=' + encodeURIComponent(supplier._id)} className="vc-link">See More</Link></div>
      {product.suppliers?.length > 1 && <label className="vd-supplier-select">Supplier <select className="vc-input" value={supplier._id} onChange={event => selectSupplier(event.target.value)}>{product.suppliers.map(item => <option key={item._id} value={item._id}>{item.companyName || item.supplierName}</option>)}</select></label>}
      {supplierLoading ? <StorefrontSkeleton label="Loading supplier products" count={6} /> : supplierProducts.length ? <div className="dd-product-grid vd-product-grid">{supplierProducts.map(item => <ProductCard key={item.id} product={item} directLink vendorPricing brandName={item.brand} commerce={commerce} sectionId="supplier" />)}</div>
        : <p className="vc-panel vc-status">No other available products from this supplier.</p>}
    </section>}
    {zoom && <CommerceDialog title="Product image" onClose={() => setZoom(false)} variant="vc-image-dialog">
      <div className="vc-gallery-main"><CatalogImage src={image} alt={product.name} /></div>
    </CommerceDialog>}
    <StorefrontNotice notice={actions.notice} />
  </div>;
}

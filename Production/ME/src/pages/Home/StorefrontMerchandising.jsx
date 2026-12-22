import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Smartphone } from 'lucide-react';
import { EntryLink } from './StorefrontAccess';
import CatalogImage from './CatalogImage';
import StorefrontProductCard from './StorefrontProductCard';
import { catalogLink, editorialCategoryImage, parentCategoryId } from './catalog';
import api from '../../services/api';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';

export function useHomepageMerchandising() {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    let controller;
    function refresh() {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      api.get('/settings/public/homepage', { signal: request.signal })
        .then(({ data }) => { if (!request.signal.aborted) setConfig(data.data ?? data); })
        .catch(() => { if (!request.signal.aborted) setConfig(current => current?.brands ? current : { error: true }); });
    }
    function refreshVisible() {
      if (document.visibilityState === 'visible') refresh();
    }
    refresh();
    document.addEventListener('visibilitychange', refreshVisible);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', refreshVisible);
    };
  }, []);
  return config;
}

export function ExploreProducts({ result, retry, commerce }) {
  const products = (result?.products ?? []).slice(0, 12);
  return <section className="dd-section" aria-labelledby="explore-products-heading">
    <div className="dd-section-heading"><h2 id="explore-products-heading">Explore Products</h2>
      <EntryLink className="dd-text-link" to={catalogLink()}>Show all <ArrowRight size={16} aria-hidden="true" /></EntryLink>
    </div>
    {!result ? <p role="status">Loading products…</p> : result.error ?
      <div className="dd-collection-state">Products are temporarily unavailable. <button type="button" className="dd-text-link" onClick={retry}>Try again</button></div> : !products.length ?
      <p className="dd-collection-state">No products are listed yet.</p> :
      <ul className="dd-brand-products">{products.map(product => <li key={product.id}>
        <StorefrontProductCard product={product} commerce={commerce} brandName={product.brand} showPackDetails />
      </li>)}</ul>}
  </section>;
}

function BrandMarquee({ brands }) {
  const viewport = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = viewport.current;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Each list must span the viewport before the other list repeats it.
  const copies = Math.max(1, Math.ceil(width / (162 * brands.length)));
  const repeatedBrands = Array.from({ length: copies }, () => brands).flat();
  return <div ref={viewport} className="dd-logo-window dd-logo-animated">
      <div className="dd-logo-track" style={{ '--dd-marquee-duration': `${repeatedBrands.length * 4}s` }}>
        {[false, true].map(copy => <ul key={String(copy)} className={copy ? 'dd-logo-copy' : undefined} aria-hidden={copy || undefined}>
          {repeatedBrands.map((brand, index) => {
            const duplicate = copy || index >= brands.length;
            return <li key={`${brand.slug}-${index}`} className={duplicate ? 'dd-logo-repeat' : undefined} aria-hidden={duplicate || undefined}>
              <EntryLink to={catalogLink({ collection: brand.slug })} aria-label={`Shop ${brand.name}`} tabIndex={duplicate ? -1 : undefined}>
                  <CatalogImage src={resolveUploadUrl(brand.logo)} alt="" fallback={null} />
                  <span className="dd-logo-name">{brand.name}</span>
              </EntryLink>
            </li>;
          })}
        </ul>)}
      </div>
  </div>;
}

export function OriginalBrands({ config }) {
  const brands = config?.brands || [];
  return <section className="dd-section dd-brand-showcase" aria-labelledby="original-brands-heading">
    <div className="dd-section-heading"><h2 id="original-brands-heading">Original Brands</h2></div>
    {brands.length ? <BrandMarquee brands={brands} /> : <p className="dd-collection-state" role="status">
      {!config ? 'Loading brands…' : config.error ? 'Brands are temporarily unavailable.' : 'No brands are available yet.'}
    </p>}
  </section>;
}

export function CampaignBanner({ categories, campaign }) {
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    if (!campaign?.active) return;
    const end = Date.parse(campaign.endAt);
    const remaining = end - Date.now();
    if (remaining <= 0) return;
    const timer = window.setTimeout(() => setClock(Date.now()), Math.min(remaining + 1, 2147483647));
    return () => window.clearTimeout(timer);
  }, [campaign, clock]);
  const now = Math.max(clock, Date.now());
  const valid = campaign?.active && Date.parse(campaign.startAt) <= now && Date.parse(campaign.endAt) > now;
  const picks = valid && campaign.categoryIds.length
    ? campaign.categoryIds.map(id => categories.find(category => category.id === id)).filter(Boolean)
    : [...categories.filter(category => !parentCategoryId(category)), ...categories.filter(category => parentCategoryId(category))].slice(0, 4);
  return <section className="dd-section dd-campaign" id="active-offer" aria-labelledby="campaign-heading">
    <div className="dd-campaign-copy">{valid && campaign.image && <img className="dd-campaign-image" src={resolveUploadUrl(campaign.image)} alt="" loading="lazy" />}<p className="dd-kicker">{valid ? 'Featured campaign' : 'Wholesale collections'}</p>
      <h2 id="campaign-heading">{valid ? campaign.title : 'Stock up for business.'}</h2>
      <p>{valid ? campaign.description : 'Explore everyday supplies and wholesale packs for your next stock run.'}</p>
      <EntryLink className="dd-button dd-button-light" to={catalogLink(valid ? { categoryId: campaign.offerCollection ? undefined : campaign.ctaCategoryId, collection: campaign.offerCollection } : {})}>{valid && campaign.ctaLabel || 'Explore the catalogue'} <ArrowRight size={17} /></EntryLink>
    </div>
    <ul className="dd-campaign-collections">{picks.map(category => <li key={category.id}>
      <EntryLink to={catalogLink({ categoryId: category.id })}><span><CatalogImage src={category.storedImage} alt="" fallback={<CatalogImage src={editorialCategoryImage(category.name)} alt="" />} /></span><strong>{category.name}</strong></EntryLink>
    </li>)}</ul>
  </section>;
}

export function AppPromotion({ app }) {
  if (app?.visible === false) return null;
  const android = app?.androidAvailable && app.androidUrl;
  const ios = app?.iosAvailable && app.iosUrl;
  return <section className="dd-section dd-app-banner" aria-labelledby="app-promotion-heading">
    <div className="dd-app-visual" aria-hidden="true">{app?.image ? <CatalogImage src={resolveUploadUrl(app.image)} alt="" /> : <div className="dd-phone"><Smartphone size={42} /><strong>DailyDropp</strong><span>Mobile app preview</span></div>}</div>
    <div><p className="dd-kicker">DailyDropp mobile app</p><h2 id="app-promotion-heading">{app?.headline || 'Business shopping, in your pocket.'}</h2>
      <p>{app?.description || 'Our mobile shopping experience is planned for Android and iOS.'}</p>
      <div className="dd-app-stores">{android ? <a className="dd-button dd-button-primary" href={android}>Google Play</a> : <span>Android · Coming soon</span>}{ios ? <a className="dd-button dd-button-primary" href={ios}>App Store</a> : <span>iOS · Coming soon</span>}</div>
    </div>
  </section>;
}

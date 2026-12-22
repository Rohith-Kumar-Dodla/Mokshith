import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import uploadService from '../../services/uploadService';
import useCategories from '../../hooks/useCategories';
import productService from '../../services/productService';
import promotionService from '../../services/promotionService';
import { unwrapApiData, getUserFacingErrorMessage } from '../../utils/apiResponse';
import Selection from './MerchandisingSelection';

const empty = { categoryIds: [], productIds: [], brands: [] };
const newApp = { visible: true, headline: 'Business shopping, in your pocket.', description: 'Our mobile shopping experience is planned for Android and iOS.', image: '', androidAvailable: false, iosAvailable: false, androidUrl: '', iosUrl: '' };
const newCampaign = { active: false, title: 'Stock up for business.', description: 'Explore wholesale collections.', startAt: '', endAt: '', categoryIds: [], image: '', ctaLabel: 'Explore the catalogue', ctaCategoryId: '', promotionId: '' };

export default function HomepageSettings() {
  const [config, setConfig] = useState(null);
  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { categories } = useCategories();
  useEffect(() => {
    let alive = true;
    api.get('/settings/platform/homepageMerchandising').then(({ data }) => {
      if (alive) setConfig(unwrapApiData(data)?.value || empty);
    }).catch(() => { if (alive) setMessage('Unable to load homepage settings.'); });
    promotionService.getAll({}).then(data => {
      const payload = unwrapApiData(data);
      if (alive) setPromotions(Array.isArray(payload) ? payload : payload?.promotions || []);
    }).catch(() => { if (alive) setMessage('Unable to load promotions.'); });
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      productService.getAllProducts({ limit: 100, search: search.trim() || undefined }, { signal: controller.signal }).then(data => {
        if (!controller.signal.aborted) setProducts((unwrapApiData(data)?.products || []).map(product => ({ id: product._id, name: product.name })));
      }).catch(() => { if (!controller.signal.aborted) setMessage('Unable to load products.'); });
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search]);
  function update(key, value) { setConfig(current => ({ ...current, [key]: value })); }
  async function upload(file, onUploaded) {
    if (!file) return;
    setBusy(true);
    try { const result = await uploadService.uploadImage(file, 'homepage'); onUploaded(result.url); }
    catch (error) { setMessage(getUserFacingErrorMessage(error, 'Upload failed.')); }
    finally { setBusy(false); }
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const { categoryIds, productIds, campaign, app } = config;
      const { data } = await api.post('/settings/platform', { key: 'homepageMerchandising', preserveBrands: true,
        value: { categoryIds, productIds, campaign, app } });
      setConfig(unwrapApiData(data)?.value || config);
      setMessage('Homepage settings saved.');
    }
    catch (error) { setMessage(getUserFacingErrorMessage(error, 'Unable to save homepage settings.')); }
    finally { setBusy(false); }
  }
  if (!config) return <section className="sa-panel p-4"><h2>Homepage merchandising</h2><p role="status">{message || 'Loading…'}</p></section>;
  const app = config.app || newApp;
  const campaign = config.campaign || newCampaign;
  return <section className="sa-panel p-4 sm:p-6 space-y-4"><h2 className="font-semibold">Homepage merchandising</h2>
    {message && <p role="status">{message}</p>}
    <form className="sa-form space-y-4" onSubmit={save}>
      <Selection label="Featured categories" options={categories} selected={config.categoryIds} onChange={value => update('categoryIds', value)} max={12} />
      <label>Find products for merchandising<input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search catalogue by name" /></label>
      <Selection label="Featured branded products" options={products.filter(product => config.brands.some(brand => brand.active && brand.productIds.includes(product.id)))} selected={config.productIds} onChange={value => update('productIds', value)} max={12} />
      <Link to="/super-admin/brands" className="sa-action">Manage brands</Link>
      <h3 className="font-semibold">Campaign</h3>
      <label><input type="checkbox" checked={campaign.active} onChange={event => update('campaign', { ...campaign, active: event.target.checked })} /> Enable campaign</label>
      {config.campaign && <><label>Title<input value={campaign.title} onChange={event => update('campaign', { ...campaign, title: event.target.value })} required /></label>
        <label>Description<textarea value={campaign.description} onChange={event => update('campaign', { ...campaign, description: event.target.value })} required /></label>
        {['startAt', 'endAt'].map(key => <label key={key}>{key === 'startAt' ? 'Starts' : 'Ends'}<input type="datetime-local" value={campaign[key]?.slice(0, 16)} required onChange={event => update('campaign', { ...campaign, [key]: event.target.value })} /></label>)}
        <label>Campaign image<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={event => upload(event.target.files[0], image => update('campaign', { ...campaign, image }))} /></label>
        <label>CTA label<input value={campaign.ctaLabel || 'Explore the catalogue'} onChange={event => update('campaign', { ...campaign, ctaLabel: event.target.value })} /></label>
        <label>CTA category<select value={campaign.ctaCategoryId || ''} onChange={event => update('campaign', { ...campaign, ctaCategoryId: event.target.value })}><option value="">All products</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label>Existing promotion (optional)<select value={campaign.promotionId || ''} onChange={event => update('campaign', { ...campaign, promotionId: event.target.value })}><option value="">General merchandising</option>{promotions.map(promotion => <option key={promotion._id} value={promotion._id}>{promotion.name || promotion.code} ({promotion.effectiveStatus || promotion.status})</option>)}</select></label>
        <Selection label="Campaign collections" options={categories} selected={campaign.categoryIds} onChange={value => update('campaign', { ...campaign, categoryIds: value })} max={4} /></>}
      <h3 className="font-semibold">Mobile application</h3>
      <label><input type="checkbox" checked={app.visible} onChange={event => update('app', { ...app, visible: event.target.checked })} /> Show mobile application banner</label>
      <label>Headline<input value={app.headline} onChange={event => update('app', { ...app, headline: event.target.value })} /></label>
      <label>Description<textarea value={app.description} onChange={event => update('app', { ...app, description: event.target.value })} /></label>
      <label>Promotional image<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={event => upload(event.target.files[0], image => update('app', { ...app, image }))} /></label>
      {['android', 'ios'].map(platform => <fieldset key={platform}><legend>{platform === 'android' ? 'Android' : 'iOS'}</legend>
        <label><input type="checkbox" checked={app[`${platform}Available`]} onChange={event => update('app', { ...app, [`${platform}Available`]: event.target.checked })} /> Available</label>
        <label>Store URL<input type="url" value={app[`${platform}Url`]} onChange={event => update('app', { ...app, [`${platform}Url`]: event.target.value })} /></label></fieldset>)}
      <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Working…' : 'Save homepage merchandising'}</button>
    </form>
  </section>;
}

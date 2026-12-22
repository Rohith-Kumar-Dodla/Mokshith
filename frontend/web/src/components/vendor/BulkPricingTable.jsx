import { getActiveBulkTierIndex } from './BulkOfferPreview';

export default function BulkPricingTable({ bulkPricing = [], basePrice, currentQuantity, unit = 'item' }) {
  const tiers = bulkPricing.filter(tier => Number(tier.price) > 0);
  if (!tiers.length) return null;
  const active = getActiveBulkTierIndex(tiers, Number(currentQuantity));
  return <section className="vc-panel vc-tier-table" aria-label="Bulk offers">
    <h2>Bulk offers</h2>
    {tiers.map((tier, index) => {
      const min = tier.minQty ?? tier.minQuantity;
      const savings = Math.max(0, basePrice - tier.price);
      return <div className="vc-tier" key={min} data-active={index === active}>
        <div><strong>{tier.maxQty == null ? min + '+ units' : min + '–' + tier.maxQty + ' units'}</strong>
          {index === active && <small>Current tier</small>}</div>
        <div><strong>{'₹' + Number(tier.price).toFixed(2)} / {unit}</strong>
          {savings > 0 && <small>Save {'₹' + savings.toFixed(2)} / {unit}</small>}</div>
      </div>;
    })}
  </section>;
}

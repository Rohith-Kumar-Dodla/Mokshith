import { useEffect, useState } from 'react';
import { dateLabel, inr, OpsStatus } from '../../components/superadmin/OperationsView';
import catalog from '../../services/procurementCatalogService';

export default function SupplierQuotes({ suppliers, productId, onFilter, sellingPrice }) {
  const [latest, setLatest] = useState(null);
  const [refreshError, setRefreshError] = useState(false);
  useEffect(() => {
    if (!productId) return undefined;
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const product = await catalog.staffProduct(productId, controller.signal);
        if (!controller.signal.aborted) {
          setLatest(product.suppliers);
          setRefreshError(false);
        }
      } catch {
        if (!controller.signal.aborted) setRefreshError(true);
      } finally {
        pending = false;
      }
    }
    const timer = window.setInterval(refresh, 10000);
    window.addEventListener('focus', refresh);
    return () => { controller.abort(); window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [productId]);

  const rows = latest ?? suppliers ?? [];
  const quotes = rows.filter(row => row.eligible).map(row => row.currentSupplierPrice);
  return <section className="space-y-3" aria-label="Supplier prices">
    <h3 className="font-semibold">Supplier prices</h3>
    {refreshError && <p className="text-sm text-slate-600" role="status">Supplier prices could not refresh. Showing the last available prices.</p>}
    {rows.length ? <div className="overflow-x-auto rounded border" tabIndex={0} role="region" aria-label="Supplier price comparison">
      <table className="w-full min-w-[30rem] text-left text-sm">
        <thead className="bg-slate-50"><tr>
          {['Supplier', 'Price per unit', 'Available / minimum', 'Status'].map(label => <th scope="col" className="px-3 py-2" key={label}>{label}</th>)}
        </tr></thead>
        <tbody className="divide-y">
          {rows.map(row => <tr key={row._id}>
            <th scope="row" className="px-3 py-2 font-medium">
              {row.supplierId.supplierName || row.supplierId.companyName}
              {onFilter && <button type="button" className="sa-link block text-sm" onClick={() => onFilter(row.supplierId)}>Filter inventory by this supplier</button>}
            </th>
            <td className="px-3 py-2 tabular-nums">{inr(row.currentSupplierPrice)}</td>
            <td className="px-3 py-2 tabular-nums">{row.quantity ?? '—'} / {row.minimumOrderQuantity ?? '—'}</td>
            <td className="px-3 py-2">
              <OpsStatus value={row.availabilityStatus} />
              <span className="block text-xs text-slate-600">Supplier {String(row.supplierId.status || 'unknown').toLowerCase()} · {dateLabel(row.updatedAt)}</span>
            </td>
          </tr>)}
        </tbody>
      </table>
    </div> : <p>No suppliers are mapped to this product.</p>}
    {quotes.length > 0 && Number(sellingPrice) > 0 && Number(sellingPrice) < Math.max(...quotes)
      && <p className="text-sm">The selling price is below at least one eligible supplier quote. Compare the tax basis before estimating margin.</p>}
  </section>;
}

import { dateLabel, inr } from '../../components/superadmin/OperationsView';

export default function SupplierQuotes({ suppliers, onFilter }) {
  return <section className="space-y-2">
    <h3 className="font-semibold">Supplier references</h3>
    <p className="text-sm text-slate-600">Recorded quantities are supplier quotes. Confirm fulfillment with the supplier.</p>
    {suppliers.length ? <ul className="divide-y">
      {suppliers.map((row) => <li key={row._id} className="py-2">
        <strong>{row.supplierId.companyName || row.supplierId.supplierName}</strong>
        <p className="text-sm">{inr(row.currentSupplierPrice)} per unit · Quoted quantity {row.quantity} · Supplier minimum {row.minimumOrderQuantity}</p>
        <p className="text-sm text-slate-600">Supplier {row.supplierId.status} · Mapping {row.availabilityStatus} · Updated {dateLabel(row.updatedAt)}</p>
        {onFilter && <button type="button" className="sa-link text-sm" onClick={() => onFilter(row.supplierId)}>Filter inventory by this supplier</button>}
      </li>)}
    </ul> : <p>No suppliers are mapped to this product.</p>}
  </section>;
}

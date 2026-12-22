import { Link } from 'react-router-dom';
import { FiArrowRight, FiBriefcase, FiMail, FiPhone, FiUser } from 'react-icons/fi';
import StatusBadge from '../../components/superadmin/StatusBadge';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';

export default function SupplierSummaryCard({ supplier, loading = false }) {
  if (loading) return <div className="h-56 animate-pulse rounded-xl border border-slate-100 bg-white" />;

  return <article className="op-panel relative flex min-w-0 flex-col border-slate-200 p-5 transition hover:border-blue-300 hover:shadow-md focus-within:ring-2 focus-within:ring-blue-500">
    <div className="flex items-start gap-3">
      {supplier.image ? <img src={resolveUploadUrl(supplier.image)} alt="" className="size-11 shrink-0 rounded-xl object-contain" />
        : <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><FiBriefcase aria-hidden="true" /></span>}
      <div className="min-w-0 flex-1">
        <h2 className="break-words text-base font-semibold text-slate-900">{supplier.supplierName}</h2>
        <p className="mt-0.5 break-words text-sm text-slate-600">{supplier.companyName}</p>
        <div className="mt-2"><StatusBadge status={supplier.status.toLowerCase()} /></div>
      </div>
    </div>
    <ul className="mt-4 space-y-2 text-sm text-slate-600" aria-label="Supplier contacts">
      {[[FiUser, supplier.contactPerson], [FiMail, supplier.email], [FiPhone, supplier.phone]]
        .filter(([, value]) => value && value !== '—')
        .map(([Icon, value], index) => <li key={index} className="flex items-center gap-2 break-all"><Icon className="shrink-0" aria-hidden="true" />{value}</li>)}
    </ul>
    <dl className="my-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3">
      {[['Categories', supplier.categoryCount], ['Products', supplier.productCount], ['Pending requests', supplier.pendingRequests]]
        .filter(([, value]) => value != null)
        .map(([label, value]) => <div key={label}><dt className="text-xs text-slate-600">{label}</dt><dd className="mt-1 text-lg font-semibold tabular-nums text-slate-900">{value}</dd></div>)}
    </dl>
    <Link to={`/supplier-dashboard/suppliers/${supplier.id}`} aria-label={`View Supplier ${supplier.supplierName}`} className="mt-auto flex min-h-[44px] items-center justify-between border-t border-slate-100 text-sm font-semibold text-blue-700 after:absolute after:inset-0 after:rounded-xl focus:outline-none">
      View Supplier<FiArrowRight aria-hidden="true" />
    </Link>
  </article>;
}

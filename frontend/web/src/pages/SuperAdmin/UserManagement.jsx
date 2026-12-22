import { Link, useSearchParams } from 'react-router-dom';
import AdminApprovals from './AdminApprovals';
import OtherRoles from './OtherRoles';
import StaffOnboarding from './StaffOnboarding';
import Vendors from './Vendors';

const sections = [
  ['approvals', 'Approvals'], ['admins', 'Admins'], ['vendors', 'Vendors'],
  ['delivery', 'Delivery Partners'], ['suppliers', 'Suppliers'], ['other-roles', 'Other Roles'],
];

export default function UserManagement() {
  const [params] = useSearchParams();
  const selected = sections.find(([key]) => key === params.get('tab'))?.[0] || 'approvals';
  const approvalRole = params.get('role');
  const approvalSearch = params.get('search') || '';
  const addSupplier = selected === 'suppliers' && params.get('action') === 'add';

  return (
    <div className="sa-page">
      <div className="sa-page-heading">
        <div><h1>User Management</h1><p>Review registrations and manage accounts and staff onboarding.</p></div>
      </div>
      <nav className="sa-tabs" aria-label="User Management sections">
        {sections.map(([key, label]) => {
          const next = new URLSearchParams(params);
          next.set('tab', key);
          next.delete('action');
          return <Link key={key} to={{ search: next.toString() }} aria-current={selected === key ? 'page' : undefined}>{label}</Link>;
        })}
      </nav>
      {selected === 'approvals' ? <AdminApprovals key={`${approvalRole}:${approvalSearch}`} initialRole={approvalRole} initialSearch={approvalSearch} />
        : selected === 'vendors' ? <Vendors />
        : selected === 'other-roles' ? <OtherRoles />
        : <StaffOnboarding key={`${selected}:${addSupplier}`} tab={selected} initialCreate={addSupplier} />}
    </div>
  );
}

import { useLocation } from 'react-router-dom';
import { FiCreditCard, FiExternalLink, FiFolder, FiGrid, FiInbox, FiList, FiPackage, FiUsers } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import useNotifications from '../hooks/useNotifications';
import OperationalLayout, { OperationalNavLink } from './OperationalLayout';

const root = '/supplier-dashboard';
const sections = [
  ['Overview', [['', 'Dashboard', FiGrid]]],
  ['Supplier Network', [['suppliers', 'Suppliers', FiUsers], ['categories', 'Categories', FiFolder], ['products', 'Products', FiPackage]]],
  ['Procurement', [['requests', 'Procurement Requests', FiList], ['receiving', 'Warehouse Receiving', FiInbox]]],
  ['Finance', [['payments', 'Supplier Payments', FiCreditCard]]],
];

export default function SupplierDashboardLayout() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { unreadCount } = useNotifications({ limit: 1 });
  const route = pathname.split('/')[2] || '';
  const page = route === 'settings' ? 'Settings' : sections.flatMap(([, items]) => items).find(([key]) => key === route)?.[1];

  return <OperationalLayout className="op-supplier" workspace="Supplier Dashboard" accountLabel="Super Admin"
    accountDetail={user?.email} sidebarId="supplier-dashboard-sidebar"
    home={root} page={page || 'Dashboard'} user={user} profileTo="/super-admin/settings?tab=profile" profileLabel="My Profile"
    settingsTo={root + '/settings'} notificationsTo="/super-admin/notifications" unreadCount={unreadCount}
    renderNavigation={(showLabels, close) => <>
      {sections.map(([heading, links]) => <section className="op-nav-group" key={heading} aria-label={heading}>
        {showLabels && <p className="op-nav-caption">{heading}</p>}
        {links.map(([key, label, Icon]) => <OperationalNavLink key={key} to={key ? root + '/' + key : root}
          label={label} icon={Icon} active={route === key} showLabels={showLabels} close={close} />)}
      </section>)}
      <OperationalNavLink to="/super-admin/dashboard" icon={FiExternalLink} label="Open Super Admin Dashboard"
        className="op-nav-workspace" showLabels={showLabels} close={close} />
    </>} />;
}

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  FiBarChart2, FiBriefcase, FiChevronDown, FiCreditCard, FiFileText, FiGrid,
  FiMonitor, FiPackage, FiRotateCcw, FiShare2, FiTag, FiTool, FiTrash2, FiUserCheck,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import useNotifications from '../hooks/useNotifications';
import OperationalLayout, { OperationalNavLink } from './OperationalLayout';

const root = '/super-admin/';
const groups = [
  { label: 'Overview', items: [['dashboard', 'Dashboard', FiGrid]] },
  { label: 'Management', items: [
    ['user-management', 'User Management', FiUserCheck],
    ['brands', 'Brand Management', FiTag],
    ['catalog/products', 'Products', FiPackage],
    ['orders', 'Orders', FiPackage, [['returns', 'Returns', FiRotateCcw]]],
    ['supplier-allocation', 'Supplier Allocation', FiShare2],
    ['payments', 'Payments', FiCreditCard],
  ] },
  { label: 'Business', items: [
    ['analytics', 'Reports & Analytics', FiBarChart2],
    ['company-documents', 'Company Documents', FiFileText],
  ] },
];
const administration = [
  ['platform', 'Platform Monitoring', FiMonitor],
  ['delete-requests', 'Delete Requests', FiTrash2],
  ['system-settings', 'System Settings', FiTool],
];

function WorkspaceNavigation({ pathname, showLabels, close, canOpenSuppliers }) {
  const matches = (route) => pathname === root + route || pathname.startsWith(root + route + '/');
  const adminActive = administration.some(([route]) => matches(route));
  const ordersActive = matches('orders') || matches('returns');
  const [adminOpen, setAdminOpen] = useState(adminActive);
  const [ordersOpen, setOrdersOpen] = useState(ordersActive);

  useEffect(() => {
    if (adminActive) setAdminOpen(true);
    if (ordersActive) setOrdersOpen(true);
  }, [adminActive, ordersActive]);

  function item([route, label, Icon, children]) {
    const active = matches(route) || (route === 'user-management' && matches('staff-onboarding'));
    return (
      <div key={route}>
        <div className="op-nav-line">
          <OperationalNavLink to={root + route} label={label} icon={Icon} showLabels={showLabels} close={close} active={active} />
          {children && showLabels && <button type="button" title="Order sections" className="op-nav-toggle"
            aria-label="Order sections" aria-expanded={ordersOpen} aria-controls={ordersOpen ? 'sa-order-sections' : undefined}
            onClick={() => setOrdersOpen(!ordersOpen)}><FiChevronDown aria-hidden="true" /></button>}
        </div>
        {children && (ordersOpen || !showLabels) && <div id="sa-order-sections" className={showLabels ? 'op-nav-subgroup' : ''}>
          {children.map(item)}
        </div>}
      </div>
    );
  }

  return (
    <>
      {groups.map(({ label, items }) => (
        <div className="op-nav-group" key={label}>
          {showLabels && <p className="op-nav-caption">{label}</p>}
          {items.map(item)}
        </div>
      ))}
      <div className="op-nav-group">
        {showLabels && <button className="op-nav-caption op-nav-caption-button" type="button"
          aria-expanded={adminOpen} aria-controls={adminOpen ? 'sa-administration' : undefined} onClick={() => setAdminOpen(!adminOpen)}>
          Administration <FiChevronDown aria-hidden="true" />
        </button>}
        {(adminOpen || !showLabels) && <div id="sa-administration">{administration.map(item)}</div>}
      </div>
      {canOpenSuppliers && (
        <OperationalNavLink to="/supplier-dashboard" label="Open Supplier Dashboard" icon={FiBriefcase}
          showLabels={showLabels} close={close} className="op-nav-workspace" />
      )}
    </>
  );
}

export default function SuperAdminLayout() {
  const { pathname, search } = useLocation();
  const { user, isAuthenticated, role } = useAuth();
  const { unreadCount } = useNotifications({ limit: 1 });
  const [route, subroute] = pathname.slice(root.length).split('/');
  const navItems = groups.flatMap(({ items }) => items).concat(administration);
  const page = route === 'settings' && new URLSearchParams(search).get('tab') === 'profile' ? 'Profile'
    : navItems.find(([key]) => key === route)?.[1] || ({
      returns: 'Returns', notifications: 'Notifications', settings: 'Settings', suppliers: 'Suppliers',
      catalog: ({ products: 'Products', categories: 'Categories', discounts: 'Discounts' })[subroute],
      procurement: 'Procurement', 'delivery-assignment': 'Delivery Partners',
    })[route] || 'Dashboard';

  return <OperationalLayout workspace="Super Admin" sidebarId="super-admin-sidebar" home={root + 'dashboard'} page={page}
    user={user} profileTo={root + 'settings?tab=profile'} profileLabel="My Profile"
    settingsTo={root + 'settings'} settingsLabel="Personal Settings" notificationsTo={root + 'notifications'} unreadCount={unreadCount}
    renderNavigation={(showLabels, close) => <WorkspaceNavigation pathname={pathname} showLabels={showLabels} close={close}
      canOpenSuppliers={isAuthenticated && role === 'super-admin'} />} />;
}

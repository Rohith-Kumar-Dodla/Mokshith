import { useLocation } from 'react-router-dom';
import { FiGrid, FiPackage, FiFileText, FiDollarSign, FiUser } from 'react-icons/fi';
import NotificationDrawer from '../components/delivery/NotificationDrawer';
import useDelivery from '../hooks/useDelivery';
import OperationalLayout from './OperationalLayout';

const root = '/delivery/';
const groups = [
  ['Overview', [[root + 'dashboard', 'Home', FiGrid]]],
  ['Operations', [[root + 'assigned-orders', 'Deliveries', FiPackage, [root + 'deliveries']], [root + 'history', 'History', FiFileText]]],
  ['Finance', [[root + 'earnings', 'Earnings', FiDollarSign]]],
  ['Account', [[root + 'profile', 'Profile & Settings', FiUser, [root + 'settings']]]],
];

export default function DeliveryLayout() {
  const { pathname } = useLocation();
  const { profile, notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useDelivery();
  const route = pathname.split('/')[2] || 'dashboard';
  const page = ({ 'order-details': 'Delivery details', 'assigned-orders': 'Deliveries',
    deliveries: 'Deliveries', performance: 'Performance', dashboard: 'Home', settings: 'Profile & Settings' })[route]
    || groups.flatMap(([, items]) => items).find(([to]) => to === root + route)?.[1] || 'Home';

  return <OperationalLayout workspace="Delivery Portal" accountLabel="Delivery Partner" sidebarId="delivery-sidebar"
    className="op-delivery" home={root + 'dashboard'} page={page} groups={groups} user={profile}
    profileTo={root + 'profile'} settingsTo={root + 'settings'} unreadCount={unreadCount}
    renderNotificationDrawer={({ open, close, id }) => <NotificationDrawer id={id} isOpen={open} onClose={close}
      notifications={notifications} onMarkAsRead={markNotificationRead} onMarkAllAsRead={markAllNotificationsRead} />} />;
}

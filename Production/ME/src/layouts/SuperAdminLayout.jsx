import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { FiGrid, FiMonitor, FiPackage, FiBarChart2, FiSettings, FiMenu, FiX, FiBell, FiUserCheck, FiUserPlus, FiTool, FiShare2, FiCreditCard, FiFileText, FiRotateCcw, FiTrash2 } from 'react-icons/fi';
import NotificationDrawer from '../components/superadmin/NotificationDrawer';
import PortalSidebar from '../components/common/PortalSidebar';
import { useAuth } from '../context/AuthContext';
import { useLogoutConfirm } from '../hooks/useLogoutConfirm';
import { useMobileSidebar } from '../hooks/useMobileSidebar';
import useNotifications from '../hooks/useNotifications';

const SuperAdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const { requestLogout, LogoutConfirmDialog } = useLogoutConfirm();
  const { mobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useMobileSidebar();
  const { notifications, unreadCount, loading: notificationsLoading, error: notificationsError, refreshNotifications, markAsRead, markAllAsRead } = useNotifications();

  const menuItems = [
    { path: '/super-admin/dashboard', icon: FiGrid, label: 'Dashboard' },
    { path: '/super-admin/platform', icon: FiMonitor, label: 'Platform Monitoring' },
    { path: '/super-admin/user-management', icon: FiUserCheck, label: 'User Management' },
    { path: '/super-admin/staff-onboarding', icon: FiUserPlus, label: 'Staff Onboarding' },
    { path: '/super-admin/other-roles', icon: FiUserPlus, label: 'Other Roles' },
    { path: '/super-admin/orders', icon: FiPackage, label: 'Orders' },
    { path: '/super-admin/returns', icon: FiRotateCcw, label: 'Returns' },
    { path: '/super-admin/supplier-allocation', icon: FiShare2, label: 'Supplier Allocation' },
    { path: '/super-admin/payments', icon: FiCreditCard, label: 'Payments' },
    { path: '/super-admin/company-documents', icon: FiFileText, label: 'Company Documents' },
    { path: '/super-admin/delete-requests', icon: FiTrash2, label: 'Delete Requests' },
    { path: '/super-admin/notifications', icon: FiBell, label: 'Notifications' },
    { path: '/super-admin/analytics', icon: FiBarChart2, label: 'Report Analysis' },
    { path: '/super-admin/system-settings', icon: FiTool, label: 'System Settings' },
    { path: '/super-admin/settings', icon: FiSettings, label: 'Settings' },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };
  const displayName = user?.name || 'Super Admin';
  const displayEmail = user?.email || 'superadmin@mokshith.com';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <PortalSidebar
        id="super-admin-sidebar"
        menuItems={menuItems}
        brandSubtitle="Platform"
        sidebarOpen={sidebarOpen}
        mobileMenuOpen={mobileMenuOpen}
        onMobileClose={closeMobileMenu}
        onLogoutClick={requestLogout}
        isActive={isActive}
      />

      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`}>
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30 pt-[env(safe-area-inset-top,0px)]">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              <button
                type="button"
                onClick={toggleMobileMenu}
                className="lg:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Open menu"
                aria-hidden={mobileMenuOpen || undefined}
                tabIndex={mobileMenuOpen ? -1 : undefined}
                aria-expanded={mobileMenuOpen}
                aria-controls="super-admin-sidebar"
              >
                {mobileMenuOpen ? <FiX size={20} className="text-gray-600" /> : <FiMenu size={20} className="text-gray-600" />}
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden lg:flex p-2 hover:bg-gray-100 rounded-lg transition-colors min-h-[44px] min-w-[44px] items-center justify-center"
                aria-label="Toggle sidebar"
              >
                <FiMenu size={20} className="text-gray-600" />
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
              <button
                type="button"
                onClick={() => setNotificationOpen(true)}
                className="relative p-2 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
                aria-label="Notifications"
              >
                <FiBell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-3 p-2 min-h-[44px]" aria-label="Signed in user">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {initials}
                </div>
                <div className="hidden md:block text-left min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{displayName}</p>
                  <p className="text-xs text-gray-500 truncate">{displayEmail}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 min-w-0 overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      <NotificationDrawer
        isOpen={notificationOpen}
        onClose={() => setNotificationOpen(false)}
        notifications={notifications}
        loading={notificationsLoading}
        error={notificationsError}
        onRetry={refreshNotifications}
        onMarkRead={markAsRead}
        onMarkAllRead={markAllAsRead}
      />

      <LogoutConfirmDialog />
    </div>
  );
};

export default SuperAdminLayout;

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiX, FiCheck, FiShoppingCart, FiTruck, FiPackage, FiTag } from 'react-icons/fi';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { vendorNotificationDestination } from '../../utils/vendorNotifications';

const NotificationDrawer = ({ isOpen, onClose, notifications = [], unreadCount = 0, markAsRead, markAllAsRead }) => {
  const drawerRef = useFocusTrap(isOpen);
  const close = useRef(onClose);
  close.current = onClose;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function mark(id) {
    if (busy) return;
    setBusy(true);
    setError('');
    try { if (id) await markAsRead(id); else await markAllAsRead(); }
    catch { setError('Unable to update notifications.'); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    if (!isOpen) return undefined;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const escape = (event) => { if (event.key === 'Escape') close.current(); };
    document.addEventListener('keydown', escape);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', escape);
    };
  }, [isOpen]);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'order_confirmed':
        return <FiCheck className="w-5 h-5" />;
      case 'order_shipped':
        return <FiTruck className="w-5 h-5" />;
      case 'order_delivered':
        return <FiPackage className="w-5 h-5" />;
      case 'new_product':
        return <FiShoppingCart className="w-5 h-5" />;
      case 'offer':
        return <FiTag className="w-5 h-5" />;
      default:
        return <FiBell className="w-5 h-5" />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'order_confirmed':
        return 'bg-green-100 text-green-600';
      case 'order_shipped':
        return 'bg-blue-100 text-blue-600';
      case 'order_delivered':
        return 'bg-green-100 text-green-600';
      case 'new_product':
        return 'bg-purple-100 text-purple-600';
      case 'offer':
        return 'bg-orange-100 text-orange-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div
        ref={drawerRef}
        role="dialog" aria-modal="true" aria-labelledby="vendor-notification-title"
        className="fixed top-0 right-0 flex h-[100dvh] w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl z-50"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="relative">
              <FiBell className="w-6 h-6 text-gray-700" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </div>
            <h2 id="vendor-notification-title" className="text-lg font-semibold text-gray-900">Notifications</h2>
          </div>
          <button
            type="button" aria-label="Close notifications"
            onClick={onClose}
            className="vc-icon"
          >
            <FiX className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Notifications List */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <FiBell className="w-12 h-12 mb-3" />
              <p>No notifications</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => {
                const destination = vendorNotificationDestination(notification.actionUrl);
                return (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 transition-colors ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getNotificationColor(notification.type)}`}>
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-medium text-gray-900 text-sm">{notification.title}</p>
                        {!notification.read && (
                          <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                      <p className="text-xs text-gray-400">{notification.time}</p>
                      <div className="vc-post-actions">
                        {destination && <Link className="vc-link" to={destination} onClick={onClose}>Open update</Link>}
                        {!notification.read && markAsRead && <button type="button" className="vc-link" disabled={busy} onClick={() => mark(notification.id)}>Mark as read</button>}
                      </div>
                    </div>
                  </div>
                </div>
              ); })}
            </div>
          )}
        </div>

        {/* Footer */}
        {markAllAsRead && <div className="p-4 border-t border-gray-200">
          {error && <p role="alert">{error}</p>}
          <div className="vc-post-actions">
            <Link className="vc-button" to="/vendor/notifications" onClick={onClose}>View all notifications</Link>
            {unreadCount > 0 && <button className="vc-link" type="button" disabled={busy} onClick={() => mark()}>Mark All as Read</button>}
          </div>
        </div>}
      </div>
    </>
  );
};

export default NotificationDrawer;

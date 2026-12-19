import React, { useEffect, useRef } from 'react';
import { FiBell, FiX, FiCheck, FiTruck, FiDollarSign, FiAward, FiMapPin, FiAlertCircle } from 'react-icons/fi';
import { useFocusTrap } from '../../hooks/useFocusTrap';

const NotificationDrawer = ({ id, isOpen, onClose, notifications, onMarkAsRead, onMarkAllAsRead }) => {
  const drawer = useFocusTrap(isOpen);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => { if (event.key === 'Escape') close.current(); };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'new_delivery':
        return <FiTruck className="text-blue-500" size={16} />;
      case 'delivery_completed':
        return <FiCheck className="text-green-500" size={16} />;
      case 'bonus_earned':
        return <FiDollarSign className="text-yellow-500" size={16} />;
      case 'performance_milestone':
        return <FiAward className="text-purple-500" size={16} />;
      case 'area_update':
        return <FiMapPin className="text-orange-500" size={16} />;
      case 'delivery_failed':
        return <FiAlertCircle className="text-red-500" size={16} />;
      default:
        return <FiBell className="text-gray-500" size={16} />;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="op-notice-backdrop fixed inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div ref={drawer} id={id} className="op-notice-drawer fixed right-0 top-0 w-full max-w-md bg-white" role="dialog" aria-modal="true" aria-labelledby="delivery-notifications-title">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
            <div className="flex items-center gap-2 sm:gap-3">
              <FiBell className="w-5 h-5 text-gray-700 flex-shrink-0" />
              <h2 id="delivery-notifications-title" className="text-lg sm:text-xl font-bold text-gray-900">Notifications</h2>
            </div>
            <button type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="op-icon-button"
            >
              <FiX className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <FiBell className="w-9 h-9 mb-3 sm:mb-4 text-gray-300" />
                <p className="text-sm sm:text-base">No notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => !notification.read && onMarkAsRead?.(notification.id)}
                    className={`p-3 sm:p-4 hover:bg-gray-50 transition-colors ${
                      !notification.read ? 'bg-blue-50' : ''
                    } w-full text-left`}
                  >
                    <div className="flex items-start gap-2 sm:gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="min-w-0 flex-1 break-words">
                        <div className="flex items-start justify-between mb-1">
                          <p className="font-semibold text-gray-900 text-xs sm:text-sm">
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5 sm:mt-2" />
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 mb-1.5 sm:mb-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400">{notification.time}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 sm:p-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => onMarkAllAsRead?.()}
              disabled={!notifications.some((notification) => !notification.read)}
              className="sa-action w-full"
            >
              Mark all as read
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotificationDrawer;

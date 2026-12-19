import { useEffect, useId, useRef, useState } from 'react';
import { FiBell, FiX, FiCheck } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

export default function NotificationDrawer({ isOpen, onClose, notifications, unreadCount, loading, error, onRetry, onMarkRead, onMarkAllRead }) {
  const drawerRef = useFocusTrap(isOpen);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const titleId = useId();
  const navigate = useNavigate();
  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState('');
  const inFlight = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event) => { if (event.key === 'Escape') closeRef.current(); };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  async function update(action, destination) {
    if (inFlight.current) return;
    inFlight.current = true;
    setUpdating(true);
    setActionError('');
    try {
      await action?.();
      if (destination) {
        navigate(destination);
        onClose();
      } else if (drawerRef.current?.contains(document.activeElement) === false) {
        drawerRef.current.querySelector('button')?.focus();
      }
    } catch (err) {
      setActionError(getUserFacingErrorMessage(err, 'Unable to update notifications.'));
    } finally {
      setUpdating(false);
      inFlight.current = false;
    }
  }

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/35" onClick={onClose} aria-hidden="true" />
      <div ref={drawerRef} role="dialog" aria-modal="true" aria-labelledby={titleId}
        className="absolute right-0 top-0 flex h-[100dvh] w-full flex-col bg-white shadow-2xl sm:max-w-md">
        <div className="flex items-center justify-between border-b border-slate-200 p-4">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900">Notifications</h2>
          <button type="button" aria-label="Close notifications" onClick={onClose} className="sa-action">
            <FiX size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-slate-200 p-3">
          <button type="button" onClick={() => update(onMarkAllRead)} disabled={updating || unreadCount === 0} className="sa-action">Mark all as read</button>
          <Link className="sa-link" to="/super-admin/notifications" onClick={onClose}>View all notifications</Link>
        </div>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-3">
          {actionError && <p role="alert" className="sa-error">{actionError}</p>}
          {loading && <p role="status" className="sa-table-state">Loading notifications…</p>}
          {error && <div className="sa-error" role="alert">{error} <button type="button" onClick={onRetry} className="sa-action">Retry</button></div>}
          {!loading && !error && notifications.length === 0 && <p className="sa-table-state">No notifications yet.</p>}
          {notifications.map((item) => (
            <article key={item.id} className={`flex items-start gap-3 rounded-lg border p-3 ${item.read ? 'border-slate-200' : 'border-blue-200 bg-blue-50'}`}>
              <FiBell className="mt-1 shrink-0 text-blue-700" size={17} aria-hidden="true" />
              <div className="min-w-0 flex-1 break-words">
                {item.actionUrl ? <button type="button" disabled={updating} className="sa-link !justify-start text-left"
                  onClick={() => update(item.read ? null : () => onMarkRead?.(item.id), item.actionUrl)}>
                  {item.title}
                </button> : <h3 className="text-sm font-semibold">{item.title}</h3>}
                <p className="mt-1 text-sm text-slate-700">{item.message}</p>
                <p className="mt-1 text-xs text-slate-600">{[item.category, item.time].filter(Boolean).join(' · ')}</p>
              </div>
              {!item.read && <button type="button" aria-label={`Mark ${item.title} as read`} disabled={updating}
                onClick={() => update(() => onMarkRead?.(item.id))} className="sa-action shrink-0">
                <FiCheck aria-hidden="true" />
              </button>}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

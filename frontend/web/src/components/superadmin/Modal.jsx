import React, { useEffect, useId, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { useFocusTrap } from '../../hooks/useFocusTrap';

const Modal = ({ isOpen, onClose, title, children, size = 'md', variant, presentation }) => {
  const titleId = useId();
  const management = variant === 'management';
  const dialogRef = useFocusTrap(isOpen && management);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') closeRef.current();
    };
    if (management) document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, management]);

  if (!isOpen) return null;

  return (
    <div className={`dd-dialog-wrap fixed inset-0 items-center justify-center ${management ? 'z-[60] flex p-3 sm:p-4' : 'z-50 sm:flex p-4'}`}>
      <div className={`absolute inset-0 bg-black/50 ${management ? '' : 'backdrop-blur-sm'}`} onClick={onClose} aria-hidden="true" />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} data-size={size} data-presentation={presentation} className={`dd-dialog relative bg-white shadow-2xl w-full ${sizeClasses[size]} overflow-y-auto ${management ? 'rounded-xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90dvh] overscroll-contain' : 'sm:rounded-2xl rounded-none sm:max-h-[90vh] max-h-[100vh]'}`}>
        <div className="dd-dialog-top flex items-center justify-between p-4 sm:p-6 border-b border-gray-100">
          <h2 id={titleId} className="text-lg sm:text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            type="button"
            aria-label="Close dialog"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors min-h-[44px] min-w-[44px]"
          >
            <FiX size={20} className="text-gray-500" />
          </button>
        </div>
        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
};

export default Modal;

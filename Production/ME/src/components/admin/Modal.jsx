import React, { useEffect, useId, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { useFocusTrap } from '../../hooks/useFocusTrap';

const sizeClasses = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' };

const Modal = ({ isOpen, onClose, title, children, size = 'md', presentation }) => {
  const titleId = useId();
  const dialog = useFocusTrap(isOpen);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => { if (event.key === 'Escape' && !event.defaultPrevented) close.current(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <div className="dd-dialog-wrap fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} data-presentation={presentation}
        className={`dd-dialog relative bg-white rounded-xl shadow-2xl w-full ${sizeClasses[size]} max-h-[calc(100dvh-1.5rem)] sm:max-h-[85dvh] overflow-hidden flex flex-col`}>
        <div className="dd-dialog-top flex items-center justify-between gap-3 px-4 py-3 sm:px-6 border-b border-gray-200">
          <h2 id={titleId} className="text-base sm:text-xl font-bold text-gray-900">{title}</h2>
          <button type="button" aria-label={`Close ${title}`} onClick={onClose}
            className="grid min-h-11 min-w-11 place-items-center rounded-lg text-gray-600 hover:bg-gray-100">
            <FiX size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
};

export default Modal;

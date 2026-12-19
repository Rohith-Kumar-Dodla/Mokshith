import { useEffect, useId, useRef } from 'react';
import { FiX } from 'react-icons/fi';

export default function CommerceDialog({ title, onClose, children, variant = '' }) {
  const dialog = useRef(null);
  const id = useId();

  useEffect(() => {
    const node = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    node.showModal?.();
    document.body.style.overflow = 'hidden';
    return () => {
      node.close?.();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  return <dialog ref={dialog} className={'vc-dialog ' + variant} aria-labelledby={id}
    onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="vc-dialog-body">
      <div className="vc-dialog-heading"><h2 id={id}>{title}</h2>
        <button type="button" className="vc-icon" aria-label={'Close ' + title.toLowerCase()} onClick={onClose}><FiX /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

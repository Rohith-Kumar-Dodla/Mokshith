import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Reusable password input with a visibility toggle button.
// Keeps input controlled by parent via value/onChange and preserves name, validation, and other props.
export default function PasswordInput({
  name,
  value,
  onChange,
  placeholder,
  className = '',
  id,
  required,
  autoFocus,
  visibilityLabel = 'password',
  ...rest
}) {
  const [visible, setVisible] = useState(false);

  const toggle = () => setVisible((v) => !v);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${className} pr-12`}
        required={required}
        autoFocus={autoFocus}
        {...rest}
      />

      <button
        type="button"
        onClick={toggle}
        aria-label={(visible ? 'Hide ' : 'Show ') + visibilityLabel}
        title={(visible ? 'Hide ' : 'Show ') + visibilityLabel}
        className="absolute right-2 top-1/2 grid min-h-8 min-w-8 -translate-y-1/2 place-items-center rounded text-gray-500 hover:text-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}


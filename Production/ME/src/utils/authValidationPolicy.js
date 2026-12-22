/**
 * Mirrors backend AUTH_STRICT_MODE for client-side validation messages.
 * Both applications default to strict unless explicitly configured otherwise.
 */
export const isAuthStrictMode = () => {
  if (import.meta.env.MODE === 'production') return true;
  if (['true', '1'].includes(import.meta.env.VITE_AUTH_STRICT_MODE)) {
    return true;
  }
  if (import.meta.env.VITE_AUTH_STRICT_MODE === 'false') {
    return false;
  }
  return !import.meta.env.VITE_AUTH_STRICT_MODE;
};

export const getPasswordMinLength = () => (isAuthStrictMode() ? 12 : 6);

const hasSymbol = password => /[!@#$%^&*()_+=[\]{};':"\\|,.<>/?-]/.test(password);

export const getPasswordRequirementsText = () =>
  isAuthStrictMode()
    ? 'Password must be at least 12 characters with uppercase, lowercase, numbers and symbols'
    : 'Password must be at least 6 characters';

export const validatePasswordLength = (password) => {
  const minLength = getPasswordMinLength();
  if (!password) {
    return 'Password is required';
  }
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters`;
  }
  if (new TextEncoder().encode(password).length > 72) return 'Password must be 72 bytes or fewer.';
  if (isAuthStrictMode() && !(/[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) && hasSymbol(password))) {
    return 'Use uppercase and lowercase letters, a number and a symbol.';
  }
  return null;
};

export const getPasswordStrength = password => {
  const score = Number(password.length >= 12) + Number(password.length >= 16) + Number(/[A-Z]/.test(password) && /[a-z]/.test(password)) + Number(/\d/.test(password) && hasSymbol(password));
  return { score, label: ['Weak', 'Weak', 'Fair', 'Good', 'Strong'][score] };
};

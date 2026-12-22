import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import settingsService from '../services/settingsService';

const AppearanceContext = createContext(null);

export function useAppearance() {
  return useContext(AppearanceContext);
}

export function AppearanceProvider({ children }) {
  const { user, role } = useAuth();
  const accountId = role === 'vendor' || role === 'delivery' ? user?._id ?? user?.id : undefined;
  const [saved, setSaved] = useState(null);
  const [preview, setPreview] = useState(null);
  const activeAccount = useRef(accountId);
  const commitRevision = useRef(0);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const change = event => setSystemDark(event.matches);
    media?.addEventListener('change', change);
    return () => media?.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    if (!accountId) return undefined;
    let current = true;
    const revision = commitRevision.current;
    settingsService.getSettings().then(response => {
      const theme = (response?.data ?? response)?.preferences?.theme ?? 'light';
      if (current && revision === commitRevision.current) setSaved({ accountId, theme });
    }).catch(() => { /* Keep the current appearance when settings are unavailable. */ });
    return () => { current = false; };
  }, [accountId]);

  useLayoutEffect(() => { activeAccount.current = accountId; }, [accountId]);

  const previewTheme = useCallback(theme => {
    if (activeAccount.current === accountId) setPreview(theme ? { accountId, theme } : null);
  }, [accountId]);
  const commitTheme = useCallback(theme => {
    if (activeAccount.current !== accountId) return;
    if (accountId && theme) {
      commitRevision.current += 1;
      setSaved({ accountId, theme });
    }
    setPreview(null);
  }, [accountId]);

  const preference = (preview?.accountId === accountId ? preview?.theme : undefined)
    ?? (saved?.accountId === accountId ? saved?.theme : undefined) ?? 'light';
  const theme = preference === 'dark' || (preference === 'system' && systemDark) ? 'dark' : 'light';

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => { delete document.documentElement.dataset.theme; };
  }, [theme]);

  return <AppearanceContext.Provider value={{ previewTheme, commitTheme }}>{children}</AppearanceContext.Provider>;
}

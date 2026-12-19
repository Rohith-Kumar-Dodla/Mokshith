import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getDashboardRoute } from '../../utils/roleMap';

const Access = createContext(null);
const login = { to: '/login', state: { fromStorefront: true } };

function entryDestination(dashboard, canOrder, to) {
  if (!dashboard) return login;
  return { to: canOrder && to ? to : dashboard };
}

export function StorefrontAccess({ children }) {
  const { isAuthenticated, role, loading } = useAuth();
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const [pending, setPending] = useState(null);
  const hadSession = useRef(false);
  const canOrder = isAuthenticated && role === 'vendor';
  const dashboard = isAuthenticated ? getDashboardRoute(role) : null;

  function destination(to) {
    return entryDestination(dashboard, canOrder, to);
  }

  function enter(to) {
    if (loading) {
      setPending({ to });
      return;
    }
    const target = destination(to);
    navigate(target.to, { state: target.state, replace: target.to === pathname + search + hash });
  }

  useEffect(() => {
    if (loading) return;
    if (pending) {
      setPending(null);
      const target = entryDestination(dashboard, canOrder, pending.to);
      navigate(target.to, { state: target.state });
    } else if (hadSession.current && !dashboard) {
      navigate(login.to, { state: login.state, replace: true });
    }
    hadSession.current = Boolean(dashboard);
  }, [canOrder, dashboard, loading, navigate, pending]);

  return (
    <Access.Provider value={{ canOrder: !loading && canOrder, isAuthenticated, loading, destination, enter }}>
      {pending && <span className="sr-only" role="status">Checking your session.</span>}
      {children}
    </Access.Provider>
  );
}

export function useStorefrontAccess() {
  return useContext(Access);
}

export function EntryLink({ to, ...props }) {
  const { destination, enter, loading } = useStorefrontAccess();
  const target = loading ? { to: '' } : destination(to);

  return <Link {...props} {...target} onClick={loading ? (event) => {
    event.preventDefault();
    enter(to);
  } : undefined} />;
}

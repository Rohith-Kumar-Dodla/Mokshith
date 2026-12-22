export const BACKEND_TO_FRONTEND_ROLE = {
  SUPER_ADMIN: 'super-admin',
  ADMIN: 'admin',
  VENDOR: 'vendor',
  B2B_CUSTOMER: 'vendor',
  DELIVERY_PARTNER: 'delivery',
  SUPPLIER: 'supplier',
};

export const FRONTEND_TO_BACKEND_ROLE = {
  'super-admin': 'SUPER_ADMIN',
  admin: 'ADMIN',
  vendor: 'VENDOR',
  delivery: 'DELIVERY_PARTNER',
  supplier: 'SUPPLIER',
};

const DASHBOARD_ROUTES = {
  'super-admin': '/super-admin/dashboard',
  admin: '/admin/dashboard',
  vendor: '/vendor/dashboard',
  delivery: '/delivery/dashboard',
  supplier: '/supplier-dashboard/my',
};

export function mapBackendRoleToFrontend(backendRole) {
  return Object.hasOwn(BACKEND_TO_FRONTEND_ROLE, backendRole) ? BACKEND_TO_FRONTEND_ROLE[backendRole] : null;
}

export function mapFrontendRoleToBackend(frontendRole) {
  return Object.hasOwn(FRONTEND_TO_BACKEND_ROLE, frontendRole) ? FRONTEND_TO_BACKEND_ROLE[frontendRole] : null;
}

export function getDashboardRoute(frontendRole) {
  return Object.hasOwn(DASHBOARD_ROUTES, frontendRole) ? DASHBOARD_ROUTES[frontendRole] : '/';
}

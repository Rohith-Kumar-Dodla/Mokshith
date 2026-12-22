import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppearanceProvider } from './context/AppearanceContext';
import { MaintenanceProvider } from './context/MaintenanceContext';
import MaintenanceBanner from './components/common/MaintenanceBanner';
import ProtectedRoute from './routes/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

const PageLoader = () => (
  <div className="min-h-[40vh] flex items-center justify-center">
    <div className="animate-pulse text-sm text-gray-600">Loading...</div>
  </div>
);

function UserManagementRedirect({ tab, onboarding = false }) {
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  const requested = params.get('tab');
  params.set('tab', onboarding && ['admins', 'delivery', 'suppliers'].includes(requested) ? requested : tab);
  return <Navigate to={{ pathname: '/super-admin/user-management', search: params.toString(), hash }} replace />;
}

const Home = lazy(() => import('./pages/Home/Home'));
const Login = lazy(() => import('./pages/Auth/Login'));
const Register = lazy(() => import('./pages/Auth/Register'));
const ForgotPassword = lazy(() => import('./pages/Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/Auth/ResetPassword'));

const SuperAdminLayout = lazy(() => import('./layouts/SuperAdminLayout'));
const SuperAdminDashboard = lazy(() => import('./pages/SuperAdmin/Dashboard'));
const Platform = lazy(() => import('./pages/SuperAdmin/Platform'));
const UserManagement = lazy(() => import('./pages/SuperAdmin/UserManagement'));
const SuperAdminOrders = lazy(() => import('./pages/SuperAdmin/Orders'));
const SuperAdminReturns = lazy(() => import('./pages/SuperAdmin/Returns'));
const SuperAdminAllocation = lazy(() => import('./pages/SuperAdmin/Allocation'));
const SuperAdminAnalytics = lazy(() => import('./pages/SuperAdmin/Analytics'));
const SuperAdminSettings = lazy(() => import('./pages/SuperAdmin/Settings'));
const SystemSettings = lazy(() => import('./pages/SuperAdmin/SystemSettings'));
const BrandManagement = lazy(() => import('./pages/SuperAdmin/BrandManagement'));
const SuperAdminPayments = lazy(() => import('./pages/SuperAdmin/Payments'));
const CompanyDocuments = lazy(() => import('./pages/SuperAdmin/CompanyDocuments'));
const DeleteRequests = lazy(() => import('./pages/SuperAdmin/DeleteRequests'));
const SuperAdminNotifications = lazy(() => import('./pages/SuperAdmin/Notifications'));
const SuperAdminSuppliers = lazy(() => import('./pages/SuperAdmin/Suppliers'));
const SuperAdminSupplierComparison = lazy(() => import('./pages/SuperAdmin/SupplierComparison'));
const SuperAdminProcurementDemand = lazy(() => import('./pages/SuperAdmin/ProcurementDemand'));
const SuperAdminProcurementPlan = lazy(() => import('./pages/SuperAdmin/ProcurementPlan'));
const SuperAdminPurchaseRequests = lazy(() => import('./pages/SuperAdmin/PurchaseRequests'));
const SuperAdminPurchaseRequestCreate = lazy(() => import('./pages/SuperAdmin/PurchaseRequestCreate'));
const SupplierDashboardLayout = lazy(() => import('./layouts/SupplierDashboardLayout'));
const SupplierDashboardHome = lazy(() => import('./pages/SupplierDashboard/Dashboard'));
const SupplierNetwork = lazy(() => import('./pages/SupplierDashboard/Suppliers'));
const SupplierDetails = lazy(() => import('./pages/SupplierDashboard/SupplierDetails'));
const SupplierNetworkCategories = lazy(() => import('./pages/SupplierDashboard/Categories'));
const SupplierNetworkProducts = lazy(() => import('./pages/SupplierDashboard/Products'));
const SupplierWorkspace = lazy(() => import('./pages/SupplierDashboard/Workspace'));
const SupplierDashboardSettings = lazy(() => import('./pages/SupplierDashboard/Settings'));
const SupplierOperations = lazy(() => import('./pages/SupplierDashboard/Operations'));
const SupplierProductDetails = lazy(() => import('./pages/SupplierDashboard/ProductDetails'));

const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard'));
const ReturnsPage = lazy(() => import('./pages/Vendor/Returns'));
const Categories = lazy(() => import('./pages/Admin/Categories'));
const AdminCatalogue = lazy(() => import('./pages/Admin/Catalogue'));
const ProductManagement = lazy(() => import('./pages/Admin/ProductManagement'));
const AdminDiscounts = lazy(() => import('./pages/Admin/Discounts'));
const AdminNotifications = lazy(() => import('./pages/Admin/Notifications'));

const AdminVendors = lazy(() => import('./pages/Admin/Vendors'));
const AdminOrders = lazy(() => import('./pages/Admin/Orders'));
const DeliveryAssignment = lazy(() => import('./pages/Admin/DeliveryAssignment'));
const Reports = lazy(() => import('./pages/Admin/Reports'));
const AdminAnalytics = lazy(() => import('./pages/Admin/Analytics'));
const AdminSettings = lazy(() => import('./pages/Admin/Settings'));


const VendorLayout = lazy(() => import('./layouts/VendorLayout'));
const VendorDashboard = lazy(() => import('./pages/Vendor/Dashboard'));
const VendorProducts = lazy(() => import('./pages/Vendor/Products'));
const ProductDetails = lazy(() => import('./pages/Vendor/ProductDetails'));
const VendorCategories = lazy(() => import('./pages/Vendor/Categories'));
const VendorCart = lazy(() => import('./pages/Vendor/Cart'));
const VendorCheckout = lazy(() => import('./pages/Vendor/Checkout'));
const VendorOrderSuccess = lazy(() => import('./pages/Vendor/OrderSuccess'));
const BankTransferPayment = lazy(() => import('./pages/Vendor/BankTransferPayment'));
const VendorOrders = lazy(() => import('./pages/Vendor/Orders'));
const VendorOrderDetails = lazy(() => import('./pages/Vendor/OrderDetails'));
const VendorInvoices = lazy(() => import('./pages/Vendor/Invoices'));
const VendorInvoiceDetails = lazy(() => import('./pages/Vendor/InvoiceDetails'));
const VendorWishlist = lazy(() => import('./pages/Vendor/Wishlist'));
const VendorProfile = lazy(() => import('./pages/Vendor/Profile'));
const VendorSettings = lazy(() => import('./pages/Vendor/Settings'));
const VendorSupport = lazy(() => import('./pages/Vendor/Support'));
const VendorNotifications = lazy(() => import('./pages/Vendor/Notifications'));
const AdminSupport = lazy(() => import('./pages/Admin/Support'));

const DeliveryLayout = lazy(() => import('./layouts/DeliveryLayout'));
const DeliveryDashboard = lazy(() => import('./pages/DeliveryPartner/Dashboard'));
const AssignedOrders = lazy(() => import('./pages/DeliveryPartner/AssignedOrders'));
const OrderDetails = lazy(() => import('./pages/DeliveryPartner/OrderDetails'));
const DeliveryHistory = lazy(() => import('./pages/DeliveryPartner/History'));
const DeliveryEarnings = lazy(() => import('./pages/DeliveryPartner/Earnings'));
const DeliveryPerformance = lazy(() => import('./pages/DeliveryPartner/Performance'));
const DeliveryProfile = lazy(() => import('./pages/DeliveryPartner/Profile'));
const DeliverySettings = lazy(() => import('./pages/DeliveryPartner/Settings'));

function App() {
  return (
    <AuthProvider>
      <AppearanceProvider>
      <MaintenanceProvider>
      <Router>
        <ErrorBoundary>
          <MaintenanceBanner />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route path="/supplier-dashboard/my" element={<ProtectedRoute requiredRole="supplier"><SupplierWorkspace layout /></ProtectedRoute>}>
                <Route index element={<SupplierWorkspace />} />
              </Route>
              <Route path="/supplier-dashboard/*" element={<ProtectedRoute requiredRole="super-admin"><SupplierDashboardLayout /></ProtectedRoute>}>
                <Route index element={<SupplierDashboardHome />} />
                <Route path="suppliers" element={<SupplierNetwork />} />
                <Route path="suppliers/:supplierId" element={<SupplierDetails />} />
                <Route path="suppliers/:supplierId/categories" element={<SupplierDetails initialTab="categories" />} />
                <Route path="suppliers/:supplierId/products" element={<SupplierDetails initialTab="products" />} />
                <Route path="suppliers/:supplierId/categories/:categoryId" element={<SupplierDetails categoryProducts />} />
                <Route path="categories" element={<SupplierNetworkCategories />} />
                <Route path="categories/:categoryId" element={<SupplierNetworkCategories />} />
                <Route path="products" element={<SupplierNetworkProducts />} />
                <Route path="products/:productId" element={<SupplierProductDetails />} />
                <Route path="requests" element={<SupplierOperations key="requests" mode="requests" />} />
                <Route path="receiving" element={<SupplierOperations key="receiving" mode="receiving" />} />
                <Route path="payments" element={<SupplierOperations key="payments" mode="payments" />} />
                <Route path="settings" element={<SupplierDashboardSettings />} />
              </Route>

              <Route path="/super-admin/*" element={<ProtectedRoute requiredRole="super-admin"><SuperAdminLayout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/super-admin/dashboard" replace />} />
                <Route path="dashboard" element={<SuperAdminDashboard />} />
                <Route path="platform" element={<Platform />} />
                <Route path="catalog/products" element={<ProductManagement />} />
                <Route path="catalog/categories" element={<Categories canDelete />} />
                <Route path="catalog/discounts" element={<AdminDiscounts canDelete />} />
                <Route path="admin-approvals" element={<UserManagementRedirect tab="approvals" />} />
                <Route path="vendors" element={<UserManagementRedirect tab="vendors" />} />
                <Route path="delivery-partners" element={<UserManagementRedirect tab="delivery" />} />
                <Route path="user-management" element={<UserManagement />} />
                <Route path="staff-onboarding" element={<UserManagementRedirect tab="admins" onboarding />} />
                <Route path="other-roles" element={<UserManagementRedirect tab="other-roles" />} />
                <Route path="payments" element={<SuperAdminPayments />} />
                <Route path="company-documents" element={<CompanyDocuments />} />
                <Route path="delete-requests" element={<DeleteRequests />} />
                <Route path="notifications" element={<SuperAdminNotifications />} />
                <Route path="suppliers/comparison" element={<SuperAdminSupplierComparison />} />
                <Route path="suppliers" element={<SuperAdminSuppliers />} />
                <Route path="procurement/demand" element={<SuperAdminProcurementDemand />} />
                <Route path="procurement/plans" element={<SuperAdminProcurementPlan />} />
                <Route path="procurement/purchase-requests/new" element={<SuperAdminPurchaseRequestCreate />} />
                <Route path="procurement/purchase-requests/:id" element={<SuperAdminPurchaseRequests />} />
                <Route path="procurement/purchase-requests" element={<SuperAdminPurchaseRequests />} />
                <Route path="orders" element={<SuperAdminOrders />} />
                <Route path="returns" element={<SuperAdminReturns />} />
                <Route path="returns/:id" element={<SuperAdminReturns />} />
                <Route path="delivery-assignment" element={<DeliveryAssignment />} />
                <Route path="supplier-allocation" element={<SuperAdminAllocation />} />
                <Route path="payment-verifications" element={<Navigate to="/super-admin/payments?tab=customer" replace />} />
                <Route path="analytics" element={<SuperAdminAnalytics />} />
                <Route path="report-analysis" element={<Navigate to="/super-admin/analytics" replace />} />
                <Route path="settings" element={<SuperAdminSettings />} />
                <Route path="system-settings" element={<SystemSettings />} />
                <Route path="brands" element={<BrandManagement />} />
              </Route>

              <Route path="/admin/*" element={<ProtectedRoute requiredRole="admin"><AdminLayout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="categories" element={<Categories />} />
                <Route path="products" element={<ProductManagement />} />
                <Route path="inventory" element={<AdminCatalogue key="inventory" inventory />} />
                <Route path="discounts" element={<AdminDiscounts />} />
                <Route path="vendors" element={<AdminVendors />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="returns" element={<SuperAdminReturns />} />
                <Route path="returns/:id" element={<SuperAdminReturns />} />
                <Route path="supplier-allocation" element={<SuperAdminAllocation allocationOnly />} />
                <Route path="delivery-assignment" element={<DeliveryAssignment />} />
                <Route path="reports" element={<Reports />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="support" element={<AdminSupport />} />
                <Route path="notifications" element={<AdminNotifications />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="profile" element={<Navigate to="/admin/settings?tab=profile" replace />} />
              </Route>

              <Route path="/vendor/*" element={<ProtectedRoute requiredRole="vendor"><VendorLayout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/vendor/dashboard" replace />} />
                <Route path="dashboard" element={<VendorDashboard />} />
                <Route path="products" element={<VendorProducts />} />
                <Route path="products/:id" element={<ProductDetails />} />
                <Route path="categories" element={<VendorCategories />} />
                <Route path="cart" element={<VendorCart />} />
                <Route path="checkout" element={<VendorCheckout />} />
                <Route path="order-success" element={<VendorOrderSuccess />} />
                <Route path="orders/:id/payment" element={<BankTransferPayment />} />
                <Route path="orders" element={<VendorOrders />} />
                <Route path="orders/:id" element={<VendorOrderDetails />} />
                <Route path="returns" element={<ReturnsPage />} />
                <Route path="returns/:id" element={<ReturnsPage />} />
                <Route path="invoices" element={<VendorInvoices />} />
                <Route path="invoices/:orderId" element={<VendorInvoiceDetails />} />
                <Route path="wishlist" element={<VendorWishlist />} />
                <Route path="support" element={<VendorSupport />} />
                <Route path="notifications" element={<VendorNotifications />} />
                <Route path="profile" element={<VendorProfile />} />
                <Route path="settings" element={<VendorSettings />} />
              </Route>

              <Route path="/delivery/*" element={<ProtectedRoute requiredRole="delivery"><DeliveryLayout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/delivery/dashboard" replace />} />
                <Route path="dashboard" element={<DeliveryDashboard />} />
                <Route path="assigned-orders" element={<AssignedOrders />} />
                <Route path="deliveries" element={<AssignedOrders />} />
                <Route path="order-details/:id" element={<OrderDetails />} />
                <Route path="history" element={<DeliveryHistory />} />
                <Route path="earnings" element={<DeliveryEarnings />} />
                <Route path="performance" element={<DeliveryPerformance />} />
                <Route path="profile" element={<DeliveryProfile />} />
                <Route path="settings" element={<DeliverySettings />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </Router>
      </MaintenanceProvider>
      </AppearanceProvider>
    </AuthProvider>
  );
}

export default App;

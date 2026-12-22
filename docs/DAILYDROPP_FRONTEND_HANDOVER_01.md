# DailyDropp frontend handover, part 1

## Tracked workspace and source modules

The `frontend/web` hierarchy comes from Git at the audited checkout. Generated and local files are outside the tree, including `node_modules`, `dist`, coverage, Playwright reports/results, logs, and the local `.env`. Tracked deployment configuration files appear by path. Modules give exact symbol, dependency and call-site locators.

[Master handover](DAILYDROPP_FRONTEND_HANDOVER.md)

```text
.env.example
.env.production
.gitignore
Dockerfile
FRONTEND_DOCUMENTATION.md
README.md
index.html
nginx.conf
package.json
playwright-report-admin-authorization/
  index.html
playwright-report-admin-functional/
  index.html
playwright-report-admin-smoke/
  index.html
playwright-report-admin-validation/
  index.html
playwright-report-cart-authorization/
  index.html
playwright-report-cart-functional/
  index.html
playwright-report-cart-smoke/
  index.html
playwright-report-functional/
  index.html
playwright-report-inventory-authorization/
  index.html
playwright-report-inventory-functional/
  index.html
playwright-report-inventory-smoke/
  index.html
playwright-report-inventory-validation/
  index.html
playwright-report-logistics-authorization/
  index.html
playwright-report-logistics-functional/
  index.html
playwright-report-logistics-smoke/
  index.html
playwright-report-logistics-validation/
  index.html
playwright-report-notifications-authorization/
  index.html
playwright-report-notifications-functional/
  index.html
playwright-report-notifications-smoke/
  index.html
playwright-report-notifications-validation/
  index.html
playwright-report-orders-authorization/
  index.html
playwright-report-orders-functional/
  index.html
playwright-report-orders-smoke/
  index.html
playwright-report-orders-validation/
  index.html
playwright-report-payments-authorization/
  index.html
playwright-report-payments-functional/
  index.html
playwright-report-payments-smoke/
  index.html
playwright-report-payments-validation/
  index.html
playwright-report-superadmin-authorization/
  index.html
playwright-report-superadmin-functional/
  index.html
playwright-report-superadmin-smoke/
  index.html
playwright-report-superadmin-validation/
  index.html
playwright-report-validation/
  index.html
playwright-report-wishlist-authorization/
  index.html
playwright-report-wishlist-functional/
  index.html
playwright-report-wishlist-smoke/
  index.html
playwright-report-wishlist-validation/
  index.html
playwright.admin.authorization.config.ts
playwright.admin.functional.config.ts
playwright.admin.smoke.config.ts
playwright.admin.validation.config.ts
playwright.cart.authorization.config.ts
playwright.cart.functional.config.ts
playwright.cart.smoke.config.ts
playwright.cart.validation.config.ts
playwright.config.ts
playwright.functional.config.ts
playwright.inventory.authorization.config.ts
playwright.inventory.functional.config.ts
playwright.inventory.smoke.config.ts
playwright.inventory.validation.config.ts
playwright.logistics.authorization.config.ts
playwright.logistics.functional.config.ts
playwright.logistics.smoke.config.ts
playwright.logistics.validation.config.ts
playwright.notifications.authorization.config.ts
playwright.notifications.functional.config.ts
playwright.notifications.smoke.config.ts
playwright.notifications.validation.config.ts
playwright.orders.authorization.config.ts
playwright.orders.functional.config.ts
playwright.orders.smoke.config.ts
playwright.orders.validation.config.ts
playwright.payments.authorization.config.ts
playwright.payments.functional.config.ts
playwright.payments.smoke.config.ts
playwright.payments.validation.config.ts
playwright.smoke.config.ts
playwright.superadmin.authorization.config.ts
playwright.superadmin.functional.config.ts
playwright.superadmin.smoke.config.ts
playwright.superadmin.validation.config.ts
playwright.validation.config.ts
playwright.wishlist.authorization.config.ts
playwright.wishlist.functional.config.ts
playwright.wishlist.smoke.config.ts
playwright.wishlist.validation.config.ts
postcss.config.js
public/
  assets/
    app-store-badge.svg
    google-play-badge.svg
  robots.txt
scripts/
  fix-user-facing-parens.mjs
  migrate-remaining-errors.mjs
  migrate-user-facing-errors.mjs
src/
  App.jsx
  components/
    Button.jsx
    Card.jsx
    Footer.jsx
    Navbar.jsx
    admin/
      AdminOrderManagement.jsx
      BulkPricingEditor.jsx
      Card.jsx
      FilterDropdown.jsx
      Modal.jsx
      NotificationDrawer.jsx
      PageHeader.jsx
      ProcurementPanel.jsx
      SearchBar.jsx
      StatusBadge.jsx
      SupplierAllocationSummary.jsx
    common/
      ConfirmDialog.jsx
      ConfirmDialog.test.jsx
      ErrorBoundary.jsx
      ImageUpload.jsx
      ImageUpload.test.jsx
      MaintenanceBanner.jsx
      PasswordInput.jsx
      PortalSidebar.jsx
      PortalSidebar.test.jsx
      TableResponsive.jsx
    delivery/
      AnalyticsCard.jsx
      DeliveryCard.jsx
      DeliveryOfferCard.jsx
      DeliveryOfferCard.test.jsx
      EarningsCard.jsx
      FilterPanel.jsx
      MetricCard.jsx
      NotificationDrawer.jsx
      OrderDetailsCard.jsx
      PerformanceCard.jsx
      ProfileCard.jsx
      SearchBar.jsx
      StatusBadge.jsx
      TimelineTracker.jsx
    sections/
      BusinessFeatures.jsx
      MobileAppPromotion.jsx
      ProductCategories.jsx
      SocialProof.jsx
      WholesaleDeals.jsx
    settings/
      SettingsPage.jsx
      WarehouseOriginPanel.jsx
    superadmin/
      ActivityFeed.jsx
      DashboardCard.jsx
      DataTable.jsx
      FilterDropdown.jsx
      Modal.jsx
      NotificationDrawer.jsx
      NotificationDrawer.test.jsx
      PageHeader.jsx
      SearchBar.jsx
      StatusBadge.jsx
      SuperAdminOrderManagement.jsx
    vendor/
      AnalyticsCard.jsx
      BankTransferDetails.jsx
      BulkAddToCartModal.jsx
      BulkOfferPreview.jsx
      BulkPricingTable.jsx
      CartItem.jsx
      FilterPanel.jsx
      NotificationDrawer.jsx
      NotificationDrawer.test.jsx
      OrderCard.jsx
      OrderTimeline.jsx
      PageHeader.jsx
      PaymentProofForm.jsx
      ProductCard.jsx
      ProductCard.test.jsx
      SearchBar.jsx
      SearchBar.test.jsx
      StatsCard.jsx
      StatusBadge.jsx
      StatusBadge.test.jsx
      VendorAddressFields.jsx
      WishlistCard.jsx
  context/
    AuthContext.jsx
    AuthContext.test.jsx
    MaintenanceContext.jsx
  hooks/
    useBankTransfer.js
    useCart.js
    useCart.test.js
    useCategories.js
    useCheckout.js
    useCheckout.test.js
    useCredit.js
    useDebouncedValue.js
    useDelivery.js
    useDeliveryAssignment.js
    useFocusTrap.js
    useLogout.js
    useLogout.test.js
    useLogoutConfirm.jsx
    useLogoutConfirm.test.jsx
    useMobileSidebar.js
    useMobileSidebar.test.jsx
    useNotifications.js
    useOrderStatusSync.js
    useOrders.js
    useOrders.test.js
    useProductDetails.js
    useProductDetails.test.js
    useProductPricing.js
    useProductPricing.test.js
    useProducts.js
    useProducts.test.jsx
    useProfile.js
    useSettings.js
    useSettings.test.js
    useVendorAnalytics.js
    useViewport.js
    useWishlist.js
    useWishlist.test.js
  index.css
  layouts/
    AdminLayout.jsx
    AdminLayout.supplierNav.test.jsx
    DashboardLayout.jsx
    DeliveryLayout.jsx
    SuperAdminLayout.jsx
    SuperAdminLayout.test.jsx
    SupplierDashboardLayout.jsx
    SupplierDashboardLayout.test.jsx
    VendorLayout.jsx
  main.jsx
  pages/
    Admin/
      Admin.hardening.test.jsx
      Analytics.jsx
      Categories.jsx
      Dashboard.jsx
      DeliveryAssignment.hardening.test.jsx
      DeliveryAssignment.jsx
      Discounts.jsx
      Inventory.jsx
      Notifications.jsx
      Orders.hardening.test.jsx
      Orders.jsx
      Products.deleteAuthority.test.jsx
      Products.jsx
      Profile.jsx
      Reports.jsx
      Settings.jsx
      Support.jsx
      Vendors.jsx
    Auth/
      ForgotPassword.jsx
      Login.jsx
      Login.test.jsx
      Register.jsx
      Register.test.jsx
      ResetPassword.jsx
    DeliveryPartner/
      AssignedOrders.jsx
      Dashboard.hardening.test.jsx
      Dashboard.jsx
      Earnings.jsx
      History.jsx
      OrderDetails.jsx
      Performance.jsx
      Profile.jsx
      Settings.jsx
    Home/
      Home.jsx
    Returns/
      ReturnsPage.jsx
    Shared/
      SupplierAllocation.jsx
    SuperAdmin/
      AdminApprovals.jsx
      AdminApprovals.test.jsx
      Analytics.jsx
      CompanyDocuments.jsx
      Dashboard.hardening.test.jsx
      Dashboard.jsx
      DeleteRequests.jsx
      DeliveryPartners.jsx
      Notifications.jsx
      Orders.hardening.test.jsx
      Orders.jsx
      OtherRoles.jsx
      Payments.jsx
      Platform.jsx
      ProcurementDemand.jsx
      ProcurementDemand.test.jsx
      ProcurementPlan.jsx
      ProcurementPlan.test.jsx
      ProcurementSubNav.jsx
      ProductCatalogVisibility.test.jsx
      PurchaseReceiptHistory.jsx
      PurchaseReceiptModal.jsx
      PurchaseRequestAcknowledgeModal.jsx
      PurchaseRequestCreate.jsx
      PurchaseRequests.fulfillment.test.jsx
      PurchaseRequests.jsx
      PurchaseRequests.test.jsx
      Settings.jsx
      StaffOnboarding.jsx
      SupplierActivationBanner.jsx
      SupplierAllocationPanel.jsx
      SupplierCategoriesPanel.jsx
      SupplierCategoriesPanel.test.jsx
      SupplierComparison.jsx
      SupplierComparison.test.jsx
      SupplierProductCreateModal.jsx
      SupplierProductCreateModal.test.jsx
      SupplierProductsCatalog.jsx
      SupplierProductsCatalog.utils.js
      SupplierProductsPanel.jsx
      SupplierProductsPanel.test.jsx
      SupplierSummaryCard.jsx
      Suppliers.activation.test.jsx
      Suppliers.catalog.test.jsx
      Suppliers.jsx
      Suppliers.test.jsx
      SystemSettings.jsx
      UserManagement.jsx
      Vendors.jsx
      supplierActivationUtils.js
      userManagement.css
    SupplierDashboard/
      Categories.jsx
      ComingSoon.jsx
      ComingSoon.test.jsx
      Dashboard.jsx
      Products.jsx
      Settings.jsx
      SupplierCategories.jsx
      SupplierCategoryProducts.jsx
      SupplierCategoryProducts.test.jsx
      SupplierDetails.jsx
      SupplierDetails.test.jsx
      SupplierManagementTables.test.jsx
      SupplierProducts.jsx
      Suppliers.jsx
      Suppliers.test.jsx
    Vendor/
      BankTransferPayment.jsx
      Cart.jsx
      Cart.test.jsx
      Categories.jsx
      Checkout.jsx
      Dashboard.jsx
      Invoices.jsx
      OrderDetails.jsx
      OrderSuccess.jsx
      Orders.jsx
      ProductDetails.jsx
      Products.bulkAdd.test.jsx
      Products.jsx
      Profile.jsx
      Settings.jsx
      Support.jsx
      Vendor.hardening.test.jsx
      Wishlist.jsx
  routes/
    ProtectedRoute.jsx
    ProtectedRoute.test.jsx
    SupplierDashboardAuthorization.test.jsx
  services/
    adminApprovalService.js
    adminApprovalService.test.js
    adminService.js
    analyticsService.js
    api.js
    authService.js
    authService.test.js
    cartService.js
    cartService.test.js
    categoryService.js
    categoryService.test.js
    creditService.js
    deliveryService.js
    index.js
    inventoryService.js
    invoiceService.js
    notificationService.js
    orderService.js
    orderService.test.js
    paymentService.js
    paymentService.test.js
    pricingService.js
    pricingService.test.js
    productService.js
    productService.test.js
    promotionService.js
    returnService.js
    searchService.js
    searchService.test.js
    settingsService.js
    settingsService.test.js
    superAdminService.js
    supplierAllocationService.js
    supplierOrderService.js
    supportService.js
    uploadService.js
    userService.js
    warehouseService.js
    wishlistService.js
    wishlistService.test.js
  utils/
    adminDeliveryMapper.js
    adminDeliveryMapper.test.js
    apiResponse.js
    apiResponse.userFacing.test.js
    authStorage.js
    authStorage.test.js
    authValidationPolicy.js
    bankTransferUtils.js
    bankTransferUtils.test.js
    bulkAddToCartUtils.js
    bulkAddToCartUtils.test.js
    bulkPricingUtils.js
    bulkPricingUtils.test.js
    cartMapper.js
    cartMapper.test.js
    categoryMapper.js
    categoryMapper.test.js
    csrf.js
    deliveryMapper.js
    deliveryMapper.test.js
    exportCsv.js
    imageUtils.js
    inventoryMapper.js
    loginErrorMapper.js
    loginErrorMapper.test.js
    orderMapper.js
    orderMapper.test.js
    orderReconciliation.js
    orderReconciliation.test.js
    orderStatusSync.js
    pricingCalculator.js
    pricingCalculator.test.js
    productMapper.js
    productMapper.test.js
    razorpayCheckout.js
    roleMap.js
    roleMap.test.js
    supplierMapper.js
    vendorAddress.js
    vendorAnalytics.js
    vendorMapper.js
    wishlistMapper.js
    wishlistMapper.test.js
tailwind.config.js
tests/
  README.md
  accessibility/
    README.md
  api/
    README.md
    auth/
      README.md
    cart/
      README.md
    categories/
      README.md
    inventory/
      README.md
    orders/
      README.md
    payment/
      README.md
    products/
      README.md
  ci/
    README.md
  components/
    cards/
      README.md
    dialog/
      README.md
    forms/
      README.md
    modal/
      README.md
    navbar/
      README.md
    sidebar/
      README.md
    tables/
      README.md
  config/
    README.md
    constants/
      README.md
    environments/
      README.md
    users/
      README.md
  docs/
    AUTOMATION_PROGRESS.md
    AUTOMATION_ROADMAP.md
    BUG_REPORT_TEMPLATE.md
    COVERAGE_MATRIX.md
    DEFECT_LIFECYCLE.md
    ENVIRONMENTS.md
    EXECUTION_HISTORY.md
    GLOSSARY.md
    REGRESSION_CHECKLIST.md
    RELEASE_DASHBOARD.md
    RELEASE_SIGNOFF.md
    REQUIREMENT_TRACEABILITY.md
    TEST_CASES.md
    TEST_DATA.md
    TEST_EXECUTION_GUIDE.md
    TEST_INVENTORY.md
    TEST_PLAN.md
    TEST_STRATEGY.md
  e2e/
    README.md
    accessibility/
      README.md
    admin.spec.ts
    admin/
      README.md
    analytics/
      README.md
    auth.spec.ts
    authentication/
      README.md
    cart/
      README.md
    categories/
      README.md
    checkout/
      README.md
    delivery.spec.ts
    delivery/
      README.md
    helpers/
      auth.ts
    inventory/
      README.md
    logistics/
      README.md
    navigation.spec.ts
    notifications/
      README.md
    orders/
      README.md
    payments/
      README.md
    performance/
      README.md
    products/
      README.md
    profile/
      README.md
    public/
      README.md
    reports/
      README.md
    responsive/
      README.md
    search/
      README.md
    security/
      README.md
    settings/
      README.md
    super-admin/
      README.md
    superadmin.spec.ts
    vendor.spec.ts
    vendor/
      README.md
  factories/
    README.md
    user.factory.ts
  fixtures/
    README.md
    auth.fixture.ts
    auth.fixtures.md
    product.functional.fixture.ts
    product.validation.fixture.ts
  flows/
    README.md
    authentication/
      forgotReset.flow.ts
      login.flow.ts
      logout.flow.ts
      refresh.flow.ts
      sessionRestore.flow.ts
  functional/
    admin-create.functional.spec.ts
    admin-delete.functional.spec.ts
    admin-edit.functional.spec.ts
    admin-inventory.functional.spec.ts
    admin.authorization.spec.ts
    admin.functional.spec.ts
    boundaries.functional.spec.ts
    cart-wishlist.functional.spec.ts
    cart.authorization.spec.ts
    cart.functional.spec.ts
    categories.functional.spec.ts
    global-setup.ts
    inventory.authorization.spec.ts
    inventory.functional.spec.ts
    logistics.authorization.spec.ts
    logistics.functional.spec.ts
    notifications.authorization.spec.ts
    notifications.functional.spec.ts
    orders.authorization.spec.ts
    orders.functional.spec.ts
    pagination.functional.spec.ts
    payments.authorization.spec.ts
    payments.functional.spec.ts
    persistence.functional.spec.ts
    pricing.functional.spec.ts
    product-images.functional.spec.ts
    product-status.functional.spec.ts
    rbac.functional.spec.ts
    stock-status.functional.spec.ts
    superadmin.authorization.spec.ts
    superadmin.functional.spec.ts
    vendor-browse.functional.spec.ts
    vendor-details.functional.spec.ts
    vendor-filters.functional.spec.ts
    vendor-search.functional.spec.ts
    wishlist.authorization.spec.ts
    wishlist.functional.spec.ts
  helpers/
    admin.authorization.helper.ts
    admin.functional.helper.ts
    admin.smoke.helper.ts
    admin.validation.helper.ts
    api/
      README.md
    apiClient.ts
    auth.api.helper.ts
    auth.helper.ts
    authentication/
      README.md
    browser/
      README.md
    cart.api.helper.ts
    cart.authorization.helper.ts
    cart.functional.helper.ts
    cart.validation.helper.ts
    cookie.helper.ts
    csrf.helper.ts
    database/
      README.md
    files/
      README.md
    inventory.authorization.helper.ts
    inventory.functional.helper.ts
    inventory.smoke.helper.ts
    inventory.validation.helper.ts
    jwt.helper.ts
    logistics.authorization.helper.ts
    logistics.functional.helper.ts
    logistics.smoke.helper.ts
    logistics.validation.helper.ts
    notifications.authorization.helper.ts
    notifications.functional.helper.ts
    notifications.smoke.helper.ts
    notifications.validation.helper.ts
    order.api.helper.ts
    order.authorization.helper.ts
    order.functional.helper.ts
    order.validation.helper.ts
    payment.authorization.helper.ts
    payment.functional.helper.ts
    payment.smoke.helper.ts
    payment.validation.helper.ts
    payment/
      README.md
    product.api.helper.ts
    product.credentials.ts
    product.test-data.paths.ts
    random/
      README.md
    rbac.api.helper.ts
    screenshots/
      README.md
    session.functional.helper.ts
    session.helper.ts
    smoke.rate-limit.helper.ts
    superadmin.authorization.helper.ts
    superadmin.functional.helper.ts
    superadmin.smoke.helper.ts
    superadmin.validation.helper.ts
    token.test.helper.ts
    validation/
      README.md
      product.validation.helper.ts
    wishlist.api.helper.ts
    wishlist.authorization.helper.ts
    wishlist.functional.helper.ts
    wishlist.validation.helper.ts
  integration/
    auth-logout-flow.integration.test.jsx
    navigation-flow.integration.test.jsx
    settings-flow.integration.test.jsx
  mocks/
    api/
      README.md
    payment/
      README.md
    upload/
      README.md
  pages/
    admin/
      AdminCategoriesPage.ts
      AdminInventoryPage.ts
      AdminProductsPage.ts
      README.md
    auth/
      ForgotPasswordPage.ts
      LoginPage.ts
      README.md
      ResetPasswordPage.ts
    common/
      README.md
    delivery/
      DeliveryPages.ts
      README.md
    public/
      ProductsPage.ts
      README.md
    shared/
      README.md
    super-admin/
      README.md
    vendor/
      README.md
      VendorCartPage.ts
      VendorCheckoutPage.ts
      VendorOrderDetailsPage.ts
      VendorOrdersPage.ts
      VendorProductDetailsPage.ts
      VendorProductsPage.ts
      VendorWishlistPage.ts
  performance/
    README.md
  regression/
    README.md
  sanity/
    README.md
  security/
    README.md
  selectors/
    README.md
    auth.selectors.ts
  setup.js
  smoke/
    README.md
    admin-create-product.smoke.spec.ts
    admin-edit-product.smoke.spec.ts
    admin.smoke.spec.ts
    authentication.smoke.spec.ts
    cart.smoke.spec.ts
    global-setup.ts
    inactive-products.smoke.spec.ts
    inventory-update-stock.smoke.spec.ts
    inventory.smoke.spec.ts
    logistics.smoke.spec.ts
    notifications.smoke.spec.ts
    orders.smoke.spec.ts
    payments.smoke.spec.ts
    product-category-filter.smoke.spec.ts
    product-details.smoke.spec.ts
    product-images.smoke.spec.ts
    product-listing.smoke.spec.ts
    product-search.smoke.spec.ts
    superadmin.smoke.spec.ts
    vendor-ownership.smoke.spec.ts
    wishlist.smoke.spec.ts
  standards/
    ASSERTION_STRATEGY.md
    CODING_GUIDELINES.md
    FLOW_GUIDELINES.md
    LOCATOR_STRATEGY.md
    NAMING_CONVENTIONS.md
    PAGE_OBJECT_GUIDELINES.md
    README.md
    REVIEW_CHECKLIST.md
    TEST_WRITING_GUIDELINES.md
  test-artifacts/
    README.md
    downloads/
      README.md
    reports/
      README.md
    results/
      README.md
    screenshots/
      README.md
    traces/
      README.md
    videos/
      README.md
  test-data/
    README.md
    admin/
      README.md
    analytics/
      README.md
    auth/
      README.md
    cart/
      README.md
    categories/
      README.md
    checkout/
      README.md
    delivery/
      README.md
    inventory/
      README.md
    logistics/
      README.md
    notifications/
      README.md
    orders/
      README.md
    payments/
      README.md
    products/
      README.md
      invalid-sample.txt
      valid-sample.png
    profile/
      README.md
    public/
      README.md
    reports/
      README.md
    search/
      README.md
    security/
      README.md
    settings/
      README.md
    super-admin/
      README.md
    vendor/
      README.md
  test-management/
    README.md
  utils/
    assertions/
      README.md
    formatter/
      README.md
    generators/
      README.md
    logger/
      README.md
    parser/
      README.md
    retry/
      README.md
    storage.helper.ts
    testHelpers.jsx
  validation/
    admin.validation.spec.ts
    cart.validation.spec.ts
    global-setup.ts
    inventory.validation.spec.ts
    logistics.validation.spec.ts
    notifications.validation.spec.ts
    orders.validation.spec.ts
    payments.validation.spec.ts
    product-bulk-routes.validation.spec.ts
    product-cart-frontend.validation.spec.ts
    product-category-status.validation.spec.ts
    product-name-description.validation.spec.ts
    product-price-stock.validation.spec.ts
    product-sanitization-persistence.validation.spec.ts
    product-search-inventory.validation.spec.ts
    product-upload.validation.spec.ts
    superadmin.validation.spec.ts
    wishlist.validation.spec.ts
  validators/
    README.md
    auth.validator.ts
  visual/
    README.md
tools/
  playwright-debug.js
  responsive-audit.js
  start-dev-with-backend.cjs
  start-dev-with-backend.js
vercel.json
vite.config.js
vitest.config.js
```

### Source inventory

#### src/App.jsx

- **Source** [src/App.jsx:1](../frontend/web/src/App.jsx#L1)
- **Responsibility** Application entry and initialization.
- **Exports** `default App`
- **Imports** `react` (`lazy`, `Suspense`), `react-router-dom` (`Router`, `Routes`, `Route`, `Navigate`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`AuthProvider`), [src/context/MaintenanceContext.jsx](../frontend/web/src/context/MaintenanceContext.jsx) (`MaintenanceProvider`), [src/components/common/MaintenanceBanner.jsx](../frontend/web/src/components/common/MaintenanceBanner.jsx) (`MaintenanceBanner`), [src/routes/ProtectedRoute.jsx](../frontend/web/src/routes/ProtectedRoute.jsx) (`ProtectedRoute`), [src/components/common/ErrorBoundary.jsx](../frontend/web/src/components/common/ErrorBoundary.jsx) (`ErrorBoundary`), [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx) (lazy), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx) (lazy), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx) (lazy), [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx) (lazy), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx) (lazy), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx) (lazy), [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx) (lazy), [src/pages/SuperAdmin/Platform.jsx](../frontend/web/src/pages/SuperAdmin/Platform.jsx) (lazy), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx) (lazy), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx) (lazy), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx) (lazy), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx) (lazy), [src/pages/SuperAdmin/Orders.jsx](../frontend/web/src/pages/SuperAdmin/Orders.jsx) (lazy), [src/pages/SuperAdmin/Analytics.jsx](../frontend/web/src/pages/SuperAdmin/Analytics.jsx) (lazy), [src/pages/SuperAdmin/Settings.jsx](../frontend/web/src/pages/SuperAdmin/Settings.jsx) (lazy), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx) (lazy), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx) (lazy), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx) (lazy), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx) (lazy), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx) (lazy), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx) (lazy), [src/pages/SuperAdmin/Notifications.jsx](../frontend/web/src/pages/SuperAdmin/Notifications.jsx) (lazy), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx) (lazy), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx) (lazy), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx) (lazy), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx) (lazy), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx) (lazy), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx) (lazy), [src/layouts/SupplierDashboardLayout.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.jsx) (lazy), [src/pages/SupplierDashboard/Dashboard.jsx](../frontend/web/src/pages/SupplierDashboard/Dashboard.jsx) (lazy), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx) (lazy), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx) (lazy), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx) (lazy), [src/pages/SupplierDashboard/SupplierCategories.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategories.jsx) (lazy), [src/pages/SupplierDashboard/SupplierProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierProducts.jsx) (lazy), [src/pages/SupplierDashboard/Categories.jsx](../frontend/web/src/pages/SupplierDashboard/Categories.jsx) (lazy), [src/pages/SupplierDashboard/Products.jsx](../frontend/web/src/pages/SupplierDashboard/Products.jsx) (lazy), [src/pages/SupplierDashboard/Settings.jsx](../frontend/web/src/pages/SupplierDashboard/Settings.jsx) (lazy), [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx) (lazy), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx) (lazy), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx) (lazy), [src/pages/Returns/ReturnsPage.jsx](../frontend/web/src/pages/Returns/ReturnsPage.jsx) (lazy), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx) (lazy), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx) (lazy), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx) (lazy), [src/pages/Admin/Notifications.jsx](../frontend/web/src/pages/Admin/Notifications.jsx) (lazy), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx) (lazy), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx) (lazy), [src/pages/Admin/Orders.jsx](../frontend/web/src/pages/Admin/Orders.jsx) (lazy), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx) (lazy), [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx) (lazy), [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx) (lazy), [src/pages/Admin/Settings.jsx](../frontend/web/src/pages/Admin/Settings.jsx) (lazy), [src/pages/Shared/SupplierAllocation.jsx](../frontend/web/src/pages/Shared/SupplierAllocation.jsx) (lazy), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx) (lazy), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx) (lazy), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx) (lazy), [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx) (lazy), [src/pages/Vendor/Categories.jsx](../frontend/web/src/pages/Vendor/Categories.jsx) (lazy), [src/pages/Vendor/Cart.jsx](../frontend/web/src/pages/Vendor/Cart.jsx) (lazy), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx) (lazy), [src/pages/Vendor/OrderSuccess.jsx](../frontend/web/src/pages/Vendor/OrderSuccess.jsx) (lazy), [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx) (lazy), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx) (lazy), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx) (lazy), [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx) (lazy), [src/pages/Vendor/Wishlist.jsx](../frontend/web/src/pages/Vendor/Wishlist.jsx) (lazy), [src/pages/Vendor/Profile.jsx](../frontend/web/src/pages/Vendor/Profile.jsx) (lazy), [src/pages/Vendor/Settings.jsx](../frontend/web/src/pages/Vendor/Settings.jsx) (lazy), [src/pages/Vendor/Support.jsx](../frontend/web/src/pages/Vendor/Support.jsx) (lazy), [src/pages/Admin/Support.jsx](../frontend/web/src/pages/Admin/Support.jsx) (lazy), [src/layouts/DeliveryLayout.jsx](../frontend/web/src/layouts/DeliveryLayout.jsx) (lazy), [src/pages/DeliveryPartner/Dashboard.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.jsx) (lazy), [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx) (lazy), [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx) (lazy), [src/pages/DeliveryPartner/History.jsx](../frontend/web/src/pages/DeliveryPartner/History.jsx) (lazy), [src/pages/DeliveryPartner/Earnings.jsx](../frontend/web/src/pages/DeliveryPartner/Earnings.jsx) (lazy), [src/pages/DeliveryPartner/Performance.jsx](../frontend/web/src/pages/DeliveryPartner/Performance.jsx) (lazy), [src/pages/DeliveryPartner/Profile.jsx](../frontend/web/src/pages/DeliveryPartner/Profile.jsx) (lazy), [src/pages/DeliveryPartner/Settings.jsx](../frontend/web/src/pages/DeliveryPartner/Settings.jsx) (lazy)
- **Importers** [src/main.jsx](../frontend/web/src/main.jsx)
- **Definitions and signatures** `PageLoader()` (L9), `App()` (L100)

#### src/components/Button.jsx

- **Source** [src/components/Button.jsx:1](../frontend/web/src/components/Button.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default Button`
- **Importers** [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx)
- **Definitions and signatures** `Button({ children, variant = 'primary', size = 'md', className = '', disabled = false, ...props })` (L1)

#### src/components/Card.jsx

- **Source** [src/components/Card.jsx:1](../frontend/web/src/components/Card.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default Card`
- **Importers** [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx)
- **Definitions and signatures** `Card({ children, className = '', hover = true })` (L1)

#### src/components/Footer.jsx

- **Source** [src/components/Footer.jsx:1](../frontend/web/src/components/Footer.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default Footer`
- **Imports** `react-router-dom` (`Link`), `react-icons/fa` (`FaFacebook`, `FaTwitter`, `FaLinkedin`, `FaInstagram`)
- **Definitions and signatures** `Footer()` (L4)

#### src/components/Navbar.jsx

- **Source** [src/components/Navbar.jsx:1](../frontend/web/src/components/Navbar.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react-router-dom` (`Link`), `react` (`memo`, `useState`, `useEffect`, `useCallback`, `useRef`), `lucide-react` (`Menu`, `X`), `react-router-dom` (`useLocation`)
- **Importers** [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx), [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Definitions and signatures** `Navbar()` (L6), `handleScroll()` (L18), `handleEscape(event)` (L28)
- **State** `[isOpen, setIsOpen] → useState(false)` (L7), `[isScrolled, setIsScrolled] → useState(false)` (L8), `firstMobileLinkRef → useRef(null)` (L15)

#### src/components/admin/AdminOrderManagement.jsx

- **Source** [src/components/admin/AdminOrderManagement.jsx:1](../frontend/web/src/components/admin/AdminOrderManagement.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default AdminOrderManagement`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useRef`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`Link`, `useSearchParams`), `react-icons/fi` (`FiEye`, `FiPackage`, `FiCheckCircle`, `FiDollarSign`, `FiCheck`, `FiRefreshCw`, `FiTruck`, `FiFilter`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/components/admin/SearchBar.jsx](../frontend/web/src/components/admin/SearchBar.jsx) (`SearchBar`), [src/components/admin/FilterDropdown.jsx](../frontend/web/src/components/admin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`extractAdminOrdersResponse`, `formatPaymentMethodLabel`, `mapAdminOrderView`), [src/hooks/useDebouncedValue.js](../frontend/web/src/hooks/useDebouncedValue.js) (`useDebouncedValue`), [src/hooks/useOrderStatusSync.js](../frontend/web/src/hooks/useOrderStatusSync.js) (`useOrderStatusSync`), [src/utils/orderStatusSync.js](../frontend/web/src/utils/orderStatusSync.js) (`getOrderStatusLabel`), [src/components/admin/ProcurementPanel.jsx](../frontend/web/src/components/admin/ProcurementPanel.jsx) (`ProcurementPanel`), [src/components/admin/SupplierAllocationSummary.jsx](../frontend/web/src/components/admin/SupplierAllocationSummary.jsx) (`SupplierAllocationSummary`)
- **Importers** [src/pages/Admin/Orders.hardening.test.jsx](../frontend/web/src/pages/Admin/Orders.hardening.test.jsx), [src/pages/Admin/Orders.jsx](../frontend/web/src/pages/Admin/Orders.jsx), [src/pages/SuperAdmin/Orders.jsx](../frontend/web/src/pages/SuperAdmin/Orders.jsx)
- **Definitions and signatures** `PaymentMethodBadge({ method, emphasize = false })` (L86), `AdminOrderManagement({ PageHeader, title, subtitle, deliveryAssignmentPath = '/admin/delivery-assignment', useLegacyProcurementPanel = true })` (L104), `applyKpi(key)` (L255), `handleViewOrder(order)` (L273)
- **State** `[kpiFilter, setKpiFilter] → useState( initialKpi === KPI_KEYS.completed &#124;&#124; initialKpi === KPI_KEYS.cod ? initialKpi : KPI_KEYS.total )` (L107), `[orders, setOrders] → useState([])` (L110), `[pagination, setPagination] → useState(null)` (L111), `[kpiCounts, setKpiCounts] → useState({ total: 0, completed: 0, cod: 0 })` (L112), `[loading, setLoading] → useState(true)` (L113), `[error, setError] → useState(null)` (L114), `[searchInput, setSearchInput] → useState('')` (L115), `[selectedStatus, setSelectedStatus] → useState('all')` (L117), `[paymentMethodFilter, setPaymentMethodFilter] → useState('all')` (L118), `[paymentStatusFilter, setPaymentStatusFilter] → useState('all')` (L119), `[deliveryFilter, setDeliveryFilter] → useState(searchParams.get('deliveryFilter') &#124;&#124; 'all')` (L120), `[startDate, setStartDate] → useState('')` (L121), `[endDate, setEndDate] → useState('')` (L122), `[page, setPage] → useState(1)` (L123), `[selectedOrder, setSelectedOrder] → useState(null)` (L124), `[isViewModalOpen, setIsViewModalOpen] → useState(false)` (L125), `[filtersOpen, setFiltersOpen] → useState(false)` (L126), `hasLoadedOnceRef → useRef(false)` (L127)
- **Service calls** `orderService.getAllOrders` (L166), `orderService.getAllOrders` (L167), `orderService.getAllOrders` (L168), `orderService.getAllOrders` (L186)
- **Tests** [src/pages/Admin/Orders.hardening.test.jsx](../frontend/web/src/pages/Admin/Orders.hardening.test.jsx)

#### src/components/admin/BulkPricingEditor.jsx

- **Source** [src/components/admin/BulkPricingEditor.jsx:1](../frontend/web/src/components/admin/BulkPricingEditor.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default BulkPricingEditor`
- **Imports** `react` (`React`), `react-icons/fi` (`FiPlus`, `FiTrash2`), [src/utils/bulkPricingUtils.js](../frontend/web/src/utils/bulkPricingUtils.js) (`formatBulkOfferPreview`)
- **Importers** [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx)
- **Definitions and signatures** `BulkPricingEditor({ tiers, basePrice, onChange, disabled = false })` (L7), `handleTierChange(index, field, value)` (L8), `handleAddTier()` (L15), `handleRemoveTier(index)` (L19)

#### src/components/admin/Card.jsx

- **Source** [src/components/admin/Card.jsx:1](../frontend/web/src/components/admin/Card.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Notifications.jsx](../frontend/web/src/pages/Admin/Notifications.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx), [src/pages/Admin/Support.jsx](../frontend/web/src/pages/Admin/Support.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx), [src/pages/Shared/SupplierAllocation.jsx](../frontend/web/src/pages/Shared/SupplierAllocation.jsx), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx)
- **Definitions and signatures** `Card({ children, className = '', onClick, ...rest })` (L3)

#### src/components/admin/FilterDropdown.jsx

- **Source** [src/components/admin/FilterDropdown.jsx:1](../frontend/web/src/components/admin/FilterDropdown.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default FilterDropdown`
- **Imports** `react` (`React`, `useState`, `useRef`, `useEffect`), `react-icons/fi` (`FiFilter`, `FiChevronDown`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **Definitions and signatures** `FilterDropdown({ label, options, selected, onSelect })` (L4), `handleClickOutside(event)` (L9)
- **State** `[isOpen, setIsOpen] → useState(false)` (L5), `dropdownRef → useRef(null)` (L6)

#### src/components/admin/Modal.jsx

- **Source** [src/components/admin/Modal.jsx:1](../frontend/web/src/components/admin/Modal.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default Modal`
- **Imports** `react` (`React`), `react-icons/fi` (`FiX`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/vendor/BulkAddToCartModal.jsx](../frontend/web/src/components/vendor/BulkAddToCartModal.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **Definitions and signatures** `Modal({ isOpen, onClose, title, children, size = 'md' })` (L4)

#### src/components/admin/NotificationDrawer.jsx

- **Source** [src/components/admin/NotificationDrawer.jsx:1](../frontend/web/src/components/admin/NotificationDrawer.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default NotificationDrawer`
- **Imports** `react` (`React`, `useEffect`), `react-icons/fi` (`FiBell`, `FiX`, `FiCheck`)
- **Importers** [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx)
- **Definitions and signatures** `NotificationDrawer({ isOpen, onClose, notifications, onMarkAsRead, onMarkAllAsRead })` (L4), `handleKeyDown(event)` (L7)

#### src/components/admin/PageHeader.jsx

- **Source** [src/components/admin/PageHeader.jsx:1](../frontend/web/src/components/admin/PageHeader.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default PageHeader`
- **Imports** `react` (`React`), `react-icons/fi` (`FiPlus`)
- **Importers** [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Notifications.jsx](../frontend/web/src/pages/Admin/Notifications.jsx), [src/pages/Admin/Orders.jsx](../frontend/web/src/pages/Admin/Orders.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx), [src/pages/Admin/Settings.jsx](../frontend/web/src/pages/Admin/Settings.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx), [src/pages/Shared/SupplierAllocation.jsx](../frontend/web/src/pages/Shared/SupplierAllocation.jsx)
- **Definitions and signatures** `PageHeader({ title, subtitle, buttonText, onButtonClick, buttonIcon, actions })` (L4)

#### src/components/admin/ProcurementPanel.jsx

- **Source** [src/components/admin/ProcurementPanel.jsx:1](../frontend/web/src/components/admin/ProcurementPanel.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default ProcurementPanel`
- **Imports** `react` (`React`), [src/components/admin/SupplierAllocationSummary.jsx](../frontend/web/src/components/admin/SupplierAllocationSummary.jsx) (`SupplierAllocationSummary`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx)
- **Definitions and signatures** `ProcurementPanel({ orderId })` (L4)

#### src/components/admin/SearchBar.jsx

- **Source** [src/components/admin/SearchBar.jsx:1](../frontend/web/src/components/admin/SearchBar.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SearchBar`
- **Imports** `react` (`React`), `react-icons/fi` (`FiSearch`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **Definitions and signatures** `SearchBar({ placeholder, value, onChange, onClear })` (L4)

#### src/components/admin/StatusBadge.jsx

- **Source** [src/components/admin/StatusBadge.jsx:1](../frontend/web/src/components/admin/StatusBadge.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default StatusBadge`
- **Imports** `react` (`React`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/DeliveryAssignment.hardening.test.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.hardening.test.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Support.jsx](../frontend/web/src/pages/Admin/Support.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **Definitions and signatures** `StatusBadge({ status })` (L3), `getStatusConfig(status)` (L4)
- **Tests** [src/pages/Admin/DeliveryAssignment.hardening.test.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.hardening.test.jsx)

#### src/components/admin/SupplierAllocationSummary.jsx

- **Source** [src/components/admin/SupplierAllocationSummary.jsx:1](../frontend/web/src/components/admin/SupplierAllocationSummary.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SupplierAllocationSummary`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`Link`, `useLocation`), [src/services/supplierAllocationService.js](../frontend/web/src/services/supplierAllocationService.js) (`allocationService`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/admin/ProcurementPanel.jsx](../frontend/web/src/components/admin/ProcurementPanel.jsx)
- **Definitions and signatures** `SupplierAllocationSummary({ orderId })` (L5)
- **State** `[data, setData] → useState(null)` (L7), `[error, setError] → useState('')` (L8)
- **Service calls** `allocationService.getForOrder` (L14)

#### src/components/common/ConfirmDialog.jsx

- **Source** [src/components/common/ConfirmDialog.jsx:1](../frontend/web/src/components/common/ConfirmDialog.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default ConfirmDialog`
- **Imports** `react` (`React`, `useEffect`), `react-icons/fi` (`FiLoader`), [src/hooks/useFocusTrap.js](../frontend/web/src/hooks/useFocusTrap.js) (`useFocusTrap`)
- **Importers** [src/components/common/ConfirmDialog.test.jsx](../frontend/web/src/components/common/ConfirmDialog.test.jsx), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx), [tests/integration/auth-logout-flow.integration.test.jsx](../frontend/web/tests/integration/auth-logout-flow.integration.test.jsx)
- **Definitions and signatures** `ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', loading = false, confirmVariant = 'danger', })` (L5), `handleEscape(event)` (L21)
- **Tests** [src/components/common/ConfirmDialog.test.jsx](../frontend/web/src/components/common/ConfirmDialog.test.jsx), [tests/integration/auth-logout-flow.integration.test.jsx](../frontend/web/tests/integration/auth-logout-flow.integration.test.jsx)

#### src/components/common/ConfirmDialog.test.jsx

- **Source** [src/components/common/ConfirmDialog.test.jsx:1](../frontend/web/src/components/common/ConfirmDialog.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `vi`), [src/components/common/ConfirmDialog.jsx](../frontend/web/src/components/common/ConfirmDialog.jsx) (`ConfirmDialog`)

#### src/components/common/ErrorBoundary.jsx

- **Source** [src/components/common/ErrorBoundary.jsx:1](../frontend/web/src/components/common/ErrorBoundary.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default ErrorBoundary`
- **Imports** `react` (`React`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)

#### src/components/common/ImageUpload.jsx

- **Source** [src/components/common/ImageUpload.jsx:1](../frontend/web/src/components/common/ImageUpload.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default ImageUpload`
- **Imports** `react` (`React`, `useEffect`, `useRef`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiUpload`, `FiX`, `FiImage`, `FiLoader`), [src/services/uploadService.js](../frontend/web/src/services/uploadService.js) (`uploadService`), [src/utils/bankTransferUtils.js](../frontend/web/src/utils/bankTransferUtils.js) (`resolveUploadUrl`)
- **Importers** [src/components/common/ImageUpload.test.jsx](../frontend/web/src/components/common/ImageUpload.test.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx)
- **Definitions and signatures** `ImageUpload({ label = 'Image', value = null, previewUrl = '', onChange, onClear, onUploaded, uploadFolder = 'mokshith/products', autoUpload = true, disabled = false, required = false, error = null, })` (L14), `revokeLocalPreview()` (L64), `handleFileSelect(event)` (L72), `handleClear()` (L126)
- **State** `inputRef → useRef(null)` (L27), `objectUrlRef → useRef(null)` (L28), `[localPreview, setLocalPreview] → useState('')` (L29), `[uploadedUrl, setUploadedUrl] → useState('')` (L30), `[removedExisting, setRemovedExisting] → useState(false)` (L31), `[validationError, setValidationError] → useState('')` (L32), `[uploading, setUploading] → useState(false)` (L33), `[uploadError, setUploadError] → useState('')` (L34)
- **Service calls** `uploadService.uploadImage` (L104)
- **Tests** [src/components/common/ImageUpload.test.jsx](../frontend/web/src/components/common/ImageUpload.test.jsx)

#### src/components/common/ImageUpload.test.jsx

- **Source** [src/components/common/ImageUpload.test.jsx:1](../frontend/web/src/components/common/ImageUpload.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `react-router-dom` (`MemoryRouter`), [src/components/common/ImageUpload.jsx](../frontend/web/src/components/common/ImageUpload.jsx) (`ImageUpload`), [src/services/uploadService.js](../frontend/web/src/services/uploadService.js) (`uploadService`)

#### src/components/common/MaintenanceBanner.jsx

- **Source** [src/components/common/MaintenanceBanner.jsx:1](../frontend/web/src/components/common/MaintenanceBanner.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default MaintenanceBanner`
- **Imports** `react` (`React`), `react-icons/fi` (`FiAlertTriangle`), [src/context/MaintenanceContext.jsx](../frontend/web/src/context/MaintenanceContext.jsx) (`useMaintenanceMode`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `MaintenanceBanner()` (L5)

#### src/components/common/PasswordInput.jsx

- **Source** [src/components/common/PasswordInput.jsx:1](../frontend/web/src/components/common/PasswordInput.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default PasswordInput`
- **Imports** `react` (`useState`), `lucide-react` (`Eye`, `EyeOff`)
- **Importers** [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx)
- **Definitions and signatures** `PasswordInput({ name, value, onChange, placeholder, className = '', id, required, autoFocus, ...rest })` (L6), `toggle()` (L19)
- **State** `[visible, setVisible] → useState(false)` (L17)

#### src/components/common/PortalSidebar.jsx

- **Source** [src/components/common/PortalSidebar.jsx:1](../frontend/web/src/components/common/PortalSidebar.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default PortalSidebar`
- **Imports** `react` (`React`, `useEffect`, `useState`, `useRef`), `react-router-dom` (`Link`), `react-icons/fi` (`FiLogOut`)
- **Importers** [src/components/common/PortalSidebar.test.jsx](../frontend/web/src/components/common/PortalSidebar.test.jsx), [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx), [src/layouts/DeliveryLayout.jsx](../frontend/web/src/layouts/DeliveryLayout.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx), [src/layouts/SupplierDashboardLayout.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx)
- **Definitions and signatures** `PortalSidebar({ id = 'portal-sidebar', menuItems, brandSubtitle, sidebarOpen, mobileMenuOpen, onMobileClose, onLogoutClick, isActive, })` (L5), `handleChange(event)` (L22)
- **State** `[isDesktop, setIsDesktop] → useState(() => typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true )` (L15), `firstMenuLinkRef → useRef(null)` (L18)
- **Tests** [src/components/common/PortalSidebar.test.jsx](../frontend/web/src/components/common/PortalSidebar.test.jsx)

#### src/components/common/PortalSidebar.test.jsx

- **Source** [src/components/common/PortalSidebar.test.jsx:1](../frontend/web/src/components/common/PortalSidebar.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), `react-icons/fi` (`FiGrid`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [tests/utils/testHelpers.jsx](../frontend/web/tests/utils/testHelpers.jsx) (`mockMatchMedia`)

#### src/components/common/TableResponsive.jsx

- **Source** [src/components/common/TableResponsive.jsx:1](../frontend/web/src/components/common/TableResponsive.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default TableResponsive`
- **Imports** `react` (`React`)
- **Importers** [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx), [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **Definitions and signatures** `TableResponsive({ children, className = '' })` (L3)

#### src/components/delivery/AnalyticsCard.jsx

- **Source** [src/components/delivery/AnalyticsCard.jsx:1](../frontend/web/src/components/delivery/AnalyticsCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default AnalyticsCard`, `MemoizedAnalyticsCard`
- **Imports** `react` (`React`)
- **Definitions and signatures** `AnalyticsCard({ title, value, icon, trend, color = 'blue' })` (L3)

#### src/components/delivery/DeliveryCard.jsx

- **Source** [src/components/delivery/DeliveryCard.jsx:1](../frontend/web/src/components/delivery/DeliveryCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`), `react-router-dom` (`Link`), `react-icons/fi` (`FiArrowRight`, `FiClock`, `FiMapPin`, `FiPackage`), [src/components/delivery/StatusBadge.jsx](../frontend/web/src/components/delivery/StatusBadge.jsx) (`StatusBadge`)
- **Importers** [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx)
- **Definitions and signatures** `money(value)` (L6), `DeliveryCard({ order })` (L8)

#### src/components/delivery/DeliveryOfferCard.jsx

- **Source** [src/components/delivery/DeliveryOfferCard.jsx:1](../frontend/web/src/components/delivery/DeliveryOfferCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default DeliveryOfferCard`
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiCheck`, `FiMapPin`, `FiX`)
- **Importers** [src/components/delivery/DeliveryOfferCard.test.jsx](../frontend/web/src/components/delivery/DeliveryOfferCard.test.jsx), [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx), [src/pages/DeliveryPartner/Dashboard.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.jsx)
- **Definitions and signatures** `DeliveryOfferCard({ offer, actionLoading, onAccept, onReject })` (L6), `submitReject()` (L15), `submitAccept()` (L16)
- **State** `[showReject, setShowReject] → useState(false)` (L7), `[rejectionCode, setRejectionCode] → useState('AMOUNT_TOO_LOW')` (L8), `[reason, setReason] → useState('')` (L9), `[actionError, setActionError] → useState('')` (L10)
- **Tests** [src/components/delivery/DeliveryOfferCard.test.jsx](../frontend/web/src/components/delivery/DeliveryOfferCard.test.jsx)

#### src/components/delivery/DeliveryOfferCard.test.jsx

- **Source** [src/components/delivery/DeliveryOfferCard.test.jsx:1](../frontend/web/src/components/delivery/DeliveryOfferCard.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `expect`, `it`, `vi`), `@testing-library/react` (`fireEvent`, `render`, `screen`), [src/components/delivery/DeliveryOfferCard.jsx](../frontend/web/src/components/delivery/DeliveryOfferCard.jsx) (`DeliveryOfferCard`)

#### src/components/delivery/EarningsCard.jsx

- **Source** [src/components/delivery/EarningsCard.jsx:1](../frontend/web/src/components/delivery/EarningsCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`), `react-icons/fi` (`FiTrendingUp`, `FiTrendingDown`)
- **Definitions and signatures** `EarningsCard({ title, amount, change, icon, period })` (L4)

#### src/components/delivery/FilterPanel.jsx

- **Source** [src/components/delivery/FilterPanel.jsx:1](../frontend/web/src/components/delivery/FilterPanel.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default FilterPanel`
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiFilter`, `FiX`)
- **Importers** [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx)
- **Definitions and signatures** `FilterPanel({ filters, onFilterChange, onClear })` (L4), `handleFilterChange(key, value)` (L7)
- **State** `[isExpanded, setIsExpanded] → useState(false)` (L5)

#### src/components/delivery/MetricCard.jsx

- **Source** [src/components/delivery/MetricCard.jsx:1](../frontend/web/src/components/delivery/MetricCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`), `react-router-dom` (`Link`)
- **Definitions and signatures** `MetricCard({ title, value, icon, change, color = 'blue', to, ariaLabel })` (L4)

#### src/components/delivery/NotificationDrawer.jsx

- **Source** [src/components/delivery/NotificationDrawer.jsx:1](../frontend/web/src/components/delivery/NotificationDrawer.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default NotificationDrawer`
- **Imports** `react` (`React`, `useEffect`), `react-icons/fi` (`FiBell`, `FiX`, `FiCheck`, `FiTruck`, `FiDollarSign`, `FiAward`, `FiMapPin`, `FiAlertCircle`)
- **Importers** [src/layouts/DeliveryLayout.jsx](../frontend/web/src/layouts/DeliveryLayout.jsx)
- **Definitions and signatures** `NotificationDrawer({ isOpen, onClose, notifications, onMarkAsRead, onMarkAllAsRead })` (L4), `handleKeyDown(event)` (L7), `getNotificationIcon(type)` (L12)

#### src/components/delivery/OrderDetailsCard.jsx

- **Source** [src/components/delivery/OrderDetailsCard.jsx:1](../frontend/web/src/components/delivery/OrderDetailsCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`), `react-icons/fi` (`FiPackage`, `FiMapPin`, `FiUser`, `FiPhone`, `FiDollarSign`, `FiClock`)
- **Importers** [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx)
- **Definitions and signatures** `OrderDetailsCard({ order })` (L4)

#### src/components/delivery/PerformanceCard.jsx

- **Source** [src/components/delivery/PerformanceCard.jsx:1](../frontend/web/src/components/delivery/PerformanceCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`)
- **Importers** [src/pages/DeliveryPartner/Performance.jsx](../frontend/web/src/pages/DeliveryPartner/Performance.jsx)
- **Definitions and signatures** `PerformanceCard({ title, value, icon, subtitle, color = 'blue' })` (L3)

#### src/components/delivery/ProfileCard.jsx

- **Source** [src/components/delivery/ProfileCard.jsx:1](../frontend/web/src/components/delivery/ProfileCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default ProfileCard`
- **Imports** `react` (`React`), `react-icons/fi` (`FiUser`, `FiPhone`, `FiMail`, `FiMapPin`, `FiCalendar`, `FiShield`, `FiTruck`)
- **Importers** [src/pages/DeliveryPartner/Profile.jsx](../frontend/web/src/pages/DeliveryPartner/Profile.jsx)
- **Definitions and signatures** `ProfileCard({ profile, onEdit })` (L4)

#### src/components/delivery/SearchBar.jsx

- **Source** [src/components/delivery/SearchBar.jsx:1](../frontend/web/src/components/delivery/SearchBar.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SearchBar`
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiSearch`, `FiX`)
- **Importers** [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx)
- **Definitions and signatures** `SearchBar({ placeholder, onSearch, className = '' })` (L4), `handleSearch(value)` (L7), `handleClear()` (L14)
- **State** `[searchTerm, setSearchTerm] → useState('')` (L5)

#### src/components/delivery/StatusBadge.jsx

- **Source** [src/components/delivery/StatusBadge.jsx:1](../frontend/web/src/components/delivery/StatusBadge.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default StatusBadge`
- **Imports** `react` (`React`)
- **Importers** [src/components/delivery/DeliveryCard.jsx](../frontend/web/src/components/delivery/DeliveryCard.jsx), [src/pages/DeliveryPartner/Dashboard.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.jsx), [src/pages/DeliveryPartner/History.jsx](../frontend/web/src/pages/DeliveryPartner/History.jsx), [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx)
- **Definitions and signatures** `StatusBadge({ status })` (L3), `getStatusConfig(status)` (L4)

#### src/components/delivery/TimelineTracker.jsx

- **Source** [src/components/delivery/TimelineTracker.jsx:1](../frontend/web/src/components/delivery/TimelineTracker.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default TimelineTracker`
- **Imports** `react` (`React`), `react-icons/fi` (`FiCheck`, `FiClock`, `FiPackage`, `FiTruck`, `FiCheckCircle`, `FiCreditCard`)
- **Importers** [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx)
- **Definitions and signatures** `TimelineTracker({ currentStatus, isCod = false, paymentPaid = false })` (L4)

#### src/components/sections/BusinessFeatures.jsx

- **Source** [src/components/sections/BusinessFeatures.jsx:1](../frontend/web/src/components/sections/BusinessFeatures.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default BusinessFeatures`
- **Imports** `react` (`React`), `lucide-react` (`ShoppingBag`, `CreditCard`, `Truck`, `Receipt`, `Activity`, `ShieldCheck`)
- **Importers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Definitions and signatures** `BusinessFeatures()` (L4)

#### src/components/sections/MobileAppPromotion.jsx

- **Source** [src/components/sections/MobileAppPromotion.jsx:1](../frontend/web/src/components/sections/MobileAppPromotion.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`, `memo`)
- **Importers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Definitions and signatures** `MobileAppPromotion()` (L3)

#### src/components/sections/ProductCategories.jsx

- **Source** [src/components/sections/ProductCategories.jsx:1](../frontend/web/src/components/sections/ProductCategories.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default ProductCategories`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`Link`), `lucide-react` (`ArrowRight`, `LayoutGrid`), [src/services/categoryService.js](../frontend/web/src/services/categoryService.js) (`categoryService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`, `unwrapApiList`), [src/utils/categoryMapper.js](../frontend/web/src/utils/categoryMapper.js) (`mapBackendCategories`)
- **Importers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Definitions and signatures** `ProductCategories()` (L8)
- **State** `[categories, setCategories] → useState([])` (L9), `[loading, setLoading] → useState(true)` (L10)
- **Service calls** `categoryService.getCategories` (L15)

#### src/components/sections/SocialProof.jsx

- **Source** [src/components/sections/SocialProof.jsx:1](../frontend/web/src/components/sections/SocialProof.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SocialProof`
- **Imports** `react` (`React`), `lucide-react` (`Building2`, `ShoppingCart`, `Package`, `Users`)
- **Importers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Definitions and signatures** `SocialProof()` (L4)

#### src/components/sections/WholesaleDeals.jsx

- **Source** [src/components/sections/WholesaleDeals.jsx:1](../frontend/web/src/components/sections/WholesaleDeals.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default WholesaleDeals`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`Link`), `lucide-react` (`ArrowRight`, `Package`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`mapBackendProducts`)
- **Importers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Definitions and signatures** `WholesaleDeals()` (L8)
- **State** `[products, setProducts] → useState([])` (L9), `[loading, setLoading] → useState(true)` (L10)
- **Service calls** `productService.getAllProducts` (L15)

#### src/components/settings/SettingsPage.jsx

- **Source** [src/components/settings/SettingsPage.jsx:1](../frontend/web/src/components/settings/SettingsPage.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SettingsPage`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-icons/fi` (`FiBell`, `FiLock`, `FiUser`, `FiShield`, `FiMonitor`, `FiSave`, `FiLogOut`, `FiRefreshCw`), [src/hooks/useSettings.js](../frontend/web/src/hooks/useSettings.js) (`useSettings`), [src/utils/authValidationPolicy.js](../frontend/web/src/utils/authValidationPolicy.js) (`getPasswordRequirementsText`), [src/components/vendor/VendorAddressFields.jsx](../frontend/web/src/components/vendor/VendorAddressFields.jsx) (`VendorAddressFields`), [src/services/uploadService.js](../frontend/web/src/services/uploadService.js) (`uploadService`)
- **Importers** [src/pages/Admin/Settings.jsx](../frontend/web/src/pages/Admin/Settings.jsx), [src/pages/DeliveryPartner/Settings.jsx](../frontend/web/src/pages/DeliveryPartner/Settings.jsx), [src/pages/SuperAdmin/Settings.jsx](../frontend/web/src/pages/SuperAdmin/Settings.jsx), [src/pages/Vendor/Settings.jsx](../frontend/web/src/pages/Vendor/Settings.jsx)
- **Definitions and signatures** `Toast({ message, type, onClose })` (L27), `SettingsPage({ PageHeader, role = 'vendor' })` (L40), `handleProfileSubmit(e)` (L93), `handleSettingsSubmit(e)` (L98), `handlePasswordSubmit(e)` (L103), `handlePhotoChange(e)` (L116)
- **State** `[activeTab, setActiveTab] → useState(role === 'delivery' ? 'account' : 'profile')` (L65), `[profileForm, setProfileForm] → useState({})` (L66), `[settingsForm, setSettingsForm] → useState({})` (L67), `[passwordForm, setPasswordForm] → useState({ oldPassword: '', newPassword: '', confirmPassword: '' })` (L68), `[otpCode, setOtpCode] → useState('')` (L69), `[disablePassword, setDisablePassword] → useState('')` (L70), `[showDisable2FA, setShowDisable2FA] → useState(false)` (L71), `[uploadingQr, setUploadingQr] → useState(false)` (L72)
- **Service calls** `uploadService.uploadImage` (L295)

#### src/components/settings/WarehouseOriginPanel.jsx

- **Source** [src/components/settings/WarehouseOriginPanel.jsx:1](../frontend/web/src/components/settings/WarehouseOriginPanel.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default WarehouseOriginPanel`
- **Imports** `react` (`React`, `useEffect`, `useState`), [src/services/warehouseService.js](../frontend/web/src/services/warehouseService.js) (`warehouseService`)
- **Importers** [src/pages/Admin/Settings.jsx](../frontend/web/src/pages/Admin/Settings.jsx), [src/pages/SuperAdmin/Settings.jsx](../frontend/web/src/pages/SuperAdmin/Settings.jsx)
- **Definitions and signatures** `unwrap(payload)` (L4), `WarehouseOriginPanel()` (L6), `save()` (L14)
- **State** `[warehouse, setWarehouse] → useState(null)` (L7), `[form, setForm] → useState({ name: '', address: '', latitude: '', longitude: '' })` (L8), `[loading, setLoading] → useState(true)` (L9), `[saving, setSaving] → useState(false)` (L10), `[message, setMessage] → useState('')` (L11), `[error, setError] → useState('')` (L12)
- **Service calls** `warehouseService.list` (L13), `warehouseService.update` (L14)

#### src/components/superadmin/ActivityFeed.jsx

- **Source** [src/components/superadmin/ActivityFeed.jsx:1](../frontend/web/src/components/superadmin/ActivityFeed.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default ActivityFeed`
- **Imports** `react` (`React`), `react-icons/fi` (`FiUserPlus`, `FiShoppingBag`, `FiTruck`, `FiPackage`, `FiCheckCircle`)
- **Importers** [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx)
- **Definitions and signatures** `ActivityFeed({ activities })` (L4), `getIcon(type)` (L5), `getIconBg(type)` (L22)

#### src/components/superadmin/DashboardCard.jsx

- **Source** [src/components/superadmin/DashboardCard.jsx:1](../frontend/web/src/components/superadmin/DashboardCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`), `react-router-dom` (`Link`), `react-icons/fi` (`FiTrendingUp`, `FiTrendingDown`)
- **Importers** [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx), [src/pages/SuperAdmin/Platform.jsx](../frontend/web/src/pages/SuperAdmin/Platform.jsx)
- **Definitions and signatures** `DashboardCard({ title, value, growth, icon: Icon, color = 'blue', to, onClick, ariaLabel, })` (L5)

#### src/components/superadmin/DataTable.jsx

- **Source** [src/components/superadmin/DataTable.jsx:1](../frontend/web/src/components/superadmin/DataTable.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default DataTable`
- **Imports** `react` (`React`, `useState`, `useRef`, `useEffect`), [src/components/common/TableResponsive.jsx](../frontend/web/src/components/common/TableResponsive.jsx) (`TableResponsive`), [src/hooks/useViewport.js](../frontend/web/src/hooks/useViewport.js) (`useViewport`)
- **Importers** [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/Analytics.jsx](../frontend/web/src/pages/SuperAdmin/Analytics.jsx), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx)
- **Definitions and signatures** `ActionCell({ children })` (L5), `onDoc(e)` (L11), `shortenId(val)` (L72), `DataTable({ columns, data, onRowClick })` (L78)
- **State** `[open, setOpen] → useState(false)` (L6), `ref → useRef(null)` (L7)

#### src/components/superadmin/FilterDropdown.jsx

- **Source** [src/components/superadmin/FilterDropdown.jsx:1](../frontend/web/src/components/superadmin/FilterDropdown.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default FilterDropdown`
- **Imports** `react` (`React`, `useState`, `useRef`, `useEffect`, `useId`), `react-icons/fi` (`FiFilter`)
- **Importers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **Definitions and signatures** `FilterDropdown({ options = [], selected, onSelect, label = 'Filter', onClear, clearValue = 'all', })` (L8), `handleClickOutside(event)` (L23), `handleEscape(event)` (L28), `handleSelect(value)` (L40), `handleClear()` (L45)
- **State** `[isOpen, setIsOpen] → useState(false)` (L16), `dropdownRef → useRef(null)` (L17)
- **Tests** [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx)

#### src/components/superadmin/Modal.jsx

- **Source** [src/components/superadmin/Modal.jsx:1](../frontend/web/src/components/superadmin/Modal.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default Modal`
- **Imports** `react` (`React`, `useEffect`, `useId`), `react-icons/fi` (`FiX`)
- **Importers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseReceiptModal.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseReceiptModal.jsx), [src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierAllocationPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SupplierDashboard/SupplierCategories.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategories.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx)
- **Definitions and signatures** `Modal({ isOpen, onClose, title, children, size = 'md' })` (L4)

#### src/components/superadmin/NotificationDrawer.jsx

- **Source** [src/components/superadmin/NotificationDrawer.jsx:1](../frontend/web/src/components/superadmin/NotificationDrawer.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default NotificationDrawer`
- **Imports** `react` (`React`, `useState`, `useEffect`, `useRef`), `react-icons/fi` (`FiBell`, `FiX`, `FiCheck`), `react-router-dom` (`useNavigate`)
- **Importers** [src/components/superadmin/NotificationDrawer.test.jsx](../frontend/web/src/components/superadmin/NotificationDrawer.test.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx)
- **Definitions and signatures** `NotificationDrawer({ isOpen, onClose, notifications, loading, error, onRetry, onMarkRead, onMarkAllRead })` (L5), `handleClickOutside(event)` (L10)
- **State** `drawerRef → useRef(null)` (L6)
- **Tests** [src/components/superadmin/NotificationDrawer.test.jsx](../frontend/web/src/components/superadmin/NotificationDrawer.test.jsx)

#### src/components/superadmin/NotificationDrawer.test.jsx

- **Source** [src/components/superadmin/NotificationDrawer.test.jsx:1](../frontend/web/src/components/superadmin/NotificationDrawer.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`fireEvent`, `render`, `screen`), `react-router-dom` (`MemoryRouter`, `useLocation`), `vitest` (`describe`, `expect`, `it`, `vi`), [src/components/superadmin/NotificationDrawer.jsx](../frontend/web/src/components/superadmin/NotificationDrawer.jsx) (`NotificationDrawer`)

#### src/components/superadmin/PageHeader.jsx

- **Source** [src/components/superadmin/PageHeader.jsx:1](../frontend/web/src/components/superadmin/PageHeader.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default PageHeader`
- **Imports** `react` (`React`)
- **Importers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/Analytics.jsx](../frontend/web/src/pages/SuperAdmin/Analytics.jsx), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx), [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/Notifications.jsx](../frontend/web/src/pages/SuperAdmin/Notifications.jsx), [src/pages/SuperAdmin/Orders.jsx](../frontend/web/src/pages/SuperAdmin/Orders.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx), [src/pages/SuperAdmin/Platform.jsx](../frontend/web/src/pages/SuperAdmin/Platform.jsx), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/Settings.jsx](../frontend/web/src/pages/SuperAdmin/Settings.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **Definitions and signatures** `PageHeader({ title, subtitle, actions })` (L3)

#### src/components/superadmin/SearchBar.jsx

- **Source** [src/components/superadmin/SearchBar.jsx:1](../frontend/web/src/components/superadmin/SearchBar.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SearchBar`
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiSearch`)
- **Importers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **Definitions and signatures** `SearchBar({ placeholder = 'Search...', onSearch, value })` (L4), `handleChange(e)` (L7)
- **State** `[searchTerm, setSearchTerm] → useState(value &#124;&#124; '')` (L5)

#### src/components/superadmin/StatusBadge.jsx

- **Source** [src/components/superadmin/StatusBadge.jsx:1](../frontend/web/src/components/superadmin/StatusBadge.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default StatusBadge`
- **Imports** `react` (`React`)
- **Importers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierAllocationPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/SupplierSummaryCard.jsx](../frontend/web/src/pages/SuperAdmin/SupplierSummaryCard.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **Definitions and signatures** `StatusBadge({ status })` (L3), `getStatusStyles(status)` (L4), `getDotColor(status)` (L23)

#### src/components/superadmin/SuperAdminOrderManagement.jsx

- **Source** [src/components/superadmin/SuperAdminOrderManagement.jsx:1](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SuperAdminOrderManagement`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useRef`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/admin/ProcurementPanel.jsx](../frontend/web/src/components/admin/ProcurementPanel.jsx) (`ProcurementPanel`), `react-router-dom` (`useSearchParams`), `react-icons/fi` (`FiEye`, `FiPackage`, `FiCheckCircle`, `FiDollarSign`, `FiRefreshCw`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`extractAdminOrdersResponse`, `formatPaymentMethodLabel`), [src/hooks/useDebouncedValue.js](../frontend/web/src/hooks/useDebouncedValue.js) (`useDebouncedValue`), [src/hooks/useViewport.js](../frontend/web/src/hooks/useViewport.js) (`useViewport`)
- **Importers** [src/pages/SuperAdmin/Orders.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Orders.hardening.test.jsx)
- **Definitions and signatures** `PaymentMethodBadge({ method, emphasize = false })` (L63), `SuperAdminOrderManagement({ title = 'Global Orders', subtitle = 'Manage all platform orders across regions', })` (L81), `applyKpi(key)` (L199), `clearFilters()` (L212), `renderOrderCard(order)` (L246)
- **State** `[kpiFilter, setKpiFilter] → useState( initialKpi === KPI_KEYS.completed &#124;&#124; initialKpi === KPI_KEYS.cod ? initialKpi : KPI_KEYS.total )` (L88), `[orders, setOrders] → useState([])` (L91), `[pagination, setPagination] → useState(null)` (L92), `[kpiCounts, setKpiCounts] → useState({ total: 0, completed: 0, cod: 0 })` (L93), `[loading, setLoading] → useState(true)` (L94), `[error, setError] → useState(null)` (L95), `[searchInput, setSearchInput] → useState('')` (L96), `[selectedStatus, setSelectedStatus] → useState('all')` (L98), `[paymentMethodFilter, setPaymentMethodFilter] → useState('all')` (L99), `[paymentStatusFilter, setPaymentStatusFilter] → useState('all')` (L100), `[startDate, setStartDate] → useState('')` (L101), `[endDate, setEndDate] → useState('')` (L102), `[page, setPage] → useState(1)` (L103), `[selectedOrder, setSelectedOrder] → useState(null)` (L104), `[isViewModalOpen, setIsViewModalOpen] → useState(false)` (L105), `[filtersOpen, setFiltersOpen] → useState(false)` (L106), `hasLoadedOnceRef → useRef(false)` (L107)
- **Service calls** `orderService.getAllOrders` (L156), `orderService.getAllOrders` (L157), `orderService.getAllOrders` (L158), `orderService.getAllOrders` (L173)
- **Tests** [src/pages/SuperAdmin/Orders.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Orders.hardening.test.jsx)

#### src/components/vendor/AnalyticsCard.jsx

- **Source** [src/components/vendor/AnalyticsCard.jsx:1](../frontend/web/src/components/vendor/AnalyticsCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`), `react-router-dom` (`Link`)
- **Importers** [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/Profile.jsx](../frontend/web/src/pages/Vendor/Profile.jsx)
- **Definitions and signatures** `AnalyticsCard({ title, value, change, icon, color = 'blue', trend, to, onClick, ariaLabel, })` (L4)

#### src/components/vendor/BankTransferDetails.jsx

- **Source** [src/components/vendor/BankTransferDetails.jsx:1](../frontend/web/src/components/vendor/BankTransferDetails.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default BankTransferDetails`
- **Imports** `react` (`React`)
- **Importers** [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **Definitions and signatures** `BankTransferDetails({ bankDetails, amount, loading })` (L3)

#### src/components/vendor/BulkAddToCartModal.jsx

- **Source** [src/components/vendor/BulkAddToCartModal.jsx:1](../frontend/web/src/components/vendor/BulkAddToCartModal.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default BulkAddToCartModal`
- **Imports** `react` (`React`, `useEffect`), `react-router-dom` (`Link`), `react-icons/fi` (`FiMinus`, `FiPlus`, `FiShoppingCart`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/utils/bulkAddToCartUtils.js](../frontend/web/src/utils/bulkAddToCartUtils.js) (`getProductId`, `getLinePricingPreview`, `getSelectionTotals`)
- **Importers** [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx)
- **Definitions and signatures** `BulkAddToCartModal({ isOpen, products = [], quantities = {}, onQuantityChange, onClose, onConfirm, busy = false, progressLabel = '', })` (L7), `onKeyDown(event)` (L20), `handleClose()` (L40)

#### src/components/vendor/BulkOfferPreview.jsx

- **Source** [src/components/vendor/BulkOfferPreview.jsx:1](../frontend/web/src/components/vendor/BulkOfferPreview.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `getActiveBulkTierIndex`, `formatBulkUnitPrice`, `default BulkOfferPreview`
- **Imports** `react` (`React`, `useMemo`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`normalizeBulkPricing`)
- **Importers** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx)
- **Definitions and signatures** `getActiveBulkTierIndex(tiers = [], quantity = 0)` (L4), `formatBulkUnitPrice(value)` (L16), `BulkOfferPreview({ bulkPricing = [], basePrice = 0, quantity = 1 })` (L22)
- **Tests** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx)

#### src/components/vendor/BulkPricingTable.jsx

- **Source** [src/components/vendor/BulkPricingTable.jsx:1](../frontend/web/src/components/vendor/BulkPricingTable.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default BulkPricingTable`
- **Imports** `react` (`React`)
- **Importers** [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx)
- **Definitions and signatures** `getMinQty(tier)` (L3), `BulkPricingTable({ bulkPricing, basePrice, currentQuantity })` (L5)

#### src/components/vendor/CartItem.jsx

- **Source** [src/components/vendor/CartItem.jsx:1](../frontend/web/src/components/vendor/CartItem.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CartItem`
- **Imports** `react` (`React`), `react-icons/fi` (`FiTrash2`, `FiPlus`, `FiMinus`)
- **Importers** [src/pages/Vendor/Cart.jsx](../frontend/web/src/pages/Vendor/Cart.jsx)
- **Definitions and signatures** `CartItem({ item, onUpdateQuantity, onRemove, quantityEditingDisabled = false, removing = false, })` (L4), `calculateSavings()` (L13)

#### src/components/vendor/FilterPanel.jsx

- **Source** [src/components/vendor/FilterPanel.jsx:1](../frontend/web/src/components/vendor/FilterPanel.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default FilterPanel`
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiFilter`, `FiChevronDown`, `FiChevronUp`)
- **Importers** [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx)
- **Definitions and signatures** `getCategoryId(category)` (L4), `getCategoryName(category)` (L11), `FilterPanel({ categories, brands, onFilterChange, className = '' })` (L18), `handleCategoryToggle(category)` (L26), `handleBrandToggle(brand)` (L35), `handlePriceChange(field, value)` (L43), `handleAvailabilityChange(value)` (L49), `handleSortChange(value)` (L54), `applyFilters(filters)` (L59), `clearFilters()` (L73)
- **State** `[isExpanded, setIsExpanded] → useState(true)` (L19), `[selectedCategoryIds, setSelectedCategoryIds] → useState([])` (L20), `[selectedBrands, setSelectedBrands] → useState([])` (L21), `[priceRange, setPriceRange] → useState({ min: '', max: '' })` (L22), `[availability, setAvailability] → useState('all')` (L23), `[sortBy, setSortBy] → useState('relevance')` (L24)

#### src/components/vendor/NotificationDrawer.jsx

- **Source** [src/components/vendor/NotificationDrawer.jsx:1](../frontend/web/src/components/vendor/NotificationDrawer.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default NotificationDrawer`
- **Imports** `react` (`React`), `react-icons/fi` (`FiBell`, `FiX`, `FiCheck`, `FiShoppingCart`, `FiTruck`, `FiPackage`, `FiTag`)
- **Importers** [src/components/vendor/NotificationDrawer.test.jsx](../frontend/web/src/components/vendor/NotificationDrawer.test.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx)
- **Definitions and signatures** `NotificationDrawer({ isOpen, onClose, notifications = [] })` (L4), `getNotificationIcon(type)` (L5), `getNotificationColor(type)` (L22)
- **Tests** [src/components/vendor/NotificationDrawer.test.jsx](../frontend/web/src/components/vendor/NotificationDrawer.test.jsx)

#### src/components/vendor/NotificationDrawer.test.jsx

- **Source** [src/components/vendor/NotificationDrawer.test.jsx:1](../frontend/web/src/components/vendor/NotificationDrawer.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`), `vitest` (`describe`, `expect`, `it`, `vi`), [src/components/vendor/NotificationDrawer.jsx](../frontend/web/src/components/vendor/NotificationDrawer.jsx) (`NotificationDrawer`)

#### src/components/vendor/OrderCard.jsx

- **Source** [src/components/vendor/OrderCard.jsx:1](../frontend/web/src/components/vendor/OrderCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`), `react-icons/fi` (`FiEye`, `FiFileText`, `FiDownload`, `FiMapPin`, `FiTruck`, `FiPackage`, `FiClock`)
- **Importers** [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx)
- **Definitions and signatures** `OrderCard({ order, onViewDetails, onViewInvoice, onDownloadInvoice, onTrack, })` (L7), `getStatusColor(status)` (L14), `getStatusIcon(status)` (L37), `handleView()` (L54), `handleInvoice()` (L55), `handleDownload()` (L56), `handleTrack()` (L57)

#### src/components/vendor/OrderTimeline.jsx

- **Source** [src/components/vendor/OrderTimeline.jsx:1](../frontend/web/src/components/vendor/OrderTimeline.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default OrderTimeline`
- **Imports** `react` (`React`), `react-icons/fi` (`FiCheck`, `FiClock`, `FiPackage`, `FiTruck`, `FiHome`)
- **Importers** [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **Definitions and signatures** `OrderTimeline({ timeline })` (L4), `getStepIcon(status)` (L9)

#### src/components/vendor/PageHeader.jsx

- **Source** [src/components/vendor/PageHeader.jsx:1](../frontend/web/src/components/vendor/PageHeader.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default PageHeader`
- **Imports** `react` (`React`)
- **Importers** [src/pages/DeliveryPartner/Settings.jsx](../frontend/web/src/pages/DeliveryPartner/Settings.jsx), [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/Cart.jsx](../frontend/web/src/pages/Vendor/Cart.jsx), [src/pages/Vendor/Categories.jsx](../frontend/web/src/pages/Vendor/Categories.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx), [src/pages/Vendor/Profile.jsx](../frontend/web/src/pages/Vendor/Profile.jsx), [src/pages/Vendor/Settings.jsx](../frontend/web/src/pages/Vendor/Settings.jsx), [src/pages/Vendor/Wishlist.jsx](../frontend/web/src/pages/Vendor/Wishlist.jsx)
- **Definitions and signatures** `PageHeader({ title, subtitle, actions, breadcrumbs })` (L3)

#### src/components/vendor/PaymentProofForm.jsx

- **Source** [src/components/vendor/PaymentProofForm.jsx:1](../frontend/web/src/components/vendor/PaymentProofForm.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default PaymentProofForm`
- **Imports** `react` (`React`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiUpload`, `FiFileText`), [src/services/paymentService.js](../frontend/web/src/services/paymentService.js) (`paymentService`)
- **Importers** [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **Definitions and signatures** `PaymentProofForm({ orderId, onSuccess, disabled = false, submitLabel = 'Submit Payment Proof' })` (L6), `handleSubmit(event)` (L12)
- **State** `[utrNumber, setUtrNumber] → useState('')` (L7), `[screenshot, setScreenshot] → useState(null)` (L8), `[submitting, setSubmitting] → useState(false)` (L9), `[error, setError] → useState('')` (L10)
- **Service calls** `paymentService.uploadBankTransferProof` (L33)

#### src/components/vendor/ProductCard.jsx

- **Source** [src/components/vendor/ProductCard.jsx:1](../frontend/web/src/components/vendor/ProductCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`, `useMemo`, `useState`), `react-router-dom` (`Link`), `react-icons/fi` (`FiShoppingCart`, `FiHeart`, `FiEye`, `FiStar`, `FiPlus`, `FiMinus`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`getProductImageKey`), [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js) (`resolveEffectiveUnitPrice`)
- **Importers** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx)
- **Definitions and signatures** `ProductCard({ product, onAddToCart, onAddToWishlist, onViewDetails, selectable = false, selected = false, onToggleSelect, hideAddToCart = false, hideStock = false, })` (L7), `calculateDiscount()` (L32), `handleQuantityChange(delta)` (L39), `handleAddToCartClick()` (L49)
- **State** `[quantity, setQuantity] → useState(product.minimumOrderQuantity ?? product.moq ?? 1)` (L24)
- **Tests** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx)

#### src/components/vendor/ProductCard.test.jsx

- **Source** [src/components/vendor/ProductCard.test.jsx:1](../frontend/web/src/components/vendor/ProductCard.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), `@testing-library/react` (`render`, `screen`), `react-router-dom` (`MemoryRouter`), [src/components/vendor/ProductCard.jsx](../frontend/web/src/components/vendor/ProductCard.jsx) (`ProductCard`), [src/components/vendor/BulkOfferPreview.jsx](../frontend/web/src/components/vendor/BulkOfferPreview.jsx) (`BulkOfferPreview`, `getActiveBulkTierIndex`), [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js) (`resolveEffectiveUnitPrice`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`mapBackendProduct`)

#### src/components/vendor/SearchBar.jsx

- **Source** [src/components/vendor/SearchBar.jsx:1](../frontend/web/src/components/vendor/SearchBar.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SearchBar`
- **Imports** `react` (`React`, `useEffect`, `useRef`, `useState`), `react-icons/fi` (`FiSearch`, `FiX`)
- **Importers** [src/components/vendor/SearchBar.test.jsx](../frontend/web/src/components/vendor/SearchBar.test.jsx), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx)
- **Definitions and signatures** `SearchBar({ onSearch, placeholder = 'Search products...', className = '' })` (L6), `scheduleSearch(value, immediate = false)` (L16), `handleSearch(value)` (L35), `handleClear()` (L40)
- **State** `[searchTerm, setSearchTerm] → useState('')` (L7), `debounceRef → useRef(null)` (L8)
- **Tests** [src/components/vendor/SearchBar.test.jsx](../frontend/web/src/components/vendor/SearchBar.test.jsx)

#### src/components/vendor/SearchBar.test.jsx

- **Source** [src/components/vendor/SearchBar.test.jsx:1](../frontend/web/src/components/vendor/SearchBar.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `act`, `fireEvent`, `within`), `@testing-library/user-event` (`userEvent`), `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`, `afterEach`), [src/components/vendor/SearchBar.jsx](../frontend/web/src/components/vendor/SearchBar.jsx) (`SearchBar`)

#### src/components/vendor/StatsCard.jsx

- **Source** [src/components/vendor/StatsCard.jsx:1](../frontend/web/src/components/vendor/StatsCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`)
- **Importers** [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx)
- **Definitions and signatures** `StatsCard({ title, value, icon })` (L3)

#### src/components/vendor/StatusBadge.jsx

- **Source** [src/components/vendor/StatusBadge.jsx:1](../frontend/web/src/components/vendor/StatusBadge.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default CallExpression`
- **Imports** `react` (`React`)
- **Importers** [src/components/vendor/StatusBadge.test.jsx](../frontend/web/src/components/vendor/StatusBadge.test.jsx), [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **Definitions and signatures** `StatusBadge({ status, size = 'md' })` (L3), `getStatusConfig(status)` (L4)
- **Tests** [src/components/vendor/StatusBadge.test.jsx](../frontend/web/src/components/vendor/StatusBadge.test.jsx)

#### src/components/vendor/StatusBadge.test.jsx

- **Source** [src/components/vendor/StatusBadge.test.jsx:1](../frontend/web/src/components/vendor/StatusBadge.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`), `vitest` (`describe`, `expect`, `it`), [src/components/vendor/StatusBadge.jsx](../frontend/web/src/components/vendor/StatusBadge.jsx) (`StatusBadge`)

#### src/components/vendor/VendorAddressFields.jsx

- **Source** [src/components/vendor/VendorAddressFields.jsx:1](../frontend/web/src/components/vendor/VendorAddressFields.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default VendorAddressFields`
- **Imports** `react` (`React`)
- **Importers** [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx)
- **Definitions and signatures** `VendorAddressFields({ value, onChange, errors = {}, idPrefix = 'vendor-address', })` (L6), `updateField(field, fieldValue)` (L12)

#### src/components/vendor/WishlistCard.jsx

- **Source** [src/components/vendor/WishlistCard.jsx:1](../frontend/web/src/components/vendor/WishlistCard.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default WishlistCard`
- **Imports** `react` (`React`), `react-icons/fi` (`FiHeart`, `FiShoppingCart`, `FiTrash2`, `FiBell`)
- **Importers** [src/pages/Vendor/Wishlist.jsx](../frontend/web/src/pages/Vendor/Wishlist.jsx)
- **Definitions and signatures** `WishlistCard({ item, onAddToCart, onRemove, onToggleNotify, disabled = false })` (L4), `getStatusColor(status)` (L5), `getStatusText(status)` (L18)

#### src/context/AuthContext.jsx

- **Source** [src/context/AuthContext.jsx:1](../frontend/web/src/context/AuthContext.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `useAuth`, `AuthProvider`
- **Imports** `react` (`createContext`, `useCallback`, `useContext`, `useEffect`, `useState`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`), [src/utils/loginErrorMapper.js](../frontend/web/src/utils/loginErrorMapper.js) (`mapLoginError`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/utils/authStorage.js](../frontend/web/src/utils/authStorage.js) (`clearAuthStorage`, `getCsrfToken`, `getRefreshToken`, `persistSession`), [src/utils/csrf.js](../frontend/web/src/utils/csrf.js) (`fetchCsrfToken`), [src/utils/roleMap.js](../frontend/web/src/utils/roleMap.js) (`mapBackendRoleToFrontend`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/context/AuthContext.test.jsx](../frontend/web/src/context/AuthContext.test.jsx), [src/hooks/useLogout.js](../frontend/web/src/hooks/useLogout.js), [src/hooks/useProfile.js](../frontend/web/src/hooks/useProfile.js), [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx), [src/layouts/DashboardLayout.jsx](../frontend/web/src/layouts/DashboardLayout.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx), [src/layouts/SupplierDashboardLayout.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Login.test.jsx](../frontend/web/src/pages/Auth/Login.test.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/Register.test.jsx](../frontend/web/src/pages/Auth/Register.test.jsx), [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx), [src/routes/ProtectedRoute.jsx](../frontend/web/src/routes/ProtectedRoute.jsx)
- **Definitions and signatures** `useAuth()` (L12), `AuthProvider({ children })` (L20), `initializeAuth()` (L92), `onStorage(e)` (L102), `login(mobile, password)` (L120), `verify2FALogin(userId, code)` (L136), `register(userData)` (L147), `logout()` (L178)
- **State** `[user, setUser] → useState(null)` (L21), `[role, setRole] → useState(null)` (L22), `[isAuthenticated, setIsAuthenticated] → useState(false)` (L23), `[loading, setLoading] → useState(true)` (L24)
- **Service calls** `authService.getCurrentUser` (L54), `authService.refreshToken` (L76), `authService.login` (L122), `authService.verify2FALogin` (L138), `authService.register` (L151), `authService.logout` (L186)
- **Tests** [src/context/AuthContext.test.jsx](../frontend/web/src/context/AuthContext.test.jsx), [src/pages/Auth/Login.test.jsx](../frontend/web/src/pages/Auth/Login.test.jsx), [src/pages/Auth/Register.test.jsx](../frontend/web/src/pages/Auth/Register.test.jsx)

#### src/context/AuthContext.test.jsx

- **Source** [src/context/AuthContext.test.jsx:1](../frontend/web/src/context/AuthContext.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `act`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`AuthProvider`, `useAuth`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/utils/authStorage.js](../frontend/web/src/utils/authStorage.js) (`getAccessToken`, `getAuthSessionKey`, `getCsrfToken`, `getRefreshToken`, `getTabSessionId`)

#### src/context/MaintenanceContext.jsx

- **Source** [src/context/MaintenanceContext.jsx:1](../frontend/web/src/context/MaintenanceContext.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `MaintenanceProvider`, `useMaintenanceMode`, `default MaintenanceProvider`
- **Imports** `react` (`createContext`, `useCallback`, `useContext`, `useEffect`, `useMemo`, `useState`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`), [src/utils/loginErrorMapper.js](../frontend/web/src/utils/loginErrorMapper.js) (`getFriendlyMaintenanceMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/components/common/MaintenanceBanner.jsx](../frontend/web/src/components/common/MaintenanceBanner.jsx), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx)
- **Definitions and signatures** `refreshMaintenanceStatus()` (L9), `unwrapPayload(response)` (L12), `MaintenanceProvider({ children })` (L16), `useMaintenanceMode()` (L56)
- **State** `[maintenanceMode, setMaintenanceMode] → useState(false)` (L17), `[maintenanceMessage, setMaintenanceMessage] → useState('')` (L18), `[loading, setLoading] → useState(true)` (L19)
- **Transport call sites** `GET /settings/public/config` (L23)

#### src/hooks/useBankTransfer.js

- **Source** [src/hooks/useBankTransfer.js:1](../frontend/web/src/hooks/useBankTransfer.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useBankTransferDetails`, `useBankTransferProof`, `default useBankTransferProof`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), [src/services/paymentService.js](../frontend/web/src/services/paymentService.js) (`paymentService`), [src/utils/bankTransferUtils.js](../frontend/web/src/utils/bankTransferUtils.js) (`mapPaymentProof`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`, `getUserFacingErrorMessage`)
- **Importers** [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **Definitions and signatures** `useBankTransferDetails()` (L6), `load()` (L14), `useBankTransferProof(orderId)` (L41)
- **State** `[bankDetails, setBankDetails] → useState(null)` (L7), `[loading, setLoading] → useState(true)` (L8), `[error, setError] → useState(null)` (L9), `[proof, setProof] → useState(null)` (L42), `[bankDetails, setBankDetails] → useState(null)` (L43), `[orderInfo, setOrderInfo] → useState(null)` (L44), `[loading, setLoading] → useState(true)` (L45), `[error, setError] → useState(null)` (L46)
- **Service calls** `paymentService.getBankTransferDetails` (L18), `paymentService.getBankTransferByOrder` (L57)

#### src/hooks/useCart.js

- **Source** [src/hooks/useCart.js:1](../frontend/web/src/hooks/useCart.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `CART_UPDATED_EVENT`, `useCart`, `default useCart`
- **Imports** `react` (`useCallback`, `useEffect`, `useMemo`, `useRef`, `useState`), [src/services/cartService.js](../frontend/web/src/services/cartService.js) (`cartService`), [src/utils/cartMapper.js](../frontend/web/src/utils/cartMapper.js) (`mapBackendCart`), [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js) (`calculateCartTotals`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`, `getUserFacingErrorMessage`)
- **Importers** [src/hooks/useCart.test.js](../frontend/web/src/hooks/useCart.test.js), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx), [src/pages/Vendor/Cart.jsx](../frontend/web/src/pages/Vendor/Cart.jsx), [src/pages/Vendor/Cart.test.jsx](../frontend/web/src/pages/Vendor/Cart.test.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx), [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx), [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx), [src/pages/Vendor/Wishlist.jsx](../frontend/web/src/pages/Vendor/Wishlist.jsx)
- **Definitions and signatures** `extractCartPayload(response)` (L10), `emitCartUpdated()` (L14), `useCart({ autoLoad = true } = {})` (L19), `onCartUpdated()` (L60)
- **State** `[cart, setCart] → useState(null)` (L20), `[loading, setLoading] → useState(autoLoad)` (L21), `[error, setError] → useState(null)` (L22), `[actionLoading, setActionLoading] → useState(false)` (L23), `addInFlightRef → useRef(false)` (L24), `skipReloadRef → useRef(false)` (L25)
- **Service calls** `cartService.getCart` (L38), `cartService.addToCart` (L82), `cartService.removeFromCart` (L106), `cartService.updateQuantity` (L128)
- **Tests** [src/hooks/useCart.test.js](../frontend/web/src/hooks/useCart.test.js), [src/pages/Vendor/Cart.test.jsx](../frontend/web/src/pages/Vendor/Cart.test.jsx), [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)

#### src/hooks/useCart.test.js

- **Source** [src/hooks/useCart.test.js:1](../frontend/web/src/hooks/useCart.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `waitFor`, `act`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`), [src/services/cartService.js](../frontend/web/src/services/cartService.js) (`cartService`)

#### src/hooks/useCategories.js

- **Source** [src/hooks/useCategories.js:1](../frontend/web/src/hooks/useCategories.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useCategories`, `default useCategories`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), [src/services/categoryService.js](../frontend/web/src/services/categoryService.js) (`categoryService`), [src/utils/categoryMapper.js](../frontend/web/src/utils/categoryMapper.js) (`mapBackendCategories`, `mapBackendCategory`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`, `unwrapApiList`, `getUserFacingErrorMessage`)
- **Importers** [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Vendor/Categories.jsx](../frontend/web/src/pages/Vendor/Categories.jsx), [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)
- **Definitions and signatures** `useCategories()` (L7), `refetch()` (L138)
- **State** `[categories, setCategories] → useState([])` (L8), `[loading, setLoading] → useState(true)` (L9), `[refreshing, setRefreshing] → useState(false)` (L10), `[saving, setSaving] → useState(false)` (L11), `[error, setError] → useState(null)` (L12), `[actionError, setActionError] → useState(null)` (L13), `[successMessage, setSuccessMessage] → useState(null)` (L14)
- **Service calls** `categoryService.getCategories` (L25), `categoryService.createCategory` (L67), `categoryService.updateCategory` (L89), `categoryService.deleteCategory` (L111)
- **Tests** [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)

#### src/hooks/useCheckout.js

- **Source** [src/hooks/useCheckout.js:1](../frontend/web/src/hooks/useCheckout.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `mapPaymentMethodToBackend`, `buildShippingAddress`, `useCheckout`, `default useCheckout`
- **Imports** `react` (`useCallback`, `useRef`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`useNavigate`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/services/paymentService.js](../frontend/web/src/services/paymentService.js) (`paymentService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`mapBackendOrder`), [src/utils/razorpayCheckout.js](../frontend/web/src/utils/razorpayCheckout.js) (`openRazorpayCheckout`), [src/utils/csrf.js](../frontend/web/src/utils/csrf.js) (`fetchCsrfToken`), [src/utils/orderReconciliation.js](../frontend/web/src/utils/orderReconciliation.js) (`isDefiniteOrderFailure`, `isUncertainOrderError`)
- **Importers** [src/hooks/useCheckout.test.js](../frontend/web/src/hooks/useCheckout.test.js), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx)
- **Definitions and signatures** `mapPaymentMethodToBackend(paymentId)` (L27), `isPlaceOrderInFlightGlobally()` (L37), `setPlaceOrderInFlightGlobally(inFlight)` (L40), `unwrapPayload(response)` (L46), `reconcileCreatedOrder(idempotencyKey, lastPayload = null)` (L50), `buildShippingAddress(formData)` (L83), `processOnlinePayment(orderId, mappedOrder, formData)` (L96), `processHybridPayment(orderId, mappedOrder, formData, totalAmount)` (L123), `useCheckout({ onSuccess } = {})` (L167)
- **State** `[submitting, setSubmitting] → useState(false)` (L169), `[error, setError] → useState(null)` (L170), `placeOrderInFlightRef → useRef(false)` (L171)
- **Service calls** `orderService.createOrder` (L56), `orderService.getAllOrders` (L69), `paymentService.initiatePayment` (L97), `paymentService.verifyPayment` (L114), `paymentService.hybridPayment` (L125), `paymentService.verifyPayment` (L157), `orderService.createOrder` (L221), `paymentService.failPayment` (L265), `paymentService.failPayment` (L273)
- **Tests** [src/hooks/useCheckout.test.js](../frontend/web/src/hooks/useCheckout.test.js)

#### src/hooks/useCheckout.test.js

- **Source** [src/hooks/useCheckout.test.js:1](../frontend/web/src/hooks/useCheckout.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `act`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js) (`useCheckout`, `buildShippingAddress`, `mapPaymentMethodToBackend`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`)

#### src/hooks/useCredit.js

- **Source** [src/hooks/useCredit.js:1](../frontend/web/src/hooks/useCredit.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useCredit`, `default useCredit`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/services/creditService.js](../frontend/web/src/services/creditService.js) (`creditService`)
- **Importers** [src/hooks/useVendorAnalytics.js](../frontend/web/src/hooks/useVendorAnalytics.js), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx)
- **Definitions and signatures** `unwrapCredit(payload)` (L6), `useCredit({ autoLoad = true } = {})` (L17)
- **State** `[credit, setCredit] → useState(null)` (L18), `[ledger, setLedger] → useState([])` (L19), `[loading, setLoading] → useState(Boolean(autoLoad))` (L20), `[error, setError] → useState(null)` (L21)
- **Service calls** `creditService.getCredit` (L27), `creditService.getLedger` (L38)

#### src/hooks/useDebouncedValue.js

- **Source** [src/hooks/useDebouncedValue.js:1](../frontend/web/src/hooks/useDebouncedValue.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useDebouncedValue`, `default useDebouncedValue`
- **Imports** `react` (`useEffect`, `useState`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/Admin/Support.jsx](../frontend/web/src/pages/Admin/Support.jsx)
- **Definitions and signatures** `useDebouncedValue(value, delay = 300)` (L3)
- **State** `[debounced, setDebounced] → useState(value)` (L4)

#### src/hooks/useDelivery.js

- **Source** [src/hooks/useDelivery.js:1](../frontend/web/src/hooks/useDelivery.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useDelivery`, `default useDelivery`
- **Imports** `react` (`useCallback`, `useEffect`, `useRef`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/hooks/useOrderStatusSync.js](../frontend/web/src/hooks/useOrderStatusSync.js) (`useOrderStatusSync`), [src/services/deliveryService.js](../frontend/web/src/services/deliveryService.js) (`deliveryService`), [src/utils/deliveryMapper.js](../frontend/web/src/utils/deliveryMapper.js) (`buildEarningsSeries`, `buildPerformanceMetrics`, `computeDeliveryAnalytics`, `mapDeliveryHistory`, `mapDeliveryOffer`, `mapNotifications`, `mapShipmentToDeliveryOrder`, `mapShipmentsToDeliveryOrders`, `mapUserToDeliveryProfile`)
- **Importers** [src/layouts/DeliveryLayout.jsx](../frontend/web/src/layouts/DeliveryLayout.jsx), [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx), [src/pages/DeliveryPartner/Dashboard.hardening.test.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.hardening.test.jsx), [src/pages/DeliveryPartner/Dashboard.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.jsx), [src/pages/DeliveryPartner/Earnings.jsx](../frontend/web/src/pages/DeliveryPartner/Earnings.jsx), [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx), [src/pages/DeliveryPartner/Performance.jsx](../frontend/web/src/pages/DeliveryPartner/Performance.jsx), [src/pages/DeliveryPartner/Profile.jsx](../frontend/web/src/pages/DeliveryPartner/Profile.jsx)
- **Definitions and signatures** `loadSafely(loader, fallback = null)` (L33), `useDelivery({ autoLoad = true } = {})` (L49)
- **State** `[assignments, setAssignments] → useState([])` (L51), `[offers, setOffers] → useState([])` (L52), `[history, setHistory] → useState([])` (L54), `[profile, setProfile] → useState(null)` (L56), `[notifications, setNotifications] → useState([])` (L58), `[analytics, setAnalytics] → useState(null)` (L60), `[earningsSeries, setEarningsSeries] → useState([])` (L62), `[performanceMetrics, setPerformanceMetrics] → useState(null)` (L64), `[loading, setLoading] → useState(Boolean(autoLoad))` (L66), `[error, setError] → useState(null)` (L68), `[profileError, setProfileError] → useState(null)` (L70), `[actionLoading, setActionLoading] → useState(false)` (L72), `hasLoadedOnceRef → useRef(false)` (L73), `realtimeRefreshRef → useRef(null)` (L206)
- **Service calls** `deliveryService.getMyAssignments` (L101), `deliveryService.getMyOffers` (L102), `deliveryService.getDeliveryHistory` (L104), `deliveryService.getProfile` (L106), `deliveryService.getNotifications` (L114), `deliveryService.getDeliveryAnalytics` (L116), `deliveryService.getProfile` (L222), `deliveryService.getShipmentDetails` (L266), `deliveryService.acceptDelivery` (L298), `deliveryService.rejectAssignment` (L334), `deliveryService.acceptDeliveryOffer` (L363), `deliveryService.rejectDeliveryOffer` (L379), `deliveryService.pickUpDelivery` (L402), `deliveryService.startDelivery` (L438), `deliveryService.markAsDelivered` (L474), `deliveryService.collectCodPayment` (L510), `deliveryService.completeDelivery` (L546), `deliveryService.updateProfile` (L580), `deliveryService.markNotificationRead` (L608), `deliveryService.markAllNotificationsRead` (L623)
- **Tests** [src/pages/DeliveryPartner/Dashboard.hardening.test.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.hardening.test.jsx)

#### src/hooks/useDeliveryAssignment.js

- **Source** [src/hooks/useDeliveryAssignment.js:1](../frontend/web/src/hooks/useDeliveryAssignment.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useDeliveryAssignment`, `default useDeliveryAssignment`
- **Imports** `react` (`useCallback`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/services/deliveryService.js](../frontend/web/src/services/deliveryService.js) (`deliveryService`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`adminService`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/adminDeliveryMapper.js](../frontend/web/src/utils/adminDeliveryMapper.js) (`mapAdminDeliveryPartners`, `mapAdminDeliveryQueue`, `mapAdminDeliveryHistory`)
- **Importers** [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx)
- **Definitions and signatures** `useDeliveryAssignment({ autoLoad = true } = {})` (L13)
- **State** `[queue, setQueue] → useState([])` (L14), `[history, setHistory] → useState([])` (L15), `[partners, setPartners] → useState([])` (L16), `[pendingOrders, setPendingOrders] → useState([])` (L17), `[loading, setLoading] → useState(Boolean(autoLoad))` (L18), `[actionLoading, setActionLoading] → useState(false)` (L19), `[error, setError] → useState(null)` (L20)
- **Service calls** `deliveryService.getDeliveryQueue` (L30), `deliveryService.getDeliveryHistory` (L31), `adminService.getUsers` (L32), `orderService.getAllOrders` (L33), `deliveryService.createShipment` (L105), `deliveryService.getDeliveryQueue` (L106), `deliveryService.assignDeliveryPartner` (L111), `deliveryService.assignDeliveryPartner` (L114), `deliveryService.reassignDeliveryPartner` (L134), `deliveryService.createShipment` (L156), `deliveryService.getDeliveryQueue` (L157), `deliveryService.createDeliveryOffer` (L161)

#### src/hooks/useFocusTrap.js

- **Source** [src/hooks/useFocusTrap.js:1](../frontend/web/src/hooks/useFocusTrap.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useFocusTrap`
- **Imports** `react` (`useEffect`, `useRef`)
- **Importers** [src/components/common/ConfirmDialog.jsx](../frontend/web/src/components/common/ConfirmDialog.jsx)
- **Definitions and signatures** `useFocusTrap(isActive)` (L6), `getFocusableElements()` (L17), `handleKeyDown(event)` (L23)
- **State** `containerRef → useRef(null)` (L7), `previousFocusRef → useRef(null)` (L8)

#### src/hooks/useLogout.js

- **Source** [src/hooks/useLogout.js:1](../frontend/web/src/hooks/useLogout.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useLogout`
- **Imports** `react-router-dom` (`useNavigate`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`)
- **Importers** [src/hooks/useLogout.test.js](../frontend/web/src/hooks/useLogout.test.js), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx)
- **Definitions and signatures** `useLogout()` (L4)
- **Tests** [src/hooks/useLogout.test.js](../frontend/web/src/hooks/useLogout.test.js)

#### src/hooks/useLogout.test.js

- **Source** [src/hooks/useLogout.test.js:1](../frontend/web/src/hooks/useLogout.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `@testing-library/react` (`renderHook`, `act`), `react-router-dom` (`MemoryRouter`), [src/hooks/useLogout.js](../frontend/web/src/hooks/useLogout.js) (`useLogout`)

#### src/hooks/useLogoutConfirm.jsx

- **Source** [src/hooks/useLogoutConfirm.jsx:1](../frontend/web/src/hooks/useLogoutConfirm.jsx#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useLogoutConfirm`
- **Imports** `react` (`useState`, `useCallback`), [src/components/common/ConfirmDialog.jsx](../frontend/web/src/components/common/ConfirmDialog.jsx) (`ConfirmDialog`), [src/hooks/useLogout.js](../frontend/web/src/hooks/useLogout.js) (`useLogout`)
- **Importers** [src/hooks/useLogoutConfirm.test.jsx](../frontend/web/src/hooks/useLogoutConfirm.test.jsx), [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx), [src/layouts/DeliveryLayout.jsx](../frontend/web/src/layouts/DeliveryLayout.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx), [src/layouts/SupplierDashboardLayout.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx)
- **Definitions and signatures** `useLogoutConfirm()` (L5), `LogoutConfirmDialog()` (L31)
- **State** `[isOpen, setIsOpen] → useState(false)` (L6), `[isLoading, setIsLoading] → useState(false)` (L7)
- **Tests** [src/hooks/useLogoutConfirm.test.jsx](../frontend/web/src/hooks/useLogoutConfirm.test.jsx)

#### src/hooks/useLogoutConfirm.test.jsx

- **Source** [src/hooks/useLogoutConfirm.test.jsx:1](../frontend/web/src/hooks/useLogoutConfirm.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `fireEvent`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`)

#### src/hooks/useMobileSidebar.js

- **Source** [src/hooks/useMobileSidebar.js:1](../frontend/web/src/hooks/useMobileSidebar.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useMobileSidebar`
- **Imports** `react` (`useState`, `useEffect`, `useCallback`), `react-router-dom` (`useLocation`)
- **Importers** [src/hooks/useMobileSidebar.test.jsx](../frontend/web/src/hooks/useMobileSidebar.test.jsx), [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx), [src/layouts/DeliveryLayout.jsx](../frontend/web/src/layouts/DeliveryLayout.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx), [src/layouts/SupplierDashboardLayout.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx)
- **Definitions and signatures** `useMobileSidebar()` (L4), `handleEscape(event)` (L19)
- **State** `[mobileMenuOpen, setMobileMenuOpen] → useState(false)` (L5)
- **Tests** [src/hooks/useMobileSidebar.test.jsx](../frontend/web/src/hooks/useMobileSidebar.test.jsx)

#### src/hooks/useMobileSidebar.test.jsx

- **Source** [src/hooks/useMobileSidebar.test.jsx:1](../frontend/web/src/hooks/useMobileSidebar.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `fireEvent`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`, `useNavigate`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`)

#### src/hooks/useNotifications.js

- **Source** [src/hooks/useNotifications.js:1](../frontend/web/src/hooks/useNotifications.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useNotifications`, `default useNotifications`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/services/notificationService.js](../frontend/web/src/services/notificationService.js) (`notificationService`), [src/utils/deliveryMapper.js](../frontend/web/src/utils/deliveryMapper.js) (`mapNotifications`), [src/hooks/useOrderStatusSync.js](../frontend/web/src/hooks/useOrderStatusSync.js) (`getSocket`)
- **Importers** [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx), [src/pages/Admin/Notifications.jsx](../frontend/web/src/pages/Admin/Notifications.jsx)
- **Definitions and signatures** `useNotifications({ autoLoad = true, page = 1, limit = 20, read, category } = {})` (L8), `onNotification(notification)` (L34)
- **State** `[notifications, setNotifications] → useState([])` (L9), `[loading, setLoading] → useState(Boolean(autoLoad))` (L10), `[error, setError] → useState(null)` (L11), `[unreadCount, setUnreadCount] → useState(0)` (L12)
- **Service calls** `notificationService.getNotifications` (L18), `notificationService.getUnreadCount` (L18), `notificationService.markAsRead` (L54), `notificationService.markAllAsRead` (L63)

#### src/hooks/useOrderStatusSync.js

- **Source** [src/hooks/useOrderStatusSync.js:1](../frontend/web/src/hooks/useOrderStatusSync.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `getSocket`, `useOrderStatusSync`, `default useOrderStatusSync`
- **Imports** `react` (`useEffect`, `useRef`), `socket.io-client` (`io`), [src/utils/authStorage.js](../frontend/web/src/utils/authStorage.js) (`getAccessToken`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js)
- **Definitions and signatures** `resolveSocketUrl()` (L5), `getSocket()` (L14), `useOrderStatusSync(onStatusUpdated)` (L29), `handleUpdate(event)` (L37)
- **State** `handlerRef → useRef(onStatusUpdated)` (L30)

#### src/hooks/useOrders.js

- **Source** [src/hooks/useOrders.js:1](../frontend/web/src/hooks/useOrders.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useOrders`, `useOrderDetails`, `default useOrders`
- **Imports** `react` (`useCallback`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`computeOrderStats`, `mapBackendOrder`), [src/utils/orderStatusSync.js](../frontend/web/src/utils/orderStatusSync.js) (`patchMappedOrderFromStatusEvent`), [src/hooks/useOrderStatusSync.js](../frontend/web/src/hooks/useOrderStatusSync.js) (`useOrderStatusSync`)
- **Importers** [src/hooks/useOrders.test.js](../frontend/web/src/hooks/useOrders.test.js), [src/hooks/useVendorAnalytics.js](../frontend/web/src/hooks/useVendorAnalytics.js), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)
- **Definitions and signatures** `extractOrdersPayload(response)` (L8), `useOrders({ autoLoad = true } = {})` (L15), `useOrderDetails(orderId, { autoLoad = true } = {})` (L63)
- **State** `[orders, setOrders] → useState([])` (L16), `[loading, setLoading] → useState(autoLoad)` (L17), `[error, setError] → useState(null)` (L18), `[order, setOrder] → useState(null)` (L64), `[loading, setLoading] → useState(Boolean(autoLoad && orderId))` (L65), `[error, setError] → useState(null)` (L66)
- **Service calls** `orderService.getAllOrders` (L25), `orderService.getOrderById` (L79)
- **Tests** [src/hooks/useOrders.test.js](../frontend/web/src/hooks/useOrders.test.js), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)

#### src/hooks/useOrders.test.js

- **Source** [src/hooks/useOrders.test.js:1](../frontend/web/src/hooks/useOrders.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js) (`useOrders`, `useOrderDetails`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`)

#### src/hooks/useProductDetails.js

- **Source** [src/hooks/useProductDetails.js:1](../frontend/web/src/hooks/useProductDetails.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useProductDetails`, `default useProductDetails`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`mapBackendProduct`, `mapBackendProducts`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`, `getUserFacingErrorMessage`)
- **Importers** [src/hooks/useProductDetails.test.js](../frontend/web/src/hooks/useProductDetails.test.js), [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx)
- **Definitions and signatures** `useProductDetails(productId)` (L6)
- **State** `[product, setProduct] → useState(null)` (L7), `[relatedProducts, setRelatedProducts] → useState([])` (L8), `[loading, setLoading] → useState(true)` (L9), `[error, setError] → useState(null)` (L10)
- **Service calls** `productService.getProductById` (L24), `productService.getAllProducts` (L34)
- **Tests** [src/hooks/useProductDetails.test.js](../frontend/web/src/hooks/useProductDetails.test.js)

#### src/hooks/useProductDetails.test.js

- **Source** [src/hooks/useProductDetails.test.js:1](../frontend/web/src/hooks/useProductDetails.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/hooks/useProductDetails.js](../frontend/web/src/hooks/useProductDetails.js) (`useProductDetails`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`)

#### src/hooks/useProductPricing.js

- **Source** [src/hooks/useProductPricing.js:1](../frontend/web/src/hooks/useProductPricing.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useProductPricing`, `default useProductPricing`
- **Imports** `react` (`useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/services/pricingService.js](../frontend/web/src/services/pricingService.js) (`pricingService`), [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js) (`getMoqUnitPrice`, `resolveEffectiveUnitPrice`)
- **Importers** [src/hooks/useProductPricing.test.js](../frontend/web/src/hooks/useProductPricing.test.js), [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx)
- **Definitions and signatures** `useProductPricing(product, quantity)` (L6), `fetchPricing()` (L20)
- **State** `[apiPricing, setApiPricing] → useState(null)` (L7), `[pricingLoading, setPricingLoading] → useState(false)` (L8), `[pricingError, setPricingError] → useState(null)` (L9)
- **Service calls** `pricingService.calculatePrice` (L25)
- **Tests** [src/hooks/useProductPricing.test.js](../frontend/web/src/hooks/useProductPricing.test.js)

#### src/hooks/useProductPricing.test.js

- **Source** [src/hooks/useProductPricing.test.js:1](../frontend/web/src/hooks/useProductPricing.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/hooks/useProductPricing.js](../frontend/web/src/hooks/useProductPricing.js) (`useProductPricing`), [src/services/pricingService.js](../frontend/web/src/services/pricingService.js) (`pricingService`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`mapBackendProduct`)

#### src/hooks/useProducts.js

- **Source** [src/hooks/useProducts.js:1](../frontend/web/src/hooks/useProducts.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useProducts`, `default useProducts`
- **Imports** `react` (`useCallback`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`useSearchParams`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`), [src/services/searchService.js](../frontend/web/src/services/searchService.js) (`searchService`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`applyClientProductFilters`, `mapBackendProduct`, `mapBackendProducts`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`, `getUserFacingErrorMessage`)
- **Importers** [src/hooks/useProducts.test.jsx](../frontend/web/src/hooks/useProducts.test.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx](../frontend/web/src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)
- **Definitions and signatures** `useProducts()` (L14), `getActionErrorMessage(actionError, fallback)` (L113), `refetch()` (L212)
- **State** `[products, setProducts] → useState([])` (L18), `[pagination, setPagination] → useState(null)` (L19), `[loading, setLoading] → useState(true)` (L20), `[error, setError] → useState(null)` (L21), `[searchTerm, setSearchTerm] → useState('')` (L22), `[clientFilters, setClientFilters] → useState({ categoryIds: categoryIdFromUrl ? [categoryIdFromUrl] : [], categories: [], brands: [], priceRange: { min: '', max: '' }, availability: 'all', sortBy: 'relevance', })` (L23), `[saving, setSaving] → useState(false)` (L109), `[actionError, setActionError] → useState(null)` (L110), `[successMessage, setSuccessMessage] → useState(null)` (L111)
- **Service calls** `searchService.searchProducts` (L50), `productService.getAllProducts` (L56), `productService.createProduct` (L136), `productService.updateProduct` (L158), `productService.deleteProduct` (L180)
- **Tests** [src/hooks/useProducts.test.jsx](../frontend/web/src/hooks/useProducts.test.jsx), [src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx](../frontend/web/src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx), [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)

#### src/hooks/useProducts.test.jsx

- **Source** [src/hooks/useProducts.test.jsx:1](../frontend/web/src/hooks/useProducts.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `waitFor`, `act`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js) (`useProducts`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`), [src/services/searchService.js](../frontend/web/src/services/searchService.js) (`searchService`)

#### src/hooks/useProfile.js

- **Source** [src/hooks/useProfile.js:1](../frontend/web/src/hooks/useProfile.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useProfile`, `default useProfile`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`)
- **Importers** [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Vendor/Profile.jsx](../frontend/web/src/pages/Vendor/Profile.jsx)
- **Definitions and signatures** `mapProfile(user)` (L6), `useProfile({ autoLoad = true } = {})` (L35)
- **State** `[profile, setProfile] → useState(() => mapProfile(authUser))` (L37), `[loading, setLoading] → useState(Boolean(autoLoad))` (L38), `[saving, setSaving] → useState(false)` (L39), `[error, setError] → useState(null)` (L40), `[isEditing, setIsEditing] → useState(false)` (L41)
- **Service calls** `authService.getCurrentUser` (L47), `authService.updateProfile` (L70)

#### src/hooks/useSettings.js

- **Source** [src/hooks/useSettings.js:1](../frontend/web/src/hooks/useSettings.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useSettings`, `default useSettings`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/services/settingsService.js](../frontend/web/src/services/settingsService.js) (`settingsService`), [src/utils/vendorAddress.js](../frontend/web/src/utils/vendorAddress.js) (`mapUserVendorAddress`, `buildVendorAddressPayload`)
- **Importers** [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx), [src/hooks/useSettings.test.js](../frontend/web/src/hooks/useSettings.test.js), [tests/integration/settings-flow.integration.test.jsx](../frontend/web/tests/integration/settings-flow.integration.test.jsx)
- **Definitions and signatures** `mapProfileForm(user)` (L8), `mapSettingsForm(settings)` (L32), `mapSession(session)` (L50), `useSettings({ autoLoad = true } = {})` (L66)
- **State** `[profile, setProfile] → useState(null)` (L67), `[settings, setSettings] → useState(null)` (L68), `[sessions, setSessions] → useState([])` (L69), `[loading, setLoading] → useState(autoLoad)` (L70), `[saving, setSaving] → useState(false)` (L71), `[error, setError] → useState(null)` (L72), `[success, setSuccess] → useState(null)` (L73), `[twoFASetup, setTwoFASetup] → useState(null)` (L74)
- **Service calls** `authService.getCurrentUser` (L86), `settingsService.getSettings` (L87), `authService.getSessions` (L88), `authService.updateProfile` (L116), `authService.uploadProfileImage` (L150), `settingsService.updateSettings` (L168), `authService.changePassword` (L186), `authService.logoutAllDevices` (L202), `authService.revokeSession` (L216), `authService.enable2FA` (L230), `authService.verify2FASetup` (L247), `authService.disable2FA` (L263)
- **Tests** [src/hooks/useSettings.test.js](../frontend/web/src/hooks/useSettings.test.js), [tests/integration/settings-flow.integration.test.jsx](../frontend/web/tests/integration/settings-flow.integration.test.jsx)

#### src/hooks/useSettings.test.js

- **Source** [src/hooks/useSettings.test.js:1](../frontend/web/src/hooks/useSettings.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/hooks/useSettings.js](../frontend/web/src/hooks/useSettings.js) (`useSettings`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/services/settingsService.js](../frontend/web/src/services/settingsService.js) (`settingsService`)

#### src/hooks/useVendorAnalytics.js

- **Source** [src/hooks/useVendorAnalytics.js:1](../frontend/web/src/hooks/useVendorAnalytics.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useVendorAnalytics`, `default useVendorAnalytics`
- **Imports** `react` (`useMemo`), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js) (`useOrders`), [src/hooks/useCredit.js](../frontend/web/src/hooks/useCredit.js) (`useCredit`), [src/utils/vendorAnalytics.js](../frontend/web/src/utils/vendorAnalytics.js) (`computeVendorAnalytics`)
- **Importers** [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/Profile.jsx](../frontend/web/src/pages/Vendor/Profile.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)
- **Definitions and signatures** `useVendorAnalytics()` (L6)
- **Tests** [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)

#### src/hooks/useViewport.js

- **Source** [src/hooks/useViewport.js:1](../frontend/web/src/hooks/useViewport.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `default useViewport`
- **Imports** `react` (`useEffect`, `useState`)
- **Importers** [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx), [src/pages/SuperAdmin/Settings.jsx](../frontend/web/src/pages/SuperAdmin/Settings.jsx), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx)
- **Definitions and signatures** `useViewport()` (L4), `onResize()` (L12)
- **State** `[size, setSize] → useState(() => { if (typeof window === 'undefined') return { isMobile: false, isTablet: false, isDesktop: true }; const w = window.innerWidth; return { isMobile: w < 768, isTablet: w >= 768 && w < 1024, isDesktop: w >= 1 …` (L5)

#### src/hooks/useWishlist.js

- **Source** [src/hooks/useWishlist.js:1](../frontend/web/src/hooks/useWishlist.js#L1)
- **Responsibility** Stateful React or workflow behavior.
- **Exports** `useWishlist`, `default useWishlist`
- **Imports** `react` (`useCallback`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/services/wishlistService.js](../frontend/web/src/services/wishlistService.js) (`wishlistService`), [src/utils/wishlistMapper.js](../frontend/web/src/utils/wishlistMapper.js) (`mapBackendWishlist`)
- **Importers** [src/hooks/useWishlist.test.js](../frontend/web/src/hooks/useWishlist.test.js), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx), [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx), [src/pages/Vendor/Wishlist.jsx](../frontend/web/src/pages/Vendor/Wishlist.jsx)
- **Definitions and signatures** `extractPayload(response)` (L6), `useWishlist({ autoLoad = true } = {})` (L10)
- **State** `[wishlist, setWishlist] → useState(null)` (L11), `[loading, setLoading] → useState(autoLoad)` (L12), `[error, setError] → useState(null)` (L13), `[actionLoading, setActionLoading] → useState(false)` (L14)
- **Service calls** `wishlistService.getWishlist` (L27), `wishlistService.addToWishlist` (L52), `wishlistService.removeFromWishlist` (L74), `wishlistService.clearWishlist` (L93)
- **Tests** [src/hooks/useWishlist.test.js](../frontend/web/src/hooks/useWishlist.test.js), [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)

#### src/hooks/useWishlist.test.js

- **Source** [src/hooks/useWishlist.test.js:1](../frontend/web/src/hooks/useWishlist.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`renderHook`, `act`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/services/wishlistService.js](../frontend/web/src/services/wishlistService.js) (`wishlistService`)

#### src/index.css

- **Source** [src/index.css:1](../frontend/web/src/index.css#L1)
- **Responsibility** Global styles and shared Tailwind CSS classes. See master section 5.

#### src/layouts/AdminLayout.jsx

- **Source** [src/layouts/AdminLayout.jsx:1](../frontend/web/src/layouts/AdminLayout.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default AdminLayout`
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiBox`, `FiFolder`, `FiPackage`, `FiTruck`, `FiSettings`, `FiMenu`, `FiX`, `FiBell`, `FiLifeBuoy`, `FiTag`, `FiUser`, `FiShare2`, `FiRotateCcw`), [src/components/admin/NotificationDrawer.jsx](../frontend/web/src/components/admin/NotificationDrawer.jsx) (`NotificationDrawer`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js) (`useNotifications`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/layouts/AdminLayout.supplierNav.test.jsx](../frontend/web/src/layouts/AdminLayout.supplierNav.test.jsx), [tests/integration/auth-logout-flow.integration.test.jsx](../frontend/web/tests/integration/auth-logout-flow.integration.test.jsx), [tests/integration/navigation-flow.integration.test.jsx](../frontend/web/tests/integration/navigation-flow.integration.test.jsx)
- **Definitions and signatures** `AdminLayout()` (L26), `isActive(path)` (L53)
- **State** `[sidebarOpen, setSidebarOpen] → useState(true)` (L27), `[notificationOpen, setNotificationOpen] → useState(false)` (L28)
- **Tests** [src/layouts/AdminLayout.supplierNav.test.jsx](../frontend/web/src/layouts/AdminLayout.supplierNav.test.jsx), [tests/integration/auth-logout-flow.integration.test.jsx](../frontend/web/tests/integration/auth-logout-flow.integration.test.jsx), [tests/integration/navigation-flow.integration.test.jsx](../frontend/web/tests/integration/navigation-flow.integration.test.jsx)

#### src/layouts/AdminLayout.supplierNav.test.jsx

- **Source** [src/layouts/AdminLayout.supplierNav.test.jsx:1](../frontend/web/src/layouts/AdminLayout.supplierNav.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`), `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx) (`AdminLayout`), [tests/utils/testHelpers.jsx](../frontend/web/tests/utils/testHelpers.jsx) (`mockMatchMedia`)

#### src/layouts/DashboardLayout.jsx

- **Source** [src/layouts/DashboardLayout.jsx:1](../frontend/web/src/layouts/DashboardLayout.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default DashboardLayout`
- **Imports** `react` (`useState`), `react-router-dom` (`Outlet`, `useNavigate`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), `react-icons/fa` (`FaBars`, `FaTimes`, `FaUserCircle`, `FaSignOutAlt`, `FaHome`, `FaBox`, `FaUsers`, `FaTruck`, `FaChartBar`, `FaCog`, `FaShieldAlt`)
- **Definitions and signatures** `DashboardLayout({ role })` (L6), `handleLogout()` (L11)
- **State** `[sidebarOpen, setSidebarOpen] → useState(false)` (L9)

#### src/layouts/DeliveryLayout.jsx

- **Source** [src/layouts/DeliveryLayout.jsx:1](../frontend/web/src/layouts/DeliveryLayout.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default DeliveryLayout`
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiPackage`, `FiFileText`, `FiDollarSign`, `FiUser`, `FiSettings`, `FiMenu`, `FiX`, `FiBell`), [src/components/delivery/NotificationDrawer.jsx](../frontend/web/src/components/delivery/NotificationDrawer.jsx) (`NotificationDrawer`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `DeliveryLayout()` (L20), `isActive(path)` (L43)
- **State** `[sidebarOpen, setSidebarOpen] → useState(true)` (L21), `[notificationOpen, setNotificationOpen] → useState(false)` (L22)

#### src/layouts/SuperAdminLayout.jsx

- **Source** [src/layouts/SuperAdminLayout.jsx:1](../frontend/web/src/layouts/SuperAdminLayout.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SuperAdminLayout`
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiMonitor`, `FiPackage`, `FiBarChart2`, `FiSettings`, `FiMenu`, `FiX`, `FiBell`, `FiUserCheck`, `FiUserPlus`, `FiTool`, `FiClipboard`, `FiShare2`, `FiCreditCard`, `FiFileText`, `FiRotateCcw`, `FiTrash2`), [src/components/superadmin/NotificationDrawer.jsx](../frontend/web/src/components/superadmin/NotificationDrawer.jsx) (`NotificationDrawer`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js) (`useNotifications`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/layouts/SuperAdminLayout.test.jsx](../frontend/web/src/layouts/SuperAdminLayout.test.jsx)
- **Definitions and signatures** `SuperAdminLayout()` (L29), `isActive(path)` (L56)
- **State** `[sidebarOpen, setSidebarOpen] → useState(true)` (L30), `[notificationOpen, setNotificationOpen] → useState(false)` (L31)
- **Tests** [src/layouts/SuperAdminLayout.test.jsx](../frontend/web/src/layouts/SuperAdminLayout.test.jsx)

#### src/layouts/SuperAdminLayout.test.jsx

- **Source** [src/layouts/SuperAdminLayout.test.jsx:1](../frontend/web/src/layouts/SuperAdminLayout.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`), `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx) (`SuperAdminLayout`), [tests/utils/testHelpers.jsx](../frontend/web/tests/utils/testHelpers.jsx) (`mockMatchMedia`)

#### src/layouts/SupplierDashboardLayout.jsx

- **Source** [src/layouts/SupplierDashboardLayout.jsx:1](../frontend/web/src/layouts/SupplierDashboardLayout.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default SupplierDashboardLayout`
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiUsers`, `FiFolder`, `FiPackage`, `FiSettings`, `FiMenu`, `FiX`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/layouts/SupplierDashboardLayout.test.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.test.jsx)
- **Definitions and signatures** `SupplierDashboardLayout()` (L17)
- **State** `[sidebarOpen, setSidebarOpen] → useState(true)` (L18)
- **Tests** [src/layouts/SupplierDashboardLayout.test.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.test.jsx)

#### src/layouts/SupplierDashboardLayout.test.jsx

- **Source** [src/layouts/SupplierDashboardLayout.test.jsx:1](../frontend/web/src/layouts/SupplierDashboardLayout.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`fireEvent`, `render`, `screen`), `vitest` (`beforeEach`, `describe`, `expect`, `it`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/layouts/SupplierDashboardLayout.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.jsx) (`SupplierDashboardLayout`), [tests/utils/testHelpers.jsx](../frontend/web/tests/utils/testHelpers.jsx) (`mockMatchMedia`)

#### src/layouts/VendorLayout.jsx

- **Source** [src/layouts/VendorLayout.jsx:1](../frontend/web/src/layouts/VendorLayout.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default VendorLayout`
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `Link`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiBox`, `FiFolder`, `FiShoppingCart`, `FiTruck`, `FiFileText`, `FiHeart`, `FiUser`, `FiSettings`, `FiMenu`, `FiX`, `FiBell`, `FiRotateCcw`), [src/components/vendor/NotificationDrawer.jsx](../frontend/web/src/components/vendor/NotificationDrawer.jsx) (`NotificationDrawer`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js) (`useNotifications`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `VendorLayout()` (L27), `isActive(path)` (L58)
- **State** `[sidebarOpen, setSidebarOpen] → useState(true)` (L28), `[notificationOpen, setNotificationOpen] → useState(false)` (L29)

#### src/main.jsx

- **Source** [src/main.jsx:1](../frontend/web/src/main.jsx#L1)
- **Responsibility** Application entry and initialization.
- **Imports** `react` (`React`), `react-dom/client` (`ReactDOM`), [src/App.jsx](../frontend/web/src/App.jsx) (`App`), [src/index.css](../frontend/web/src/index.css)

#### src/pages/Admin/Admin.hardening.test.jsx

- **Source** [src/pages/Admin/Admin.hardening.test.jsx:1](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `react-router-dom` (`MemoryRouter`), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx) (`AdminDashboard`), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx) (`Vendors`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`adminService`), [src/services/deliveryService.js](../frontend/web/src/services/deliveryService.js) (`deliveryService`), [src/services/inventoryService.js](../frontend/web/src/services/inventoryService.js) (`inventoryService`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`)

#### src/pages/Admin/Analytics.jsx

- **Source** [src/pages/Admin/Analytics.jsx:1](../frontend/web/src/pages/Admin/Analytics.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Analytics`
- **Imports** `react` (`React`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `recharts` (`LineChart`, `Line`, `BarChart`, `Bar`, `PieChart`, `Pie`, `Cell`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Legend`, `ResponsiveContainer`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/services/analyticsService.js](../frontend/web/src/services/analyticsService.js) (`analyticsService`), [src/components/common/TableResponsive.jsx](../frontend/web/src/components/common/TableResponsive.jsx) (`TableResponsive`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Analytics()` (L25), `loadAnalytics()` (L32)
- **State** `[analytics, setAnalytics] → useState(null)` (L26), `[deliveryAnalytics, setDeliveryAnalytics] → useState(null)` (L27), `[loading, setLoading] → useState(true)` (L28), `[error, setError] → useState('')` (L29)
- **Service calls** `analyticsService.getDeliveryAnalytics` (L37)

#### src/pages/Admin/Categories.jsx

- **Source** [src/pages/Admin/Categories.jsx:1](../frontend/web/src/pages/Admin/Categories.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Categories`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-icons/fi` (`FiEdit`, `FiTrash2`, `FiEye`, `FiPackage`, `FiTrendingUp`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/common/TableResponsive.jsx](../frontend/web/src/components/common/TableResponsive.jsx) (`TableResponsive`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/components/common/ImageUpload.jsx](../frontend/web/src/components/common/ImageUpload.jsx) (`ImageUpload`), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js) (`useCategories`), [src/utils/imageUtils.js](../frontend/web/src/utils/imageUtils.js) (`getImageVersion`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Categories({ canDelete = false })` (L18), `resetForm()` (L42), `openCreateModal()` (L51), `handleViewCategory(category)` (L56), `handleEditCategory(category)` (L61), `handleDeleteCategory(category)` (L75), `handleCloseModal()` (L84), `handleSubmit(event)` (L89)
- **State** `[isAddModalOpen, setIsAddModalOpen] → useState(false)` (L34), `[isViewModalOpen, setIsViewModalOpen] → useState(false)` (L35), `[selectedCategory, setSelectedCategory] → useState(null)` (L36), `[formData, setFormData] → useState(EMPTY_FORM)` (L37), `[imageFile, setImageFile] → useState(null)` (L38), `[uploadedImage, setUploadedImage] → useState(null)` (L39), `[formError, setFormError] → useState(null)` (L40)

#### src/pages/Admin/Dashboard.jsx

- **Source** [src/pages/Admin/Dashboard.jsx:1](../frontend/web/src/pages/Admin/Dashboard.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default AdminDashboard`
- **Imports** `react` (`React`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`Link`), `react-icons/fi` (`FiAlertTriangle`, `FiArrowRight`, `FiCheckCircle`, `FiClock`, `FiDollarSign`, `FiPackage`, `FiRefreshCw`, `FiTruck`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`adminService`), [src/services/deliveryService.js](../frontend/web/src/services/deliveryService.js) (`deliveryService`), [src/services/inventoryService.js](../frontend/web/src/services/inventoryService.js) (`inventoryService`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`, `unwrapApiList`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`extractAdminOrdersResponse`, `formatPaymentMethodLabel`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx)
- **Definitions and signatures** `unwrapData(payload)` (L14), `formatCurrency(value)` (L15), `formatDate(value)` (L16), `getOrderId(order)` (L17), `AdminDashboard()` (L19), `loadDashboard()` (L26)
- **State** `[stats, setStats] → useState(null)` (L20), `[recentOrders, setRecentOrders] → useState([])` (L21), `[attention, setAttention] → useState({ unassigned: [], rejected: [], lowStock: [] })` (L22), `[loading, setLoading] → useState(true)` (L23), `[error, setError] → useState('')` (L24)
- **Service calls** `adminService.getStats` (L30), `orderService.getAllOrders` (L31), `deliveryService.getDeliveryQueue` (L32), `inventoryService.getLowStockItems` (L33)
- **Tests** [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx)

#### src/pages/Admin/DeliveryAssignment.hardening.test.jsx

- **Source** [src/pages/Admin/DeliveryAssignment.hardening.test.jsx:1](../frontend/web/src/pages/Admin/DeliveryAssignment.hardening.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), `@testing-library/react` (`render`, `screen`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`)

#### src/pages/Admin/DeliveryAssignment.jsx

- **Source** [src/pages/Admin/DeliveryAssignment.jsx:1](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default DeliveryAssignment`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`useSearchParams`), `react-icons/fi` (`FiTruck`, `FiUser`, `FiMapPin`, `FiStar`, `FiClock`, `FiCheck`, `FiRefreshCw`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/components/admin/SearchBar.jsx](../frontend/web/src/components/admin/SearchBar.jsx) (`SearchBar`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/hooks/useDeliveryAssignment.js](../frontend/web/src/hooks/useDeliveryAssignment.js) (`useDeliveryAssignment`), [src/services/deliveryService.js](../frontend/web/src/services/deliveryService.js) (`deliveryService`), [src/utils/adminDeliveryMapper.js](../frontend/web/src/utils/adminDeliveryMapper.js) (`mapAdminDeliveryQueue`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `DeliveryAssignment()` (L13), `selectTab(id)` (L58), `handleAssignDelivery(order)` (L90), `handleConfirmAssignment()` (L153)
- **State** `[searchTerm, setSearchTerm] → useState(() => searchParams.get('orderId') &#124;&#124; '')` (L16), `[activeTab, setActiveTab] → useState( ['unassigned', 'active', 'completed', 'partners'].includes(tabFromUrl) ? tabFromUrl : 'unassigned' )` (L17), `[isAssignModalOpen, setIsAssignModalOpen] → useState(false)` (L20), `[selectedOrder, setSelectedOrder] → useState(null)` (L21), `[selectedPartner, setSelectedPartner] → useState(null)` (L22), `[deliveryAmount, setDeliveryAmount] → useState('')` (L23), `[offerHistory, setOfferHistory] → useState([])` (L24), `[historyLoading, setHistoryLoading] → useState(false)` (L25), `[assignmentError, setAssignmentError] → useState('')` (L26), `[distanceLoading, setDistanceLoading] → useState(false)` (L27), `[distanceError, setDistanceError] → useState('')` (L28), `[routeDistance, setRouteDistance] → useState(null)` (L29)
- **Service calls** `deliveryService.createShipment` (L102), `deliveryService.getDeliveryQueue` (L103), `deliveryService.getDeliveryDistance` (L120), `deliveryService.getOfferHistory` (L140)
- **Tests** [src/pages/Admin/DeliveryAssignment.hardening.test.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.hardening.test.jsx)

#### src/pages/Admin/Discounts.jsx

- **Source** [src/pages/Admin/Discounts.jsx:1](../frontend/web/src/pages/Admin/Discounts.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Discounts`
- **Imports** `react` (`React`, `useEffect`, `useMemo`, `useState`), `react-icons/fi` (`FiEdit`, `FiPause`, `FiPlay`, `FiTrash2`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`), [src/services/promotionService.js](../frontend/web/src/services/promotionService.js) (`promotionService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`, `unwrapApiList`, `getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Discounts({ canDelete = false })` (L13), `load()` (L15), `openCreate()` (L18), `openEdit(p)` (L19), `submit(event)` (L20), `toggle(p)` (L21), `remove(p)` (L22)
- **State** `[promotions, setPromotions] → useState([])` (L14), `[products, setProducts] → useState([])` (L14), `[form, setForm] → useState(EMPTY)` (L14), `[editing, setEditing] → useState(null)` (L14), `[open, setOpen] → useState(false)` (L14), `[loading, setLoading] → useState(true)` (L14), `[saving, setSaving] → useState(false)` (L14), `[error, setError] → useState(null)` (L14)
- **Service calls** `promotionService.getAll` (L15), `productService.getAllProducts` (L15), `promotionService.update` (L20), `promotionService.create` (L20), `promotionService.toggle` (L21), `promotionService.remove` (L22)

#### src/pages/Admin/Inventory.jsx

- **Source** [src/pages/Admin/Inventory.jsx:1](../frontend/web/src/pages/Admin/Inventory.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Inventory`
- **Imports** `react` (`React`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiEdit`, `FiAlertTriangle`, `FiPackage`, `FiTrendingUp`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/common/TableResponsive.jsx](../frontend/web/src/components/common/TableResponsive.jsx) (`TableResponsive`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/components/admin/SearchBar.jsx](../frontend/web/src/components/admin/SearchBar.jsx) (`SearchBar`), [src/components/admin/FilterDropdown.jsx](../frontend/web/src/components/admin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/services/inventoryService.js](../frontend/web/src/services/inventoryService.js) (`inventoryService`), [src/utils/inventoryMapper.js](../frontend/web/src/utils/inventoryMapper.js) (`mapBackendInventory`, `mapInventoryStats`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Inventory()` (L14), `loadInventory()` (L27), `handleUpdateStock(item)` (L92), `handleStockSubmit(event)` (L99)
- **State** `[inventory, setInventory] → useState([])` (L15), `[stats, setStats] → useState(null)` (L16), `[loading, setLoading] → useState(true)` (L17), `[error, setError] → useState(null)` (L18), `[searchTerm, setSearchTerm] → useState('')` (L19), `[selectedStatus, setSelectedStatus] → useState('all')` (L20), `[isStockModalOpen, setIsStockModalOpen] → useState(false)` (L21), `[selectedInventory, setSelectedInventory] → useState(null)` (L22), `[stockQuantity, setStockQuantity] → useState('')` (L23), `[saving, setSaving] → useState(false)` (L24), `[saveError, setSaveError] → useState(null)` (L25)
- **Service calls** `inventoryService.getInventory` (L33), `inventoryService.getInventoryStats` (L34), `inventoryService.updateStock` (L113)

#### src/pages/Admin/Notifications.jsx

- **Source** [src/pages/Admin/Notifications.jsx:1](../frontend/web/src/pages/Admin/Notifications.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Notifications`
- **Imports** `react` (`React`), `react-icons/fi` (`FiBell`, `FiCheck`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js) (`useNotifications`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Notifications()` (L7)

#### src/pages/Admin/Orders.hardening.test.jsx

- **Source** [src/pages/Admin/Orders.hardening.test.jsx:1](../frontend/web/src/pages/Admin/Orders.hardening.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `react-router-dom` (`MemoryRouter`), [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx) (`AdminOrderManagement`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`)

#### src/pages/Admin/Orders.jsx

- **Source** [src/pages/Admin/Orders.jsx:1](../frontend/web/src/pages/Admin/Orders.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Orders`
- **Imports** [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx) (`AdminOrderManagement`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Orders()` (L4)
- **Tests** [src/pages/Admin/Orders.hardening.test.jsx](../frontend/web/src/pages/Admin/Orders.hardening.test.jsx)

#### src/pages/Admin/Products.deleteAuthority.test.jsx

- **Source** [src/pages/Admin/Products.deleteAuthority.test.jsx:1](../frontend/web/src/pages/Admin/Products.deleteAuthority.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`fireEvent`, `render`, `screen`, `waitFor`), `vitest` (`beforeEach`, `describe`, `expect`, `it`, `vi`), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx) (`Products`)

#### src/pages/Admin/Products.jsx

- **Source** [src/pages/Admin/Products.jsx:1](../frontend/web/src/pages/Admin/Products.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Products`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-icons/fi` (`FiEye`, `FiEdit`, `FiTrash2`, `FiSearch`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/common/TableResponsive.jsx](../frontend/web/src/components/common/TableResponsive.jsx) (`TableResponsive`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/components/admin/SearchBar.jsx](../frontend/web/src/components/admin/SearchBar.jsx) (`SearchBar`), [src/components/admin/FilterDropdown.jsx](../frontend/web/src/components/admin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/components/common/ImageUpload.jsx](../frontend/web/src/components/common/ImageUpload.jsx) (`ImageUpload`), [src/components/admin/BulkPricingEditor.jsx](../frontend/web/src/components/admin/BulkPricingEditor.jsx) (`BulkPricingEditor`), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js) (`useProducts`), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js) (`useCategories`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`getProductImageKey`), [src/utils/bulkPricingUtils.js](../frontend/web/src/utils/bulkPricingUtils.js) (`tiersToDiscountForm`, `discountFormToTiers`, `validateBulkDiscountForm`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/Admin/Products.deleteAuthority.test.jsx](../frontend/web/src/pages/Admin/Products.deleteAuthority.test.jsx)
- **Definitions and signatures** `Products({ canDelete = false })` (L35), `resetFormState()` (L87), `resetForm()` (L96), `openCreateModal()` (L101), `handleViewProduct(product)` (L106), `handleEditProduct(product)` (L111), `loadSupplierComparison(productId)` (L133), `handleDeleteProduct(product)` (L144), `handleCloseModal()` (L153), `handleSubmit(event)` (L158)
- **State** `[searchTerm, setSearchTerm] → useState('')` (L50), `[selectedCategory, setSelectedCategory] → useState('all')` (L51), `[selectedStock, setSelectedStock] → useState('all')` (L52), `[isAddModalOpen, setIsAddModalOpen] → useState(false)` (L53), `[isViewModalOpen, setIsViewModalOpen] → useState(false)` (L54), `[selectedProduct, setSelectedProduct] → useState(null)` (L55), `[formData, setFormData] → useState(EMPTY_FORM)` (L56), `[imageFile, setImageFile] → useState(null)` (L57), `[uploadedImage, setUploadedImage] → useState(null)` (L58), `[formError, setFormError] → useState(null)` (L59), `[supplierComparison, setSupplierComparison] → useState({ loading: false, error: '', suppliers: [] })` (L60)
- **Service calls** `productService.getSupplierComparison` (L137)
- **Tests** [src/pages/Admin/Products.deleteAuthority.test.jsx](../frontend/web/src/pages/Admin/Products.deleteAuthority.test.jsx)

#### src/pages/Admin/Profile.jsx

- **Source** [src/pages/Admin/Profile.jsx:1](../frontend/web/src/pages/Admin/Profile.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Profile`
- **Imports** `react` (`React`, `useState`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/hooks/useProfile.js](../frontend/web/src/hooks/useProfile.js) (`useProfile`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Profile()` (L9), `save(event)` (L18), `changePassword(event)` (L19)
- **State** `[form, setForm] → useState(null)` (L12), `[password, setPassword] → useState({ oldPassword: '', newPassword: '', confirm: '' })` (L13), `[message, setMessage] → useState('')` (L14), `[passwordError, setPasswordError] → useState('')` (L15)
- **Service calls** `authService.changePassword` (L19)

#### src/pages/Admin/Reports.jsx

- **Source** [src/pages/Admin/Reports.jsx:1](../frontend/web/src/pages/Admin/Reports.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Reports`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiFileText`, `FiDownload`, `FiPackage`, `FiUsers`, `FiTruck`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/services/analyticsService.js](../frontend/web/src/services/analyticsService.js) (`analyticsService`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`adminService`), [src/utils/exportCsv.js](../frontend/web/src/utils/exportCsv.js) (`downloadCsv`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Reports()` (L10), `loadReports()` (L21), `handleExport(type, selectedFormat = 'csv')` (L69)
- **State** `[analytics, setAnalytics] → useState(null)` (L11), `[stats, setStats] → useState(null)` (L12), `[loading, setLoading] → useState(true)` (L13), `[error, setError] → useState('')` (L14), `[exporting, setExporting] → useState('')` (L15), `[reportType, setReportType] → useState('sales')` (L16), `[dateRange, setDateRange] → useState('month')` (L17), `[format, setFormat] → useState('csv')` (L18)
- **Service calls** `analyticsService.getDeliveryAnalytics` (L27), `adminService.getStats` (L28), `analyticsService.getDeliveryAnalytics` (L108)

#### src/pages/Admin/Settings.jsx

- **Source** [src/pages/Admin/Settings.jsx:1](../frontend/web/src/pages/Admin/Settings.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default AdminSettings`
- **Imports** [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx) (`SettingsPage`), [src/components/settings/WarehouseOriginPanel.jsx](../frontend/web/src/components/settings/WarehouseOriginPanel.jsx) (`WarehouseOriginPanel`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `AdminSettings()` (L5)

#### src/pages/Admin/Support.jsx

- **Source** [src/pages/Admin/Support.jsx:1](../frontend/web/src/pages/Admin/Support.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default AdminSupport`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useState`), `react-icons/fi` (`FiSearch`, `FiSend`), [src/services/supportService.js](../frontend/web/src/services/supportService.js) (`supportService`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/hooks/useDebouncedValue.js](../frontend/web/src/hooks/useDebouncedValue.js) (`useDebouncedValue`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `AdminSupport()` (L25), `openTicket(ticketId)` (L64), `handleReply(event)` (L74), `handleStatusChange(nextStatus)` (L91), `handleAssign(assigneeId)` (L102)
- **State** `[tickets, setTickets] → useState([])` (L26), `[selectedTicket, setSelectedTicket] → useState(null)` (L27), `[searchInput, setSearchInput] → useState('')` (L28), `[status, setStatus] → useState('all')` (L30), `[priority, setPriority] → useState('all')` (L31), `[reply, setReply] → useState('')` (L32), `[loading, setLoading] → useState(true)` (L33), `[sending, setSending] → useState(false)` (L34), `[error, setError] → useState('')` (L35), `[assignees, setAssignees] → useState([])` (L36)
- **Service calls** `supportService.getAllTickets` (L42), `supportService.getAssignableAdmins` (L61), `supportService.getTicketById` (L66), `supportService.replyToTicket` (L80), `supportService.updateTicketStatus` (L94), `supportService.assignTicket` (L105)

#### src/pages/Admin/Vendors.jsx

- **Source** [src/pages/Admin/Vendors.jsx:1](../frontend/web/src/pages/Admin/Vendors.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Vendors`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`useSearchParams`), `react-icons/fi` (`FiEye`, `FiCheck`, `FiX`, `FiMapPin`, `FiPhone`, `FiMail`, `FiCalendar`, `FiUsers`, `FiClock`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/common/TableResponsive.jsx](../frontend/web/src/components/common/TableResponsive.jsx) (`TableResponsive`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/components/admin/SearchBar.jsx](../frontend/web/src/components/admin/SearchBar.jsx) (`SearchBar`), [src/components/admin/FilterDropdown.jsx](../frontend/web/src/components/admin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`adminService`), [src/utils/vendorMapper.js](../frontend/web/src/utils/vendorMapper.js) (`mapVendorUser`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx)
- **Definitions and signatures** `Vendors()` (L22), `applyKpi(kpiKey)` (L112), `handleStatusFilter(value)` (L122), `handleViewVendor(vendor)` (L142), `runVendorAction(vendorId, action)` (L147)
- **State** `[vendors, setVendors] → useState([])` (L31), `[loading, setLoading] → useState(true)` (L32), `[error, setError] → useState('')` (L33), `[actionLoading, setActionLoading] → useState(false)` (L34), `[searchTerm, setSearchTerm] → useState('')` (L35), `[selectedStatus, setSelectedStatus] → useState(initialStatus)` (L36), `[activeKpi, setActiveKpi] → useState( initialStatus === 'approved' ? 'active' : initialStatus === 'pending' ? 'pending' : initialStatus === 'suspended' &#124;&#124; initialStatus === 'rejected' ? 'suspended' : 'total' )` (L37), `[isViewModalOpen, setIsViewModalOpen] → useState(false)` (L43), `[selectedVendor, setSelectedVendor] → useState(null)` (L44)
- **Service calls** `adminService.getUsers` (L50), `adminService.approveUser` (L151), `adminService.rejectUser` (L152), `adminService.updateUserStatus` (L153)
- **Tests** [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx)

#### src/pages/Auth/ForgotPassword.jsx

- **Source** [src/pages/Auth/ForgotPassword.jsx:1](../frontend/web/src/pages/Auth/ForgotPassword.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default ForgotPassword`
- **Imports** `react` (`useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`Link`), [src/components/Navbar.jsx](../frontend/web/src/components/Navbar.jsx) (`Navbar`), [src/components/Card.jsx](../frontend/web/src/components/Card.jsx) (`Card`), [src/components/Button.jsx](../frontend/web/src/components/Button.jsx) (`Button`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), `react-icons/fa` (`FaEnvelope`, `FaArrowLeft`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `ForgotPassword()` (L10), `handleSubmit(event)` (L17)
- **State** `[identifier, setIdentifier] → useState('')` (L11), `[loading, setLoading] → useState(false)` (L12), `[error, setError] → useState('')` (L13), `[success, setSuccess] → useState('')` (L14), `[devResetUrl, setDevResetUrl] → useState('')` (L15)
- **Service calls** `authService.forgotPassword` (L25)

#### src/pages/Auth/Login.jsx

- **Source** [src/pages/Auth/Login.jsx:1](../frontend/web/src/pages/Auth/Login.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Login`
- **Imports** `react` (`useState`), `react-router-dom` (`Link`, `useNavigate`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/components/Navbar.jsx](../frontend/web/src/components/Navbar.jsx) (`Navbar`), [src/components/Card.jsx](../frontend/web/src/components/Card.jsx) (`Card`), [src/components/Button.jsx](../frontend/web/src/components/Button.jsx) (`Button`), `react-icons/fa` (`FaMobile`, `FaLock`, `FaShieldAlt`), `lucide-react` (`ArrowRight`), [src/components/common/PasswordInput.jsx](../frontend/web/src/components/common/PasswordInput.jsx) (`PasswordInput`), [src/utils/roleMap.js](../frontend/web/src/utils/roleMap.js) (`getDashboardRoute`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/Auth/Login.test.jsx](../frontend/web/src/pages/Auth/Login.test.jsx)
- **Definitions and signatures** `Login()` (L12), `handleChange(e)` (L21), `handleSubmit(e)` (L26), `handle2FASubmit(e)` (L45)
- **State** `[formData, setFormData] → useState({ mobile: '', password: '' })` (L15), `[otpCode, setOtpCode] → useState('')` (L16), `[pending2FA, setPending2FA] → useState(null)` (L17), `[error, setError] → useState('')` (L18), `[loading, setLoading] → useState(false)` (L19)
- **Tests** [src/pages/Auth/Login.test.jsx](../frontend/web/src/pages/Auth/Login.test.jsx)

#### src/pages/Auth/Login.test.jsx

- **Source** [src/pages/Auth/Login.test.jsx:1](../frontend/web/src/pages/Auth/Login.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `fireEvent`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`BrowserRouter`), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx) (`Login`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`AuthProvider`)

#### src/pages/Auth/Register.jsx

- **Source** [src/pages/Auth/Register.jsx:1](../frontend/web/src/pages/Auth/Register.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Register`
- **Imports** `react` (`useState`), `react-router-dom` (`Link`, `useNavigate`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/components/Navbar.jsx](../frontend/web/src/components/Navbar.jsx) (`Navbar`), [src/components/Card.jsx](../frontend/web/src/components/Card.jsx) (`Card`), [src/components/Button.jsx](../frontend/web/src/components/Button.jsx) (`Button`), `react-icons/fa` (`FaUser`, `FaEnvelope`, `FaPhone`, `FaLock`, `FaBuilding`), `lucide-react` (`ArrowRight`), [src/components/common/PasswordInput.jsx](../frontend/web/src/components/common/PasswordInput.jsx) (`PasswordInput`), [src/components/vendor/VendorAddressFields.jsx](../frontend/web/src/components/vendor/VendorAddressFields.jsx) (`VendorAddressFields`), [src/utils/authValidationPolicy.js](../frontend/web/src/utils/authValidationPolicy.js) (`getPasswordRequirementsText`, `validatePasswordLength`), [src/utils/vendorAddress.js](../frontend/web/src/utils/vendorAddress.js) (`EMPTY_VENDOR_ADDRESS`, `buildVendorAddressPayload`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/Auth/Register.test.jsx](../frontend/web/src/pages/Auth/Register.test.jsx)
- **Definitions and signatures** `Register()` (L14), `validateForm()` (L30), `handleChange(e)` (L89), `handleSubmit(e)` (L100)
- **State** `[formData, setFormData] → useState({ businessName: '', ownerName: '', email: '', phone: '', gstNumber: '', password: '', confirmPassword: '', address: { ...EMPTY_VENDOR_ADDRESS }, })` (L17), `[errors, setErrors] → useState({})` (L27), `[loading, setLoading] → useState(false)` (L28)
- **Tests** [src/pages/Auth/Register.test.jsx](../frontend/web/src/pages/Auth/Register.test.jsx)

#### src/pages/Auth/Register.test.jsx

- **Source** [src/pages/Auth/Register.test.jsx:1](../frontend/web/src/pages/Auth/Register.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `fireEvent`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`), `react-router-dom` (`BrowserRouter`), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx) (`Register`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`AuthProvider`)

#### src/pages/Auth/ResetPassword.jsx

- **Source** [src/pages/Auth/ResetPassword.jsx:1](../frontend/web/src/pages/Auth/ResetPassword.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default ResetPassword`
- **Imports** `react` (`useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`Link`, `useNavigate`, `useSearchParams`), [src/components/Navbar.jsx](../frontend/web/src/components/Navbar.jsx) (`Navbar`), [src/components/Card.jsx](../frontend/web/src/components/Card.jsx) (`Card`), [src/components/Button.jsx](../frontend/web/src/components/Button.jsx) (`Button`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/utils/authValidationPolicy.js](../frontend/web/src/utils/authValidationPolicy.js) (`getPasswordRequirementsText`), `react-icons/fa` (`FaLock`), [src/components/common/PasswordInput.jsx](../frontend/web/src/components/common/PasswordInput.jsx) (`PasswordInput`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `ResetPassword()` (L12), `handleSubmit(event)` (L23)
- **State** `[newPassword, setNewPassword] → useState('')` (L17), `[confirmPassword, setConfirmPassword] → useState('')` (L18), `[loading, setLoading] → useState(false)` (L19), `[error, setError] → useState('')` (L20), `[success, setSuccess] → useState('')` (L21)
- **Service calls** `authService.resetPassword` (L40)

#### src/pages/DeliveryPartner/AssignedOrders.jsx

- **Source** [src/pages/DeliveryPartner/AssignedOrders.jsx:1](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default AssignedOrders`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`useSearchParams`), [src/components/delivery/DeliveryCard.jsx](../frontend/web/src/components/delivery/DeliveryCard.jsx) (`DeliveryCard`), [src/components/delivery/SearchBar.jsx](../frontend/web/src/components/delivery/SearchBar.jsx) (`SearchBar`), [src/components/delivery/FilterPanel.jsx](../frontend/web/src/components/delivery/FilterPanel.jsx) (`FilterPanel`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`), [src/components/delivery/DeliveryOfferCard.jsx](../frontend/web/src/components/delivery/DeliveryOfferCard.jsx) (`DeliveryOfferCard`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `AssignedOrders()` (L9), `handleSearch(term)` (L36), `handleFilterChange(key, value)` (L40), `handleClearFilters()` (L44)
- **State** `[searchTerm, setSearchTerm] → useState('')` (L22), `[filters, setFilters] → useState({ status: statusFromUrl &#124;&#124; 'all', priority: 'all', date: '', })` (L24)

#### src/pages/DeliveryPartner/Dashboard.hardening.test.jsx

- **Source** [src/pages/DeliveryPartner/Dashboard.hardening.test.jsx:1](../frontend/web/src/pages/DeliveryPartner/Dashboard.hardening.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `@testing-library/react` (`render`, `screen`), `react-router-dom` (`MemoryRouter`), [src/pages/DeliveryPartner/Dashboard.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.jsx) (`DeliveryDashboard`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`)

#### src/pages/DeliveryPartner/Dashboard.jsx

- **Source** [src/pages/DeliveryPartner/Dashboard.jsx:1](../frontend/web/src/pages/DeliveryPartner/Dashboard.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default DeliveryDashboard`
- **Imports** `react` (`React`), `react-router-dom` (`Link`), `react-icons/fi` (`FiArrowRight`, `FiBell`, `FiCheckCircle`, `FiClock`, `FiDollarSign`, `FiPackage`, `FiTruck`), [src/components/delivery/DeliveryOfferCard.jsx](../frontend/web/src/components/delivery/DeliveryOfferCard.jsx) (`DeliveryOfferCard`), [src/components/delivery/StatusBadge.jsx](../frontend/web/src/components/delivery/StatusBadge.jsx) (`StatusBadge`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/DeliveryPartner/Dashboard.hardening.test.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.hardening.test.jsx)
- **Definitions and signatures** `money(value)` (L8), `display(value)` (L9), `DeliveryDashboard()` (L11)
- **Tests** [src/pages/DeliveryPartner/Dashboard.hardening.test.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.hardening.test.jsx)

#### src/pages/DeliveryPartner/Earnings.jsx

- **Source** [src/pages/DeliveryPartner/Earnings.jsx:1](../frontend/web/src/pages/DeliveryPartner/Earnings.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Earnings`
- **Imports** `react` (`React`), `react-router-dom` (`Link`), `react-icons/fi` (`FiArrowRight`, `FiCalendar`, `FiDollarSign`, `FiInfo`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `money(value)` (L6), `Earnings()` (L8)

#### src/pages/DeliveryPartner/History.jsx

- **Source** [src/pages/DeliveryPartner/History.jsx:1](../frontend/web/src/pages/DeliveryPartner/History.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default History`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useState`), `react-icons/fi` (`FiChevronLeft`, `FiChevronRight`, `FiSearch`), [src/components/delivery/StatusBadge.jsx](../frontend/web/src/components/delivery/StatusBadge.jsx) (`StatusBadge`), [src/services/deliveryService.js](../frontend/web/src/services/deliveryService.js) (`deliveryService`), [src/utils/deliveryMapper.js](../frontend/web/src/utils/deliveryMapper.js) (`mapDeliveryHistory`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `money(value)` (L7), `History()` (L9)
- **State** `[items, setItems] → useState([])` (L10), `[pagination, setPagination] → useState({ page: 1, limit: 10, total: 0, totalPages: 0 })` (L11), `[search, setSearch] → useState('')` (L12), `[status, setStatus] → useState('')` (L13), `[from, setFrom] → useState('')` (L14), `[to, setTo] → useState('')` (L15), `[loading, setLoading] → useState(true)` (L16), `[error, setError] → useState(null)` (L17)
- **Service calls** `deliveryService.getDeliveryHistory` (L22)

#### src/pages/DeliveryPartner/OrderDetails.jsx

- **Source** [src/pages/DeliveryPartner/OrderDetails.jsx:1](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default OrderDetails`
- **Imports** `react` (`React`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`useParams`, `Link`, `useNavigate`), `react-icons/fi` (`FiArrowLeft`, `FiCamera`, `FiCheck`, `FiX`, `FiCreditCard`, `FiDollarSign`), [src/components/delivery/OrderDetailsCard.jsx](../frontend/web/src/components/delivery/OrderDetailsCard.jsx) (`OrderDetailsCard`), [src/components/delivery/TimelineTracker.jsx](../frontend/web/src/components/delivery/TimelineTracker.jsx) (`TimelineTracker`), [src/components/delivery/StatusBadge.jsx](../frontend/web/src/components/delivery/StatusBadge.jsx) (`StatusBadge`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`), [src/services/uploadService.js](../frontend/web/src/services/uploadService.js) (`uploadService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `buildUpiQrUrl(upiId, amount, note)` (L33), `OrderDetails()` (L45), `refreshOrder()` (L77), `fetchOrder()` (L87), `handleLifecycleAction()` (L126), `handleRejectAssignment()` (L142), `handleCashProofUpload(event)` (L163), `handleCollectPayment()` (L181), `handleConfirmDelivery()` (L203), `handleImageUpload(e)` (L219)
- **State** `[order, setOrder] → useState(null)` (L61), `[loading, setLoading] → useState(true)` (L62), `[status, setStatus] → useState('assigned')` (L63), `[deliveryImage, setDeliveryImage] → useState(null)` (L64), `[deliveryNotes, setDeliveryNotes] → useState('')` (L65), `[actionError, setActionError] → useState(null)` (L66), `[successMessage, setSuccessMessage] → useState(null)` (L67), `[confirmed, setConfirmed] → useState(false)` (L68), `[collectionMode, setCollectionMode] → useState('QR')` (L69), `[cashProofUrl, setCashProofUrl] → useState('')` (L70), `[cashProofPreview, setCashProofPreview] → useState('')` (L71), `[uploadingProof, setUploadingProof] → useState(false)` (L72), `[showRejectConfirm, setShowRejectConfirm] → useState(false)` (L73), `[rejectReason, setRejectReason] → useState('')` (L74), `[rejectInFlight, setRejectInFlight] → useState(false)` (L75)
- **Service calls** `uploadService.uploadImage` (L170)

#### src/pages/DeliveryPartner/Performance.jsx

- **Source** [src/pages/DeliveryPartner/Performance.jsx:1](../frontend/web/src/pages/DeliveryPartner/Performance.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Performance`
- **Imports** `react` (`React`, `useMemo`), `recharts` (`LineChart`, `Line`, `BarChart`, `Bar`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Legend`, `ResponsiveContainer`, `PieChart`, `Pie`, `Cell`), [src/components/delivery/PerformanceCard.jsx](../frontend/web/src/components/delivery/PerformanceCard.jsx) (`PerformanceCard`), `react-icons/fi` (`FiCheckCircle`, `FiStar`, `FiClock`, `FiTrendingUp`, `FiAward`, `FiSmile`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Performance()` (L7)

#### src/pages/DeliveryPartner/Profile.jsx

- **Source** [src/pages/DeliveryPartner/Profile.jsx:1](../frontend/web/src/pages/DeliveryPartner/Profile.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Profile`
- **Imports** `react` (`React`, `useEffect`, `useState`), [src/components/delivery/ProfileCard.jsx](../frontend/web/src/components/delivery/ProfileCard.jsx) (`ProfileCard`), `react-icons/fi` (`FiUser`, `FiPhone`, `FiMail`, `FiMapPin`, `FiCalendar`, `FiShield`, `FiTruck`, `FiEdit2`, `FiSave`, `FiX`, `FiRefreshCw`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `ProfileSkeleton()` (L23), `Profile()` (L36), `handleEdit()` (L56), `handleCancel()` (L63), `handleSave()` (L71), `handleChange(field, value)` (L86), `handlePhotoChange(event)` (L90)
- **State** `[isEditing, setIsEditing] → useState(false)` (L45), `[editedProfile, setEditedProfile] → useState(EMPTY_PROFILE)` (L46), `[saveError, setSaveError] → useState(null)` (L47), `[uploadingPhoto, setUploadingPhoto] → useState(false)` (L48)
- **Service calls** `authService.uploadProfileImage` (L100)

#### src/pages/DeliveryPartner/Settings.jsx

- **Source** [src/pages/DeliveryPartner/Settings.jsx:1](../frontend/web/src/pages/DeliveryPartner/Settings.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default DeliverySettings`
- **Imports** [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx) (`SettingsPage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `DeliverySettings()` (L4)

#### src/pages/Home/Home.jsx

- **Source** [src/pages/Home/Home.jsx:1](../frontend/web/src/pages/Home/Home.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Home`
- **Imports** `react` (`React`, `useState`, `useEffect`, `lazy`, `Suspense`, `memo`), `react-router-dom` (`Link`, `useNavigate`, `useLocation`), `lucide-react` (`ArrowRight`, `CheckCircle2`, `TrendingUp`, `ShieldCheck`, `Zap`, `Sparkles`, `Truck`, `ShoppingCart`, `CheckCircle`, `Clock`, `Package`, `Menu`, `X`, `Globe`, `Mail`, `Phone`, `MapPin`), [src/components/Navbar.jsx](../frontend/web/src/components/Navbar.jsx) (`Navbar`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/utils/roleMap.js](../frontend/web/src/utils/roleMap.js) (`getDashboardRoute`), [src/components/sections/BusinessFeatures.jsx](../frontend/web/src/components/sections/BusinessFeatures.jsx) (lazy), [src/components/sections/MobileAppPromotion.jsx](../frontend/web/src/components/sections/MobileAppPromotion.jsx) (lazy), [src/components/sections/ProductCategories.jsx](../frontend/web/src/components/sections/ProductCategories.jsx) (lazy), [src/components/sections/SocialProof.jsx](../frontend/web/src/components/sections/SocialProof.jsx) (lazy), [src/components/sections/WholesaleDeals.jsx](../frontend/web/src/components/sections/WholesaleDeals.jsx) (lazy)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `HeroSection()` (L27), `handleGetStarted()` (L31), `PlatformShowcase()` (L164), `CTASection()` (L281), `handleGetStarted()` (L285), `Footer()` (L363), `Home()` (L447)

#### src/pages/Returns/ReturnsPage.jsx

- **Source** [src/pages/Returns/ReturnsPage.jsx:1](../frontend/web/src/pages/Returns/ReturnsPage.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default ReturnsPage`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`useParams`, `useSearchParams`), [src/services/returnService.js](../frontend/web/src/services/returnService.js) (`returnService`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `raw(value)` (L8), `ReturnsPage({ admin = false, superAdmin = false })` (L10), `loadOrder()` (L15), `submit()` (L16), `act(action)` (L17)
- **State** `[rows,setRows] → useState([])` (L11), `[page,setPage] → useState(1)` (L11), `[pages,setPages] → useState(1)` (L11), `[status,setStatus] → useState('all')` (L11), `[search,setSearch] → useState('')` (L11), `[loading,setLoading] → useState(true)` (L11), `[error,setError] → useState('')` (L11), `[selected,setSelected] → useState(null)` (L11), `[order,setOrder] → useState(null)` (L11), `[orderId,setOrderId] → useState(params.get('orderId')&#124;&#124;'')` (L11), `[form,setForm] → useState({reason:'DAMAGED',reasonDetails:'',requestedResolution:'REFUND',items:{}})` (L11), `[saving,setSaving] → useState(false)` (L11)
- **Service calls** `returnService.list` (L13), `returnService.get` (L14), `orderService.getOrderById` (L15), `returnService.create` (L16), `returnService.cancel` (L17), `returnService.approve` (L17), `returnService.reject` (L17), `returnService.receive` (L17), `returnService.inspect` (L17), `returnService.refund` (L17), `returnService.replacement` (L17), `returnService.get` (L17)

#### src/pages/Shared/SupplierAllocation.jsx

- **Source** [src/pages/Shared/SupplierAllocation.jsx:1](../frontend/web/src/pages/Shared/SupplierAllocation.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierAllocation`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`useSearchParams`), [src/components/admin/PageHeader.jsx](../frontend/web/src/components/admin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/services/supplierAllocationService.js](../frontend/web/src/services/supplierAllocationService.js) (`allocationService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `idOf(value)` (L8), `statusLabel(value)` (L9), `unwrapOrders(response)` (L10), `SupplierAllocation()` (L12), `allocate(item, supplier)` (L42), `createRequests()` (L49), `send(request)` (L50), `applyFilters()` (L51)
- **State** `[orders, setOrders] → useState([])` (L14), `[selected, setSelected] → useState(searchParams.get('orderId') &#124;&#124; '')` (L15), `[workspace, setWorkspace] → useState(null)` (L16), `[quantities, setQuantities] → useState({})` (L17), `[filters, setFilters] → useState({ status: '', search: '', startDate: '', endDate: '' })` (L18), `[draftFilters, setDraftFilters] → useState(filters)` (L19), `[filtersOpen, setFiltersOpen] → useState(false)` (L20), `[loading, setLoading] → useState(true)` (L21), `[workspaceLoading, setWorkspaceLoading] → useState(false)` (L22), `[saving, setSaving] → useState(false)` (L23), `[message, setMessage] → useState('')` (L24), `[error, setError] → useState('')` (L25)
- **Service calls** `allocationService.listQueue` (L29), `allocationService.getForOrder` (L36), `allocationService.allocate` (L46), `allocationService.createRequests` (L49), `allocationService.sendWhatsApp` (L50), `allocationService.markWhatsAppOpened` (L50)

#### src/pages/SuperAdmin/AdminApprovals.jsx

- **Source** [src/pages/SuperAdmin/AdminApprovals.jsx:1](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default AdminApprovals`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiCheck`, `FiX`, `FiRefreshCw`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/services/adminApprovalService.js](../frontend/web/src/services/adminApprovalService.js) (`adminApprovalService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/AdminApprovals.test.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.test.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx)
- **Definitions and signatures** `formatDate(value)` (L11), `formatRole(role)` (L20), `matchesVendorRole(role)` (L37), `AdminApprovals()` (L39), `handleApprove(user)` (L67), `handleReject(user)` (L83), `render(value)` (L115), `render(value)` (L120), `render(value)` (L125), `render(_, row)` (L130)
- **State** `[users, setUsers] → useState([])` (L40), `[loading, setLoading] → useState(true)` (L41), `[error, setError] → useState('')` (L42), `[actionId, setActionId] → useState(null)` (L43), `[searchTerm, setSearchTerm] → useState('')` (L44), `[roleFilter, setRoleFilter] → useState('all')` (L45)
- **Service calls** `adminApprovalService.getPending` (L52), `adminApprovalService.approve` (L74), `adminApprovalService.reject` (L90)
- **Tests** [src/pages/SuperAdmin/AdminApprovals.test.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.test.jsx)

#### src/pages/SuperAdmin/AdminApprovals.test.jsx

- **Source** [src/pages/SuperAdmin/AdminApprovals.test.jsx:1](../frontend/web/src/pages/SuperAdmin/AdminApprovals.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx) (`AdminApprovals`), [src/services/adminApprovalService.js](../frontend/web/src/services/adminApprovalService.js) (`adminApprovalService`)

#### src/pages/SuperAdmin/Analytics.jsx

- **Source** [src/pages/SuperAdmin/Analytics.jsx:1](../frontend/web/src/pages/SuperAdmin/Analytics.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Analytics`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `recharts` (`Bar`, `BarChart`, `CartesianGrid`, `Legend`, `Line`, `LineChart`, `ResponsiveContainer`, `Tooltip`, `XAxis`, `YAxis`), `react-icons/fi` (`FiRefreshCw`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `localDate(date = new Date())` (L9), `money(value)` (L10), `Analytics()` (L13), `setPreset(preset)` (L27), `render(value)` (L45), `productTable(title, rows)` (L48)
- **State** `[startDate, setStartDate] → useState(localDate())` (L14), `[endDate, setEndDate] → useState(localDate())` (L15), `[data, setData] → useState(null)` (L16), `[loading, setLoading] → useState(true)` (L17), `[error, setError] → useState('')` (L18)
- **Service calls** `superAdminService.getReportAnalysis` (L21)

#### src/pages/SuperAdmin/CompanyDocuments.jsx

- **Source** [src/pages/SuperAdmin/CompanyDocuments.jsx:1](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default CompanyDocuments`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-icons/fi` (`FiDownload`, `FiPlus`, `FiTrash2`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `CompanyDocuments()` (L11), `submit(e)` (L16), `download(row)` (L17), `archive(row)` (L18), `render(v)` (L19), `render(v)` (L19), `render(v)` (L19), `render(v)` (L19), `render(_, r)` (L19)
- **State** `[rows,setRows] → useState([])` (L12), `[loading,setLoading] → useState(true)` (L12), `[error,setError] → useState('')` (L12), `[search,setSearch] → useState('')` (L12), `[type,setType] → useState('')` (L12), `[expiry,setExpiry] → useState('all')` (L12), `[open,setOpen] → useState(false)` (L12), `[saving,setSaving] → useState(false)` (L12), `[form,setForm] → useState({name:'',type:'GST_CERTIFICATE',description:'',documentNumber:'',issuedDate:'',expiryDate:'',notes:'',file:null})` (L13)
- **Service calls** `superAdminService.getCompanyDocuments` (L14), `superAdminService.uploadCompanyDocument` (L16), `superAdminService.downloadCompanyDocument` (L17), `superAdminService.archiveCompanyDocument` (L18)

#### src/pages/SuperAdmin/Dashboard.hardening.test.jsx

- **Source** [src/pages/SuperAdmin/Dashboard.hardening.test.jsx:1](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `react-router-dom` (`MemoryRouter`), [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx) (`Dashboard`), [src/pages/SuperAdmin/Platform.jsx](../frontend/web/src/pages/SuperAdmin/Platform.jsx) (`Platform`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/Dashboard.jsx

- **Source** [src/pages/SuperAdmin/Dashboard.jsx:1](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SuperAdminDashboard`
- **Imports** `react` (`React`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`Link`), `react-icons/fi` (`FiUsers`, `FiShoppingBag`, `FiTruck`, `FiPackage`, `FiDollarSign`, `FiTrendingUp`, `FiActivity`, `FiClock`, `FiMonitor`, `FiBarChart`, `FiFileText`, `FiBriefcase`), [src/components/superadmin/DashboardCard.jsx](../frontend/web/src/components/superadmin/DashboardCard.jsx) (`DashboardCard`), [src/components/superadmin/ActivityFeed.jsx](../frontend/web/src/components/superadmin/ActivityFeed.jsx) (`ActivityFeed`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/hooks/useViewport.js](../frontend/web/src/hooks/useViewport.js) (`useViewport`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx)
- **Definitions and signatures** `formatRevenue(amount)` (L11), `SuperAdminDashboard()` (L27), `loadDashboard()` (L37)
- **State** `[stats, setStats] → useState(null)` (L28), `[metrics, setMetrics] → useState(null)` (L29), `[allocationMetrics, setAllocationMetrics] → useState(null)` (L30), `[activities, setActivities] → useState([])` (L31), `[loading, setLoading] → useState(true)` (L32), `[error, setError] → useState('')` (L33)
- **Service calls** `superAdminService.getStats` (L43), `superAdminService.getMetrics` (L44), `superAdminService.getAuditLogs` (L45), `superAdminService.getSupplierAllocationMetrics` (L46)
- **Tests** [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx)

#### src/pages/SuperAdmin/DeleteRequests.jsx

- **Source** [src/pages/SuperAdmin/DeleteRequests.jsx:1](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default DeleteRequests`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `DeleteRequests()` (L9), `approve(row)` (L11), `reject(row)` (L12), `render(v)` (L13), `render(v)` (L13), `render(v)` (L13), `render(v)` (L13), `render(_, row)` (L13)
- **State** `[status,setStatus] → useState('PENDING')` (L9), `[entityType,setEntityType] → useState('')` (L9), `[rows,setRows] → useState([])` (L9), `[loading,setLoading] → useState(true)` (L9), `[error,setError] → useState('')` (L9)
- **Service calls** `superAdminService.getDeleteRequests` (L10), `superAdminService.approveDeleteRequest` (L11), `superAdminService.rejectDeleteRequest` (L12)

#### src/pages/SuperAdmin/DeliveryPartners.jsx

- **Source** [src/pages/SuperAdmin/DeliveryPartners.jsx:1](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default DeliveryPartners`
- **Imports** `react` (`React`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiEye`, `FiCheck`, `FiX`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`adminService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx)
- **Definitions and signatures** `mapPartnerStatus(status)` (L11), `mapPartner(user)` (L16), `DeliveryPartners()` (L27), `loadPartners()` (L35), `render(value)` (L79), `render(_, row)` (L84), `runStatusAction(id, action)` (L128)
- **State** `[partners, setPartners] → useState([])` (L28), `[loading, setLoading] → useState(true)` (L29), `[error, setError] → useState('')` (L30), `[searchTerm, setSearchTerm] → useState('')` (L31), `[statusFilter, setStatusFilter] → useState('all')` (L32), `[actionLoading, setActionLoading] → useState(false)` (L126)
- **Service calls** `adminService.getUsers` (L39), `adminService.updateUserStatus` (L131), `adminService.updateUserStatus` (L132), `adminService.getUsers` (L134)

#### src/pages/SuperAdmin/Notifications.jsx

- **Source** [src/pages/SuperAdmin/Notifications.jsx:1](../frontend/web/src/pages/SuperAdmin/Notifications.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Notifications`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`useNavigate`), `react-icons/fi` (`FiBell`, `FiCheck`, `FiRefreshCw`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/services/notificationService.js](../frontend/web/src/services/notificationService.js) (`notificationService`), [src/utils/deliveryMapper.js](../frontend/web/src/utils/deliveryMapper.js) (`mapNotifications`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Notifications()` (L9), `open(item)` (L11), `allRead()` (L12)
- **State** `[rows,setRows] → useState([])` (L9), `[page,setPage] → useState(1)` (L9), `[pages,setPages] → useState(1)` (L9), `[read,setRead] → useState('')` (L9), `[category,setCategory] → useState('')` (L9), `[loading,setLoading] → useState(true)` (L9), `[error,setError] → useState('')` (L9)
- **Service calls** `notificationService.getNotifications` (L10), `notificationService.markAsRead` (L11), `notificationService.markAllAsRead` (L12)

#### src/pages/SuperAdmin/Orders.hardening.test.jsx

- **Source** [src/pages/SuperAdmin/Orders.hardening.test.jsx:1](../frontend/web/src/pages/SuperAdmin/Orders.hardening.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `react-router-dom` (`MemoryRouter`), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx) (`SuperAdminOrderManagement`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`)

#### src/pages/SuperAdmin/Orders.jsx

- **Source** [src/pages/SuperAdmin/Orders.jsx:1](../frontend/web/src/pages/SuperAdmin/Orders.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Orders`
- **Imports** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx) (`AdminOrderManagement`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Orders()` (L4)
- **Tests** [src/pages/SuperAdmin/Orders.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Orders.hardening.test.jsx)

#### src/pages/SuperAdmin/OtherRoles.jsx

- **Source** [src/pages/SuperAdmin/OtherRoles.jsx:1](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default OtherRoles`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-icons/fi` (`FiPlus`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx)
- **Definitions and signatures** `OtherRoles()` (L12), `submit(e)` (L14), `toggle(row)` (L15), `render(v)` (L16), `render(v, r)` (L16), `render(v)` (L16), `render(v)` (L16), `render()` (L16), `render(_, r)` (L16)
- **State** `[rows,setRows] → useState([])` (L12), `[loading,setLoading] → useState(true)` (L12), `[error,setError] → useState('')` (L12), `[search,setSearch] → useState('')` (L12), `[status,setStatus] → useState('all')` (L12), `[open,setOpen] → useState(false)` (L12), `[saving,setSaving] → useState(false)` (L12), `[form,setForm] → useState(empty)` (L12)
- **Service calls** `superAdminService.getInternalStaff` (L13), `superAdminService.createInternalStaff` (L14), `superAdminService.updateInternalStaff` (L15)

#### src/pages/SuperAdmin/Payments.jsx

- **Source** [src/pages/SuperAdmin/Payments.jsx:1](../frontend/web/src/pages/SuperAdmin/Payments.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Payments`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-icons/fi` (`FiEye`, `FiRefreshCw`, `FiX`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `money(value)` (L9), `today()` (L10), `Payments()` (L13), `render(v)` (L19), `render(v)` (L19), `render(v)` (L19), `render(v)` (L19), `render(_, row)` (L19), `render(v)` (L20), `render(v)` (L20), `render(v)` (L20), `render(items=[])` (L20), `render(v)` (L20), `render(v)` (L20), `render(_, row)` (L20)
- **State** `[type,setType] → useState('customer')` (L14), `[date,setDate] → useState(today())` (L14), `[method,setMethod] → useState('')` (L14), `[status,setStatus] → useState('')` (L14), `[search,setSearch] → useState('')` (L14), `[supplier,setSupplier] → useState('')` (L14), `[order,setOrder] → useState('')` (L14), `[data,setData] → useState(null)` (L15), `[loading,setLoading] → useState(true)` (L15), `[error,setError] → useState('')` (L15), `[selected,setSelected] → useState(null)` (L15)
- **Service calls** `superAdminService.getTransactions` (L16)

#### src/pages/SuperAdmin/Platform.jsx

- **Source** [src/pages/SuperAdmin/Platform.jsx:1](../frontend/web/src/pages/SuperAdmin/Platform.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Platform`
- **Imports** `react` (`React`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`Link`), `react-icons/fi` (`FiActivity`, `FiUsers`, `FiTruck`, `FiPackage`, `FiDollarSign`, `FiTrendingUp`, `FiServer`, `FiDatabase`, `FiWifi`, `FiShield`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DashboardCard.jsx](../frontend/web/src/components/superadmin/DashboardCard.jsx) (`DashboardCard`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx)
- **Definitions and signatures** `formatRevenue(amount)` (L9), `Platform()` (L16), `loadPlatformData()` (L23)
- **State** `[stats, setStats] → useState(null)` (L17), `[metrics, setMetrics] → useState(null)` (L18), `[loading, setLoading] → useState(true)` (L19), `[error, setError] → useState('')` (L20)
- **Service calls** `superAdminService.getStats` (L28), `superAdminService.getMetrics` (L29)
- **Tests** [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx)

#### src/pages/SuperAdmin/ProcurementDemand.jsx

- **Source** [src/pages/SuperAdmin/ProcurementDemand.jsx:1](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `toDateInputValue`, `default ProcurementDemand`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`Link`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/pages/SuperAdmin/ProcurementSubNav.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementSubNav.jsx) (`ProcurementSubNav`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/ProcurementDemand.test.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.test.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx)
- **Definitions and signatures** `pad(value)` (L9), `toDateInputValue(date = new Date())` (L11), `ProcurementDemand()` (L15)
- **State** `[date, setDate] → useState(() => toDateInputValue())` (L16), `[demand, setDemand] → useState(null)` (L17), `[loading, setLoading] → useState(true)` (L18), `[error, setError] → useState('')` (L19)
- **Service calls** `superAdminService.getProcurementDemand` (L25)
- **Tests** [src/pages/SuperAdmin/ProcurementDemand.test.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.test.jsx)

#### src/pages/SuperAdmin/ProcurementDemand.test.jsx

- **Source** [src/pages/SuperAdmin/ProcurementDemand.test.jsx:1](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx) (`ProcurementDemand`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/ProcurementPlan.jsx

- **Source** [src/pages/SuperAdmin/ProcurementPlan.jsx:1](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default ProcurementPlan`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`Link`, `useSearchParams`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/pages/SuperAdmin/ProcurementSubNav.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementSubNav.jsx) (`ProcurementSubNav`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx) (`toDateInputValue`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/ProcurementPlan.test.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.test.jsx)
- **Definitions and signatures** `formatMoney(value)` (L14), `unwrap(response)` (L21), `ProcurementPlan()` (L23), `applyPayload(response)` (L43), `changeDate(nextDate)` (L72), `createDraft()` (L77), `patchPlan(body, successMessage)` (L91), `openSupplierPicker(item)` (L106), `selectSupplier(option)` (L122), `saveQuantity(item)` (L133), `refreshPrice(item)` (L140), `confirmPlan()` (L146), `cancelPlan()` (L162)
- **State** `[date, setDate] → useState(() => searchParams.get('date') &#124;&#124; toDateInputValue())` (L25), `[payload, setPayload] → useState(null)` (L26), `[loading, setLoading] → useState(true)` (L27), `[actionLoading, setActionLoading] → useState(false)` (L28), `[error, setError] → useState('')` (L29), `[success, setSuccess] → useState('')` (L30), `[qtyDraft, setQtyDraft] → useState({})` (L31), `[supplierItem, setSupplierItem] → useState(null)` (L32), `[supplierOptions, setSupplierOptions] → useState([])` (L33), `[supplierLoading, setSupplierLoading] → useState(false)` (L34), `[confirmOpen, setConfirmOpen] → useState(false)` (L35)
- **Service calls** `superAdminService.getProcurementPlanByDate` (L58), `superAdminService.createProcurementPlan` (L81), `superAdminService.updateProcurementPlan` (L96), `superAdminService.getProcurementPlanSupplierOptions` (L111), `superAdminService.confirmProcurementPlan` (L150), `superAdminService.cancelProcurementPlan` (L166)
- **Tests** [src/pages/SuperAdmin/ProcurementPlan.test.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.test.jsx)

#### src/pages/SuperAdmin/ProcurementPlan.test.jsx

- **Source** [src/pages/SuperAdmin/ProcurementPlan.test.jsx:1](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx) (`ProcurementPlan`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/ProcurementSubNav.jsx

- **Source** [src/pages/SuperAdmin/ProcurementSubNav.jsx:1](../frontend/web/src/pages/SuperAdmin/ProcurementSubNav.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default ProcurementSubNav`
- **Imports** `react` (`React`), `react-router-dom` (`Link`, `useLocation`)
- **Importers** [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx)
- **Definitions and signatures** `ProcurementSubNav()` (L10)

#### src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx

- **Source** [src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx:1](../frontend/web/src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx) (`SupplierProductsCatalog`), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js) (`useProducts`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/PurchaseReceiptHistory.jsx

- **Source** [src/pages/SuperAdmin/PurchaseReceiptHistory.jsx:1](../frontend/web/src/pages/SuperAdmin/PurchaseReceiptHistory.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default PurchaseReceiptHistory`
- **Imports** `react` (`React`, `useMemo`)
- **Importers** [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx)
- **Definitions and signatures** `formatDate(value)` (L3), `PurchaseReceiptHistory({ request })` (L10)

#### src/pages/SuperAdmin/PurchaseReceiptModal.jsx

- **Source** [src/pages/SuperAdmin/PurchaseReceiptModal.jsx:1](../frontend/web/src/pages/SuperAdmin/PurchaseReceiptModal.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default PurchaseReceiptModal`
- **Imports** `react` (`React`, `useEffect`, `useState`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx)
- **Definitions and signatures** `PurchaseReceiptModal({ isOpen, onClose, item, onSubmit, loading = false, })` (L5), `handleSubmit(event)` (L24)
- **State** `[quantity, setQuantity] → useState('')` (L12), `[notes, setNotes] → useState('')` (L13), `[error, setError] → useState('')` (L14)

#### src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx

- **Source** [src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx:1](../frontend/web/src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default PurchaseRequestAcknowledgeModal`
- **Imports** `react` (`React`, `useEffect`, `useState`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx)
- **Definitions and signatures** `PurchaseRequestAcknowledgeModal({ isOpen, onClose, request, onSubmit, loading = false, })` (L5), `handleItemChange(productId, value)` (L32), `handleSubmit(event)` (L40)
- **State** `[items, setItems] → useState([])` (L12), `[expectedDeliveryDate, setExpectedDeliveryDate] → useState('')` (L13), `[supplierResponseNotes, setSupplierResponseNotes] → useState('')` (L14), `[error, setError] → useState('')` (L15)

#### src/pages/SuperAdmin/PurchaseRequestCreate.jsx

- **Source** [src/pages/SuperAdmin/PurchaseRequestCreate.jsx:1](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default PurchaseRequestCreate`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`Link`, `useNavigate`, `useSearchParams`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/pages/SuperAdmin/ProcurementSubNav.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementSubNav.jsx) (`ProcurementSubNav`), [src/pages/SuperAdmin/SupplierAllocationPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx) (`SupplierAllocationPanel`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx) (`toDateInputValue`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/PurchaseRequests.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx)
- **Definitions and signatures** `formatMoney(value)` (L11), `PurchaseRequestCreate()` (L18), `handleAddItem(item)` (L56), `removeItem(productId)` (L69), `buildPayload()` (L73), `saveDraft()` (L85), `submitRequest(confirmPriceRefresh = false)` (L103), `render(_, row)` (L133)
- **State** `[demandDate, setDemandDate] → useState(() => searchParams.get('date') &#124;&#124; toDateInputValue())` (L21), `[demand, setDemand] → useState(null)` (L22), `[loading, setLoading] → useState(true)` (L23), `[actionLoading, setActionLoading] → useState(false)` (L24), `[error, setError] → useState('')` (L25), `[notes, setNotes] → useState('')` (L26), `[builderItems, setBuilderItems] → useState([])` (L27), `[allocationProduct, setAllocationProduct] → useState(null)` (L28), `[priceConfirmOpen, setPriceConfirmOpen] → useState(false)` (L29)
- **Service calls** `superAdminService.getProcurementDemand` (L37), `superAdminService.createPurchaseRequest` (L93), `superAdminService.createPurchaseRequest` (L111), `superAdminService.submitPurchaseRequest` (L113)
- **Tests** [src/pages/SuperAdmin/PurchaseRequests.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx)

#### src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx

- **Source** [src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx:1](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx) (`PurchaseRequests`, `PurchaseRequestDetails`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/PurchaseRequests.jsx

- **Source** [src/pages/SuperAdmin/PurchaseRequests.jsx:1](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default PurchaseRequests`, `PurchaseRequestDetails`, `formatMoney`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`Link`, `useParams`), `react-icons/fi` (`FiPlus`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/pages/SuperAdmin/ProcurementSubNav.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementSubNav.jsx) (`ProcurementSubNav`), [src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx) (`PurchaseRequestAcknowledgeModal`), [src/pages/SuperAdmin/PurchaseReceiptModal.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseReceiptModal.jsx) (`PurchaseReceiptModal`), [src/pages/SuperAdmin/PurchaseReceiptHistory.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseReceiptHistory.jsx) (`PurchaseReceiptHistory`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx), [src/pages/SuperAdmin/PurchaseRequests.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx)
- **Definitions and signatures** `formatMoney(value)` (L29), `formatStatusLabel(status)` (L36), `PurchaseRequestDetails({ requestId, onClose, onChanged })` (L38), `runAction(action)` (L63), `handleAcknowledge(payload)` (L81), `handleReceive(payload)` (L93), `PurchaseRequests()` (L257), `render(value)` (L293), `render(value)` (L298), `render(value)` (L303), `render(_, row)` (L312)
- **State** `[request, setRequest] → useState(null)` (L39), `[loading, setLoading] → useState(true)` (L40), `[actionLoading, setActionLoading] → useState(false)` (L41), `[error, setError] → useState('')` (L42), `[ackOpen, setAckOpen] → useState(false)` (L43), `[receiptItem, setReceiptItem] → useState(null)` (L44), `[rows, setRows] → useState([])` (L259), `[loading, setLoading] → useState(true)` (L260), `[error, setError] → useState('')` (L261), `[searchTerm, setSearchTerm] → useState('')` (L262), `[statusFilter, setStatusFilter] → useState('all')` (L263)
- **Service calls** `superAdminService.getPurchaseRequest` (L50), `superAdminService.submitPurchaseRequest` (L68), `superAdminService.cancelPurchaseRequest` (L70), `superAdminService.acknowledgePurchaseRequest` (L84), `superAdminService.receivePurchaseRequest` (L96), `superAdminService.listPurchaseRequests` (L269)
- **Tests** [src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx), [src/pages/SuperAdmin/PurchaseRequests.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx)

#### src/pages/SuperAdmin/PurchaseRequests.test.jsx

- **Source** [src/pages/SuperAdmin/PurchaseRequests.test.jsx:1](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx) (`PurchaseRequests`), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx) (`PurchaseRequestCreate`), [src/pages/SuperAdmin/SupplierAllocationPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx) (`SupplierAllocationPanel`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/Settings.jsx

- **Source** [src/pages/SuperAdmin/Settings.jsx:1](../frontend/web/src/pages/SuperAdmin/Settings.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SuperAdminSettings`
- **Imports** [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx) (`SettingsPage`), [src/hooks/useViewport.js](../frontend/web/src/hooks/useViewport.js) (`useViewport`), [src/components/settings/WarehouseOriginPanel.jsx](../frontend/web/src/components/settings/WarehouseOriginPanel.jsx) (`WarehouseOriginPanel`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `SuperAdminSettings()` (L6)

#### src/pages/SuperAdmin/StaffOnboarding.jsx

- **Source** [src/pages/SuperAdmin/StaffOnboarding.jsx:1](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default StaffOnboarding`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-icons/fi` (`FiPlus`, `FiUsers`, `FiTruck`, `FiBriefcase`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/components/common/PasswordInput.jsx](../frontend/web/src/components/common/PasswordInput.jsx) (`PasswordInput`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/authValidationPolicy.js](../frontend/web/src/utils/authValidationPolicy.js) (`getPasswordRequirementsText`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `formatDate(value)` (L37), `StaffOnboarding()` (L69), `openCreateModal()` (L135), `openEditModal(row)` (L144), `openViewModal(row)` (L173), `closeModal()` (L178), `validateAdminForm()` (L184), `validateDeliveryForm()` (L195), `validateSupplierForm()` (L209), `handleSubmit(event)` (L218), `toggleStatus(row)` (L277), `render(value)` (L305), `render(value)` (L310), `render(_, row)` (L315), `render(value)` (L337), `render(_, row)` (L342), `render(value)` (L359), `render(_, row)` (L360)
- **State** `[activeTab, setActiveTab] → useState('admins')` (L70), `[searchTerm, setSearchTerm] → useState('')` (L71), `[statusFilter, setStatusFilter] → useState('all')` (L72), `[page, setPage] → useState(1)` (L73), `[rows, setRows] → useState([])` (L74), `[totalPages, setTotalPages] → useState(1)` (L75), `[loading, setLoading] → useState(true)` (L76), `[error, setError] → useState('')` (L77), `[actionLoading, setActionLoading] → useState(false)` (L78), `[modalMode, setModalMode] → useState(null)` (L79), `[selectedRow, setSelectedRow] → useState(null)` (L80), `[adminForm, setAdminForm] → useState(emptyAdminForm)` (L81), `[deliveryForm, setDeliveryForm] → useState(emptyDeliveryForm)` (L82), `[supplierForm, setSupplierForm] → useState(emptySupplierForm)` (L83), `[formError, setFormError] → useState('')` (L84)
- **Service calls** `superAdminService.getAdmins` (L99), `superAdminService.getSuppliers` (L99), `superAdminService.getDeliveryAgents` (L99), `superAdminService.createAdmin` (L240), `superAdminService.updateAdmin` (L242), `superAdminService.createSupplierAccount` (L247), `superAdminService.createDeliveryAgent` (L262), `superAdminService.updateDeliveryAgent` (L264), `superAdminService.updateAdmin` (L283), `superAdminService.updateSupplierStatus` (L285), `superAdminService.updateDeliveryAgent` (L287)

#### src/pages/SuperAdmin/SupplierActivationBanner.jsx

- **Source** [src/pages/SuperAdmin/SupplierActivationBanner.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierActivationBanner.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierActivationBanner`
- **Imports** `react` (`React`), [src/pages/SuperAdmin/supplierActivationUtils.js](../frontend/web/src/pages/SuperAdmin/supplierActivationUtils.js) (`getSupplierActivationCopy`)
- **Importers** [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx)
- **Definitions and signatures** `SupplierActivationBanner({ supplier, context = 'overview', onActivateSupplier, onApproveSupplier, actionLoading = false, })` (L4)

#### src/pages/SuperAdmin/SupplierAllocationPanel.jsx

- **Source** [src/pages/SuperAdmin/SupplierAllocationPanel.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierAllocationPanel`
- **Imports** `react` (`React`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)
- **Importers** [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx), [src/pages/SuperAdmin/PurchaseRequests.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx)
- **Definitions and signatures** `formatMoney(value)` (L10), `SupplierAllocationPanel({ isOpen, onClose, demandDate, product, onAddItem, })` (L17), `handleSelectSupplier(supplier)` (L51), `handleAdd()` (L56)
- **State** `[allocation, setAllocation] → useState(null)` (L24), `[loading, setLoading] → useState(false)` (L25), `[error, setError] → useState('')` (L26), `[selectedSupplier, setSelectedSupplier] → useState(null)` (L27), `[purchaseQuantity, setPurchaseQuantity] → useState('')` (L28), `[saving, setSaving] → useState(false)` (L29)
- **Service calls** `superAdminService.getDemandProductSupplierAllocation` (L37)
- **Tests** [src/pages/SuperAdmin/PurchaseRequests.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx)

#### src/pages/SuperAdmin/SupplierCategoriesPanel.jsx

- **Source** [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierCategoriesPanel`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useState`), `react-icons/fi` (`FiPlus`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/pages/SuperAdmin/SupplierActivationBanner.jsx](../frontend/web/src/pages/SuperAdmin/SupplierActivationBanner.jsx) (`SupplierActivationBanner`), [src/pages/SuperAdmin/supplierActivationUtils.js](../frontend/web/src/pages/SuperAdmin/supplierActivationUtils.js) (`isActiveSupplierStatus`)
- **Importers** [src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx), [src/pages/SuperAdmin/Suppliers.activation.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx)
- **Definitions and signatures** `unwrapList(response)` (L13), `SupplierCategoriesPanel({ supplier, onViewProductsForCategory, onCatalogChange, onActivateSupplier, onApproveSupplier, supplierActionLoading = false, })` (L20), `notifyCatalogChange()` (L90), `openCreate()` (L97), `closeModal()` (L105), `handleCreate(event)` (L110), `runStatusAction(mapping, status)` (L132)
- **State** `[categories, setCategories] → useState([])` (L28), `[loading, setLoading] → useState(true)` (L29), `[error, setError] → useState('')` (L30), `[actionLoading, setActionLoading] → useState(false)` (L31), `[modalMode, setModalMode] → useState(null)` (L32), `[formError, setFormError] → useState('')` (L33), `[categorySearch, setCategorySearch] → useState('')` (L34), `[categoryOptions, setCategoryOptions] → useState([])` (L35), `[categoryOptionsLoading, setCategoryOptionsLoading] → useState(false)` (L36), `[selectedCategoryId, setSelectedCategoryId] → useState('')` (L37), `[selectedCategoryName, setSelectedCategoryName] → useState('')` (L38)
- **Service calls** `superAdminService.getSupplierCategories` (L47), `superAdminService.getCategories` (L65), `superAdminService.createSupplierCategory` (L120), `superAdminService.updateSupplierCategoryStatus` (L136)
- **Tests** [src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx), [src/pages/SuperAdmin/Suppliers.activation.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx)

#### src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx

- **Source** [src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx) (`SupplierCategoriesPanel`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/SupplierComparison.jsx

- **Source** [src/pages/SuperAdmin/SupplierComparison.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `comparisonEmptyMessage`, `default SupplierComparison`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`Link`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/SupplierComparison.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.test.jsx)
- **Definitions and signatures** `formatSupplierPrice(value)` (L13), `comparisonEmptyMessage(emptyReason)` (L20), `unwrapProducts(response)` (L27), `SupplierComparison()` (L34), `selectProduct(product)` (L83), `render(value, row)` (L100), `render(value, row)` (L110), `render(value)` (L127)
- **State** `[productSearch, setProductSearch] → useState('')` (L35), `[productOptions, setProductOptions] → useState([])` (L36), `[productLoading, setProductLoading] → useState(false)` (L37), `[selectedProduct, setSelectedProduct] → useState(null)` (L38), `[comparison, setComparison] → useState(null)` (L39), `[loading, setLoading] → useState(false)` (L40), `[error, setError] → useState('')` (L41)
- **Service calls** `productService.getAllProducts` (L46), `superAdminService.getSupplierComparison` (L72)
- **Tests** [src/pages/SuperAdmin/SupplierComparison.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.test.jsx)

#### src/pages/SuperAdmin/SupplierComparison.test.jsx

- **Source** [src/pages/SuperAdmin/SupplierComparison.test.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierComparison.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx) (`SupplierComparison`, `comparisonEmptyMessage`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`)

#### src/pages/SuperAdmin/SupplierProductCreateModal.jsx

- **Source** [src/pages/SuperAdmin/SupplierProductCreateModal.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `validateSupplierProductCreateForm`, `default SupplierProductCreateModal`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/components/common/ImageUpload.jsx](../frontend/web/src/components/common/ImageUpload.jsx) (`ImageUpload`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)
- **Importers** [src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx)
- **Definitions and signatures** `validateSupplierProductCreateForm({ mode, selectedProduct, supplierCategoryId, supplierPrice, supplierMoq, productName, customerPrice, })` (L10), `SupplierProductCreateModal({ isOpen, onClose, supplier, onSuccess, })` (L39), `handleSelectProduct(product)` (L148), `handleCreateNew()` (L158), `handleSubmit(event)` (L164)
- **State** `[step, setStep] → useState('choose')` (L45), `[mode, setMode] → useState('existing')` (L46), `[searchTerm, setSearchTerm] → useState('')` (L47), `[searchResults, setSearchResults] → useState([])` (L48), `[searchLoading, setSearchLoading] → useState(false)` (L49), `[selectedProduct, setSelectedProduct] → useState(null)` (L50), `[supplierCategories, setSupplierCategories] → useState([])` (L51), `[categoriesLoading, setCategoriesLoading] → useState(false)` (L52), `[supplierCategoryId, setSupplierCategoryId] → useState('')` (L53), `[supplierPrice, setSupplierPrice] → useState('')` (L54), `[supplierMoq, setSupplierMoq] → useState('')` (L55), `[availabilityStatus, setAvailabilityStatus] → useState('ACTIVE')` (L56), `[notes, setNotes] → useState('')` (L57), `[productName, setProductName] → useState('')` (L58), `[customerPrice, setCustomerPrice] → useState('')` (L59), `[description, setDescription] → useState('')` (L60), `[imageUrl, setImageUrl] → useState('')` (L61), `[formError, setFormError] → useState('')` (L62), `[saving, setSaving] → useState(false)` (L63)
- **Service calls** `superAdminService.getSupplierCategories` (L93), `superAdminService.searchSupplierProducts` (L113), `superAdminService.createSupplierProduct` (L192), `superAdminService.createSupplierProduct` (L197)
- **Tests** [src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx)

#### src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx

- **Source** [src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx) (`SupplierProductsCatalog`), [src/pages/SuperAdmin/SupplierProductCreateModal.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx) (`SupplierProductCreateModal`, `validateSupplierProductCreateForm`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/SupplierProductsCatalog.jsx

- **Source** [src/pages/SuperAdmin/SupplierProductsCatalog.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierProductsCatalog`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-icons/fi` (`FiPlus`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/pages/SuperAdmin/SupplierProductCreateModal.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx) (`SupplierProductCreateModal`), [src/pages/SuperAdmin/SupplierActivationBanner.jsx](../frontend/web/src/pages/SuperAdmin/SupplierActivationBanner.jsx) (`SupplierActivationBanner`), [src/pages/SuperAdmin/SupplierProductsCatalog.utils.js](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.utils.js) (`formatSupplierPrice`), [src/pages/SuperAdmin/supplierActivationUtils.js](../frontend/web/src/pages/SuperAdmin/supplierActivationUtils.js) (`isActiveSupplierStatus`)
- **Importers** [src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx](../frontend/web/src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx), [src/pages/SuperAdmin/Suppliers.activation.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx)
- **Definitions and signatures** `mapMapping(mapping)` (L30), `SupplierProductsCatalog({ supplier, categoryFilter = 'all', onCatalogChange, onActivateSupplier, onApproveSupplier, supplierActionLoading = false, })` (L44), `refreshAll()` (L124), `runStatusAction(row, status)` (L131), `openSetPrice(row)` (L144), `handlePriceSubmit(event)` (L150), `render(value, row)` (L174), `render(value)` (L186), `render(value)` (L196), `render(_, row)` (L201)
- **State** `[rows, setRows] → useState([])` (L52), `[total, setTotal] → useState(0)` (L53), `[loading, setLoading] → useState(true)` (L54), `[error, setError] → useState('')` (L55), `[actionLoading, setActionLoading] → useState(false)` (L56), `[searchTerm, setSearchTerm] → useState('')` (L57), `[statusFilter, setStatusFilter] → useState('all')` (L58), `[priceFilter, setPriceFilter] → useState('all')` (L59), `[categoryId, setCategoryId] → useState(categoryFilter)` (L60), `[categoryOptions, setCategoryOptions] → useState([])` (L61), `[createOpen, setCreateOpen] → useState(false)` (L62), `[priceModal, setPriceModal] → useState(null)` (L63), `[priceValue, setPriceValue] → useState('')` (L64), `[priceError, setPriceError] → useState('')` (L65)
- **Service calls** `superAdminService.getSupplierCategories` (L76), `superAdminService.getSupplierProducts` (L96), `superAdminService.updateSupplierProductStatus` (L135), `superAdminService.updateSupplierProductPrice` (L160)
- **Tests** [src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx](../frontend/web/src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx), [src/pages/SuperAdmin/Suppliers.activation.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx)

#### src/pages/SuperAdmin/SupplierProductsCatalog.utils.js

- **Source** [src/pages/SuperAdmin/SupplierProductsCatalog.utils.js:1](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.utils.js#L1)
- **Responsibility** Application entry and initialization.
- **Exports** `formatSupplierPrice`
- **Importers** [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx)
- **Definitions and signatures** `formatSupplierPrice(value)` (L1)
- **Tests** [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx)

#### src/pages/SuperAdmin/SupplierProductsPanel.jsx

- **Source** [src/pages/SuperAdmin/SupplierProductsPanel.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `validateSupplierProductForm`, `validateSupplierPriceForm`, `default SupplierProductsPanel`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-icons/fi` (`FiPlus`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`)
- **Importers** [src/pages/SuperAdmin/SupplierProductsPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.test.jsx)
- **Definitions and signatures** `formatDate(value)` (L21), `formatSupplierPrice(value)` (L30), `validateSupplierProductForm(form, { requireProduct = true } = {})` (L37), `validateSupplierPriceForm(priceValue)` (L44), `mapMapping(mapping)` (L51), `unwrapProducts(response)` (L65), `SupplierProductsPanel({ supplier })` (L72), `openCreate()` (L137), `openEdit(row)` (L145), `openView(row)` (L158), `closeMappingModal()` (L163), `openSetPrice(row)` (L169), `openPriceHistory(row)` (L176), `closePriceModal()` (L193), `handleSubmit(event)` (L204), `handlePriceSubmit(event)` (L238), `runStatusAction(row, status)` (L263), `canSetPrice(row)` (L276), `render(value)` (L284), `render(value)` (L293), `render(value)` (L298), `render(_, row)` (L303)
- **State** `[rows, setRows] → useState([])` (L73), `[loading, setLoading] → useState(true)` (L74), `[error, setError] → useState('')` (L75), `[actionLoading, setActionLoading] → useState(false)` (L76), `[mappingMode, setMappingMode] → useState(null)` (L77), `[selectedMapping, setSelectedMapping] → useState(null)` (L78), `[form, setForm] → useState(emptyMappingForm)` (L79), `[formError, setFormError] → useState('')` (L80), `[productSearch, setProductSearch] → useState('')` (L81), `[productOptions, setProductOptions] → useState([])` (L82), `[productLoading, setProductLoading] → useState(false)` (L83), `[priceMode, setPriceMode] → useState(null)` (L84), `[priceValue, setPriceValue] → useState('')` (L85), `[priceError, setPriceError] → useState('')` (L86), `[historyRows, setHistoryRows] → useState([])` (L87), `[historyLoading, setHistoryLoading] → useState(false)` (L88), `[historyError, setHistoryError] → useState('')` (L89)
- **Service calls** `superAdminService.getSupplierProducts` (L98), `productService.getAllProducts` (L116), `superAdminService.getSupplierProductPriceHistory` (L183), `superAdminService.createSupplierProduct` (L216), `superAdminService.updateSupplierProduct` (L223), `superAdminService.updateSupplierProductPrice` (L249), `superAdminService.updateSupplierProductStatus` (L267)
- **Tests** [src/pages/SuperAdmin/SupplierProductsPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.test.jsx)

#### src/pages/SuperAdmin/SupplierProductsPanel.test.jsx

- **Source** [src/pages/SuperAdmin/SupplierProductsPanel.test.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx) (`SupplierProductsPanel`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`)

#### src/pages/SuperAdmin/SupplierSummaryCard.jsx

- **Source** [src/pages/SuperAdmin/SupplierSummaryCard.jsx:1](../frontend/web/src/pages/SuperAdmin/SupplierSummaryCard.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierSummaryCard`, `emptySummary`
- **Imports** `react` (`React`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`)
- **Importers** [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx)
- **Definitions and signatures** `SupplierSummaryCard({ supplier, onView, loading = false })` (L11)
- **Tests** [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx)

#### src/pages/SuperAdmin/Suppliers.activation.test.jsx

- **Source** [src/pages/SuperAdmin/Suppliers.activation.test.jsx:1](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx) (`Suppliers`), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx) (`SupplierProductsCatalog`), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx) (`SupplierCategoriesPanel`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/Suppliers.catalog.test.jsx

- **Source** [src/pages/SuperAdmin/Suppliers.catalog.test.jsx:1](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx) (`Suppliers`), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx) (`SupplierProductsCatalog`), [src/pages/SuperAdmin/SupplierProductsCatalog.utils.js](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.utils.js) (`formatSupplierPrice`), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx) (`SupplierCategoriesPanel`), [src/pages/SuperAdmin/SupplierSummaryCard.jsx](../frontend/web/src/pages/SuperAdmin/SupplierSummaryCard.jsx) (`SupplierSummaryCard`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/Suppliers.jsx

- **Source** [src/pages/SuperAdmin/Suppliers.jsx:1](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Suppliers`, `validateSupplierForm`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-icons/fi` (`FiPlus`), `react-router-dom` (`Link`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/pages/SuperAdmin/SupplierSummaryCard.jsx](../frontend/web/src/pages/SuperAdmin/SupplierSummaryCard.jsx) (`SupplierSummaryCard`), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx) (`SupplierProductsCatalog`), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx) (`SupplierCategoriesPanel`), [src/pages/SuperAdmin/SupplierActivationBanner.jsx](../frontend/web/src/pages/SuperAdmin/SupplierActivationBanner.jsx) (`SupplierActivationBanner`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/Suppliers.activation.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx), [src/pages/SuperAdmin/Suppliers.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.test.jsx)
- **Definitions and signatures** `formatDate(value)` (L42), `mapSupplier(supplier)` (L51), `validateSupplierForm(form)` (L74), `buildPayload(form)` (L85), `Suppliers()` (L96), `openCreateModal()` (L142), `openEditModal(row)` (L149), `openViewModal(row)` (L165), `openViewFromCard(row)` (L172), `handleViewProductsForCategory(categoryId)` (L176), `handleActivateSelectedSupplier()` (L196), `handleApproveSelectedSupplier()` (L211), `closeModal()` (L226), `handleSubmit(event)` (L232), `runStatusAction(row, status)` (L258), `render(value)` (L280), `render(value)` (L285), `render(_, row)` (L290)
- **State** `[searchTerm, setSearchTerm] → useState('')` (L97), `[statusFilter, setStatusFilter] → useState('all')` (L98), `[page, setPage] → useState(1)` (L99), `[rows, setRows] → useState([])` (L100), `[totalPages, setTotalPages] → useState(1)` (L101), `[loading, setLoading] → useState(true)` (L102), `[error, setError] → useState('')` (L103), `[actionLoading, setActionLoading] → useState(false)` (L104), `[modalMode, setModalMode] → useState(null)` (L105), `[selectedRow, setSelectedRow] → useState(null)` (L106), `[form, setForm] → useState(emptyForm)` (L107), `[formError, setFormError] → useState('')` (L108), `[viewTab, setViewTab] → useState('overview')` (L109), `[productsCategoryFilter, setProductsCategoryFilter] → useState('all')` (L110)
- **Service calls** `superAdminService.getSuppliers` (L116), `superAdminService.getSupplier` (L184), `superAdminService.updateSupplierStatus` (L201), `superAdminService.updateSupplierStatus` (L216), `superAdminService.createSupplier` (L245), `superAdminService.updateSupplier` (L247), `superAdminService.updateSupplierStatus` (L262)
- **Tests** [src/pages/SuperAdmin/Suppliers.activation.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx), [src/pages/SuperAdmin/Suppliers.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.test.jsx)

#### src/pages/SuperAdmin/Suppliers.test.jsx

- **Source** [src/pages/SuperAdmin/Suppliers.test.jsx:1](../frontend/web/src/pages/SuperAdmin/Suppliers.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx) (`Suppliers`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SuperAdmin/SystemSettings.jsx

- **Source** [src/pages/SuperAdmin/SystemSettings.jsx:1](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SystemSettings`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-icons/fi` (`FiAlertTriangle`, `FiSave`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/hooks/useViewport.js](../frontend/web/src/hooks/useViewport.js) (`useViewport`), [src/context/MaintenanceContext.jsx](../frontend/web/src/context/MaintenanceContext.jsx) (`useMaintenanceMode`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `SystemSettings()` (L12), `load()` (L27), `handleSave()` (L51)
- **State** `[loading, setLoading] → useState(true)` (L15), `[saving, setSaving] → useState(false)` (L16), `[error, setError] → useState('')` (L17), `[success, setSuccess] → useState('')` (L18), `[maintenanceMode, setMaintenanceMode] → useState(false)` (L19), `[maintenanceMessage, setMaintenanceMessage] → useState(DEFAULT_MESSAGE)` (L20), `[supportPhone, setSupportPhone] → useState('')` (L21), `[supportEmail, setSupportEmail] → useState('')` (L22)
- **Service calls** `superAdminService.getConfig` (L31), `superAdminService.updateConfig` (L56)

#### src/pages/SuperAdmin/UserManagement.jsx

- **Source** [src/pages/SuperAdmin/UserManagement.jsx:1](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default UserManagement`
- **Imports** `react` (`React`, `useMemo`, `useState`, `useEffect`, `useCallback`, `useRef`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`useSearchParams`), `react-icons/fi` (`FiUsers`, `FiUserCheck`, `FiShoppingBag`, `FiTruck`, `FiBriefcase`, `FiSearch`, `FiPlus`), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx) (`AdminApprovals`), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx) (`Vendors`), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx) (`DeliveryPartners`), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx) (`OtherRoles`), [src/utils/vendorMapper.js](../frontend/web/src/utils/vendorMapper.js) (`mapVendorUser`), [src/services/adminApprovalService.js](../frontend/web/src/services/adminApprovalService.js) (`adminApprovalService`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/pages/SuperAdmin/userManagement.css](../frontend/web/src/pages/SuperAdmin/userManagement.css), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`adminService`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `formatDate(value)` (L40), `AdminManagement()` (L49), `runAction(id, action)` (L85), `render(v)` (L120), `render(v)` (L125), `render(v)` (L130), `render(_, row)` (L135), `SupplierManagement()` (L210), `toggleStatus(supplier)` (L235), `render(value)` (L259), `render(_, row)` (L260), `formatCode(prefix, index)` (L280), `ApprovalsCardList()` (L285), `load()` (L292), `VendorsCardList()` (L339), `load()` (L346), `DeliveryCardList()` (L395), `load()` (L402), `UserManagement()` (L458), `selectSection(key)` (L473)
- **State** `[admins, setAdmins] → useState([])` (L50), `[loading, setLoading] → useState(true)` (L51), `[error, setError] → useState('')` (L52), `[searchTerm, setSearchTerm] → useState('')` (L53), `[statusFilter, setStatusFilter] → useState('all')` (L54), `[actionLoading, setActionLoading] → useState(false)` (L55), `[suppliers, setSuppliers] → useState([])` (L211), `[loading, setLoading] → useState(true)` (L212), `[error, setError] → useState('')` (L213), `[searchTerm, setSearchTerm] → useState('')` (L214), `[statusFilter, setStatusFilter] → useState('all')` (L215), `[actionLoading, setActionLoading] → useState(false)` (L216), `[items, setItems] → useState([])` (L286), `[loading, setLoading] → useState(true)` (L287), `[error, setError] → useState('')` (L288), `[items, setItems] → useState([])` (L340), `[loading, setLoading] → useState(true)` (L341), `[error, setError] → useState('')` (L342), `[items, setItems] → useState([])` (L396), `[loading, setLoading] → useState(true)` (L397), `[error, setError] → useState('')` (L398), `[section, setSection] → useState(initialSection)` (L462), `[mobileOpen, setMobileOpen] → useState(false)` (L463), `contentRef → useRef(null)` (L464)
- **Service calls** `adminService.getUsers` (L61), `adminService.updateUserStatus` (L89), `adminService.updateUserStatus` (L90), `superAdminService.getSuppliers` (L222), `superAdminService.updateSupplierStatus` (L240), `adminApprovalService.getPending` (L295), `adminService.getUsers` (L349), `adminService.getUsers` (L405)

#### src/pages/SuperAdmin/Vendors.jsx

- **Source** [src/pages/SuperAdmin/Vendors.jsx:1](../frontend/web/src/pages/SuperAdmin/Vendors.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Vendors`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiEye`, `FiCheck`, `FiX`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx) (`DataTable`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`adminService`), [src/utils/vendorMapper.js](../frontend/web/src/utils/vendorMapper.js) (`mapVendorUser`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx)
- **Definitions and signatures** `Vendors()` (L12), `runVendorAction(vendorId, action)` (L40), `render(value)` (L80), `render(_, row)` (L85)
- **State** `[vendors, setVendors] → useState([])` (L13), `[loading, setLoading] → useState(true)` (L14), `[actionLoading, setActionLoading] → useState(false)` (L15), `[error, setError] → useState('')` (L16), `[searchTerm, setSearchTerm] → useState('')` (L17), `[statusFilter, setStatusFilter] → useState('all')` (L18)
- **Service calls** `adminService.getUsers` (L24), `adminService.approveUser` (L44), `adminService.rejectUser` (L45), `adminService.updateUserStatus` (L46)

#### src/pages/SuperAdmin/supplierActivationUtils.js

- **Source** [src/pages/SuperAdmin/supplierActivationUtils.js:1](../frontend/web/src/pages/SuperAdmin/supplierActivationUtils.js#L1)
- **Responsibility** Application entry and initialization.
- **Exports** `isActiveSupplierStatus`, `canActivateSupplier`, `canApproveSupplier`, `getSupplierActivationCopy`
- **Importers** [src/pages/SuperAdmin/SupplierActivationBanner.jsx](../frontend/web/src/pages/SuperAdmin/SupplierActivationBanner.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx)
- **Definitions and signatures** `isActiveSupplierStatus(status)` (L1), `canActivateSupplier(status)` (L3), `canApproveSupplier(status)` (L5), `getSupplierActivationCopy(status, context = 'overview')` (L7)

#### src/pages/SuperAdmin/userManagement.css

- **Source** [src/pages/SuperAdmin/userManagement.css:1](../frontend/web/src/pages/SuperAdmin/userManagement.css#L1)
- **Responsibility** Global styles and shared Tailwind CSS classes. See master section 5.

#### src/pages/SupplierDashboard/Categories.jsx

- **Source** [src/pages/SupplierDashboard/Categories.jsx:1](../frontend/web/src/pages/SupplierDashboard/Categories.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Categories`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`Link`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Categories()` (L2)
- **State** `[data,setData] → useState(null)` (L2), `[search,setSearch] → useState('')` (L2), `[page,setPage] → useState(1)` (L2), `[error,setError] → useState('')` (L2)
- **Service calls** `superAdminService.getSupplierNetworkCategories` (L2)

#### src/pages/SupplierDashboard/ComingSoon.jsx

- **Source** [src/pages/SupplierDashboard/ComingSoon.jsx:1](../frontend/web/src/pages/SupplierDashboard/ComingSoon.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierDashboardComingSoon`
- **Imports** `react` (`React`), `react-icons/fi` (`FiBriefcase`, `FiClock`)
- **Importers** [src/pages/SupplierDashboard/ComingSoon.test.jsx](../frontend/web/src/pages/SupplierDashboard/ComingSoon.test.jsx)
- **Definitions and signatures** `SupplierDashboardComingSoon({ title = 'Supplier Dashboard', description = 'Your dedicated workspace for managing supplier relationships, categories and supplier products.', })` (L4)
- **Tests** [src/pages/SupplierDashboard/ComingSoon.test.jsx](../frontend/web/src/pages/SupplierDashboard/ComingSoon.test.jsx)

#### src/pages/SupplierDashboard/ComingSoon.test.jsx

- **Source** [src/pages/SupplierDashboard/ComingSoon.test.jsx:1](../frontend/web/src/pages/SupplierDashboard/ComingSoon.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`), `vitest` (`describe`, `expect`, `it`), [src/pages/SupplierDashboard/ComingSoon.jsx](../frontend/web/src/pages/SupplierDashboard/ComingSoon.jsx) (`SupplierDashboardComingSoon`)

#### src/pages/SupplierDashboard/Dashboard.jsx

- **Source** [src/pages/SupplierDashboard/Dashboard.jsx:1](../frontend/web/src/pages/SupplierDashboard/Dashboard.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierDashboard`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-icons/fi` (`FiRefreshCw`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `SupplierDashboard()` (L13)
- **State** `[data, setData] → useState(null)` (L14), `[loading, setLoading] → useState(true)` (L14), `[error, setError] → useState('')` (L14)
- **Service calls** `superAdminService.getSupplierNetworkDashboard` (L15)

#### src/pages/SupplierDashboard/Products.jsx

- **Source** [src/pages/SupplierDashboard/Products.jsx:1](../frontend/web/src/pages/SupplierDashboard/Products.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Products`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`Link`, `useSearchParams`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Products()` (L2)
- **State** `[data,setData] → useState(null)` (L2), `[suppliers,setSuppliers] → useState([])` (L2), `[categories,setCategories] → useState([])` (L2), `[search,setSearch] → useState('')` (L2), `[supplierId,setSupplierId] → useState('all')` (L2), `[categoryId,setCategoryId] → useState(params.get('categoryId')&#124;&#124;'all')` (L2), `[status,setStatus] → useState('all')` (L2), `[page,setPage] → useState(1)` (L2), `[error,setError] → useState('')` (L2)
- **Service calls** `superAdminService.getSupplierNetworkProducts` (L2), `superAdminService.getSuppliers` (L2), `superAdminService.getSupplierNetworkCategories` (L2)

#### src/pages/SupplierDashboard/Settings.jsx

- **Source** [src/pages/SupplierDashboard/Settings.jsx:1](../frontend/web/src/pages/SupplierDashboard/Settings.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Settings`
- **Imports** `react` (`useEffect`, `useState`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Settings()` (L2), `save(e)` (L2)
- **State** `[value,setValue] → useState('60')` (L2), `[loading,setLoading] → useState(true)` (L2), `[saving,setSaving] → useState(false)` (L2), `[message,setMessage] → useState('')` (L2)
- **Service calls** `superAdminService.getSupplierDashboardSettings` (L2), `superAdminService.updateSupplierDashboardSettings` (L2)

#### src/pages/SupplierDashboard/SupplierCategories.jsx

- **Source** [src/pages/SupplierDashboard/SupplierCategories.jsx:1](../frontend/web/src/pages/SupplierDashboard/SupplierCategories.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierCategories`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`Link`, `useParams`), `react-icons/fi` (`FiArrowLeft`, `FiPlus`, `FiRefreshCw`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SupplierDashboard/SupplierManagementTables.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierManagementTables.test.jsx)
- **Definitions and signatures** `SupplierCategories()` (L8), `showAdd()` (L11), `add(event)` (L12), `deactivate(row)` (L13)
- **State** `[result,setResult] → useState(null)` (L9), `[catalog,setCatalog] → useState([])` (L9), `[search,setSearch] → useState('')` (L9), `[page,setPage] → useState(1)` (L9), `[loading,setLoading] → useState(true)` (L9), `[error,setError] → useState('')` (L9), `[open,setOpen] → useState(false)` (L9), `[categoryId,setCategoryId] → useState('')` (L9), `[message,setMessage] → useState('')` (L9), `[saving,setSaving] → useState(false)` (L9)
- **Service calls** `superAdminService.getSupplierCategories` (L10), `superAdminService.getCategories` (L11), `superAdminService.createSupplierCategory` (L12), `superAdminService.updateSupplierCategoryStatus` (L13)
- **Tests** [src/pages/SupplierDashboard/SupplierManagementTables.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierManagementTables.test.jsx)

#### src/pages/SupplierDashboard/SupplierCategoryProducts.jsx

- **Source** [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx:1](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierCategoryProducts`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`Link`, `useParams`), `react-icons/fi` (`FiArrowLeft`, `FiEdit2`, `FiPackage`, `FiPlus`, `FiRefreshCw`, `FiTrash2`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/utils/supplierMapper.js](../frontend/web/src/utils/supplierMapper.js) (`mapSupplierCategoryProductsResponse`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx)
- **Definitions and signatures** `dataOf(response)` (L15), `money(value)` (L16), `SupplierCategoryProducts()` (L18), `openAdd()` (L61), `openEdit(mapping)` (L62), `close()` (L67), `validate()` (L68), `submit(event)` (L75), `remove()` (L91)
- **State** `[search, setSearch] → useState('')` (L20), `[status, setStatus] → useState('all')` (L21), `[page, setPage] → useState(1)` (L22), `[result, setResult] → useState(null)` (L23), `[loading, setLoading] → useState(true)` (L24), `[error, setError] → useState('')` (L25), `[notice, setNotice] → useState('')` (L26), `[mode, setMode] → useState(null)` (L27), `[selected, setSelected] → useState(null)` (L28), `[form, setForm] → useState(blankForm)` (L29), `[formError, setFormError] → useState('')` (L30), `[saving, setSaving] → useState(false)` (L31), `[pickerSearch, setPickerSearch] → useState('')` (L32), `[pickerProducts, setPickerProducts] → useState([])` (L33), `[pickerLoading, setPickerLoading] → useState(false)` (L34)
- **Service calls** `superAdminService.getSupplierCategoryProducts` (L39), `superAdminService.searchSupplierProducts` (L53), `superAdminService.createSupplierCategoryProduct` (L80), `superAdminService.updateSupplierCategoryProduct` (L84), `superAdminService.removeSupplierCategoryProduct` (L94)
- **Tests** [src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx)

#### src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx

- **Source** [src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx:1](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`fireEvent`, `render`, `screen`, `waitFor`), `vitest` (`beforeEach`, `describe`, `expect`, `it`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx) (`SupplierCategoryProducts`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SupplierDashboard/SupplierDetails.jsx

- **Source** [src/pages/SupplierDashboard/SupplierDetails.jsx:1](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierDetails`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`Link`, `useParams`), `react-icons/fi` (`FiArrowLeft`, `FiEdit2`, `FiRefreshCw`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/utils/supplierMapper.js](../frontend/web/src/utils/supplierMapper.js) (`mapSupplier`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SupplierDashboard/SupplierDetails.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.test.jsx)
- **Definitions and signatures** `formatDate(value)` (L10), `SupplierDetails()` (L12), `openEdit()` (L38), `clean(value)` (L40), `saveSupplier(event)` (L45)
- **State** `[supplier, setSupplier] → useState(null)` (L14), `[loading, setLoading] → useState(true)` (L15), `[error, setError] → useState('')` (L16), `[editing, setEditing] → useState(false)` (L17), `[saving, setSaving] → useState(false)` (L18), `[feedback, setFeedback] → useState('')` (L19), `[form, setForm] → useState({})` (L20)
- **Service calls** `superAdminService.getSupplier` (L26), `superAdminService.updateSupplier` (L50)
- **Tests** [src/pages/SupplierDashboard/SupplierDetails.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.test.jsx)

#### src/pages/SupplierDashboard/SupplierDetails.test.jsx

- **Source** [src/pages/SupplierDashboard/SupplierDetails.test.jsx:1](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`fireEvent`, `render`, `screen`, `waitFor`), `vitest` (`beforeEach`, `describe`, `expect`, `it`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx) (`SupplierDetails`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SupplierDashboard/SupplierManagementTables.test.jsx

- **Source** [src/pages/SupplierDashboard/SupplierManagementTables.test.jsx:1](../frontend/web/src/pages/SupplierDashboard/SupplierManagementTables.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`), `vitest` (`beforeEach`, `describe`, `expect`, `it`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/pages/SupplierDashboard/SupplierProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierProducts.jsx) (`SupplierProducts`), [src/pages/SupplierDashboard/SupplierCategories.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategories.jsx) (`SupplierCategories`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/SupplierDashboard/SupplierProducts.jsx

- **Source** [src/pages/SupplierDashboard/SupplierProducts.jsx:1](../frontend/web/src/pages/SupplierDashboard/SupplierProducts.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierProducts`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`Link`, `useParams`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SupplierDashboard/SupplierManagementTables.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierManagementTables.test.jsx)
- **Definitions and signatures** `SupplierProducts()` (L6)
- **State** `[data, setData] → useState(null)` (L8), `[search, setSearch] → useState('')` (L8), `[status, setStatus] → useState('all')` (L8), `[page, setPage] → useState(1)` (L8), `[loading, setLoading] → useState(true)` (L8), `[error, setError] → useState('')` (L8)
- **Service calls** `superAdminService.getSupplierProducts` (L9)
- **Tests** [src/pages/SupplierDashboard/SupplierManagementTables.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierManagementTables.test.jsx)

#### src/pages/SupplierDashboard/Suppliers.jsx

- **Source** [src/pages/SupplierDashboard/Suppliers.jsx:1](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default SupplierNetwork`
- **Imports** `react` (`useCallback`, `useEffect`, `useState`), `react-router-dom` (`Link`), `react-icons/fi` (`FiRefreshCw`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/utils/supplierMapper.js](../frontend/web/src/utils/supplierMapper.js) (`mapSupplierListResponse`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/SupplierDashboard/Suppliers.test.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.test.jsx)
- **Definitions and signatures** `SupplierNetwork()` (L20)
- **State** `[search, setSearch] → useState('')` (L21), `[status, setStatus] → useState('all')` (L22), `[page, setPage] → useState(1)` (L23), `[result, setResult] → useState({ suppliers: [], page: 1, pages: 1, total: 0 })` (L24), `[loading, setLoading] → useState(true)` (L25), `[error, setError] → useState('')` (L26)
- **Service calls** `superAdminService.getSuppliers` (L32)
- **Tests** [src/pages/SupplierDashboard/Suppliers.test.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.test.jsx)

#### src/pages/SupplierDashboard/Suppliers.test.jsx

- **Source** [src/pages/SupplierDashboard/Suppliers.test.jsx:1](../frontend/web/src/pages/SupplierDashboard/Suppliers.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`fireEvent`, `render`, `screen`, `waitFor`), `vitest` (`beforeEach`, `describe`, `expect`, `it`, `vi`), `react-router-dom` (`MemoryRouter`), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx) (`Suppliers`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`superAdminService`)

#### src/pages/Vendor/BankTransferPayment.jsx

- **Source** [src/pages/Vendor/BankTransferPayment.jsx:1](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default BankTransferPayment`
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Link`, `useLocation`, `useParams`), `react-icons/fi` (`FiArrowLeft`, `FiCheckCircle`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/BankTransferDetails.jsx](../frontend/web/src/components/vendor/BankTransferDetails.jsx) (`BankTransferDetails`), [src/components/vendor/PaymentProofForm.jsx](../frontend/web/src/components/vendor/PaymentProofForm.jsx) (`PaymentProofForm`), [src/components/vendor/StatusBadge.jsx](../frontend/web/src/components/vendor/StatusBadge.jsx) (`StatusBadge`), [src/hooks/useBankTransfer.js](../frontend/web/src/hooks/useBankTransfer.js) (`useBankTransferProof`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `BankTransferPayment()` (L10), `showToast(type, message)` (L17)
- **State** `[toast, setToast] → useState(null)` (L14)

#### src/pages/Vendor/Cart.jsx

- **Source** [src/pages/Vendor/Cart.jsx:1](../frontend/web/src/pages/Vendor/Cart.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Cart`
- **Imports** `react` (`React`), `react-router-dom` (`Link`), `react-icons/fi` (`FiShoppingCart`, `FiArrowRight`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/CartItem.jsx](../frontend/web/src/components/vendor/CartItem.jsx) (`CartItem`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/Vendor/Cart.test.jsx](../frontend/web/src/pages/Vendor/Cart.test.jsx)
- **Definitions and signatures** `Cart()` (L8), `handleRemove(productId)` (L25), `handleUpdateQuantity(productId, quantity)` (L29)
- **Tests** [src/pages/Vendor/Cart.test.jsx](../frontend/web/src/pages/Vendor/Cart.test.jsx)

#### src/pages/Vendor/Cart.test.jsx

- **Source** [src/pages/Vendor/Cart.test.jsx:1](../frontend/web/src/pages/Vendor/Cart.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`, `waitFor`), `@testing-library/user-event` (`userEvent`), `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), `react-router-dom` (`MemoryRouter`), [src/pages/Vendor/Cart.jsx](../frontend/web/src/pages/Vendor/Cart.jsx) (`Cart`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`)

#### src/pages/Vendor/Categories.jsx

- **Source** [src/pages/Vendor/Categories.jsx:1](../frontend/web/src/pages/Vendor/Categories.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Categories`
- **Imports** `react` (`React`), `react-router-dom` (`Link`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js) (`useCategories`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Categories()` (L6)

#### src/pages/Vendor/Checkout.jsx

- **Source** [src/pages/Vendor/Checkout.jsx:1](../frontend/web/src/pages/Vendor/Checkout.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Checkout`
- **Imports** `react` (`React`, `useEffect`, `useRef`, `useState`), `react-router-dom` (`Link`), `react-icons/fi` (`FiCreditCard`, `FiSmartphone`, `FiTruck`, `FiCheck`, `FiDollarSign`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/BankTransferDetails.jsx](../frontend/web/src/components/vendor/BankTransferDetails.jsx) (`BankTransferDetails`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`), [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js) (`useCheckout`), [src/hooks/useCredit.js](../frontend/web/src/hooks/useCredit.js) (`useCredit`), [src/hooks/useBankTransfer.js](../frontend/web/src/hooks/useBankTransfer.js) (`useBankTransferDetails`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/utils/vendorAddress.js](../frontend/web/src/utils/vendorAddress.js) (`formatVendorAddressFull`, `vendorProfileToCheckoutForm`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `isPlacementLockedGlobally()` (L21), `setPlacementLockedGlobally(locked)` (L24), `acquireOrderClickMutex()` (L30), `releaseOrderClickMutex()` (L41), `Checkout()` (L47), `onSuccess()` (L52), `releasePlacementLock({ clearIdempotencyKey = false } = {})` (L75), `validateForm()` (L117), `blockDuplicatePlaceOrder(event)` (L128), `handlePlaceOrder(event)` (L135)
- **State** `[selectedPayment, setSelectedPayment] → useState('')` (L49), `[formData, setFormData] → useState({ deliveryAddress: '', businessName: '', contactPerson: '', phone: '', email: '', city: '', state: '', pincode: '', specialInstructions: '', })` (L58), `[validationError, setValidationError] → useState('')` (L69), `[placementLocked, setPlacementLocked] → useState(false)` (L70), `placingRef → useRef(false)` (L71), `placeOrderButtonRef → useRef(null)` (L72), `orderIdempotencyKeyRef → useRef(null)` (L73)

#### src/pages/Vendor/Dashboard.jsx

- **Source** [src/pages/Vendor/Dashboard.jsx:1](../frontend/web/src/pages/Vendor/Dashboard.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default VendorDashboard`
- **Imports** `react` (`React`, `useMemo`), `react-router-dom` (`Link`, `useNavigate`), `react-icons/fi` (`FiShoppingBag`, `FiBox`, `FiTruck`, `FiDollarSign`, `FiClock`, `FiCheckCircle`, `FiHeart`, `FiTag`, `FiDownload`, `FiRefreshCw`, `FiTrendingUp`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/AnalyticsCard.jsx](../frontend/web/src/components/vendor/AnalyticsCard.jsx) (`AnalyticsCard`), [src/components/vendor/OrderCard.jsx](../frontend/web/src/components/vendor/OrderCard.jsx) (`OrderCard`), [src/components/vendor/ProductCard.jsx](../frontend/web/src/components/vendor/ProductCard.jsx) (`ProductCard`), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js) (`useProducts`), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js) (`useOrders`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/hooks/useVendorAnalytics.js](../frontend/web/src/hooks/useVendorAnalytics.js) (`useVendorAnalytics`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)
- **Definitions and signatures** `VendorDashboard()` (L20)
- **Tests** [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)

#### src/pages/Vendor/Invoices.jsx

- **Source** [src/pages/Vendor/Invoices.jsx:1](../frontend/web/src/pages/Vendor/Invoices.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Invoices`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`Link`), `react-icons/fi` (`FiDownload`, `FiEye`, `FiPrinter`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/StatusBadge.jsx](../frontend/web/src/components/vendor/StatusBadge.jsx) (`StatusBadge`), [src/services/invoiceService.js](../frontend/web/src/services/invoiceService.js) (`invoiceService`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`mapBackendPaymentStatus`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `mapInvoice(invoice)` (L11), `Invoices()` (L31), `handleDownload(invoice)` (L74), `handlePrint(invoice)` (L95)
- **State** `[invoices, setInvoices] → useState([])` (L32), `[loading, setLoading] → useState(true)` (L33), `[error, setError] → useState('')` (L34), `[filterStatus, setFilterStatus] → useState('all')` (L35), `[searchTerm, setSearchTerm] → useState('')` (L36), `[downloadingId, setDownloadingId] → useState(null)` (L37)
- **Service calls** `invoiceService.getInvoices` (L43), `orderService.downloadInvoice` (L78)

#### src/pages/Vendor/OrderDetails.jsx

- **Source** [src/pages/Vendor/OrderDetails.jsx:1](../frontend/web/src/pages/Vendor/OrderDetails.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default OrderDetails`
- **Imports** `react` (`React`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`useParams`, `Link`), `react-icons/fi` (`FiArrowLeft`, `FiDownload`, `FiPrinter`, `FiTruck`, `FiMapPin`, `FiPhone`, `FiDollarSign`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/OrderTimeline.jsx](../frontend/web/src/components/vendor/OrderTimeline.jsx) (`OrderTimeline`), [src/components/vendor/StatusBadge.jsx](../frontend/web/src/components/vendor/StatusBadge.jsx) (`StatusBadge`), [src/components/vendor/BankTransferDetails.jsx](../frontend/web/src/components/vendor/BankTransferDetails.jsx) (`BankTransferDetails`), [src/components/vendor/PaymentProofForm.jsx](../frontend/web/src/components/vendor/PaymentProofForm.jsx) (`PaymentProofForm`), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js) (`useOrderDetails`), [src/hooks/useBankTransfer.js](../frontend/web/src/hooks/useBankTransfer.js) (`useBankTransferProof`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `OrderDetails()` (L14), `showToast(type, message)` (L30), `handleDownloadInvoice()` (L35), `handlePrint()` (L57), `getBankTransferPaymentLabel()` (L61)
- **State** `[invoiceError, setInvoiceError] → useState('')` (L27), `[toast, setToast] → useState(null)` (L28)
- **Service calls** `orderService.downloadInvoice` (L40)

#### src/pages/Vendor/OrderSuccess.jsx

- **Source** [src/pages/Vendor/OrderSuccess.jsx:1](../frontend/web/src/pages/Vendor/OrderSuccess.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default OrderSuccess`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`Link`, `useLocation`, `useSearchParams`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`mapBackendOrder`), `react-icons/fi` (`FiCheckCircle`, `FiShoppingBag`, `FiTruck`, `FiFileText`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `OrderSuccess()` (L7), `fetchOrder()` (L33)
- **State** `[order, setOrder] → useState(stateOrder &#124;&#124; null)` (L15), `[loading, setLoading] → useState(!stateOrder && !!orderIdFromQuery)` (L16), `[error, setError] → useState('')` (L17)
- **Service calls** `orderService.getOrderById` (L37)

#### src/pages/Vendor/Orders.jsx

- **Source** [src/pages/Vendor/Orders.jsx:1](../frontend/web/src/pages/Vendor/Orders.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Orders`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-router-dom` (`useNavigate`, `useSearchParams`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/OrderCard.jsx](../frontend/web/src/components/vendor/OrderCard.jsx) (`OrderCard`), [src/components/vendor/SearchBar.jsx](../frontend/web/src/components/vendor/SearchBar.jsx) (`SearchBar`), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js) (`useOrders`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/components/vendor/StatsCard.jsx](../frontend/web/src/components/vendor/StatsCard.jsx) (`StatsCard`), `lucide-react` (`Package`, `Clock`, `Check`, `Loader2`, `Truck`, `CheckCircle`, `X`, `DollarSign`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Orders()` (L22), `handleStatusChange(value)` (L70)
- **State** `[filterStatus, setFilterStatus] → useState(initialStatus)` (L29), `[searchTerm, setSearchTerm] → useState('')` (L30)
- **Service calls** `orderService.downloadInvoice` (L80)

#### src/pages/Vendor/ProductDetails.jsx

- **Source** [src/pages/Vendor/ProductDetails.jsx:1](../frontend/web/src/pages/Vendor/ProductDetails.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default ProductDetails`
- **Imports** `react` (`React`, `useEffect`, `useRef`, `useState`), `react-router-dom` (`useParams`, `Link`), `react-icons/fi` (`FiShoppingCart`, `FiHeart`, `FiArrowLeft`, `FiStar`, `FiCheck`), [src/components/vendor/BulkPricingTable.jsx](../frontend/web/src/components/vendor/BulkPricingTable.jsx) (`BulkPricingTable`), [src/components/vendor/ProductCard.jsx](../frontend/web/src/components/vendor/ProductCard.jsx) (`ProductCard`), [src/hooks/useProductDetails.js](../frontend/web/src/hooks/useProductDetails.js) (`useProductDetails`), [src/hooks/useProductPricing.js](../frontend/web/src/hooks/useProductPricing.js) (`useProductPricing`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`getProductImageKey`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `ProductDetails()` (L12), `releaseAddLock()` (L36), `blockDuplicateAddToCart(event)` (L41), `handleAddToCart(event)` (L80), `handleAddToWishlist()` (L112), `calculateDiscount()` (L123)
- **State** `[quantity, setQuantity] → useState(1)` (L15), `[selectedImage, setSelectedImage] → useState(0)` (L28), `[selectedTab, setSelectedTab] → useState('description')` (L29), `[cartMessage, setCartMessage] → useState(null)` (L30), `addingRef → useRef(false)` (L33), `[adding, setAdding] → useState(false)` (L34)

#### src/pages/Vendor/Products.bulkAdd.test.jsx

- **Source** [src/pages/Vendor/Products.bulkAdd.test.jsx:1](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`, `within`), `react-router-dom` (`MemoryRouter`), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx) (`Products`), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js) (`useProducts`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js) (`useCategories`)

#### src/pages/Vendor/Products.jsx

- **Source** [src/pages/Vendor/Products.jsx:1](../frontend/web/src/pages/Vendor/Products.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Products`
- **Imports** `react` (`React`, `useCallback`, `useMemo`, `useRef`, `useState`), `react-router-dom` (`Link`), `react-icons/fi` (`FiGrid`, `FiList`, `FiFilter`, `FiShoppingCart`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/ProductCard.jsx](../frontend/web/src/components/vendor/ProductCard.jsx) (`ProductCard`), [src/components/vendor/SearchBar.jsx](../frontend/web/src/components/vendor/SearchBar.jsx) (`SearchBar`), [src/components/vendor/FilterPanel.jsx](../frontend/web/src/components/vendor/FilterPanel.jsx) (`FilterPanel`), [src/components/vendor/BulkAddToCartModal.jsx](../frontend/web/src/components/vendor/BulkAddToCartModal.jsx) (`BulkAddToCartModal`), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js) (`useProducts`), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js) (`useCategories`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/utils/bulkAddToCartUtils.js](../frontend/web/src/utils/bulkAddToCartUtils.js) (`clampCartQuantity`, `getCartAddErrorMessage`, `getDefaultCartQuantity`, `getProductId`, `isProductSelectable`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)
- **Definitions and signatures** `Products()` (L21), `showToast(type, message, extra = null)` (L56), `toggleSelect(product)` (L61), `handleSelectAllVisible()` (L80), `handleClearSelection()` (L100), `handleQuantityChange(product, delta)` (L105), `handleAddToWishlist(product)` (L116), `handleSingleAddToCart(product)` (L127), `openSummary()` (L142), `handleBulkAddToCart()` (L161)
- **State** `[viewMode, setViewMode] → useState('grid')` (L22), `[showFilters, setShowFilters] → useState(false)` (L23), `[toast, setToast] → useState(null)` (L24), `[selectedById, setSelectedById] → useState({})` (L25), `[quantities, setQuantities] → useState({})` (L26), `[summaryOpen, setSummaryOpen] → useState(false)` (L27), `[bulkAdding, setBulkAdding] → useState(false)` (L28), `[progressLabel, setProgressLabel] → useState('')` (L29), `[failedAdds, setFailedAdds] → useState([])` (L30), `bulkAddingRef → useRef(false)` (L31)
- **Tests** [src/pages/Vendor/Products.bulkAdd.test.jsx](../frontend/web/src/pages/Vendor/Products.bulkAdd.test.jsx), [src/pages/Vendor/Vendor.hardening.test.jsx](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx)

#### src/pages/Vendor/Profile.jsx

- **Source** [src/pages/Vendor/Profile.jsx:1](../frontend/web/src/pages/Vendor/Profile.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Profile`
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-icons/fi` (`FiEdit2`, `FiSave`, `FiX`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/AnalyticsCard.jsx](../frontend/web/src/components/vendor/AnalyticsCard.jsx) (`AnalyticsCard`), [src/hooks/useProfile.js](../frontend/web/src/hooks/useProfile.js) (`useProfile`), [src/hooks/useVendorAnalytics.js](../frontend/web/src/hooks/useVendorAnalytics.js) (`useVendorAnalytics`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Profile()` (L8), `handleSave()` (L33)
- **State** `[formData, setFormData] → useState({ ownerName: '', email: '', phone: '', })` (L11)

#### src/pages/Vendor/Settings.jsx

- **Source** [src/pages/Vendor/Settings.jsx:1](../frontend/web/src/pages/Vendor/Settings.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default VendorSettings`
- **Imports** [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx) (`SettingsPage`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `VendorSettings()` (L4)

#### src/pages/Vendor/Support.jsx

- **Source** [src/pages/Vendor/Support.jsx:1](../frontend/web/src/pages/Vendor/Support.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default VendorSupport`
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useState`), `react-icons/fi` (`FiMessageCircle`, `FiPhone`, `FiSend`, `FiArrowLeft`), [src/services/supportService.js](../frontend/web/src/services/supportService.js) (`supportService`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `formatPhoneDisplay(phone)` (L13), `VendorSupport()` (L24), `openTicket(ticketId)` (L57), `handleCreateOrReply(event)` (L68)
- **State** `[mode, setMode] → useState(null)` (L25), `[contact, setContact] → useState({ supportPhone: '', supportEmail: '' })` (L26), `[tickets, setTickets] → useState([])` (L27), `[selectedTicket, setSelectedTicket] → useState(null)` (L28), `[message, setMessage] → useState('')` (L29), `[subject, setSubject] → useState('')` (L30), `[loading, setLoading] → useState(true)` (L31), `[sending, setSending] → useState(false)` (L32), `[error, setError] → useState('')` (L33), `[success, setSuccess] → useState('')` (L34)
- **Service calls** `supportService.getContactInfo` (L41), `supportService.getMyTickets` (L42), `supportService.getTicketById` (L60), `supportService.replyToTicket` (L77), `supportService.createTicket` (L84)

#### src/pages/Vendor/Vendor.hardening.test.jsx

- **Source** [src/pages/Vendor/Vendor.hardening.test.jsx:1](../frontend/web/src/pages/Vendor/Vendor.hardening.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `vi`, `beforeEach`), `@testing-library/react` (`render`, `screen`, `waitFor`, `fireEvent`, `within`), `react-router-dom` (`MemoryRouter`), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx) (`VendorDashboard`), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx) (`Products`), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js) (`useProducts`), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js) (`useOrders`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/hooks/useVendorAnalytics.js](../frontend/web/src/hooks/useVendorAnalytics.js) (`useVendorAnalytics`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js) (`useCategories`)

#### src/pages/Vendor/Wishlist.jsx

- **Source** [src/pages/Vendor/Wishlist.jsx:1](../frontend/web/src/pages/Vendor/Wishlist.jsx#L1)
- **Responsibility** Screen implementation. See part 2.
- **Exports** `default Wishlist`
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Link`), [src/components/vendor/PageHeader.jsx](../frontend/web/src/components/vendor/PageHeader.jsx) (`PageHeader`), [src/components/vendor/WishlistCard.jsx](../frontend/web/src/components/vendor/WishlistCard.jsx) (`WishlistCard`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Definitions and signatures** `Wishlist()` (L8), `showToast(type, message)` (L13), `handleAddToCart(item)` (L18), `handleRemove(itemId)` (L29)
- **State** `[toast, setToast] → useState(null)` (L11)

#### src/routes/ProtectedRoute.jsx

- **Source** [src/routes/ProtectedRoute.jsx:1](../frontend/web/src/routes/ProtectedRoute.jsx#L1)
- **Responsibility** Reusable UI, shell, guard or provider. See part 3.
- **Exports** `default ProtectedRoute`
- **Imports** `react-router-dom` (`Navigate`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/utils/roleMap.js](../frontend/web/src/utils/roleMap.js) (`getDashboardRoute`)
- **Importers** [src/App.jsx](../frontend/web/src/App.jsx), [src/routes/ProtectedRoute.test.jsx](../frontend/web/src/routes/ProtectedRoute.test.jsx), [src/routes/SupplierDashboardAuthorization.test.jsx](../frontend/web/src/routes/SupplierDashboardAuthorization.test.jsx)
- **Definitions and signatures** `ProtectedRoute({ children, requiredRole })` (L5)
- **Tests** [src/routes/ProtectedRoute.test.jsx](../frontend/web/src/routes/ProtectedRoute.test.jsx), [src/routes/SupplierDashboardAuthorization.test.jsx](../frontend/web/src/routes/SupplierDashboardAuthorization.test.jsx)

#### src/routes/ProtectedRoute.test.jsx

- **Source** [src/routes/ProtectedRoute.test.jsx:1](../frontend/web/src/routes/ProtectedRoute.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`), `vitest` (`describe`, `it`, `expect`, `beforeEach`), `react-router-dom` (`BrowserRouter`, `Routes`, `Route`, `Navigate`), `react` (`createContext`, `useContext`), [src/routes/ProtectedRoute.jsx](../frontend/web/src/routes/ProtectedRoute.jsx) (`ProtectedRoute`)

#### src/routes/SupplierDashboardAuthorization.test.jsx

- **Source** [src/routes/SupplierDashboardAuthorization.test.jsx:1](../frontend/web/src/routes/SupplierDashboardAuthorization.test.jsx#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `@testing-library/react` (`render`, `screen`), `vitest` (`beforeEach`, `describe`, `expect`, `it`, `vi`), `react-router-dom` (`MemoryRouter`, `Route`, `Routes`), [src/routes/ProtectedRoute.jsx](../frontend/web/src/routes/ProtectedRoute.jsx) (`ProtectedRoute`)

#### src/services/adminApprovalService.js

- **Source** [src/services/adminApprovalService.js:1](../frontend/web/src/services/adminApprovalService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default adminApprovalService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/AdminApprovals.test.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.test.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/services/adminApprovalService.test.js](../frontend/web/src/services/adminApprovalService.test.js), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getAll()` (L4), `getPending()` (L9), `approve(id)` (L14), `reject(id)` (L19)
- **Transport call sites** `GET /admin-approvals` (L5), `GET /admin-approvals/pending` (L10), `PATCH ˋ/admin-approvals/${id}/approveˋ` (L15), `PATCH ˋ/admin-approvals/${id}/rejectˋ` (L20)
- **Tests** [src/pages/SuperAdmin/AdminApprovals.test.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.test.jsx), [src/services/adminApprovalService.test.js](../frontend/web/src/services/adminApprovalService.test.js)

#### src/services/adminApprovalService.test.js

- **Source** [src/services/adminApprovalService.test.js:1](../frontend/web/src/services/adminApprovalService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/adminApprovalService.js](../frontend/web/src/services/adminApprovalService.js) (`adminApprovalService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/adminService.js

- **Source** [src/services/adminService.js:1](../frontend/web/src/services/adminService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default adminService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/hooks/useDeliveryAssignment.js](../frontend/web/src/hooks/useDeliveryAssignment.js), [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getStats()` (L4), `getUsers(params = {})` (L9), `updateUserStatus(userId, status)` (L14), `approveUser(userId)` (L19), `rejectUser(userId)` (L24)
- **Transport call sites** `GET /admin/stats` (L5), `GET /admin/users` (L10), `PATCH ˋ/admin/users/${userId}ˋ` (L15), `POST ˋ/admin/approve/${userId}ˋ` (L20), `POST ˋ/admin/reject/${userId}ˋ` (L25)
- **Tests** [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx)

#### src/services/analyticsService.js

- **Source** [src/services/analyticsService.js:1](../frontend/web/src/services/analyticsService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default analyticsService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx), [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getDashboard()` (L4), `getDeliveryAnalytics()` (L9)
- **Transport call sites** `GET /analytics/dashboard` (L5), `GET /analytics/delivery` (L10)

#### src/services/api.js

- **Source** [src/services/api.js:1](../frontend/web/src/services/api.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default api`
- **Imports** `axios` (`axios`), [src/utils/authStorage.js](../frontend/web/src/utils/authStorage.js) (`clearAuthStorage`, `getAccessToken`, `getCsrfToken`, `getRefreshToken`, `persistSession`), [src/utils/csrf.js](../frontend/web/src/utils/csrf.js) (`fetchCsrfToken`, `isCsrfError`), [src/utils/loginErrorMapper.js](../frontend/web/src/utils/loginErrorMapper.js) (`mapMaintenanceError`)
- **Importers** [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx), [src/context/MaintenanceContext.jsx](../frontend/web/src/context/MaintenanceContext.jsx), [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js), [src/services/adminApprovalService.js](../frontend/web/src/services/adminApprovalService.js), [src/services/adminApprovalService.test.js](../frontend/web/src/services/adminApprovalService.test.js), [src/services/adminService.js](../frontend/web/src/services/adminService.js), [src/services/analyticsService.js](../frontend/web/src/services/analyticsService.js), [src/services/authService.js](../frontend/web/src/services/authService.js), [src/services/authService.test.js](../frontend/web/src/services/authService.test.js), [src/services/cartService.js](../frontend/web/src/services/cartService.js), [src/services/cartService.test.js](../frontend/web/src/services/cartService.test.js), [src/services/categoryService.js](../frontend/web/src/services/categoryService.js), [src/services/categoryService.test.js](../frontend/web/src/services/categoryService.test.js), [src/services/creditService.js](../frontend/web/src/services/creditService.js), [src/services/deliveryService.js](../frontend/web/src/services/deliveryService.js), [src/services/index.js](../frontend/web/src/services/index.js), [src/services/inventoryService.js](../frontend/web/src/services/inventoryService.js), [src/services/invoiceService.js](../frontend/web/src/services/invoiceService.js), [src/services/notificationService.js](../frontend/web/src/services/notificationService.js), [src/services/orderService.js](../frontend/web/src/services/orderService.js), [src/services/orderService.test.js](../frontend/web/src/services/orderService.test.js), [src/services/paymentService.js](../frontend/web/src/services/paymentService.js), [src/services/paymentService.test.js](../frontend/web/src/services/paymentService.test.js), [src/services/pricingService.js](../frontend/web/src/services/pricingService.js), [src/services/pricingService.test.js](../frontend/web/src/services/pricingService.test.js), [src/services/productService.js](../frontend/web/src/services/productService.js), [src/services/productService.test.js](../frontend/web/src/services/productService.test.js), [src/services/promotionService.js](../frontend/web/src/services/promotionService.js), [src/services/returnService.js](../frontend/web/src/services/returnService.js), [src/services/searchService.js](../frontend/web/src/services/searchService.js), [src/services/searchService.test.js](../frontend/web/src/services/searchService.test.js), [src/services/settingsService.js](../frontend/web/src/services/settingsService.js), [src/services/settingsService.test.js](../frontend/web/src/services/settingsService.test.js), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js), [src/services/supplierAllocationService.js](../frontend/web/src/services/supplierAllocationService.js), [src/services/supplierOrderService.js](../frontend/web/src/services/supplierOrderService.js), [src/services/supportService.js](../frontend/web/src/services/supportService.js), [src/services/uploadService.js](../frontend/web/src/services/uploadService.js), [src/services/userService.js](../frontend/web/src/services/userService.js), [src/services/warehouseService.js](../frontend/web/src/services/warehouseService.js), [src/services/wishlistService.js](../frontend/web/src/services/wishlistService.js), [src/services/wishlistService.test.js](../frontend/web/src/services/wishlistService.test.js)
- **Definitions and signatures** `isCsrfExemptRequest(url = '')` (L20), `processQueue(error, token = null)` (L41), `isPublicPath(pathname)` (L54), `redirectToLogin()` (L56)
- **Transport call sites** `POST /auth/refresh-token` (L185)
- **Tests** [src/services/adminApprovalService.test.js](../frontend/web/src/services/adminApprovalService.test.js), [src/services/authService.test.js](../frontend/web/src/services/authService.test.js), [src/services/cartService.test.js](../frontend/web/src/services/cartService.test.js), [src/services/categoryService.test.js](../frontend/web/src/services/categoryService.test.js), [src/services/orderService.test.js](../frontend/web/src/services/orderService.test.js), [src/services/paymentService.test.js](../frontend/web/src/services/paymentService.test.js), [src/services/pricingService.test.js](../frontend/web/src/services/pricingService.test.js), [src/services/productService.test.js](../frontend/web/src/services/productService.test.js), [src/services/searchService.test.js](../frontend/web/src/services/searchService.test.js), [src/services/settingsService.test.js](../frontend/web/src/services/settingsService.test.js), [src/services/wishlistService.test.js](../frontend/web/src/services/wishlistService.test.js)

#### src/services/authService.js

- **Source** [src/services/authService.js:1](../frontend/web/src/services/authService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default authService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx), [src/context/AuthContext.test.jsx](../frontend/web/src/context/AuthContext.test.jsx), [src/hooks/useProfile.js](../frontend/web/src/hooks/useProfile.js), [src/hooks/useSettings.js](../frontend/web/src/hooks/useSettings.js), [src/hooks/useSettings.test.js](../frontend/web/src/hooks/useSettings.test.js), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx), [src/pages/DeliveryPartner/Profile.jsx](../frontend/web/src/pages/DeliveryPartner/Profile.jsx), [src/services/authService.test.js](../frontend/web/src/services/authService.test.js), [src/services/index.js](../frontend/web/src/services/index.js), [tests/integration/settings-flow.integration.test.jsx](../frontend/web/tests/integration/settings-flow.integration.test.jsx)
- **Definitions and signatures** `login(credentials)` (L4), `logout(refreshToken)` (L9), `getCurrentUser()` (L14), `refreshToken(refreshToken)` (L19), `getCsrfToken()` (L24), `register(userData)` (L29), `updateProfile(profileData)` (L34), `uploadProfileImage(file)` (L39), `changePassword({ oldPassword, newPassword })` (L48), `forgotPassword(identifier)` (L53), `resetPassword(token, newPassword)` (L58), `getSessions()` (L63), `revokeSession(tokenId)` (L68), `logoutAllDevices()` (L73), `enable2FA()` (L78), `verify2FASetup(code)` (L83), `disable2FA(password)` (L88), `verify2FALogin({ userId, code })` (L93)
- **Transport call sites** `POST /auth/login` (L5), `POST /auth/logout` (L10), `GET /users/me` (L15), `POST /auth/refresh-token` (L20), `GET /auth/csrf-token` (L25), `POST /auth/register` (L30), `PUT /users/me` (L35), `POST /users/profile-image` (L42), `POST /auth/change-password` (L49), `POST /auth/forgot-password` (L54), `POST /auth/reset-password` (L59), `GET /auth/sessions` (L64), `DELETE ˋ/auth/sessions/${tokenId}ˋ` (L69), `POST /auth/logout-all` (L74), `POST /auth/2fa/enable` (L79), `POST /auth/2fa/verify-setup` (L84), `POST /auth/2fa/disable` (L89), `POST /auth/2fa/verify` (L94)
- **Tests** [src/context/AuthContext.test.jsx](../frontend/web/src/context/AuthContext.test.jsx), [src/hooks/useSettings.test.js](../frontend/web/src/hooks/useSettings.test.js), [src/services/authService.test.js](../frontend/web/src/services/authService.test.js), [tests/integration/settings-flow.integration.test.jsx](../frontend/web/tests/integration/settings-flow.integration.test.jsx)

#### src/services/authService.test.js

- **Source** [src/services/authService.test.js:1](../frontend/web/src/services/authService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/cartService.js

- **Source** [src/services/cartService.js:1](../frontend/web/src/services/cartService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default cartService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js), [src/hooks/useCart.test.js](../frontend/web/src/hooks/useCart.test.js), [src/services/cartService.test.js](../frontend/web/src/services/cartService.test.js), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getCart()` (L4), `addToCart(productId, quantity)` (L9), `updateQuantity(productId, quantity)` (L14), `removeFromCart(productId)` (L19)
- **Transport call sites** `GET /cart` (L5), `POST /cart` (L10), `PATCH ˋ/cart/${productId}ˋ` (L15), `DELETE ˋ/cart/${productId}ˋ` (L20)
- **Tests** [src/hooks/useCart.test.js](../frontend/web/src/hooks/useCart.test.js), [src/services/cartService.test.js](../frontend/web/src/services/cartService.test.js)

#### src/services/cartService.test.js

- **Source** [src/services/cartService.test.js:1](../frontend/web/src/services/cartService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/cartService.js](../frontend/web/src/services/cartService.js) (`cartService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/categoryService.js

- **Source** [src/services/categoryService.js:1](../frontend/web/src/services/categoryService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default categoryService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/components/sections/ProductCategories.jsx](../frontend/web/src/components/sections/ProductCategories.jsx), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js), [src/services/categoryService.test.js](../frontend/web/src/services/categoryService.test.js), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `buildCategoryFormData(data, imageFile)` (L3), `getCategories({ bustCache = false } = {})` (L20), `getCategoryById(categoryId)` (L27), `createCategory(categoryData, imageFile = null)` (L32), `updateCategory(categoryId, categoryData, imageFile = null)` (L43), `deleteCategory(categoryId)` (L54)
- **Transport call sites** `GET /categories` (L21), `GET ˋ/categories/${categoryId}ˋ` (L28), `POST /categories` (L35), `POST /categories` (L39), `PUT ˋ/categories/${categoryId}ˋ` (L46), `PUT ˋ/categories/${categoryId}ˋ` (L50), `DELETE ˋ/categories/${categoryId}ˋ` (L55)
- **Tests** [src/services/categoryService.test.js](../frontend/web/src/services/categoryService.test.js)

#### src/services/categoryService.test.js

- **Source** [src/services/categoryService.test.js:1](../frontend/web/src/services/categoryService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/categoryService.js](../frontend/web/src/services/categoryService.js) (`categoryService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/creditService.js

- **Source** [src/services/creditService.js:1](../frontend/web/src/services/creditService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default creditService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/hooks/useCredit.js](../frontend/web/src/hooks/useCredit.js), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getCredit()` (L4), `getLedger()` (L9), `useCredit(orderId)` (L14), `repayCredit(amount)` (L19)
- **Transport call sites** `GET /credit` (L5), `GET /credit/ledger` (L10), `POST /credit/use` (L15), `POST /credit/repay` (L20)

#### src/services/deliveryService.js

- **Source** [src/services/deliveryService.js:1](../frontend/web/src/services/deliveryService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default deliveryService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js), [src/hooks/useDeliveryAssignment.js](../frontend/web/src/hooks/useDeliveryAssignment.js), [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/DeliveryPartner/History.jsx](../frontend/web/src/pages/DeliveryPartner/History.jsx), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getMyOffers()` (L4), `getOfferHistory(logisticsId)` (L9), `getDeliveryDistance(logisticsId)` (L14), `createDeliveryOffer(logisticsId, payload, requestId)` (L19), `acceptDeliveryOffer(logisticsId, offerId, requestId)` (L26), `rejectDeliveryOffer(logisticsId, offerId, payload, requestId)` (L33), `increaseDeliveryOfferAmount(logisticsId, offerId, payload, requestId)` (L40), `getMyAssignments()` (L47), `getDeliveryQueue()` (L52), `getDeliveryHistory(params)` (L57), `getDeliveryAnalytics()` (L62), `createShipment(orderId)` (L67), `assignDeliveryPartner(shipmentId, deliveryPartnerId)` (L72), `reassignDeliveryPartner(shipmentId, deliveryPartnerId)` (L77), `getShipmentDetails(shipmentId)` (L82), `acceptDelivery(shipmentId)` (L87), `rejectAssignment(shipmentId, payload = {})` (L92), `pickUpDelivery(shipmentId)` (L97), `startDelivery(shipmentId)` (L102), `markAsDelivered(shipmentId)` (L107), `collectCodPayment(shipmentId, payload)` (L112), `completeDelivery(shipmentId, payload = {})` (L117), `updateLocation(shipmentId, locationData)` (L122), `getNotifications()` (L127), `markNotificationRead(notificationId)` (L132), `markAllNotificationsRead()` (L137), `getProfile()` (L142), `updateProfile(profileData)` (L147)
- **Transport call sites** `GET /logistics/my-offers` (L5), `GET ˋ/logistics/${logisticsId}/offersˋ` (L10), `POST ˋ/logistics/${logisticsId}/distanceˋ` (L15), `POST ˋ/logistics/${logisticsId}/offersˋ` (L20), `POST ˋ/logistics/${logisticsId}/offers/${offerId}/acceptˋ` (L27), `POST ˋ/logistics/${logisticsId}/offers/${offerId}/rejectˋ` (L34), `POST ˋ/logistics/${logisticsId}/offers/${offerId}/increase-amountˋ` (L41), `GET /logistics/my-assignments` (L48), `GET /logistics/delivery-queue` (L53), `GET /logistics/history` (L58), `GET /logistics/analytics` (L63), `POST ˋ/logistics/${orderId}ˋ` (L68), `PATCH ˋ/logistics/${shipmentId}/assignˋ` (L73), `PATCH ˋ/logistics/${shipmentId}/reassignˋ` (L78), `GET ˋ/logistics/${shipmentId}ˋ` (L83), `POST ˋ/logistics/${shipmentId}/acceptˋ` (L88), `POST ˋ/logistics/${shipmentId}/rejectˋ` (L93), `POST ˋ/logistics/${shipmentId}/pickˋ` (L98), `POST ˋ/logistics/${shipmentId}/startˋ` (L103), `POST ˋ/logistics/${shipmentId}/deliveredˋ` (L108), `POST ˋ/logistics/${shipmentId}/collect-paymentˋ` (L113), `POST ˋ/logistics/${shipmentId}/completeˋ` (L118), `POST ˋ/logistics/${shipmentId}/locationˋ` (L123), `GET /notifications` (L128), `PATCH ˋ/notifications/${notificationId}/readˋ` (L133), `PATCH /notifications/read-all` (L138), `GET /users/me` (L143), `PUT /users/me` (L148)
- **Tests** [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx)

#### src/services/index.js

- **Source** [src/services/index.js:1](../frontend/web/src/services/index.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `api`, `authService`, `userService`, `productService`, `categoryService`, `searchService`, `pricingService`, `cartService`, `orderService`, `deliveryService`, `adminService`, `adminApprovalService`, `superAdminService`, `analyticsService`, `wishlistService`, `creditService`, `notificationService`, `invoiceService`, `paymentService`, `settingsService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`default`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`default`), [src/services/userService.js](../frontend/web/src/services/userService.js) (`default`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`default`), [src/services/categoryService.js](../frontend/web/src/services/categoryService.js) (`default`), [src/services/searchService.js](../frontend/web/src/services/searchService.js) (`default`), [src/services/pricingService.js](../frontend/web/src/services/pricingService.js) (`default`), [src/services/cartService.js](../frontend/web/src/services/cartService.js) (`default`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`default`), [src/services/deliveryService.js](../frontend/web/src/services/deliveryService.js) (`default`), [src/services/adminService.js](../frontend/web/src/services/adminService.js) (`default`), [src/services/adminApprovalService.js](../frontend/web/src/services/adminApprovalService.js) (`default`), [src/services/superAdminService.js](../frontend/web/src/services/superAdminService.js) (`default`), [src/services/analyticsService.js](../frontend/web/src/services/analyticsService.js) (`default`), [src/services/wishlistService.js](../frontend/web/src/services/wishlistService.js) (`default`), [src/services/creditService.js](../frontend/web/src/services/creditService.js) (`default`), [src/services/notificationService.js](../frontend/web/src/services/notificationService.js) (`default`), [src/services/invoiceService.js](../frontend/web/src/services/invoiceService.js) (`default`), [src/services/paymentService.js](../frontend/web/src/services/paymentService.js) (`default`), [src/services/settingsService.js](../frontend/web/src/services/settingsService.js) (`default`)

#### src/services/inventoryService.js

- **Source** [src/services/inventoryService.js:1](../frontend/web/src/services/inventoryService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default inventoryService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx)
- **Definitions and signatures** `getInventory()` (L4), `getLowStockItems()` (L9), `getInventoryStats()` (L14), `updateStock(payload)` (L19), `addStock(payload)` (L24)
- **Transport call sites** `GET /inventory` (L5), `GET /inventory/low-stock` (L10), `GET /inventory/stats` (L15), `PATCH /inventory/update` (L20), `POST /inventory` (L25)
- **Tests** [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx)

#### src/services/invoiceService.js

- **Source** [src/services/invoiceService.js:1](../frontend/web/src/services/invoiceService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default invoiceService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getInvoices()` (L4), `getInvoiceByOrderId(orderId)` (L9), `generateInvoice(orderId)` (L14)
- **Transport call sites** `GET /invoices` (L5), `GET ˋ/invoices/${orderId}ˋ` (L10), `POST ˋ/invoices/${orderId}ˋ` (L15)

#### src/services/notificationService.js

- **Source** [src/services/notificationService.js:1](../frontend/web/src/services/notificationService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default notificationService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js), [src/pages/SuperAdmin/Notifications.jsx](../frontend/web/src/pages/SuperAdmin/Notifications.jsx), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getNotifications(params = {})` (L4), `getUnreadCount()` (L9), `markAsRead(notificationId)` (L11), `markAllAsRead()` (L16)
- **Transport call sites** `GET /notifications` (L5), `GET /notifications/unread-count` (L9), `PATCH ˋ/notifications/${notificationId}/readˋ` (L12), `PATCH /notifications/read-all` (L17)

#### src/services/orderService.js

- **Source** [src/services/orderService.js:1](../frontend/web/src/services/orderService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default orderService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js), [src/hooks/useCheckout.test.js](../frontend/web/src/hooks/useCheckout.test.js), [src/hooks/useDeliveryAssignment.js](../frontend/web/src/hooks/useDeliveryAssignment.js), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js), [src/hooks/useOrders.test.js](../frontend/web/src/hooks/useOrders.test.js), [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/Orders.hardening.test.jsx](../frontend/web/src/pages/Admin/Orders.hardening.test.jsx), [src/pages/Returns/ReturnsPage.jsx](../frontend/web/src/pages/Returns/ReturnsPage.jsx), [src/pages/Shared/SupplierAllocation.jsx](../frontend/web/src/pages/Shared/SupplierAllocation.jsx), [src/pages/SuperAdmin/Orders.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Orders.hardening.test.jsx), [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx), [src/pages/Vendor/OrderSuccess.jsx](../frontend/web/src/pages/Vendor/OrderSuccess.jsx), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx), [src/services/index.js](../frontend/web/src/services/index.js), [src/services/orderService.test.js](../frontend/web/src/services/orderService.test.js)
- **Definitions and signatures** `getCreateOrderInFlight()` (L5), `setCreateOrderInFlight(promise)` (L12), `clearCreateOrderInFlight()` (L20), `getAllOrders(params = {})` (L25), `getOrderById(orderId)` (L30), `createOrder(orderData, options = {})` (L35), `updateOrderStatus(orderId, statusData)` (L61), `downloadInvoice(orderId)` (L66)
- **Transport call sites** `GET /orders` (L26), `GET ˋ/orders/${orderId}ˋ` (L31), `POST /orders` (L48), `PATCH ˋ/orders/${orderId}/statusˋ` (L62), `GET ˋ/orders/${orderId}/invoiceˋ` (L67)
- **Tests** [src/hooks/useCheckout.test.js](../frontend/web/src/hooks/useCheckout.test.js), [src/hooks/useOrders.test.js](../frontend/web/src/hooks/useOrders.test.js), [src/pages/Admin/Admin.hardening.test.jsx](../frontend/web/src/pages/Admin/Admin.hardening.test.jsx), [src/pages/Admin/Orders.hardening.test.jsx](../frontend/web/src/pages/Admin/Orders.hardening.test.jsx), [src/pages/SuperAdmin/Orders.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Orders.hardening.test.jsx), [src/services/orderService.test.js](../frontend/web/src/services/orderService.test.js)

#### src/services/orderService.test.js

- **Source** [src/services/orderService.test.js:1](../frontend/web/src/services/orderService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/paymentService.js

- **Source** [src/services/paymentService.js:1](../frontend/web/src/services/paymentService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default paymentService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/components/vendor/PaymentProofForm.jsx](../frontend/web/src/components/vendor/PaymentProofForm.jsx), [src/hooks/useBankTransfer.js](../frontend/web/src/hooks/useBankTransfer.js), [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js), [src/services/index.js](../frontend/web/src/services/index.js), [src/services/paymentService.test.js](../frontend/web/src/services/paymentService.test.js)
- **Definitions and signatures** `createRazorpayOrder(amount)` (L4), `initiatePayment(orderId)` (L9), `verifyPayment(payload)` (L14), `failPayment(orderId, reason)` (L19), `hybridPayment(payload)` (L24), `getBankTransferDetails()` (L29), `uploadBankTransferProof(formData)` (L34), `getPendingBankTransfers()` (L39), `approveBankTransfer(proofId)` (L44), `rejectBankTransfer(proofId, reason)` (L49), `getBankTransferByOrder(orderId)` (L54)
- **Transport call sites** `POST /payments/create-order` (L5), `POST ˋ/payments/initiate/${orderId}ˋ` (L10), `POST /payments/verify` (L15), `POST /payments/fail` (L20), `POST /payments/hybrid` (L25), `GET /payments/bank-transfer/bank-details` (L30), `POST /payments/bank-transfer/upload` (L35), `GET /payments/bank-transfer/pending` (L40), `PATCH ˋ/payments/bank-transfer/${proofId}/approveˋ` (L45), `PATCH ˋ/payments/bank-transfer/${proofId}/rejectˋ` (L50), `GET ˋ/payments/bank-transfer/order/${orderId}ˋ` (L55)
- **Tests** [src/services/paymentService.test.js](../frontend/web/src/services/paymentService.test.js)

#### src/services/paymentService.test.js

- **Source** [src/services/paymentService.test.js:1](../frontend/web/src/services/paymentService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/paymentService.js](../frontend/web/src/services/paymentService.js) (`paymentService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/pricingService.js

- **Source** [src/services/pricingService.js:1](../frontend/web/src/services/pricingService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default pricingService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/hooks/useProductPricing.js](../frontend/web/src/hooks/useProductPricing.js), [src/hooks/useProductPricing.test.js](../frontend/web/src/hooks/useProductPricing.test.js), [src/services/index.js](../frontend/web/src/services/index.js), [src/services/pricingService.test.js](../frontend/web/src/services/pricingService.test.js)
- **Definitions and signatures** `calculatePrice({ price, quantity, productId })` (L4)
- **Transport call sites** `POST /pricing` (L5)
- **Tests** [src/hooks/useProductPricing.test.js](../frontend/web/src/hooks/useProductPricing.test.js), [src/services/pricingService.test.js](../frontend/web/src/services/pricingService.test.js)

#### src/services/pricingService.test.js

- **Source** [src/services/pricingService.test.js:1](../frontend/web/src/services/pricingService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/pricingService.js](../frontend/web/src/services/pricingService.js) (`pricingService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/productService.js

- **Source** [src/services/productService.js:1](../frontend/web/src/services/productService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default productService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/components/sections/WholesaleDeals.jsx](../frontend/web/src/components/sections/WholesaleDeals.jsx), [src/hooks/useProductDetails.js](../frontend/web/src/hooks/useProductDetails.js), [src/hooks/useProductDetails.test.js](../frontend/web/src/hooks/useProductDetails.test.js), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js), [src/hooks/useProducts.test.jsx](../frontend/web/src/hooks/useProducts.test.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/SupplierComparison.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.test.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.test.jsx), [src/services/index.js](../frontend/web/src/services/index.js), [src/services/productService.test.js](../frontend/web/src/services/productService.test.js)
- **Definitions and signatures** `buildProductFormData(data, imageFile)` (L3), `getAllProducts(params = {}, { bustCache = false } = {})` (L24), `getProductById(productId)` (L34), `getSupplierComparison(productId)` (L39), `createProduct(productData, imageFile = null)` (L44), `updateProduct(productId, productData, imageFile = null)` (L55), `deleteProduct(productId)` (L66), `updateProductStock(productId, stock)` (L71)
- **Transport call sites** `GET /products` (L25), `GET ˋ/products/${productId}ˋ` (L35), `GET ˋ/products/${productId}/supplier-comparisonˋ` (L40), `POST /products` (L47), `POST /products` (L51), `PUT ˋ/products/${productId}ˋ` (L58), `PUT ˋ/products/${productId}ˋ` (L62), `DELETE ˋ/products/${productId}ˋ` (L67), `PATCH ˋ/products/${productId}/stockˋ` (L72)
- **Tests** [src/hooks/useProductDetails.test.js](../frontend/web/src/hooks/useProductDetails.test.js), [src/hooks/useProducts.test.jsx](../frontend/web/src/hooks/useProducts.test.jsx), [src/pages/SuperAdmin/SupplierComparison.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.test.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.test.jsx), [src/services/productService.test.js](../frontend/web/src/services/productService.test.js)

#### src/services/productService.test.js

- **Source** [src/services/productService.test.js:1](../frontend/web/src/services/productService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/promotionService.js

- **Source** [src/services/promotionService.js:1](../frontend/web/src/services/promotionService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default promotionService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx)
- **Definitions and signatures** `getAll()` (L4), `create(payload)` (L5), `update(id, payload)` (L6), `toggle(id)` (L7), `remove(id)` (L8)
- **Transport call sites** `GET /promotions` (L4), `POST /promotions` (L5), `PUT ˋ/promotions/${id}ˋ` (L6), `PATCH ˋ/promotions/${id}/toggleˋ` (L7), `DELETE ˋ/promotions/${id}ˋ` (L8)

#### src/services/returnService.js

- **Source** [src/services/returnService.js:1](../frontend/web/src/services/returnService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default ObjectExpression`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/pages/Returns/ReturnsPage.jsx](../frontend/web/src/pages/Returns/ReturnsPage.jsx)
- **Definitions and signatures** `unwrap(response)` (L2), `command(id, action, data = {})` (L3), `list(params)` (L5), `get(id)` (L6), `create(data)` (L7), `cancel(id)` (L8), `approve(id)` (L8), `reject(id, note)` (L9), `receive(id, data)` (L9), `inspect(id, data)` (L10), `refund(id)` (L10), `replacement(id)` (L10)
- **Transport call sites** `POST ˋ/returns/${id}/${action}ˋ` (L3), `GET /returns` (L5), `GET ˋ/returns/${id}ˋ` (L6), `POST /returns` (L7)

#### src/services/searchService.js

- **Source** [src/services/searchService.js:1](../frontend/web/src/services/searchService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default searchService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`mapBackendProducts`)
- **Importers** [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js), [src/hooks/useProducts.test.jsx](../frontend/web/src/hooks/useProducts.test.jsx), [src/services/index.js](../frontend/web/src/services/index.js), [src/services/searchService.test.js](../frontend/web/src/services/searchService.test.js)
- **Definitions and signatures** `searchProducts(query, params = {})` (L5)
- **Transport call sites** `GET /search` (L6)
- **Tests** [src/hooks/useProducts.test.jsx](../frontend/web/src/hooks/useProducts.test.jsx), [src/services/searchService.test.js](../frontend/web/src/services/searchService.test.js)

#### src/services/searchService.test.js

- **Source** [src/services/searchService.test.js:1](../frontend/web/src/services/searchService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/searchService.js](../frontend/web/src/services/searchService.js) (`searchService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/settingsService.js

- **Source** [src/services/settingsService.js:1](../frontend/web/src/services/settingsService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default settingsService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/hooks/useSettings.js](../frontend/web/src/hooks/useSettings.js), [src/hooks/useSettings.test.js](../frontend/web/src/hooks/useSettings.test.js), [src/services/index.js](../frontend/web/src/services/index.js), [src/services/settingsService.test.js](../frontend/web/src/services/settingsService.test.js), [tests/integration/settings-flow.integration.test.jsx](../frontend/web/tests/integration/settings-flow.integration.test.jsx)
- **Definitions and signatures** `getSettings()` (L4), `updateSettings(settingsData)` (L9)
- **Transport call sites** `GET /settings` (L5), `PUT /settings` (L10)
- **Tests** [src/hooks/useSettings.test.js](../frontend/web/src/hooks/useSettings.test.js), [src/services/settingsService.test.js](../frontend/web/src/services/settingsService.test.js), [tests/integration/settings-flow.integration.test.jsx](../frontend/web/tests/integration/settings-flow.integration.test.jsx)

#### src/services/settingsService.test.js

- **Source** [src/services/settingsService.test.js:1](../frontend/web/src/services/settingsService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/settingsService.js](../frontend/web/src/services/settingsService.js) (`settingsService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/services/superAdminService.js

- **Source** [src/services/superAdminService.js:1](../frontend/web/src/services/superAdminService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default superAdminService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/pages/SuperAdmin/Analytics.jsx](../frontend/web/src/pages/SuperAdmin/Analytics.jsx), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx), [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx), [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx), [src/pages/SuperAdmin/Platform.jsx](../frontend/web/src/pages/SuperAdmin/Platform.jsx), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx), [src/pages/SuperAdmin/ProcurementDemand.test.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.test.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/ProcurementPlan.test.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.test.jsx), [src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx](../frontend/web/src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx), [src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/PurchaseRequests.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierAllocationPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/SupplierComparison.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.test.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.test.jsx), [src/pages/SuperAdmin/Suppliers.activation.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/Suppliers.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.test.jsx), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SupplierDashboard/Categories.jsx](../frontend/web/src/pages/SupplierDashboard/Categories.jsx), [src/pages/SupplierDashboard/Dashboard.jsx](../frontend/web/src/pages/SupplierDashboard/Dashboard.jsx), [src/pages/SupplierDashboard/Products.jsx](../frontend/web/src/pages/SupplierDashboard/Products.jsx), [src/pages/SupplierDashboard/Settings.jsx](../frontend/web/src/pages/SupplierDashboard/Settings.jsx), [src/pages/SupplierDashboard/SupplierCategories.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategories.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx), [src/pages/SupplierDashboard/SupplierDetails.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.test.jsx), [src/pages/SupplierDashboard/SupplierManagementTables.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierManagementTables.test.jsx), [src/pages/SupplierDashboard/SupplierProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierProducts.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx), [src/pages/SupplierDashboard/Suppliers.test.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.test.jsx), [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `unwrap(response)` (L3), `getDeleteRequests(params = {})` (L6), `approveDeleteRequest(id)` (L7), `rejectDeleteRequest(id, rejectionReason)` (L8), `getTransactions(params = {})` (L9), `getReportAnalysis(params = {})` (L10), `getCompanyDocuments(params = {})` (L11), `uploadCompanyDocument(formData)` (L12), `downloadCompanyDocument(id)` (L13), `archiveCompanyDocument(id)` (L14), `getInternalStaff(params = {})` (L15), `createInternalStaff(payload)` (L16), `updateInternalStaff(id, payload)` (L17), `getSupplierAllocationMetrics()` (L18), `getSupplierNetworkDashboard()` (L22), `getSupplierNetworkProducts(params = {})` (L23), `getSupplierNetworkCategories(params = {})` (L24), `getSupplierDashboardSettings()` (L25), `updateSupplierDashboardSettings(payload)` (L26), `getStats()` (L27), `getMetrics()` (L32), `getAuditLogs(params = {})` (L37), `getUsers()` (L42), `getAdmins(params = {})` (L47), `createAdmin(payload)` (L52), `updateAdmin(id, payload)` (L57), `deleteAdmin(id)` (L62), `getDeliveryAgents(params = {})` (L67), `createDeliveryAgent(payload)` (L72), `createSupplierAccount(payload)` (L76), `updateDeliveryAgent(id, payload)` (L81), `deleteDeliveryAgent(id)` (L86), `getConfig()` (L91), `updateConfig(payload)` (L96), `getSuppliers(params = {})` (L101), `getSupplier(id)` (L106), `createSupplier(payload)` (L111), `updateSupplier(id, payload)` (L116), `updateSupplierStatus(id, status)` (L121), `getSupplierProducts(supplierId, params = {})` (L126), `getSupplierCategories(supplierId, params = {})` (L131), `getSupplierCategoryProducts(supplierId, categoryId, params = {})` (L136), `createSupplierCategoryProduct(supplierId, categoryId, payload)` (L144), `updateSupplierCategoryProduct(supplierId, categoryId, mappingId, payload)` (L149), `removeSupplierCategoryProduct(supplierId, categoryId, mappingId)` (L154), `createSupplierCategory(supplierId, payload)` (L159), `updateSupplierCategoryStatus(supplierId, mappingId, status)` (L164), `getCategories()` (L172), `getSupplierProduct(supplierId, mappingId)` (L177), `createSupplierProduct(supplierId, payload)` (L182), `updateSupplierProduct(supplierId, mappingId, payload)` (L187), `updateSupplierProductStatus(supplierId, mappingId, status)` (L192), `updateSupplierProductPrice(supplierId, mappingId, price)` (L200), `removeSupplierProduct(supplierId, mappingId)` (L208), `getSupplierProductPriceHistory(supplierId, mappingId, params = {})` (L213), `searchSupplierProducts(supplierId, params = {})` (L221), `getSupplierComparison(productId)` (L226), `getProcurementDemand(params = {})` (L231), `getProcurementPlanByDate(date)` (L236), `createProcurementPlan(date)` (L241), `getProcurementPlan(id)` (L246), `updateProcurementPlan(id, payload)` (L251), `confirmProcurementPlan(id)` (L256), `cancelProcurementPlan(id)` (L261), `getProcurementPlanSupplierOptions(planId, productId)` (L266), `getDemandProductSupplierAllocation(date, productId)` (L273), `listPurchaseRequests(params = {})` (L280), `getPurchaseRequest(id)` (L285), `createPurchaseRequest(payload)` (L290), `updatePurchaseRequest(id, payload)` (L295), `submitPurchaseRequest(id, payload = {})` (L300), `cancelPurchaseRequest(id)` (L305), `acknowledgePurchaseRequest(id, payload)` (L310), `receivePurchaseRequest(id, payload)` (L318)
- **Transport call sites** `GET /delete-requests` (L6), `PATCH ˋ/delete-requests/${id}/approveˋ` (L7), `PATCH ˋ/delete-requests/${id}/rejectˋ` (L8), `GET /super-admin/transactions` (L9), `GET /super-admin/report-analysis` (L10), `GET /super-admin/company-documents` (L11), `POST /super-admin/company-documents` (L12), `GET ˋ/super-admin/company-documents/${id}/fileˋ` (L13), `DELETE ˋ/super-admin/company-documents/${id}ˋ` (L14), `GET /super-admin/internal-staff` (L15), `POST /super-admin/internal-staff` (L16), `PATCH ˋ/super-admin/internal-staff/${id}ˋ` (L17), `GET /supplier-allocations/metrics` (L19), `GET /super-admin/supplier-network/dashboard` (L22), `GET /super-admin/supplier-network/products` (L23), `GET /super-admin/supplier-network/categories` (L24), `GET /super-admin/supplier-network/settings` (L25), `PATCH /super-admin/supplier-network/settings` (L26), `GET /super-admin/stats` (L28), `GET /super-admin/metrics` (L33), `GET /super-admin/audit-logs` (L38), `GET /super-admin/users` (L43), `GET /super-admin/admins` (L48), `POST /super-admin/admins` (L53), `PATCH ˋ/super-admin/admins/${id}ˋ` (L58), `DELETE ˋ/super-admin/admins/${id}ˋ` (L63), `GET /super-admin/delivery-agents` (L68), `POST /super-admin/delivery-agents` (L73), `POST /super-admin/suppliers/onboard` (L77), `PATCH ˋ/super-admin/delivery-agents/${id}ˋ` (L82), `DELETE ˋ/super-admin/delivery-agents/${id}ˋ` (L87), `GET /super-admin/config` (L92), `POST /super-admin/config` (L97), `GET /super-admin/suppliers` (L102), `GET ˋ/super-admin/suppliers/${id}ˋ` (L107), `POST /super-admin/suppliers` (L112), `PATCH ˋ/super-admin/suppliers/${id}ˋ` (L117), `PATCH ˋ/super-admin/suppliers/${id}/statusˋ` (L122), `GET ˋ/super-admin/suppliers/${supplierId}/productsˋ` (L127), `GET ˋ/super-admin/suppliers/${supplierId}/categoriesˋ` (L132), `GET ˋ/super-admin/suppliers/${supplierId}/categories/${categoryId}/productsˋ` (L137), `POST ˋ/super-admin/suppliers/${supplierId}/categories/${categoryId}/productsˋ` (L145), `PATCH ˋ/super-admin/suppliers/${supplierId}/categories/${categoryId}/products/${mappingId}ˋ` (L150), `DELETE ˋ/super-admin/suppliers/${supplierId}/categories/${categoryId}/products/${mappingId}ˋ` (L155), `POST ˋ/super-admin/suppliers/${supplierId}/categoriesˋ` (L160), `PATCH ˋ/super-admin/suppliers/${supplierId}/categories/${mappingId}/statusˋ` (L165), `GET /super-admin/categories` (L173), `GET ˋ/super-admin/suppliers/${supplierId}/products/${mappingId}ˋ` (L178), `POST ˋ/super-admin/suppliers/${supplierId}/productsˋ` (L183), `PATCH ˋ/super-admin/suppliers/${supplierId}/products/${mappingId}ˋ` (L188), `PATCH ˋ/super-admin/suppliers/${supplierId}/products/${mappingId}/statusˋ` (L193), `PATCH ˋ/super-admin/suppliers/${supplierId}/products/${mappingId}/priceˋ` (L201), `DELETE ˋ/super-admin/suppliers/${supplierId}/products/${mappingId}ˋ` (L209), `GET ˋ/super-admin/suppliers/${supplierId}/products/${mappingId}/price-historyˋ` (L214), `GET ˋ/super-admin/suppliers/${supplierId}/products/searchˋ` (L222), `GET ˋ/super-admin/products/${productId}/supplier-comparisonˋ` (L227), `GET /super-admin/procurement/demand` (L232), `GET /super-admin/procurement/plans` (L237), `POST /super-admin/procurement/plans` (L242), `GET ˋ/super-admin/procurement/plans/${id}ˋ` (L247), `PATCH ˋ/super-admin/procurement/plans/${id}ˋ` (L252), `POST ˋ/super-admin/procurement/plans/${id}/confirmˋ` (L257), `POST ˋ/super-admin/procurement/plans/${id}/cancelˋ` (L262), `GET ˋ/super-admin/procurement/plans/${planId}/products/${productId}/suppliersˋ` (L267), `GET ˋ/super-admin/procurement/demand/${date}/products/${productId}/suppliersˋ` (L274), `GET /super-admin/procurement/purchase-requests` (L281), `GET ˋ/super-admin/procurement/purchase-requests/${id}ˋ` (L286), `POST /super-admin/procurement/purchase-requests` (L291), `PATCH ˋ/super-admin/procurement/purchase-requests/${id}ˋ` (L296), `PATCH ˋ/super-admin/procurement/purchase-requests/${id}/submitˋ` (L301), `PATCH ˋ/super-admin/procurement/purchase-requests/${id}/cancelˋ` (L306), `PATCH ˋ/super-admin/procurement/purchase-requests/${id}/acknowledgeˋ` (L311), `PATCH ˋ/super-admin/procurement/purchase-requests/${id}/receiveˋ` (L319)
- **Tests** [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx), [src/pages/SuperAdmin/ProcurementDemand.test.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.test.jsx), [src/pages/SuperAdmin/ProcurementPlan.test.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.test.jsx), [src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx](../frontend/web/src/pages/SuperAdmin/ProductCatalogVisibility.test.jsx), [src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.fulfillment.test.jsx), [src/pages/SuperAdmin/PurchaseRequests.test.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.test.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.test.jsx), [src/pages/SuperAdmin/SupplierComparison.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.test.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.test.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.test.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.test.jsx), [src/pages/SuperAdmin/Suppliers.activation.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.activation.test.jsx), [src/pages/SuperAdmin/Suppliers.catalog.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.catalog.test.jsx), [src/pages/SuperAdmin/Suppliers.test.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.test.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.test.jsx), [src/pages/SupplierDashboard/SupplierDetails.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.test.jsx), [src/pages/SupplierDashboard/SupplierManagementTables.test.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierManagementTables.test.jsx), [src/pages/SupplierDashboard/Suppliers.test.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.test.jsx)

#### src/services/supplierAllocationService.js

- **Source** [src/services/supplierAllocationService.js:1](../frontend/web/src/services/supplierAllocationService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default ObjectExpression`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/components/admin/SupplierAllocationSummary.jsx](../frontend/web/src/components/admin/SupplierAllocationSummary.jsx), [src/pages/Shared/SupplierAllocation.jsx](../frontend/web/src/pages/Shared/SupplierAllocation.jsx)
- **Definitions and signatures** `unwrap(response)` (L3), `cleanParams(params = {})` (L4), `listQueue(params = {})` (L8), `getMetrics()` (L9), `getForOrder(orderId)` (L10), `allocate(payload)` (L11), `createRequests(customerOrderId)` (L12), `sendWhatsApp(id)` (L13), `markWhatsAppOpened(id)` (L14)
- **Transport call sites** `GET /supplier-allocations` (L8), `GET /supplier-allocations/metrics` (L9), `GET ˋ/supplier-allocations/order/${orderId}ˋ` (L10), `POST /supplier-allocations` (L11), `POST /supplier-allocations/requests` (L12), `POST ˋ/supplier-orders/${id}/send-whatsappˋ` (L13), `POST ˋ/supplier-orders/${id}/whatsapp-openedˋ` (L14)

#### src/services/supplierOrderService.js

- **Source** [src/services/supplierOrderService.js:1](../frontend/web/src/services/supplierOrderService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default supplierOrderService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Definitions and signatures** `getEligibleForOrder(orderId)` (L4), `listForOrder(orderId)` (L5), `create(payload)` (L6), `generateWhatsApp(id)` (L7), `markWhatsAppOpened(id)` (L8), `transition(id, status, reason)` (L9)
- **Transport call sites** `GET ˋ/supplier-orders/eligible-for-order/${orderId}ˋ` (L4), `GET ˋ/supplier-orders/order/${orderId}ˋ` (L5), `POST /supplier-orders` (L6), `POST ˋ/supplier-orders/${id}/send-whatsappˋ` (L7), `POST ˋ/supplier-orders/${id}/whatsapp-openedˋ` (L8), `POST ˋ/supplier-orders/${id}/statusˋ` (L9)

#### src/services/supportService.js

- **Source** [src/services/supportService.js:1](../frontend/web/src/services/supportService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default supportService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/pages/Admin/Support.jsx](../frontend/web/src/pages/Admin/Support.jsx), [src/pages/Vendor/Support.jsx](../frontend/web/src/pages/Vendor/Support.jsx)
- **Definitions and signatures** `unwrap(response)` (L3), `getContactInfo()` (L6), `createTicket(payload)` (L11), `getMyTickets()` (L16), `getAllTickets(params = {})` (L21), `getAssignableAdmins()` (L25), `assignTicket(id, assigneeId)` (L29), `getTicketById(id)` (L34), `replyToTicket(id, payload)` (L39), `updateTicketStatus(id, payload)` (L44)
- **Transport call sites** `GET /support/contact` (L7), `POST /support` (L12), `GET /support/my-tickets` (L17), `GET /support/all` (L22), `GET /support/assignees` (L26), `PATCH ˋ/support/${id}/assignˋ` (L30), `GET ˋ/support/${id}ˋ` (L35), `POST ˋ/support/${id}/replyˋ` (L40), `PATCH ˋ/support/${id}/statusˋ` (L45)

#### src/services/uploadService.js

- **Source** [src/services/uploadService.js:1](../frontend/web/src/services/uploadService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default uploadService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/components/common/ImageUpload.jsx](../frontend/web/src/components/common/ImageUpload.jsx), [src/components/common/ImageUpload.test.jsx](../frontend/web/src/components/common/ImageUpload.test.jsx), [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx), [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx)
- **Definitions and signatures** `uploadImage(file, folder = 'uploads', onProgress)` (L4), `onUploadProgress(event)` (L11)
- **Transport call sites** `POST /upload/image` (L9)
- **Tests** [src/components/common/ImageUpload.test.jsx](../frontend/web/src/components/common/ImageUpload.test.jsx)

#### src/services/userService.js

- **Source** [src/services/userService.js:1](../frontend/web/src/services/userService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default userService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/services/index.js](../frontend/web/src/services/index.js)
- **Definitions and signatures** `getAllUsers(params = {})` (L4), `getUserById(userId)` (L9), `deleteUser(userId)` (L14), `getUsersByRole(role, params = {})` (L19)
- **Transport call sites** `GET /users` (L5), `GET ˋ/users/${userId}ˋ` (L10), `DELETE ˋ/users/${userId}ˋ` (L15), `GET /admin/users` (L20)

#### src/services/warehouseService.js

- **Source** [src/services/warehouseService.js:1](../frontend/web/src/services/warehouseService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default warehouseService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/components/settings/WarehouseOriginPanel.jsx](../frontend/web/src/components/settings/WarehouseOriginPanel.jsx)
- **Definitions and signatures** `list()` (L4), `update(id, payload)` (L5)
- **Transport call sites** `GET /warehouses` (L4), `PUT ˋ/warehouses/${id}ˋ` (L5)

#### src/services/wishlistService.js

- **Source** [src/services/wishlistService.js:1](../frontend/web/src/services/wishlistService.js#L1)
- **Responsibility** API transport or feature service. See part 4.
- **Exports** `default wishlistService`
- **Imports** [src/services/api.js](../frontend/web/src/services/api.js) (`api`)
- **Importers** [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js), [src/hooks/useWishlist.test.js](../frontend/web/src/hooks/useWishlist.test.js), [src/services/index.js](../frontend/web/src/services/index.js), [src/services/wishlistService.test.js](../frontend/web/src/services/wishlistService.test.js)
- **Definitions and signatures** `getWishlist()` (L4), `addToWishlist(productId)` (L9), `removeFromWishlist(productId)` (L14), `clearWishlist()` (L19)
- **Transport call sites** `GET /wishlist` (L5), `POST /wishlist/add` (L10), `DELETE ˋ/wishlist/remove/${productId}ˋ` (L15), `DELETE /wishlist/clear` (L20)
- **Tests** [src/hooks/useWishlist.test.js](../frontend/web/src/hooks/useWishlist.test.js), [src/services/wishlistService.test.js](../frontend/web/src/services/wishlistService.test.js)

#### src/services/wishlistService.test.js

- **Source** [src/services/wishlistService.test.js:1](../frontend/web/src/services/wishlistService.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`, `vi`), [src/services/wishlistService.js](../frontend/web/src/services/wishlistService.js) (`wishlistService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`)

#### src/utils/adminDeliveryMapper.js

- **Source** [src/utils/adminDeliveryMapper.js:1](../frontend/web/src/utils/adminDeliveryMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapAdminDeliveryQueue`, `mapAdminDeliveryHistory`, `mapAdminDeliveryPartners`
- **Importers** [src/hooks/useDeliveryAssignment.js](../frontend/web/src/hooks/useDeliveryAssignment.js), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/utils/adminDeliveryMapper.test.js](../frontend/web/src/utils/adminDeliveryMapper.test.js)
- **Definitions and signatures** `unwrapList(payload)` (L1), `getOrderFromShipment(shipment)` (L6), `getPartnerId(partner)` (L11), `mapAdminDeliveryQueue(payload)` (L17), `mapAdminDeliveryHistory(payload)` (L58), `mapAdminDeliveryPartners(users, queue = [])` (L65)
- **Tests** [src/utils/adminDeliveryMapper.test.js](../frontend/web/src/utils/adminDeliveryMapper.test.js)

#### src/utils/adminDeliveryMapper.test.js

- **Source** [src/utils/adminDeliveryMapper.test.js:1](../frontend/web/src/utils/adminDeliveryMapper.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/adminDeliveryMapper.js](../frontend/web/src/utils/adminDeliveryMapper.js) (`mapAdminDeliveryQueue`)

#### src/utils/apiResponse.js

- **Source** [src/utils/apiResponse.js:1](../frontend/web/src/utils/apiResponse.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `unwrapApiList`, `unwrapApiData`, `getUserFacingErrorMessage`, `getErrorMessage`
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/common/ImageUpload.jsx](../frontend/web/src/components/common/ImageUpload.jsx), [src/components/sections/ProductCategories.jsx](../frontend/web/src/components/sections/ProductCategories.jsx), [src/components/sections/WholesaleDeals.jsx](../frontend/web/src/components/sections/WholesaleDeals.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/components/vendor/PaymentProofForm.jsx](../frontend/web/src/components/vendor/PaymentProofForm.jsx), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx), [src/hooks/useBankTransfer.js](../frontend/web/src/hooks/useBankTransfer.js), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js), [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js), [src/hooks/useCredit.js](../frontend/web/src/hooks/useCredit.js), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js), [src/hooks/useDeliveryAssignment.js](../frontend/web/src/hooks/useDeliveryAssignment.js), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js), [src/hooks/useProductDetails.js](../frontend/web/src/hooks/useProductDetails.js), [src/hooks/useProductPricing.js](../frontend/web/src/hooks/useProductPricing.js), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js), [src/hooks/useProfile.js](../frontend/web/src/hooks/useProfile.js), [src/hooks/useSettings.js](../frontend/web/src/hooks/useSettings.js), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js), [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx), [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx), [src/pages/Returns/ReturnsPage.jsx](../frontend/web/src/pages/Returns/ReturnsPage.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/Analytics.jsx](../frontend/web/src/pages/SuperAdmin/Analytics.jsx), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx), [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/Notifications.jsx](../frontend/web/src/pages/SuperAdmin/Notifications.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx), [src/pages/SuperAdmin/Platform.jsx](../frontend/web/src/pages/SuperAdmin/Platform.jsx), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseReceiptModal.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseReceiptModal.jsx), [src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/SupplierAllocationPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/Categories.jsx](../frontend/web/src/pages/SupplierDashboard/Categories.jsx), [src/pages/SupplierDashboard/Dashboard.jsx](../frontend/web/src/pages/SupplierDashboard/Dashboard.jsx), [src/pages/SupplierDashboard/Products.jsx](../frontend/web/src/pages/SupplierDashboard/Products.jsx), [src/pages/SupplierDashboard/Settings.jsx](../frontend/web/src/pages/SupplierDashboard/Settings.jsx), [src/pages/SupplierDashboard/SupplierCategories.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategories.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx), [src/pages/SupplierDashboard/SupplierProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierProducts.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx), [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx), [src/utils/apiResponse.userFacing.test.js](../frontend/web/src/utils/apiResponse.userFacing.test.js), [src/utils/bulkAddToCartUtils.js](../frontend/web/src/utils/bulkAddToCartUtils.js), [src/utils/loginErrorMapper.js](../frontend/web/src/utils/loginErrorMapper.js)
- **Definitions and signatures** `unwrapApiList(payload)` (L1), `unwrapApiData(payload)` (L17), `isSafeBackendMessage(message)` (L65), `mapStatusToMessage(status, fallback)` (L77), `getUserFacingErrorMessage(error, fallback = "We couldn't complete your request. Please try again.")` (L115), `getErrorMessage(error, fallback)` (L191)
- **Tests** [src/utils/apiResponse.userFacing.test.js](../frontend/web/src/utils/apiResponse.userFacing.test.js)

#### src/utils/apiResponse.userFacing.test.js

- **Source** [src/utils/apiResponse.userFacing.test.js:1](../frontend/web/src/utils/apiResponse.userFacing.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/utils/loginErrorMapper.js](../frontend/web/src/utils/loginErrorMapper.js) (`mapLoginError`)

#### src/utils/authStorage.js

- **Source** [src/utils/authStorage.js:1](../frontend/web/src/utils/authStorage.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `getTabSessionId`, `getAuthSessionKey`, `getStoredSession`, `getAccessToken`, `getRefreshToken`, `getCsrfToken`, `getStoredUser`, `getStoredRole`, `persistSession`, `clearAuthStorage`
- **Importers** [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx), [src/context/AuthContext.test.jsx](../frontend/web/src/context/AuthContext.test.jsx), [src/hooks/useOrderStatusSync.js](../frontend/web/src/hooks/useOrderStatusSync.js), [src/services/api.js](../frontend/web/src/services/api.js), [src/utils/authStorage.test.js](../frontend/web/src/utils/authStorage.test.js), [src/utils/csrf.js](../frontend/web/src/utils/csrf.js)
- **Definitions and signatures** `generateTabSessionId()` (L14), `canUseSessionStorage()` (L21), `canUseLocalStorage()` (L25), `getTabSessionId()` (L34), `getAuthSessionKey(tabSessionId = getTabSessionId())` (L47), `parseJson(value, fallback = null)` (L51), `readLegacySession()` (L60), `clearLegacyAuthKeys()` (L84), `migrateLegacySessionIfNeeded()` (L95), `readSession()` (L112), `writeSession(nextSession)` (L118), `getStoredSession()` (L123), `getAccessToken()` (L127), `getRefreshToken()` (L132), `getCsrfToken()` (L137), `getStoredUser()` (L142), `getStoredRole()` (L146), `persistSession({ accessToken, refreshToken, csrfToken, user, role } = {})` (L150), `clearAuthStorage()` (L168)
- **Tests** [src/context/AuthContext.test.jsx](../frontend/web/src/context/AuthContext.test.jsx), [src/utils/authStorage.test.js](../frontend/web/src/utils/authStorage.test.js)

#### src/utils/authStorage.test.js

- **Source** [src/utils/authStorage.test.js:1](../frontend/web/src/utils/authStorage.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`, `beforeEach`), [src/utils/authStorage.js](../frontend/web/src/utils/authStorage.js) (`clearAuthStorage`, `getAccessToken`, `getAuthSessionKey`, `getCsrfToken`, `getRefreshToken`, `getTabSessionId`, `persistSession`)

#### src/utils/authValidationPolicy.js

- **Source** [src/utils/authValidationPolicy.js:1](../frontend/web/src/utils/authValidationPolicy.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `isAuthStrictMode`, `getPasswordMinLength`, `getPasswordRequirementsText`, `validatePasswordLength`
- **Importers** [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx)
- **Definitions and signatures** `isAuthStrictMode()` (L5), `getPasswordMinLength()` (L15), `getPasswordRequirementsText()` (L17), `validatePasswordLength(password)` (L22)

#### src/utils/bankTransferUtils.js

- **Source** [src/utils/bankTransferUtils.js:1](../frontend/web/src/utils/bankTransferUtils.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `getApiOrigin`, `resolveUploadUrl`, `mapPaymentProofStatus`, `mapPaymentProof`
- **Importers** [src/components/common/ImageUpload.jsx](../frontend/web/src/components/common/ImageUpload.jsx), [src/hooks/useBankTransfer.js](../frontend/web/src/hooks/useBankTransfer.js), [src/utils/bankTransferUtils.test.js](../frontend/web/src/utils/bankTransferUtils.test.js), [src/utils/categoryMapper.js](../frontend/web/src/utils/categoryMapper.js), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js)
- **Definitions and signatures** `getApiOrigin()` (L5), `resolveUploadUrl(path)` (L9), `mapPaymentProofStatus(status)` (L16), `mapPaymentProof(proof)` (L26)
- **Tests** [src/utils/bankTransferUtils.test.js](../frontend/web/src/utils/bankTransferUtils.test.js)

#### src/utils/bankTransferUtils.test.js

- **Source** [src/utils/bankTransferUtils.test.js:1](../frontend/web/src/utils/bankTransferUtils.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/bankTransferUtils.js](../frontend/web/src/utils/bankTransferUtils.js) (`mapPaymentProofStatus`, `mapPaymentProof`)

#### src/utils/bulkAddToCartUtils.js

- **Source** [src/utils/bulkAddToCartUtils.js:1](../frontend/web/src/utils/bulkAddToCartUtils.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `getProductId`, `getDefaultCartQuantity`, `isProductSelectable`, `clampCartQuantity`, `getLinePricingPreview`, `getSelectionTotals`, `getCartAddErrorMessage`
- **Imports** [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js) (`resolveEffectiveUnitPrice`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/components/vendor/BulkAddToCartModal.jsx](../frontend/web/src/components/vendor/BulkAddToCartModal.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx), [src/utils/bulkAddToCartUtils.test.js](../frontend/web/src/utils/bulkAddToCartUtils.test.js)
- **Definitions and signatures** `getProductId(product)` (L4), `getDefaultCartQuantity(product)` (L8), `isProductSelectable(product)` (L14), `clampCartQuantity(product, quantity)` (L18), `getLinePricingPreview(product, quantity)` (L27), `getSelectionTotals(lines = [])` (L46), `getCartAddErrorMessage(error)` (L57)
- **Tests** [src/utils/bulkAddToCartUtils.test.js](../frontend/web/src/utils/bulkAddToCartUtils.test.js)

#### src/utils/bulkAddToCartUtils.test.js

- **Source** [src/utils/bulkAddToCartUtils.test.js:1](../frontend/web/src/utils/bulkAddToCartUtils.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/bulkAddToCartUtils.js](../frontend/web/src/utils/bulkAddToCartUtils.js) (`clampCartQuantity`, `getDefaultCartQuantity`, `getLinePricingPreview`, `getSelectionTotals`, `isProductSelectable`)

#### src/utils/bulkPricingUtils.js

- **Source** [src/utils/bulkPricingUtils.js:1](../frontend/web/src/utils/bulkPricingUtils.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `tiersToDiscountForm`, `discountFormToTiers`, `validateBulkDiscountForm`, `formatBulkOfferPreview`
- **Importers** [src/components/admin/BulkPricingEditor.jsx](../frontend/web/src/components/admin/BulkPricingEditor.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/utils/bulkPricingUtils.test.js](../frontend/web/src/utils/bulkPricingUtils.test.js)
- **Definitions and signatures** `tiersToDiscountForm(tiers = [], basePrice = 0)` (L6), `discountFormToTiers(formTiers = [], basePrice = 0)` (L23), `validateBulkDiscountForm(formTiers = [], basePrice = 0)` (L37), `formatBulkOfferPreview(minQuantity, discountAmount, basePrice)` (L78)
- **Tests** [src/utils/bulkPricingUtils.test.js](../frontend/web/src/utils/bulkPricingUtils.test.js)

#### src/utils/bulkPricingUtils.test.js

- **Source** [src/utils/bulkPricingUtils.test.js:1](../frontend/web/src/utils/bulkPricingUtils.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/bulkPricingUtils.js](../frontend/web/src/utils/bulkPricingUtils.js) (`tiersToDiscountForm`, `discountFormToTiers`, `validateBulkDiscountForm`)

#### src/utils/cartMapper.js

- **Source** [src/utils/cartMapper.js:1](../frontend/web/src/utils/cartMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapBackendCartItem`, `mapBackendCart`
- **Imports** [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js) (`resolveEffectiveUnitPrice`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`deriveProductStatus`, `getCategoryName`, `mapBackendProduct`)
- **Importers** [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js), [src/utils/cartMapper.test.js](../frontend/web/src/utils/cartMapper.test.js)
- **Definitions and signatures** `mapBackendCartItem(item)` (L8), `mapBackendCart(cart)` (L53)
- **Tests** [src/utils/cartMapper.test.js](../frontend/web/src/utils/cartMapper.test.js)

#### src/utils/cartMapper.test.js

- **Source** [src/utils/cartMapper.test.js:1](../frontend/web/src/utils/cartMapper.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/cartMapper.js](../frontend/web/src/utils/cartMapper.js) (`mapBackendCartItem`, `mapBackendCart`)

#### src/utils/categoryMapper.js

- **Source** [src/utils/categoryMapper.js:1](../frontend/web/src/utils/categoryMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapBackendCategory`, `mapBackendCategories`
- **Imports** [src/utils/imageUtils.js](../frontend/web/src/utils/imageUtils.js) (`getImageVersion`, `withImageCacheBust`), [src/utils/bankTransferUtils.js](../frontend/web/src/utils/bankTransferUtils.js) (`resolveUploadUrl`)
- **Importers** [src/components/sections/ProductCategories.jsx](../frontend/web/src/components/sections/ProductCategories.jsx), [src/hooks/useCategories.js](../frontend/web/src/hooks/useCategories.js), [src/utils/categoryMapper.test.js](../frontend/web/src/utils/categoryMapper.test.js)
- **Definitions and signatures** `mapBackendCategory(category, index = 0)` (L10), `mapBackendCategories(categories = [])` (L39)
- **Tests** [src/utils/categoryMapper.test.js](../frontend/web/src/utils/categoryMapper.test.js)

#### src/utils/categoryMapper.test.js

- **Source** [src/utils/categoryMapper.test.js:1](../frontend/web/src/utils/categoryMapper.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/categoryMapper.js](../frontend/web/src/utils/categoryMapper.js) (`mapBackendCategory`, `mapBackendCategories`)

#### src/utils/csrf.js

- **Source** [src/utils/csrf.js:1](../frontend/web/src/utils/csrf.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `fetchCsrfToken`, `isCsrfError`
- **Imports** [src/utils/authStorage.js](../frontend/web/src/utils/authStorage.js) (`getCsrfToken`, `persistSession`)
- **Importers** [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx), [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js), [src/services/api.js](../frontend/web/src/services/api.js)
- **Definitions and signatures** `fetchCsrfToken(apiClient, force = false)` (L10), `isCsrfError(error)` (L38)

#### src/utils/deliveryMapper.js

- **Source** [src/utils/deliveryMapper.js:1](../frontend/web/src/utils/deliveryMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapLogisticsStatus`, `mapShipmentToDeliveryOrder`, `mapShipmentsToDeliveryOrders`, `mapDeliveryOffer`, `mapHistoryItem`, `mapDeliveryHistory`, `mapUserToDeliveryProfile`, `mapNotifications`, `computeDeliveryAnalytics`, `buildEarningsSeries`, `buildPerformanceMetrics`
- **Importers** [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js), [src/pages/DeliveryPartner/History.jsx](../frontend/web/src/pages/DeliveryPartner/History.jsx), [src/pages/SuperAdmin/Notifications.jsx](../frontend/web/src/pages/SuperAdmin/Notifications.jsx), [src/utils/deliveryMapper.test.js](../frontend/web/src/utils/deliveryMapper.test.js)
- **Definitions and signatures** `unwrapList(payload)` (L15), `numberOrNull(value)` (L22), `getOrderFromShipment(shipment)` (L27), `derivePriority(shipment)` (L32), `mapLogisticsStatus(status)` (L41), `mapShipmentToDeliveryOrder(shipment)` (L46), `mapShipmentsToDeliveryOrders(payload)` (L117), `mapDeliveryOffer(offer)` (L121), `mapHistoryItem(shipment)` (L151), `mapDeliveryHistory(payload)` (L176), `mapUserToDeliveryProfile(user)` (L180), `mapNotifications(payload)` (L216), `formatRelativeTime(value)` (L235), `computeDeliveryAnalytics(assignments = [], history = [])` (L250), `buildEarningsSeries(history = [])` (L294), `buildPerformanceMetrics(assignments = [], history = [])` (L312)
- **Tests** [src/utils/deliveryMapper.test.js](../frontend/web/src/utils/deliveryMapper.test.js)

#### src/utils/deliveryMapper.test.js

- **Source** [src/utils/deliveryMapper.test.js:1](../frontend/web/src/utils/deliveryMapper.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `expect`, `it`), [src/utils/deliveryMapper.js](../frontend/web/src/utils/deliveryMapper.js) (`buildEarningsSeries`, `mapDeliveryOffer`, `mapHistoryItem`, `mapShipmentToDeliveryOrder`)

#### src/utils/exportCsv.js

- **Source** [src/utils/exportCsv.js:1](../frontend/web/src/utils/exportCsv.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `downloadCsv`
- **Importers** [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx)
- **Definitions and signatures** `downloadCsv(filename, headers, rows)` (L1), `escapeCell(value)` (L2)

#### src/utils/imageUtils.js

- **Source** [src/utils/imageUtils.js:1](../frontend/web/src/utils/imageUtils.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `getImageVersion`, `withImageCacheBust`
- **Importers** [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/utils/categoryMapper.js](../frontend/web/src/utils/categoryMapper.js), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js)
- **Definitions and signatures** `getImageVersion(record)` (L1), `withImageCacheBust(url, version)` (L9)

#### src/utils/inventoryMapper.js

- **Source** [src/utils/inventoryMapper.js:1](../frontend/web/src/utils/inventoryMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapBackendInventoryItem`, `mapBackendInventory`, `mapInventoryStats`
- **Importers** [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx)
- **Definitions and signatures** `unwrapList(payload)` (L3), `deriveStatus(stock)` (L8), `mapBackendInventoryItem(item)` (L15), `mapBackendInventory(payload)` (L41), `mapInventoryStats(statsPayload)` (L45)

#### src/utils/loginErrorMapper.js

- **Source** [src/utils/loginErrorMapper.js:1](../frontend/web/src/utils/loginErrorMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapLoginError`, `mapMaintenanceError`, `getFriendlyMaintenanceMessage`, `DEFAULT_MAINTENANCE_MESSAGE`, `FRIENDLY_MAINTENANCE_MESSAGE`
- **Imports** [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`)
- **Importers** [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx), [src/context/MaintenanceContext.jsx](../frontend/web/src/context/MaintenanceContext.jsx), [src/services/api.js](../frontend/web/src/services/api.js), [src/utils/apiResponse.userFacing.test.js](../frontend/web/src/utils/apiResponse.userFacing.test.js), [src/utils/loginErrorMapper.test.js](../frontend/web/src/utils/loginErrorMapper.test.js)
- **Definitions and signatures** `mapLoginError(error)` (L13), `mapMaintenanceError(error)` (L49), `getFriendlyMaintenanceMessage(customMessage)` (L61)
- **Tests** [src/utils/apiResponse.userFacing.test.js](../frontend/web/src/utils/apiResponse.userFacing.test.js), [src/utils/loginErrorMapper.test.js](../frontend/web/src/utils/loginErrorMapper.test.js)

#### src/utils/loginErrorMapper.test.js

- **Source** [src/utils/loginErrorMapper.test.js:1](../frontend/web/src/utils/loginErrorMapper.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/loginErrorMapper.js](../frontend/web/src/utils/loginErrorMapper.js) (`mapLoginError`, `mapMaintenanceError`)

#### src/utils/orderMapper.js

- **Source** [src/utils/orderMapper.js:1](../frontend/web/src/utils/orderMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapBackendOrderStatus`, `mapBackendPaymentStatus`, `formatOrderDate`, `formatShippingAddress`, `buildOrderTimeline`, `mapBackendOrderItem`, `formatEstimatedDelivery`, `mapBackendOrder`, `mapAdminOrderView`, `mapAdminOrders`, `extractAdminOrdersResponse`, `computeOrderStats`, `formatPaymentMethodLabel`, `isPaymentCompletedOrder`
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx), [src/pages/Vendor/OrderSuccess.jsx](../frontend/web/src/pages/Vendor/OrderSuccess.jsx), [src/utils/orderMapper.test.js](../frontend/web/src/utils/orderMapper.test.js), [src/utils/orderStatusSync.js](../frontend/web/src/utils/orderStatusSync.js)
- **Definitions and signatures** `mapBackendOrderStatus(status)` (L26), `mapBackendPaymentStatus(status)` (L55), `formatOrderDate(value)` (L66), `formatShippingAddress(address)` (L75), `buildOrderTimeline(orderStatus, createdAt)` (L90), `mapBackendOrderItem(item)` (L121), `resolveDeliveryPartnerName(order)` (L140), `resolveDeliveryPartnerPhone(order)` (L153), `formatEstimatedDelivery(backendStatus, order = {})` (L163), `mapBackendOrder(order)` (L205), `mapAdminOrderView(order)` (L246), `mapAdminOrders(payload)` (L266), `extractAdminOrdersResponse(response)` (L273), `computeOrderStats(orders = [])` (L285), `formatPaymentMethodLabel(paymentMethod)` (L323), `isPaymentCompletedOrder(order)` (L332)
- **Tests** [src/utils/orderMapper.test.js](../frontend/web/src/utils/orderMapper.test.js)

#### src/utils/orderMapper.test.js

- **Source** [src/utils/orderMapper.test.js:1](../frontend/web/src/utils/orderMapper.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`mapBackendOrder`, `mapBackendOrderStatus`, `computeOrderStats`, `buildOrderTimeline`, `isPaymentCompletedOrder`, `formatPaymentMethodLabel`)

#### src/utils/orderReconciliation.js

- **Source** [src/utils/orderReconciliation.js:1](../frontend/web/src/utils/orderReconciliation.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `isUncertainOrderError`, `isDefiniteOrderFailure`, `findOrderByIdempotencyKey`
- **Importers** [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js), [src/utils/orderReconciliation.test.js](../frontend/web/src/utils/orderReconciliation.test.js)
- **Definitions and signatures** `isUncertainOrderError(error)` (L5), `isDefiniteOrderFailure(error)` (L26), `findOrderByIdempotencyKey(orders, idempotencyKey)` (L33)
- **Tests** [src/utils/orderReconciliation.test.js](../frontend/web/src/utils/orderReconciliation.test.js)

#### src/utils/orderReconciliation.test.js

- **Source** [src/utils/orderReconciliation.test.js:1](../frontend/web/src/utils/orderReconciliation.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/orderReconciliation.js](../frontend/web/src/utils/orderReconciliation.js) (`findOrderByIdempotencyKey`, `isDefiniteOrderFailure`, `isUncertainOrderError`)

#### src/utils/orderStatusSync.js

- **Source** [src/utils/orderStatusSync.js:1](../frontend/web/src/utils/orderStatusSync.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `getOrderStatusLabel`, `patchMappedOrderFromStatusEvent`
- **Imports** [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`mapBackendOrderStatus`, `mapBackendOrder`)
- **Importers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/hooks/useOrders.js](../frontend/web/src/hooks/useOrders.js)
- **Definitions and signatures** `getOrderStatusLabel(status)` (L3), `patchMappedOrderFromStatusEvent(order, event = {})` (L32)

#### src/utils/pricingCalculator.js

- **Source** [src/utils/pricingCalculator.js:1](../frontend/web/src/utils/pricingCalculator.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `resolveEffectiveUnitPrice`, `getMoqUnitPrice`, `calculateCartTotals`
- **Imports** [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`getBulkPriceForQuantity`)
- **Importers** [src/components/vendor/ProductCard.jsx](../frontend/web/src/components/vendor/ProductCard.jsx), [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js), [src/hooks/useProductPricing.js](../frontend/web/src/hooks/useProductPricing.js), [src/utils/bulkAddToCartUtils.js](../frontend/web/src/utils/bulkAddToCartUtils.js), [src/utils/cartMapper.js](../frontend/web/src/utils/cartMapper.js), [src/utils/pricingCalculator.test.js](../frontend/web/src/utils/pricingCalculator.test.js)
- **Definitions and signatures** `resolveEffectiveUnitPrice({ apiPricing, product, quantity })` (L3), `getMoqUnitPrice(product)` (L28), `calculateCartTotals(cartItems = [])` (L33)
- **Tests** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx), [src/utils/pricingCalculator.test.js](../frontend/web/src/utils/pricingCalculator.test.js)

#### src/utils/pricingCalculator.test.js

- **Source** [src/utils/pricingCalculator.test.js:1](../frontend/web/src/utils/pricingCalculator.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js) (`resolveEffectiveUnitPrice`, `getMoqUnitPrice`, `calculateCartTotals`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`mapBackendProduct`)

#### src/utils/productMapper.js

- **Source** [src/utils/productMapper.js:1](../frontend/web/src/utils/productMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `deriveProductStatus`, `getCategoryName`, `getCategoryId`, `normalizeBulkPricingTier`, `normalizeBulkPricing`, `mapBackendProduct`, `mapBackendProducts`, `getProductImageKey`, `getBulkPriceForQuantity`, `applyClientProductFilters`
- **Imports** [src/utils/imageUtils.js](../frontend/web/src/utils/imageUtils.js) (`getImageVersion`, `withImageCacheBust`), [src/utils/bankTransferUtils.js](../frontend/web/src/utils/bankTransferUtils.js) (`resolveUploadUrl`)
- **Importers** [src/components/sections/WholesaleDeals.jsx](../frontend/web/src/components/sections/WholesaleDeals.jsx), [src/components/vendor/BulkOfferPreview.jsx](../frontend/web/src/components/vendor/BulkOfferPreview.jsx), [src/components/vendor/ProductCard.jsx](../frontend/web/src/components/vendor/ProductCard.jsx), [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx), [src/hooks/useProductDetails.js](../frontend/web/src/hooks/useProductDetails.js), [src/hooks/useProductPricing.test.js](../frontend/web/src/hooks/useProductPricing.test.js), [src/hooks/useProducts.js](../frontend/web/src/hooks/useProducts.js), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx), [src/services/searchService.js](../frontend/web/src/services/searchService.js), [src/utils/cartMapper.js](../frontend/web/src/utils/cartMapper.js), [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js), [src/utils/pricingCalculator.test.js](../frontend/web/src/utils/pricingCalculator.test.js), [src/utils/productMapper.test.js](../frontend/web/src/utils/productMapper.test.js), [src/utils/supplierMapper.js](../frontend/web/src/utils/supplierMapper.js), [src/utils/wishlistMapper.js](../frontend/web/src/utils/wishlistMapper.js)
- **Definitions and signatures** `deriveProductStatus(stock = 0, moq = 1, isActive)` (L7), `getCategoryName(categoryId)` (L23), `getCategoryId(categoryId)` (L35), `normalizeBulkPricingTier(tier, basePrice, index, tiers)` (L47), `normalizeBulkPricing(bulkPricing = [], basePrice = 0)` (L67), `mapBackendProduct(product)` (L79), `mapBackendProducts(products = [])` (L146), `getProductImageKey(product)` (L150), `getBulkPriceForQuantity(product, quantity)` (L158), `applyClientProductFilters(products, filters = {})` (L174)
- **Tests** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx), [src/hooks/useProductPricing.test.js](../frontend/web/src/hooks/useProductPricing.test.js), [src/utils/pricingCalculator.test.js](../frontend/web/src/utils/pricingCalculator.test.js), [src/utils/productMapper.test.js](../frontend/web/src/utils/productMapper.test.js)

#### src/utils/productMapper.test.js

- **Source** [src/utils/productMapper.test.js:1](../frontend/web/src/utils/productMapper.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`deriveProductStatus`, `mapBackendProduct`, `mapBackendProducts`, `normalizeBulkPricing`, `getBulkPriceForQuantity`, `applyClientProductFilters`)

#### src/utils/razorpayCheckout.js

- **Source** [src/utils/razorpayCheckout.js:1](../frontend/web/src/utils/razorpayCheckout.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `loadRazorpayScript`, `openRazorpayCheckout`
- **Importers** [src/hooks/useCheckout.js](../frontend/web/src/hooks/useCheckout.js)
- **Definitions and signatures** `safeLog(tag, payload)` (L5), `loadRazorpayScript()` (L19), `openRazorpayCheckout({ amount, currency = 'INR', orderId, razorpayOrderId, customerName, customerEmail, customerPhone, description, })` (L67), `handler(response)` (L98), `ondismiss()` (L107)

#### src/utils/roleMap.js

- **Source** [src/utils/roleMap.js:1](../frontend/web/src/utils/roleMap.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `BACKEND_TO_FRONTEND_ROLE`, `FRONTEND_TO_BACKEND_ROLE`, `mapBackendRoleToFrontend`, `mapFrontendRoleToBackend`, `getDashboardRoute`
- **Importers** [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx), [src/routes/ProtectedRoute.jsx](../frontend/web/src/routes/ProtectedRoute.jsx), [src/utils/roleMap.test.js](../frontend/web/src/utils/roleMap.test.js)
- **Definitions and signatures** `mapBackendRoleToFrontend(backendRole)` (L23), `mapFrontendRoleToBackend(frontendRole)` (L27), `getDashboardRoute(frontendRole)` (L31)
- **Tests** [src/utils/roleMap.test.js](../frontend/web/src/utils/roleMap.test.js)

#### src/utils/roleMap.test.js

- **Source** [src/utils/roleMap.test.js:1](../frontend/web/src/utils/roleMap.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/roleMap.js](../frontend/web/src/utils/roleMap.js) (`mapBackendRoleToFrontend`, `mapFrontendRoleToBackend`, `getDashboardRoute`)

#### src/utils/supplierMapper.js

- **Source** [src/utils/supplierMapper.js:1](../frontend/web/src/utils/supplierMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapSupplier`, `mapSupplierListResponse`, `mapSupplierCategoryProductsResponse`
- **Imports** [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`mapBackendProduct`)
- **Importers** [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **Definitions and signatures** `mapSupplier(supplier = {})` (L5), `mapSupplierListResponse(response)` (L31), `mapSupplierCategoryProductsResponse(response)` (L41)

#### src/utils/vendorAddress.js

- **Source** [src/utils/vendorAddress.js:1](../frontend/web/src/utils/vendorAddress.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `EMPTY_VENDOR_ADDRESS`, `formatVendorAddressLine`, `formatVendorAddressFull`, `vendorProfileToCheckoutForm`, `mapUserVendorAddress`, `buildVendorAddressPayload`
- **Importers** [src/hooks/useSettings.js](../frontend/web/src/hooks/useSettings.js), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx)
- **Definitions and signatures** `formatVendorAddressLine(vendorAddress = {})` (L12), `formatVendorAddressFull(vendorAddress = {})` (L17), `vendorProfileToCheckoutForm(user = {})` (L31), `mapUserVendorAddress(user = {})` (L45), `buildVendorAddressPayload(addressForm)` (L56)

#### src/utils/vendorAnalytics.js

- **Source** [src/utils/vendorAnalytics.js:1](../frontend/web/src/utils/vendorAnalytics.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `computeMonthlySpending`, `computeTopCategories`, `computeFrequentlyOrderedProducts`, `computeVendorAnalytics`
- **Importers** [src/hooks/useVendorAnalytics.js](../frontend/web/src/hooks/useVendorAnalytics.js)
- **Definitions and signatures** `computeMonthlySpending(orders = [], months = 6)` (L3), `computeTopCategories(orders = [])` (L31), `computeFrequentlyOrderedProducts(orders = [])` (L59), `computeVendorAnalytics(orders = [], credit = null)` (L81)

#### src/utils/vendorMapper.js

- **Source** [src/utils/vendorMapper.js:1](../frontend/web/src/utils/vendorMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapUserStatus`, `mapBackendStatus`, `mapVendorUser`
- **Importers** [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx)
- **Definitions and signatures** `mapUserStatus(status)` (L1), `mapBackendStatus(uiStatus)` (L10), `mapVendorUser(user)` (L19)

#### src/utils/wishlistMapper.js

- **Source** [src/utils/wishlistMapper.js:1](../frontend/web/src/utils/wishlistMapper.js#L1)
- **Responsibility** Shared mapping, formatting, validation or browser utility.
- **Exports** `mapBackendWishlistItem`, `mapBackendWishlist`
- **Imports** [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`deriveProductStatus`, `getCategoryName`, `mapBackendProduct`)
- **Importers** [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js), [src/utils/wishlistMapper.test.js](../frontend/web/src/utils/wishlistMapper.test.js)
- **Definitions and signatures** `mapBackendWishlistItem(item)` (L7), `mapBackendWishlist(wishlist)` (L44)
- **Tests** [src/utils/wishlistMapper.test.js](../frontend/web/src/utils/wishlistMapper.test.js)

#### src/utils/wishlistMapper.test.js

- **Source** [src/utils/wishlistMapper.test.js:1](../frontend/web/src/utils/wishlistMapper.test.js#L1)
- **Responsibility** Test module. See part 5.
- **Imports** `vitest` (`describe`, `it`, `expect`), [src/utils/wishlistMapper.js](../frontend/web/src/utils/wishlistMapper.js) (`mapBackendWishlist`, `mapBackendWishlistItem`)

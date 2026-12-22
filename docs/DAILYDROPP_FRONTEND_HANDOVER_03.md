# DailyDropp frontend handover, part 3

## Component, layout, guard and provider registry

Each file has its own entry. Unannotated JSX signatures preserve actual destructuring and default expressions. Source branches and accessibility attributes are linked by line, with helper and child components recorded alongside their parent relationships.

[Master handover](DAILYDROPP_FRONTEND_HANDOVER.md)

### src/components/Button.jsx

- **Source and status** [src/components/Button.jsx:1](../frontend/web/src/components/Button.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default Button` · `Button({ children, variant = 'primary', size = 'md', className = '', disabled = false, ...props })` (L1)
- **Consumers** [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx)
- **UI structure, form fields and accessibility attributes** `button → disabled=disabled` (L25)
- **Conditional branches, validation and state transitions** `disabled` (L27)

### src/components/Card.jsx

- **Source and status** [src/components/Card.jsx:1](../frontend/web/src/components/Card.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default Card` · `Card({ children, className = '', hover = true })` (L1)
- **Consumers** [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx)
- **Conditional branches, validation and state transitions** `hover` (L5)
- **Responsive, focus and motion classes** `sm:p-6`, `duration-300`

### src/components/Footer.jsx

- **Source and status** [src/components/Footer.jsx:1](../frontend/web/src/components/Footer.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default Footer` · `Footer()` (L4)
- **Imports** `react-router-dom` (`Link`), `react-icons/fa` (`FaFacebook`, `FaTwitter`, `FaLinkedin`, `FaInstagram`)
- **Rendered headings and control labels** `Quick Links` (L39), `Home` (L42), `Login` (L47), `Register` (L52), `Legal` (L61)
- **UI structure, form fields and accessibility attributes** `a → href="#"` (L22), `FaFacebook` (L23), `a → href="#"` (L25), `FaTwitter` (L26), `a → href="#"` (L28), `FaLinkedin` (L29), `a → href="#"` (L31), `FaInstagram` (L32), `h3` (L39), `Link → to="/"` (L42), `Link → to="/login"` (L47), `Link → to="/register"` (L52), `h3` (L61), `a → href="#"` (L64), `a → href="#"` (L69), `a → href="#"` (L74)
- **Event handlers, callbacks and links** `a.href → "#"` (L22), `a.href → "#"` (L25), `a.href → "#"` (L28), `a.href → "#"` (L31), `Link.to → "/"` (L42), `Link.to → "/login"` (L47), `Link.to → "/register"` (L52), `a.href → "#"` (L64), `a.href → "#"` (L69), `a.href → "#"` (L74)
- **Responsive, focus and motion classes** `sm:px-6`, `lg:px-8`, `sm:py-12"`, `sm:grid-cols-2`, `md:grid-cols-4`, `sm:gap-8"`, `sm:col-span-2"`, `sm:mb-4"`, `sm:w-10`, `sm:h-10`, `sm:text-xl"`, `sm:text-2xl`, `sm:mb-4`, `sm:text-base"`, `sm:space-x-4"`, `sm:text-lg`, `sm:space-y-2"`, `sm:text-base`, `sm:mt-8`, `sm:pt-8`, `sm:text-sm"`

### src/components/Navbar.jsx

- **Source and status** [src/components/Navbar.jsx:1](../frontend/web/src/components/Navbar.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `Navbar()` (L6), `handleScroll()` (L18), `handleEscape(event)` (L28)
- **Imports** `react-router-dom` (`Link`), `react` (`memo`, `useState`, `useEffect`, `useCallback`, `useRef`), `lucide-react` (`Menu`, `X`), `react-router-dom` (`useLocation`)
- **Consumers** [src/pages/Auth/ForgotPassword.jsx](../frontend/web/src/pages/Auth/ForgotPassword.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx), [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **State and refs with defaults** `[isOpen, setIsOpen] → useState(false)` (L7), `[isScrolled, setIsScrolled] → useState(false)` (L8), `firstMobileLinkRef → useRef(null)` (L15)
- **Hooks and contexts** `useState`, `useLocation`, `useCallback`, `useRef`, `useEffect`
- **Effects and dependency arrays** `setIsScrolled, window.addEventListener, window.removeEventListener → []` (L17), `closeMenu, document.addEventListener, document.removeEventListener → [isOpen, closeMenu]` (L25), `setTimeout, firstMobileLinkRef.current.focus → [isOpen]` (L38)
- **Rendered headings and control labels** `Login` (L95), `Register` (L101), `Login` (L143), `Register` (L150)
- **UI structure, form fields and accessibility attributes** `nav → aria-label="Main navigation"` (L63), `Link → to="/" onClick=closeMenu` (L73), `a → href=link.path` (L84), `Link → to="/login"` (L92), `Link → to="/register"` (L98), `button → type="button" onClick=toggleMenu aria-label=isOpen ? 'Close menu' : 'Open menu' aria-expanded=isOpen aria-controls="mobile-nav-panel"` (L107), `X → size=22 strokeWidth=2` (L115), `Menu → size=22 strokeWidth=2` (L115), `button → type="button" aria-label="Close menu overlay" onClick=closeMenu` (L124), `Link → to="/login" ref=firstMobileLinkRef onClick=closeMenu` (L138), `Link → to="/register" onClick=closeMenu` (L146)
- **Event handlers, callbacks and links** `Link.to → "/"` (L73), `Link.onClick → closeMenu` (L73), `a.href → link.path` (L84), `Link.to → "/login"` (L92), `Link.to → "/register"` (L98), `button.onClick → toggleMenu` (L107), `button.onClick → closeMenu` (L124), `Link.to → "/login"` (L138), `Link.onClick → closeMenu` (L138), `Link.to → "/register"` (L146), `Link.onClick → closeMenu` (L146)
- **Conditional branches, validation and state transitions** `!isOpen` (L26), `event.key === 'Escape'` (L29), `!isOpen` (L39), `isScrolled &#124;&#124; isOpen` (L65), `!isMinimal &&` (L106), `isOpen` (L111), `isOpen` (L115), `!isMinimal && isOpen &&` (L122)
- **Responsive, focus and motion classes** `duration-300`, `md:bg-transparent`, `md:backdrop-blur-none'`, `sm:px-6`, `lg:px-8"`, `sm:h-[4.5rem]"`, `sm:w-10`, `sm:h-10`, `sm:text-xl"`, `sm:text-2xl`, `md:flex`, `sm:space-x-8"`, `sm:text-base"`, `sm:text-base`, `sm:py-2.5"`, `sm:top-[calc(4.5rem+env(safe-area-inset-top,0px))]`, `duration-200`

### src/components/admin/AdminOrderManagement.jsx

- **Source and status** [src/components/admin/AdminOrderManagement.jsx:1](../frontend/web/src/components/admin/AdminOrderManagement.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default AdminOrderManagement` · `PaymentMethodBadge({ method, emphasize = false })` (L86), `AdminOrderManagement({ PageHeader, title, subtitle, deliveryAssignmentPath = '/admin/delivery-assignment', useLegacyProcurementPanel = true })` (L104), `applyKpi(key)` (L255), `handleViewOrder(order)` (L273)
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useRef`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-router-dom` (`Link`, `useSearchParams`), `react-icons/fi` (`FiEye`, `FiPackage`, `FiCheckCircle`, `FiDollarSign`, `FiCheck`, `FiRefreshCw`, `FiTruck`, `FiFilter`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/components/admin/StatusBadge.jsx](../frontend/web/src/components/admin/StatusBadge.jsx) (`StatusBadge`), [src/components/admin/SearchBar.jsx](../frontend/web/src/components/admin/SearchBar.jsx) (`SearchBar`), [src/components/admin/FilterDropdown.jsx](../frontend/web/src/components/admin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`extractAdminOrdersResponse`, `formatPaymentMethodLabel`, `mapAdminOrderView`), [src/hooks/useDebouncedValue.js](../frontend/web/src/hooks/useDebouncedValue.js) (`useDebouncedValue`), [src/hooks/useOrderStatusSync.js](../frontend/web/src/hooks/useOrderStatusSync.js) (`useOrderStatusSync`), [src/utils/orderStatusSync.js](../frontend/web/src/utils/orderStatusSync.js) (`getOrderStatusLabel`), [src/components/admin/ProcurementPanel.jsx](../frontend/web/src/components/admin/ProcurementPanel.jsx) (`ProcurementPanel`), [src/components/admin/SupplierAllocationSummary.jsx](../frontend/web/src/components/admin/SupplierAllocationSummary.jsx) (`SupplierAllocationSummary`)
- **Consumers** [src/pages/Admin/Orders.hardening.test.jsx](../frontend/web/src/pages/Admin/Orders.hardening.test.jsx), [src/pages/Admin/Orders.jsx](../frontend/web/src/pages/Admin/Orders.jsx), [src/pages/SuperAdmin/Orders.jsx](../frontend/web/src/pages/SuperAdmin/Orders.jsx)
- **State and refs with defaults** `[kpiFilter, setKpiFilter] → useState( initialKpi === KPI_KEYS.completed &#124;&#124; initialKpi === KPI_KEYS.cod ? initialKpi : KPI_KEYS.total )` (L107), `[orders, setOrders] → useState([])` (L110), `[pagination, setPagination] → useState(null)` (L111), `[kpiCounts, setKpiCounts] → useState({ total: 0, completed: 0, cod: 0 })` (L112), `[loading, setLoading] → useState(true)` (L113), `[error, setError] → useState(null)` (L114), `[searchInput, setSearchInput] → useState('')` (L115), `[selectedStatus, setSelectedStatus] → useState('all')` (L117), `[paymentMethodFilter, setPaymentMethodFilter] → useState('all')` (L118), `[paymentStatusFilter, setPaymentStatusFilter] → useState('all')` (L119), `[deliveryFilter, setDeliveryFilter] → useState(searchParams.get('deliveryFilter') &#124;&#124; 'all')` (L120), `[startDate, setStartDate] → useState('')` (L121), `[endDate, setEndDate] → useState('')` (L122), `[page, setPage] → useState(1)` (L123), `[selectedOrder, setSelectedOrder] → useState(null)` (L124), `[isViewModalOpen, setIsViewModalOpen] → useState(false)` (L125), `[filtersOpen, setFiltersOpen] → useState(false)` (L126), `hasLoadedOnceRef → useRef(false)` (L127)
- **Hooks and contexts** `useSearchParams`, `useState`, `useDebouncedValue`, `useRef`, `useCallback`, `useEffect`, `useOrderStatusSync`
- **Route and query bindings** `[searchParams, setSearchParams] → useSearchParams` (L105), `kpi` (L106), `deliveryFilter` (L120), `status` (L205), `paymentMethod` (L206), `paymentStatus` (L207), `deliveryFilter` (L208)
- **Effects and dependency arrays** `setPage → [debouncedSearch, selectedStatus, startDate, endDate, paymentMethodFilter, paymentStatusFilter, deliveryFilter, kpiFilter]` (L200), `searchParams.get, setSelectedStatus, nextStatus.toUpperCase, setPaymentMethodFilter, nextMethod.toUpperCase, setPaymentStatusFilter, nextPaymentStatus.toUpperCase, setDeliveryFilter, nextDelivery.toLowerCase → [searchParams]` (L204), `loadOrders → [loadOrders]` (L215), `loadKpiCounts → [loadKpiCounts]` (L251)
- **Rendered headings and control labels** `Filters` (L328), `Clear filters` (L339), `Refresh` (L350), `Manage` (L389), `Manage` (L402), `Assign Delivery` (L402), `Prev` (L411), `Next` (L412), `Customer` (L434), `Delivery` (L435), `Order items` (L440), `Status History` (L444)
- **UI structure, form fields and accessibility attributes** `PageHeader → title=title subtitle=subtitle` (L282), `Card` (L283), `PageHeader → title=title subtitle=subtitle` (L290), `Card` (L292), `button → type="button" onClick=() => applyKpi(card.key) aria-pressed=active aria-label=card.description` (L298), `Card` (L322), `SearchBar → placeholder="Search by order ID or vendor..." value=searchInput onChange=(e) => setSearchInput(e.target.value) onClear=() => setSearchInput('')` (L324), `button → type="button" onClick=() => setFiltersOpen((open) => !open)` (L327), `FiFilter → size=16` (L328), `FilterDropdown → label="Status" options=ADMIN_STATUS_OPTIONS selected=selectedStatus onSelect=setSelectedStatus` (L331), `FilterDropdown → label="Payment Method" options=PAYMENT_METHOD_OPTIONS selected=paymentMethodFilter onSelect=setPaymentMethodFilter` (L332), `FilterDropdown → label="Payment Status" options=PAYMENT_STATUS_OPTIONS selected=paymentStatusFilter onSelect=setPaymentStatusFilter` (L333), `FilterDropdown → label="Delivery" options=DELIVERY_FILTER_OPTIONS selected=deliveryFilter onSelect=setDeliveryFilter` (L334), `input → type="date" onChange=(e) => setStartDate(e.target.value) aria-label="Start date"` (L336), `input → type="date" onChange=(e) => setEndDate(e.target.value) aria-label="End date"` (L337), `button → type="button" onClick=() => { setSelectedStatus('all'); setPaymentMethodFilter('all'); setPaymentStatusFilter('all'); setDelive …` (L339), `button → type="button" onClick=() => { loadOrders({ forceRefresh: true }); loadKpiCounts(); }` (L342), `FiRefreshCw → size=16` (L350), `Card` (L356), `table` (L358), `StatusBadge → status=order.status` (L373), `PaymentMethodBadge → method=order.paymentMethod emphasize=emphasizePaymentMethod` (L381), `StatusBadge → status=String(order.raw?.logisticsStatus &#124;&#124; 'unassigned').toLowerCase()` (L384), `button → type="button" onClick=() => handleViewOrder(order)` (L388), `FiEye → size=14` (L389), `StatusBadge → status=order.status` (L400), `button → type="button" onClick=() => handleViewOrder(order)` (L402), `FiEye → size=14` (L402), `Link → to=ˋ${deliveryAssignmentPath}?orderId=${encodeURIComponent(order.raw?._id &#124;&#124; order.id)}ˋ` (L402), `FiTruck → size=14` (L402), `button → type="button" disabled=page <= 1 onClick=() => setPage((p) => p - 1)` (L411), `button → type="button" disabled=page >= pagination.pages onClick=() => setPage((p) => p + 1)` (L412), `Modal → isOpen=isViewModalOpen onClose=() => setIsViewModalOpen(false) title="Order Management" size="lg"` (L418), `StatusBadge → status=selectedOrder.status` (L427), `PaymentMethodBadge → method=selectedOrder.paymentMethod emphasize` (L428), `h4` (L434), `h4` (L435), `Link → to=ˋ${deliveryAssignmentPath}?orderId=${encodeURIComponent(selectedOrder.raw?._id &#124;&#124; selectedOrder.id)}ˋ` (L435), `FiTruck → size=14` (L435), `ProcurementPanel → orderId=selectedOrder.raw?._id &#124;&#124; selectedOrder.id` (L438), `SupplierAllocationSummary → orderId=selectedOrder.raw?._id &#124;&#124; selectedOrder.id` (L438), `h4` (L440), `h4` (L444), `FiCheck → size=14` (L448)
- **Event handlers, callbacks and links** `button.onClick → () => applyKpi(card.key)` (L298), `SearchBar.onChange → (e) => setSearchInput(e.target.value)` (L324), `SearchBar.onClear → () => setSearchInput('')` (L324), `button.onClick → () => setFiltersOpen((open) => !open)` (L327), `FilterDropdown.onSelect → setSelectedStatus` (L331), `FilterDropdown.onSelect → setPaymentMethodFilter` (L332), `FilterDropdown.onSelect → setPaymentStatusFilter` (L333), `FilterDropdown.onSelect → setDeliveryFilter` (L334), `input.onChange → (e) => setStartDate(e.target.value)` (L336), `input.onChange → (e) => setEndDate(e.target.value)` (L337), `button.onClick → () => { setSelectedStatus('all'); setPaymentMethodFilter('all'); setPaymentStatusFilter('all'); setDeliveryFilter('all'); setStartDate('');  …` (L339), `button.onClick → () => { loadOrders({ forceRefresh: true }); loadKpiCounts(); }` (L342), `button.onClick → () => handleViewOrder(order)` (L388), `button.onClick → () => handleViewOrder(order)` (L402), `Link.to → ˋ${deliveryAssignmentPath}?orderId=${encodeURIComponent(order.raw?._id &#124;&#124; order.id)}ˋ` (L402), `button.onClick → () => setPage((p) => p - 1)` (L411), `button.onClick → () => setPage((p) => p + 1)` (L412), `Modal.onClose → () => setIsViewModalOpen(false)` (L418), `Link.to → ˋ${deliveryAssignmentPath}?orderId=${encodeURIComponent(selectedOrder.raw?._id &#124;&#124; selectedOrder.id)}ˋ` (L435)
- **Conditional branches, validation and state transitions** `emphasize` (L92), `isCod` (L93), `initialKpi === KPI_KEYS.completed &#124;&#124; initialKpi === KPI_KEYS.cod` (L108), `selectedStatus !== 'all'` (L134), `paymentStatusFilter !== 'all'` (L137), `deliveryFilter !== 'all'` (L138), `kpiFilter === KPI_KEYS.completed` (L141), `paymentMethodFilter !== 'all'` (L143), `kpiFilter === KPI_KEYS.cod` (L144), `paymentMethodFilter !== 'all'` (L146), `!silent` (L181), `forceRefresh` (L185), `!silent` (L196), `nextStatus` (L209), `nextMethod` (L210), `nextPaymentStatus` (L211), `nextDelivery` (L212), `orderId !== String(event.orderId)` (L223), `!current` (L237), `currentId !== String(event.orderId)` (L239), `key === KPI_KEYS.cod` (L257), `key === KPI_KEYS.total &#124;&#124; key === KPI_KEYS.completed` (L258), `key === KPI_KEYS.total` (L260), `loading && orders.length === 0` (L279), `error &&` (L292), `active` (L305), `active` (L315), `activeFilterCount` (L328), `filtersOpen &&` (L330), `kpiFilter !== KPI_KEYS.cod &&` (L332), `order.raw?.logisticsStatus &&` (L374), `order.deliveryPartner &#124;&#124;` (L385), `order.deliveryPartner &#124;&#124;` (L401), `!order.raw?.shipmentId &#124;&#124; !order.raw?.logisticsStatus` (L402), `orders.length === 0 &&` (L406), `pagination &&` (L407), `selectedOrder &&` (L419), `selectedOrder.raw?.userId?.name &#124;&#124;` (L434), `selectedOrder.raw?.userId?.mobile &#124;&#124; selectedOrder.raw?.userId?.email &#124;&#124;` (L434), `selectedOrder.deliveryPartner &#124;&#124;` (L435), `selectedOrder.raw?.deliveryDistance &#124;&#124;` (L435), `selectedOrder.raw?.deliveryPartner` (L435), `useLegacyProcurementPanel` (L438), `selectedOrder.raw?._id &#124;&#124;` (L438), `selectedOrder.raw?._id &#124;&#124;` (L438), `item.name &#124;&#124; item.productId?.name &#124;&#124;` (L440), `(selectedOrder.raw?.statusHistory &#124;&#124; []).length > 0 &&` (L442)
- **Responsive, focus and motion classes** `sm:space-y-6"`, `sm:space-y-6`, `overflow-x-hidden"`, `sm:grid-cols-3`, `sm:gap-4"`, `sm:p-5`, `focus:outline-none`, `focus-visible:ring-2`, `focus-visible:ring-blue-500`, `sm:text-sm`, `sm:text-2xl`, `sm:p-6"`, `sm:flex-row`, `sm:gap-3`, `sm:items-center"`, `sm:w-auto`, `sm:w-[22rem]`, `sm:grid-cols-2`, `md:table`, `sm:px-6`, `sm:text-sm"`
- **Direct service bindings** `orderService.getAllOrders` (L166), `orderService.getAllOrders` (L167), `orderService.getAllOrders` (L168), `orderService.getAllOrders` (L186)
- **Colocated and directly importing tests** [src/pages/Admin/Orders.hardening.test.jsx](../frontend/web/src/pages/Admin/Orders.hardening.test.jsx)

### src/components/admin/BulkPricingEditor.jsx

- **Source and status** [src/components/admin/BulkPricingEditor.jsx:1](../frontend/web/src/components/admin/BulkPricingEditor.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default BulkPricingEditor` · `BulkPricingEditor({ tiers, basePrice, onChange, disabled = false })` (L7), `handleTierChange(index, field, value)` (L8), `handleAddTier()` (L15), `handleRemoveTier(index)` (L19)
- **Imports** `react` (`React`), `react-icons/fi` (`FiPlus`, `FiTrash2`), [src/utils/bulkPricingUtils.js](../frontend/web/src/utils/bulkPricingUtils.js) (`formatBulkOfferPreview`)
- **Consumers** [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx)
- **Rendered headings and control labels** `Bulk Discount (Optional)` (L34), `Minimum quantity` (L44), `Discount per item` (L59), `Add another bulk discount` (L107)
- **UI structure, form fields and accessibility attributes** `h4` (L34), `label` (L44), `input → type="number" min="1" step="1" onChange=(e) => handleTierChange(index, 'minQuantity', e.target.value) placeholder="5" disabled=disabled` (L47), `label` (L59), `input → type="number" min="0.01" step="0.01" onChange=(e) => handleTierChange(index, 'discountAmount', e.target.value) placeholder="10" disabled=disabled` (L64), `button → type="button" onClick=() => handleRemoveTier(index) disabled=disabled` (L76), `FiTrash2 → size=16` (L83), `button → type="button" onClick=handleAddTier disabled=disabled` (L101), `FiPlus → size=14` (L107)
- **Event handlers, callbacks and links** `input.onChange → (e) => handleTierChange(index, 'minQuantity', e.target.value)` (L47), `input.onChange → (e) => handleTierChange(index, 'discountAmount', e.target.value)` (L64), `button.onClick → () => handleRemoveTier(index)` (L76), `button.onClick → handleAddTier` (L101)
- **Conditional branches, validation and state transitions** `i === index` (L10), `tiers.length <= 1` (L20), `hasConfiguredTiers && basePrice > 0 &&` (L89)
- **Responsive, focus and motion classes** `sm:flex-row`, `sm:gap-3`, `sm:items-end"`, `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`

### src/components/admin/Card.jsx

- **Source and status** [src/components/admin/Card.jsx:1](../frontend/web/src/components/admin/Card.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `Card({ children, className = '', onClick, ...rest })` (L3)
- **Imports** `react` (`React`)
- **Consumers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Notifications.jsx](../frontend/web/src/pages/Admin/Notifications.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx), [src/pages/Admin/Support.jsx](../frontend/web/src/pages/Admin/Support.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx), [src/pages/Shared/SupplierAllocation.jsx](../frontend/web/src/pages/Shared/SupplierAllocation.jsx), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx)
- **Event handlers, callbacks and links** `div.onClick → onClick` (L5)
- **Conditional branches, validation and state transitions** `onClick` (L6)

### src/components/admin/FilterDropdown.jsx

- **Source and status** [src/components/admin/FilterDropdown.jsx:1](../frontend/web/src/components/admin/FilterDropdown.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default FilterDropdown` · `FilterDropdown({ label, options, selected, onSelect })` (L4), `handleClickOutside(event)` (L9)
- **Imports** `react` (`React`, `useState`, `useRef`, `useEffect`), `react-icons/fi` (`FiFilter`, `FiChevronDown`)
- **Consumers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **State and refs with defaults** `[isOpen, setIsOpen] → useState(false)` (L5), `dropdownRef → useRef(null)` (L6)
- **Hooks and contexts** `useState`, `useRef`, `useEffect`
- **Effects and dependency arrays** `dropdownRef.current.contains, setIsOpen, document.addEventListener, document.removeEventListener → []` (L8)
- **UI structure, form fields and accessibility attributes** `button → onClick=() => setIsOpen(!isOpen)` (L23), `FiFilter` (L27), `FiChevronDown` (L32), `button → onClick=() => { onSelect(option.value); setIsOpen(false); }` (L39)
- **Event handlers, callbacks and links** `button.onClick → () => setIsOpen(!isOpen)` (L23), `button.onClick → () => { onSelect(option.value); setIsOpen(false); }` (L39)
- **Conditional branches, validation and state transitions** `dropdownRef.current && !dropdownRef.current.contains(event.target)` (L10), `label &&` (L28), `selectedOption?.label &#124;&#124;` (L30), `isOpen &&` (L35), `selected === option.value` (L46)
- **Responsive, focus and motion classes** `sm:gap-2`, `sm:px-4`, `sm:h-12`, `sm:text-sm"`, `sm:inline"`, `sm:w-56`, `sm:text-sm`

### src/components/admin/Modal.jsx

- **Source and status** [src/components/admin/Modal.jsx:1](../frontend/web/src/components/admin/Modal.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default Modal` · `Modal({ isOpen, onClose, title, children, size = 'md' })` (L4)
- **Imports** `react` (`React`), `react-icons/fi` (`FiX`)
- **Consumers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/vendor/BulkAddToCartModal.jsx](../frontend/web/src/components/vendor/BulkAddToCartModal.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **UI structure, form fields and accessibility attributes** `h2 → id=titleId` (L35), `button → type="button" aria-label=ˋClose ${title}ˋ onClick=onClose` (L36), `FiX` (L42)
- **Event handlers, callbacks and links** `div.onClick → onClose` (L19), `div.onClick → (e) => e.stopPropagation()` (L26), `button.onClick → onClose` (L36)
- **Conditional branches, validation and state transitions** `!isOpen` (L5)
- **Responsive, focus and motion classes** `sm:p-4"`, `sm:max-h-[85vh]`, `sm:p-6`, `sm:text-xl`, `sm:min-h-[40px]`, `sm:min-w-[40px]"`, `sm:p-6"`

### src/components/admin/NotificationDrawer.jsx

- **Source and status** [src/components/admin/NotificationDrawer.jsx:1](../frontend/web/src/components/admin/NotificationDrawer.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default NotificationDrawer` · `NotificationDrawer({ isOpen, onClose, notifications, onMarkAsRead, onMarkAllAsRead })` (L4), `handleKeyDown(event)` (L7)
- **Imports** `react` (`React`, `useEffect`), `react-icons/fi` (`FiBell`, `FiX`, `FiCheck`)
- **Consumers** [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx)
- **Hooks and contexts** `useEffect`
- **Effects and dependency arrays** `onClose, document.addEventListener, document.removeEventListener → [isOpen, onClose]` (L5)
- **Rendered headings and control labels** `Notifications` (L30), `Mark all as read` (L83)
- **UI structure, form fields and accessibility attributes** `FiBell` (L29), `h2 → id="admin-notifications-title"` (L30), `button → onClick=onClose aria-label="Close notifications"` (L32), `FiX` (L37), `FiBell` (L45), `button → type="button" onClick=() => !notification.read && onMarkAsRead?.(notification.id)` (L51), `button → type="button" onClick=() => onMarkAllAsRead?.() disabled=!notifications.some((notification) => !notification.read)` (L83)
- **Event handlers, callbacks and links** `div.onClick → onClose` (L17), `button.onClick → onClose` (L32), `button.onClick → () => !notification.read && onMarkAsRead?.(notification.id)` (L51), `button.onClick → () => onMarkAllAsRead?.()` (L83)
- **Conditional branches, validation and state transitions** `!isOpen` (L6), `event.key === 'Escape'` (L7), `!isOpen` (L12), `notifications.length === 0` (L43), `!notification.read` (L55), `!notification.read` (L61)
- **Responsive, focus and motion classes** `sm:w-96`, `duration-300`, `sm:p-6`, `sm:gap-3"`, `sm:text-xl`, `sm:min-h-[40px]`, `sm:min-w-[40px]`, `sm:mb-4`, `sm:text-base"`, `sm:p-4`, `sm:mt-2`, `sm:text-sm"`, `sm:text-sm`, `sm:mt-2"`, `sm:h-12`

### src/components/admin/PageHeader.jsx

- **Source and status** [src/components/admin/PageHeader.jsx:1](../frontend/web/src/components/admin/PageHeader.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default PageHeader` · `PageHeader({ title, subtitle, buttonText, onButtonClick, buttonIcon, actions })` (L4)
- **Imports** `react` (`React`), `react-icons/fi` (`FiPlus`)
- **Consumers** [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Notifications.jsx](../frontend/web/src/pages/Admin/Notifications.jsx), [src/pages/Admin/Orders.jsx](../frontend/web/src/pages/Admin/Orders.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Admin/Reports.jsx](../frontend/web/src/pages/Admin/Reports.jsx), [src/pages/Admin/Settings.jsx](../frontend/web/src/pages/Admin/Settings.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx), [src/pages/Shared/SupplierAllocation.jsx](../frontend/web/src/pages/Shared/SupplierAllocation.jsx)
- **UI structure, form fields and accessibility attributes** `h1` (L8), `button → onClick=onButtonClick` (L15), `FiPlus` (L19)
- **Event handlers, callbacks and links** `button.onClick → onButtonClick` (L15)
- **Conditional branches, validation and state transitions** `subtitle &&` (L9), `actions &&` (L13), `!actions && buttonText &&` (L14), `buttonIcon &#124;&#124;` (L19)
- **Responsive, focus and motion classes** `sm:flex-row`, `sm:items-center`, `sm:justify-between`, `sm:gap-4`, `sm:mb-6"`, `sm:text-2xl`, `sm:text-sm`, `sm:mt-1"`, `sm:gap-2`, `sm:px-4`, `sm:h-12`, `sm:w-4`, `sm:h-4"`

### src/components/admin/ProcurementPanel.jsx

- **Source and status** [src/components/admin/ProcurementPanel.jsx:1](../frontend/web/src/components/admin/ProcurementPanel.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default ProcurementPanel` · `ProcurementPanel({ orderId })` (L4)
- **Imports** `react` (`React`), [src/components/admin/SupplierAllocationSummary.jsx](../frontend/web/src/components/admin/SupplierAllocationSummary.jsx) (`SupplierAllocationSummary`)
- **Consumers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx)
- **UI structure, form fields and accessibility attributes** `SupplierAllocationSummary → orderId=orderId` (L5)

### src/components/admin/SearchBar.jsx

- **Source and status** [src/components/admin/SearchBar.jsx:1](../frontend/web/src/components/admin/SearchBar.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SearchBar` · `SearchBar({ placeholder, value, onChange, onClear })` (L4)
- **Imports** `react` (`React`), `react-icons/fi` (`FiSearch`)
- **Consumers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **UI structure, form fields and accessibility attributes** `FiSearch` (L7), `input → type="text" placeholder=placeholder &#124;&#124; 'Search...' onChange=onChange` (L8), `button → type="button" onClick=onClear aria-label="Clear search"` (L16)
- **Event handlers, callbacks and links** `input.onChange → onChange` (L8), `button.onClick → onClear` (L16)
- **Conditional branches, validation and state transitions** `placeholder &#124;&#124;` (L10), `value &&` (L15)
- **Responsive, focus and motion classes** `sm:pl-10`, `sm:pr-10`, `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`, `focus:border-transparent`, `sm:text-lg"`

### src/components/admin/StatusBadge.jsx

- **Source and status** [src/components/admin/StatusBadge.jsx:1](../frontend/web/src/components/admin/StatusBadge.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default StatusBadge` · `StatusBadge({ status })` (L3), `getStatusConfig(status)` (L4)
- **Imports** `react` (`React`)
- **Consumers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Dashboard.jsx](../frontend/web/src/pages/Admin/Dashboard.jsx), [src/pages/Admin/DeliveryAssignment.hardening.test.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.hardening.test.jsx), [src/pages/Admin/DeliveryAssignment.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.jsx), [src/pages/Admin/Discounts.jsx](../frontend/web/src/pages/Admin/Discounts.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Support.jsx](../frontend/web/src/pages/Admin/Support.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)
- **Conditional branches, validation and state transitions** `String(status &#124;&#124; '').toLowerCase() === 'delivery_partner_rejected'` (L66)
- **Responsive, focus and motion classes** `sm:px-2.5`
- **Colocated and directly importing tests** [src/pages/Admin/DeliveryAssignment.hardening.test.jsx](../frontend/web/src/pages/Admin/DeliveryAssignment.hardening.test.jsx)

### src/components/admin/SupplierAllocationSummary.jsx

- **Source and status** [src/components/admin/SupplierAllocationSummary.jsx:1](../frontend/web/src/components/admin/SupplierAllocationSummary.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SupplierAllocationSummary` · `SupplierAllocationSummary({ orderId })` (L5)
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`Link`, `useLocation`), [src/services/supplierAllocationService.js](../frontend/web/src/services/supplierAllocationService.js) (`allocationService`)
- **Consumers** [src/components/admin/AdminOrderManagement.jsx](../frontend/web/src/components/admin/AdminOrderManagement.jsx), [src/components/admin/ProcurementPanel.jsx](../frontend/web/src/components/admin/ProcurementPanel.jsx)
- **State and refs with defaults** `[data, setData] → useState(null)` (L7), `[error, setError] → useState('')` (L8)
- **Hooks and contexts** `useLocation`, `useState`, `useEffect`
- **Effects and dependency arrays** `setData, setError, catch, then, allocationService.getForOrder → [orderId]` (L10)
- **Rendered headings and control labels** `Supplier Allocation` (L30), `Manage Allocation` (L31)
- **UI structure, form fields and accessibility attributes** `h4` (L30), `Link → to=ˋ${allocationPath}?orderId=${encodeURIComponent(orderId)}ˋ` (L31)
- **Event handlers, callbacks and links** `Link.to → ˋ${allocationPath}?orderId=${encodeURIComponent(orderId)}ˋ` (L31)
- **Conditional branches, validation and state transitions** `isSuperAdmin` (L21), `error` (L22), `!data` (L23), `Array.isArray(data.items)` (L25), `Array.isArray(data.requests)` (L26), `requests.length > 0 &&` (L34), `requests[0].status &#124;&#124;` (L34)
- **Direct service bindings** `allocationService.getForOrder` (L14)

### src/components/common/ConfirmDialog.jsx

- **Source and status** [src/components/common/ConfirmDialog.jsx:1](../frontend/web/src/components/common/ConfirmDialog.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default ConfirmDialog` · `ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', loading = false, confirmVariant = 'danger', })` (L5), `handleEscape(event)` (L21)
- **Imports** `react` (`React`, `useEffect`), `react-icons/fi` (`FiLoader`), [src/hooks/useFocusTrap.js](../frontend/web/src/hooks/useFocusTrap.js) (`useFocusTrap`)
- **Consumers** [src/components/common/ConfirmDialog.test.jsx](../frontend/web/src/components/common/ConfirmDialog.test.jsx), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx), [tests/integration/auth-logout-flow.integration.test.jsx](../frontend/web/tests/integration/auth-logout-flow.integration.test.jsx)
- **Hooks and contexts** `useFocusTrap`, `useEffect`
- **Effects and dependency arrays** `onClose, document.addEventListener, document.removeEventListener → [isOpen, loading, onClose]` (L18)
- **UI structure, form fields and accessibility attributes** `h2 → id="confirm-dialog-title"` (L65), `button → type="button" onClick=onClose disabled=loading` (L74), `button → type="button" onClick=onConfirm disabled=loading aria-busy=loading` (L82), `FiLoader → size=16 aria-hidden="true"` (L89)
- **Event handlers, callbacks and links** `div.onClick → loading ? undefined : onClose` (L49), `div.onClick → (event) => event.stopPropagation()` (L55), `button.onClick → onClose` (L74), `button.onClick → onConfirm` (L82)
- **Conditional branches, validation and state transitions** `!isOpen` (L19), `event.key === 'Escape' && !loading` (L22), `!isOpen` (L37), `confirmVariant === 'danger'` (L40), `loading` (L51), `loading &&` (L89)
- **Responsive, focus and motion classes** `sm:items-center`, `sm:p-6"`, `sm:flex-row`, `sm:justify-end`, `sm:gap-3`, `sm:px-6`, `sm:pb-6"`, `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`, `focus:ring-offset-2`
- **Colocated and directly importing tests** [src/components/common/ConfirmDialog.test.jsx](../frontend/web/src/components/common/ConfirmDialog.test.jsx), [tests/integration/auth-logout-flow.integration.test.jsx](../frontend/web/tests/integration/auth-logout-flow.integration.test.jsx)

### src/components/common/ErrorBoundary.jsx

- **Source and status** [src/components/common/ErrorBoundary.jsx:1](../frontend/web/src/components/common/ErrorBoundary.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default ErrorBoundary`
- **Imports** `react` (`React`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Rendered headings and control labels** `Something went wrong` (L22), `Try Again` (L29)
- **UI structure, form fields and accessibility attributes** `h2` (L22), `button → type="button" onClick=() => this.setState({ hasError: false, error: null })` (L25), `a → href="/"` (L32)
- **Event handlers, callbacks and links** `button.onClick → () => this.setState({ hasError: false, error: null })` (L25), `a.href → "/"` (L32)
- **Conditional branches, validation and state transitions** `this.state.hasError` (L18)
- **Responsive, focus and motion classes** `sm:p-8"`, `sm:flex-row`

### src/components/common/ImageUpload.jsx

- **Source and status** [src/components/common/ImageUpload.jsx:1](../frontend/web/src/components/common/ImageUpload.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default ImageUpload` · `ImageUpload({ label = 'Image', value = null, previewUrl = '', onChange, onClear, onUploaded, uploadFolder = 'mokshith/products', autoUpload = true, disabled = false, required = false, error = null, })` (L14), `revokeLocalPreview()` (L64), `handleFileSelect(event)` (L72), `handleClear()` (L126)
- **Imports** `react` (`React`, `useEffect`, `useRef`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiUpload`, `FiX`, `FiImage`, `FiLoader`), [src/services/uploadService.js](../frontend/web/src/services/uploadService.js) (`uploadService`), [src/utils/bankTransferUtils.js](../frontend/web/src/utils/bankTransferUtils.js) (`resolveUploadUrl`)
- **Consumers** [src/components/common/ImageUpload.test.jsx](../frontend/web/src/components/common/ImageUpload.test.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx)
- **State and refs with defaults** `inputRef → useRef(null)` (L27), `objectUrlRef → useRef(null)` (L28), `[localPreview, setLocalPreview] → useState('')` (L29), `[uploadedUrl, setUploadedUrl] → useState('')` (L30), `[removedExisting, setRemovedExisting] → useState(false)` (L31), `[validationError, setValidationError] → useState('')` (L32), `[uploading, setUploading] → useState(false)` (L33), `[uploadError, setUploadError] → useState('')` (L34)
- **Hooks and contexts** `useRef`, `useState`, `useEffect`
- **Effects and dependency arrays** `setLocalPreview, setUploadedUrl, setRemovedExisting, setValidationError, setUploadError, setUploading, URL.revokeObjectURL → [previewUrl]` (L36), `URL.revokeObjectURL → []` (L52)
- **UI structure, form fields and accessibility attributes** `label` (L143), `img → alt=hasPersistedImage ? label : ˋSelected ${label}ˋ` (L151), `FiLoader → size=22 aria-label="Uploading"` (L158), `button → type="button" onClick=handleClear aria-label="Remove image"` (L162), `FiX → size=14` (L168), `FiImage → size=28` (L177), `input → type="file" onChange=handleFileSelect disabled=disabled &#124;&#124; uploading id=ˋimage-upload-${label.replace(/\s+/g, '-').toLowerCase()}ˋ` (L182), `label → htmlFor=ˋimage-upload-${label.replace(/\s+/g, '-').toLowerCase()}ˋ` (L191), `FiUpload → size=16` (L197)
- **Event handlers, callbacks and links** `button.onClick → handleClear` (L162), `input.onChange → handleFileSelect` (L182)
- **Conditional branches, validation and state transitions** `inputRef.current` (L43), `objectUrlRef.current` (L46), `objectUrlRef.current` (L54), `!removedExisting` (L61), `objectUrlRef.current` (L65), `!file` (L77), `!ACCEPTED_TYPES.includes(file.type)` (L79), `file.size > MAX_SIZE_MB * 1024 * 1024` (L84), `!autoUpload` (L98), `!url` (L106), `err?.message && err.message !== userMessage` (L119), `inputRef.current` (L133), `required &&` (L145), `displayUrl` (L149), `hasPersistedImage` (L153), `uploading &&` (L156), `!disabled && !uploading &&` (L161), `uploading` (L172), `hasPersistedImage` (L172), `disabled &#124;&#124;` (L187), `disabled &#124;&#124; uploading` (L194), `displayUrl` (L198), `validationError &#124;&#124; uploadError &#124;&#124; error &&` (L203), `validationError &#124;&#124; uploadError &#124;&#124;` (L204)
- **Responsive, focus and motion classes** `sm:mb-2"`, `animate-spin"`
- **Direct service bindings** `uploadService.uploadImage` (L104)
- **Colocated and directly importing tests** [src/components/common/ImageUpload.test.jsx](../frontend/web/src/components/common/ImageUpload.test.jsx)

### src/components/common/MaintenanceBanner.jsx

- **Source and status** [src/components/common/MaintenanceBanner.jsx:1](../frontend/web/src/components/common/MaintenanceBanner.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default MaintenanceBanner` · `MaintenanceBanner()` (L5)
- **Imports** `react` (`React`), `react-icons/fi` (`FiAlertTriangle`), [src/context/MaintenanceContext.jsx](../frontend/web/src/context/MaintenanceContext.jsx) (`useMaintenanceMode`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx)
- **Hooks and contexts** `useMaintenanceMode`
- **UI structure, form fields and accessibility attributes** `FiAlertTriangle` (L15)
- **Conditional branches, validation and state transitions** `loading &#124;&#124; !maintenanceMode` (L8), `maintenanceMessage &#124;&#124;` (L19)

### src/components/common/PasswordInput.jsx

- **Source and status** [src/components/common/PasswordInput.jsx:1](../frontend/web/src/components/common/PasswordInput.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default PasswordInput` · `PasswordInput({ name, value, onChange, placeholder, className = '', id, required, autoFocus, ...rest })` (L6), `toggle()` (L19)
- **Imports** `react` (`useState`), `lucide-react` (`Eye`, `EyeOff`)
- **Consumers** [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/ResetPassword.jsx](../frontend/web/src/pages/Auth/ResetPassword.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx)
- **State and refs with defaults** `[visible, setVisible] → useState(false)` (L17)
- **Hooks and contexts** `useState`
- **UI structure, form fields and accessibility attributes** `input → id=id name=name type=visible ? 'text' : 'password' onChange=onChange placeholder=placeholder required=required` (L23), `button → type="button" onClick=toggle aria-label=visible ? 'Hide password' : 'Show password'` (L36), `EyeOff → size=18` (L43), `Eye → size=18` (L43)
- **Event handlers, callbacks and links** `input.onChange → onChange` (L23), `button.onClick → toggle` (L36)
- **Conditional branches, validation and state transitions** `visible` (L26), `visible` (L39), `visible` (L40), `visible` (L43)
- **Responsive, focus and motion classes** `focus:outline-none"`

### src/components/common/PortalSidebar.jsx

- **Source and status** [src/components/common/PortalSidebar.jsx:1](../frontend/web/src/components/common/PortalSidebar.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default PortalSidebar` · `PortalSidebar({ id = 'portal-sidebar', menuItems, brandSubtitle, sidebarOpen, mobileMenuOpen, onMobileClose, onLogoutClick, isActive, })` (L5), `handleChange(event)` (L22)
- **Imports** `react` (`React`, `useEffect`, `useState`, `useRef`), `react-router-dom` (`Link`), `react-icons/fi` (`FiLogOut`)
- **Consumers** [src/components/common/PortalSidebar.test.jsx](../frontend/web/src/components/common/PortalSidebar.test.jsx), [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx), [src/layouts/DeliveryLayout.jsx](../frontend/web/src/layouts/DeliveryLayout.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx), [src/layouts/SupplierDashboardLayout.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx)
- **State and refs with defaults** `[isDesktop, setIsDesktop] → useState(() => typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true )` (L15), `firstMenuLinkRef → useRef(null)` (L18)
- **Hooks and contexts** `useState`, `useRef`, `useEffect`
- **Effects and dependency arrays** `window.matchMedia, setIsDesktop, mediaQuery.addEventListener, mediaQuery.removeEventListener → []` (L20), `setTimeout, firstMenuLinkRef.current.focus → [mobileMenuOpen]` (L27)
- **Rendered headings and control labels** `Mokshith B2B` (L70)
- **UI structure, form fields and accessibility attributes** `aside → id=id aria-label="Main navigation"` (L50), `h1` (L70), `nav` (L77), `Link → to=item.path ref=idx === 0 ? firstMenuLinkRef : undefined onClick=onMobileClose` (L79), `button → type="button" onClick=onLogoutClick` (L97), `FiLogOut → size=20 aria-hidden="true"` (L102)
- **Event handlers, callbacks and links** `div.onClick → onMobileClose` (L42), `Link.to → item.path` (L79), `Link.onClick → onMobileClose` (L79), `button.onClick → onLogoutClick` (L97)
- **Conditional branches, validation and state transitions** `typeof window !== 'undefined'` (L16), `mobileMenuOpen` (L28), `mobileMenuOpen` (L44), `isHiddenFromAssistiveTech` (L53), `mobileMenuOpen` (L58), `sidebarOpen` (L60), `isHiddenFromAssistiveTech` (L61), `showLabels &&` (L68), `idx === 0` (L82), `isActive(item.path)` (L84), `showLabels &&` (L91), `showLabels &&` (L103)
- **Responsive, focus and motion classes** `duration-300`, `lg:translate-x-0`, `lg:max-w-none'}`, `sm:p-6`
- **Colocated and directly importing tests** [src/components/common/PortalSidebar.test.jsx](../frontend/web/src/components/common/PortalSidebar.test.jsx)

### src/components/common/TableResponsive.jsx

- **Source and status** [src/components/common/TableResponsive.jsx:1](../frontend/web/src/components/common/TableResponsive.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default TableResponsive` · `TableResponsive({ children, className = '' })` (L3)
- **Imports** `react` (`React`)
- **Consumers** [src/components/superadmin/DataTable.jsx](../frontend/web/src/components/superadmin/DataTable.jsx), [src/pages/Admin/Analytics.jsx](../frontend/web/src/pages/Admin/Analytics.jsx), [src/pages/Admin/Categories.jsx](../frontend/web/src/pages/Admin/Categories.jsx), [src/pages/Admin/Inventory.jsx](../frontend/web/src/pages/Admin/Inventory.jsx), [src/pages/Admin/Products.jsx](../frontend/web/src/pages/Admin/Products.jsx), [src/pages/Admin/Vendors.jsx](../frontend/web/src/pages/Admin/Vendors.jsx)

### src/components/delivery/AnalyticsCard.jsx

- **Source and status** [src/components/delivery/AnalyticsCard.jsx:1](../frontend/web/src/components/delivery/AnalyticsCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default AnalyticsCard`, `MemoizedAnalyticsCard` · `AnalyticsCard({ title, value, icon, trend, color = 'blue' })` (L3)
- **Imports** `react` (`React`)
- **Conditional branches, validation and state transitions** `trend &&` (L40)

### src/components/delivery/DeliveryCard.jsx

- **Source and status** [src/components/delivery/DeliveryCard.jsx:1](../frontend/web/src/components/delivery/DeliveryCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `money(value)` (L6), `DeliveryCard({ order })` (L8)
- **Imports** `react` (`React`), `react-router-dom` (`Link`), `react-icons/fi` (`FiArrowRight`, `FiClock`, `FiMapPin`, `FiPackage`), [src/components/delivery/StatusBadge.jsx](../frontend/web/src/components/delivery/StatusBadge.jsx) (`StatusBadge`)
- **Consumers** [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx)
- **Rendered headings and control labels** `View details` (L19)
- **UI structure, form fields and accessibility attributes** `h3` (L11), `StatusBadge → status=order.status` (L12), `FiMapPin → size=15` (L15), `FiMapPin → size=15` (L16), `FiPackage` (L18), `FiClock` (L18), `Link → to=ˋ/delivery/order-details/${order.id}ˋ` (L19), `FiArrowRight` (L19)
- **Event handlers, callbacks and links** `Link.to → ˋ/delivery/order-details/${order.id}ˋ` (L19)
- **Conditional branches, validation and state transitions** `value == null` (L6), `order.orderRef &#124;&#124;` (L11), `order.customerName &#124;&#124;` (L11), `order.pickupLocation &#124;&#124;` (L15), `order.deliveryLocation &#124;&#124;` (L16), `order.itemsCount &#124;&#124;` (L18), `order.distanceKm == null` (L18)
- **Responsive, focus and motion classes** `sm:p-5"`, `sm:flex-row`, `sm:items-start"`, `sm:text-lg"`, `sm:items-center"`

### src/components/delivery/DeliveryOfferCard.jsx

- **Source and status** [src/components/delivery/DeliveryOfferCard.jsx:1](../frontend/web/src/components/delivery/DeliveryOfferCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default DeliveryOfferCard` · `DeliveryOfferCard({ offer, actionLoading, onAccept, onReject })` (L6), `submitReject()` (L15), `submitAccept()` (L16)
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiCheck`, `FiMapPin`, `FiX`)
- **Consumers** [src/components/delivery/DeliveryOfferCard.test.jsx](../frontend/web/src/components/delivery/DeliveryOfferCard.test.jsx), [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx), [src/pages/DeliveryPartner/Dashboard.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.jsx)
- **State and refs with defaults** `[showReject, setShowReject] → useState(false)` (L7), `[rejectionCode, setRejectionCode] → useState('AMOUNT_TOO_LOW')` (L8), `[reason, setReason] → useState('')` (L9), `[actionError, setActionError] → useState('')` (L10)
- **Hooks and contexts** `useState`
- **Rendered headings and control labels** `Order #` (L19), `Reject` (L23), `Why are you rejecting?` (L24), `Cancel` (L24)
- **UI structure, form fields and accessibility attributes** `h3` (L19), `FiMapPin` (L21), `button → type="button" onClick=submitAccept disabled=actionLoading` (L23), `FiCheck` (L23), `button → type="button" onClick=() => setShowReject(true) disabled=actionLoading` (L23), `FiX` (L23), `label → htmlFor=ˋreject-code-${offer.offerId &#124;&#124; offer._id}ˋ` (L24), `select → id=ˋreject-code-${offer.offerId &#124;&#124; offer._id}ˋ onChange=(event) => setRejectionCode(event.target.value)` (L24), `textarea → onChange=(event) => setReason(event.target.value) maxLength=500 placeholder="Add a short explanation"` (L24), `button → type="button" onClick=() => setShowReject(false) disabled=actionLoading` (L24), `button → type="button" onClick=submitReject disabled=actionLoading &#124;&#124; (rejectionCode === 'OTHER' && !reason.trim())` (L24)
- **Event handlers, callbacks and links** `button.onClick → submitAccept` (L23), `button.onClick → () => setShowReject(true)` (L23), `select.onChange → (event) => setRejectionCode(event.target.value)` (L24), `textarea.onChange → (event) => setReason(event.target.value)` (L24), `button.onClick → () => setShowReject(false)` (L24), `button.onClick → submitReject` (L24)
- **Conditional branches, validation and state transitions** `offer.orderId && typeof offer.orderId === 'object'` (L11), `offer.expiresAt` (L13), `offer.status &#124;&#124;` (L19), `offer.deliveryAmount == null` (L20), `distance == null` (L20), `order.totalAmount == null` (L20), `order.paymentStatus &#124;&#124; order.paymentMethod &#124;&#124;` (L20), `order.address?.addressLine &#124;&#124; order.shippingAddress?.addressLine &#124;&#124;` (L21), `order.address?.city &#124;&#124; order.shippingAddress?.city &#124;&#124;` (L21), `isActive` (L22), `isActive && !showReject` (L23), `actionLoading` (L23), `showReject` (L24), `rejectionCode === 'OTHER'` (L24), `actionLoading &#124;&#124;` (L24), `actionLoading` (L24), `actionError` (L25)
- **Responsive, focus and motion classes** `sm:p-5"`, `sm:flex-row"`
- **Colocated and directly importing tests** [src/components/delivery/DeliveryOfferCard.test.jsx](../frontend/web/src/components/delivery/DeliveryOfferCard.test.jsx)

### src/components/delivery/EarningsCard.jsx

- **Source and status** [src/components/delivery/EarningsCard.jsx:1](../frontend/web/src/components/delivery/EarningsCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `EarningsCard({ title, amount, change, icon, period })` (L4)
- **Imports** `react` (`React`), `react-icons/fi` (`FiTrendingUp`, `FiTrendingDown`)
- **UI structure, form fields and accessibility attributes** `FiTrendingUp` (L17), `FiTrendingDown` (L17)
- **Conditional branches, validation and state transitions** `change !== undefined &&` (L13), `isPositive` (L15), `isPositive` (L17), `period &&` (L24)
- **Responsive, focus and motion classes** `sm:p-6`, `sm:mb-4"`, `sm:p-3`, `sm:text-sm`, `sm:text-2xl`

### src/components/delivery/FilterPanel.jsx

- **Source and status** [src/components/delivery/FilterPanel.jsx:1](../frontend/web/src/components/delivery/FilterPanel.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default FilterPanel` · `FilterPanel({ filters, onFilterChange, onClear })` (L4), `handleFilterChange(key, value)` (L7)
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiFilter`, `FiX`)
- **Consumers** [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx)
- **State and refs with defaults** `[isExpanded, setIsExpanded] → useState(false)` (L5)
- **Hooks and contexts** `useState`
- **Rendered headings and control labels** `Filters` (L18), `Status` (L32), `All Status` (L38), `Assigned` (L39), `Accepted` (L40), `Picked Up` (L41), `Out For Delivery` (L42), `Delivered` (L43), `Failed` (L44), `Priority` (L50), `All Priority` (L56), `High` (L57), `Medium` (L58), `Low` (L59), `Date` (L65), `Clear All Filters` (L79)
- **UI structure, form fields and accessibility attributes** `FiFilter` (L17), `h3` (L18), `button → onClick=() => setIsExpanded(!isExpanded)` (L20), `label` (L32), `select → onChange=(e) => handleFilterChange('status', e.target.value)` (L33), `label` (L50), `select → onChange=(e) => handleFilterChange('priority', e.target.value)` (L51), `label` (L65), `input → type="date" onChange=(e) => handleFilterChange('date', e.target.value)` (L66), `button → onClick=onClear` (L75), `FiX` (L79)
- **Event handlers, callbacks and links** `button.onClick → () => setIsExpanded(!isExpanded)` (L20), `select.onChange → (e) => handleFilterChange('status', e.target.value)` (L33), `select.onChange → (e) => handleFilterChange('priority', e.target.value)` (L51), `input.onChange → (e) => handleFilterChange('date', e.target.value)` (L66), `button.onClick → onClear` (L75)
- **Conditional branches, validation and state transitions** `onFilterChange` (L8), `isExpanded` (L24), `isExpanded &&` (L28), `filters?.status &#124;&#124;` (L34), `filters?.priority &#124;&#124;` (L52), `filters?.date &#124;&#124;` (L68)
- **Responsive, focus and motion classes** `sm:p-4"`, `sm:mb-4"`, `sm:text-sm`, `sm:space-y-4"`, `sm:mb-2"`, `sm:px-4`, `sm:h-12`, `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`, `sm:text-sm"`, `sm:gap-2`, `sm:px-6`

### src/components/delivery/MetricCard.jsx

- **Source and status** [src/components/delivery/MetricCard.jsx:1](../frontend/web/src/components/delivery/MetricCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `MetricCard({ title, value, icon, change, color = 'blue', to, ariaLabel })` (L4)
- **Imports** `react` (`React`), `react-router-dom` (`Link`)
- **UI structure, form fields and accessibility attributes** `Link → to=to aria-label=ariaLabel &#124;&#124; ˋView ${title}ˋ` (L62)
- **Event handlers, callbacks and links** `Link.to → to` (L62)
- **Conditional branches, validation and state transitions** `to` (L40), `change &&` (L49), `to` (L60), `ariaLabel &#124;&#124;` (L62)
- **Responsive, focus and motion classes** `sm:mb-4"`, `sm:p-3`, `sm:text-sm`, `sm:text-2xl`

### src/components/delivery/NotificationDrawer.jsx

- **Source and status** [src/components/delivery/NotificationDrawer.jsx:1](../frontend/web/src/components/delivery/NotificationDrawer.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default NotificationDrawer` · `NotificationDrawer({ isOpen, onClose, notifications, onMarkAsRead, onMarkAllAsRead })` (L4), `handleKeyDown(event)` (L7), `getNotificationIcon(type)` (L12)
- **Imports** `react` (`React`, `useEffect`), `react-icons/fi` (`FiBell`, `FiX`, `FiCheck`, `FiTruck`, `FiDollarSign`, `FiAward`, `FiMapPin`, `FiAlertCircle`)
- **Consumers** [src/layouts/DeliveryLayout.jsx](../frontend/web/src/layouts/DeliveryLayout.jsx)
- **Hooks and contexts** `useEffect`
- **Effects and dependency arrays** `onClose, document.addEventListener, document.removeEventListener → [isOpen, onClose]` (L5)
- **Rendered headings and control labels** `Notifications` (L49), `Mark all as read` (L110)
- **UI structure, form fields and accessibility attributes** `FiTruck → size=16` (L15), `FiCheck → size=16` (L17), `FiDollarSign → size=16` (L19), `FiAward → size=16` (L21), `FiMapPin → size=16` (L23), `FiAlertCircle → size=16` (L25), `FiBell → size=16` (L27), `FiBell` (L48), `h2 → id="delivery-notifications-title"` (L49), `button → onClick=onClose aria-label="Close notifications"` (L51), `FiX` (L56), `FiBell` (L64), `button → type="button" onClick=() => !notification.read && onMarkAsRead?.(notification.id)` (L70), `button → type="button" onClick=() => onMarkAllAsRead?.() disabled=!notifications.some((notification) => !notification.read)` (L105)
- **Event handlers, callbacks and links** `div.onClick → onClose` (L36), `button.onClick → onClose` (L51), `button.onClick → () => !notification.read && onMarkAsRead?.(notification.id)` (L70), `button.onClick → () => onMarkAllAsRead?.()` (L105)
- **Conditional branches, validation and state transitions** `!isOpen` (L6), `event.key === 'Escape'` (L7), `!isOpen` (L31), `notifications.length === 0` (L62), `!notification.read` (L75), `!notification.read &&` (L87)
- **Responsive, focus and motion classes** `sm:max-w-md`, `sm:p-6`, `sm:gap-3"`, `sm:text-xl`, `sm:mb-4`, `sm:text-base"`, `sm:p-4`, `sm:text-sm"`, `sm:mt-2"`, `sm:text-sm`, `sm:mb-2"`, `sm:h-12`

### src/components/delivery/OrderDetailsCard.jsx

- **Source and status** [src/components/delivery/OrderDetailsCard.jsx:1](../frontend/web/src/components/delivery/OrderDetailsCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `OrderDetailsCard({ order })` (L4)
- **Imports** `react` (`React`), `react-icons/fi` (`FiPackage`, `FiMapPin`, `FiUser`, `FiPhone`, `FiDollarSign`, `FiClock`)
- **Consumers** [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx)
- **Rendered headings and control labels** `Order Information` (L10), `Vendor Information` (L36), `Delivery Information` (L54), `Time Information` (L87), `Products` (L110)
- **UI structure, form fields and accessibility attributes** `h3` (L9), `FiPackage` (L10), `h3` (L35), `FiUser` (L36), `h3` (L53), `FiMapPin` (L54), `FiPhone` (L70), `h3` (L86), `FiClock` (L87), `h3` (L109), `FiPackage` (L110)
- **Conditional branches, validation and state transitions** `order?.specialInstructions &&` (L75), `order?.products && order.products.length > 0 &&` (L107)
- **Responsive, focus and motion classes** `sm:p-6`, `sm:space-y-6"`, `sm:text-sm`, `sm:mb-4`, `sm:gap-4"`, `sm:pt-4`, `sm:space-y-3"`, `sm:p-3`

### src/components/delivery/PerformanceCard.jsx

- **Source and status** [src/components/delivery/PerformanceCard.jsx:1](../frontend/web/src/components/delivery/PerformanceCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `PerformanceCard({ title, value, icon, subtitle, color = 'blue' })` (L3)
- **Imports** `react` (`React`)
- **Consumers** [src/pages/DeliveryPartner/Performance.jsx](../frontend/web/src/pages/DeliveryPartner/Performance.jsx)
- **Conditional branches, validation and state transitions** `subtitle &&` (L40)
- **Responsive, focus and motion classes** `sm:p-6`, `sm:gap-4`, `sm:mb-4"`, `sm:p-3`, `sm:text-sm`, `sm:text-2xl`

### src/components/delivery/ProfileCard.jsx

- **Source and status** [src/components/delivery/ProfileCard.jsx:1](../frontend/web/src/components/delivery/ProfileCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default ProfileCard` · `ProfileCard({ profile, onEdit })` (L4)
- **Imports** `react` (`React`), `react-icons/fi` (`FiUser`, `FiPhone`, `FiMail`, `FiMapPin`, `FiCalendar`, `FiShield`, `FiTruck`)
- **Consumers** [src/pages/DeliveryPartner/Profile.jsx](../frontend/web/src/pages/DeliveryPartner/Profile.jsx)
- **Rendered headings and control labels** `Personal Information` (L25), `Vehicle Information` (L47), `Area Information` (L69), `Account Status` (L83), `Edit Profile` (L102)
- **UI structure, form fields and accessibility attributes** `img → alt=ˋ${profile.name &#124;&#124; 'Delivery partner'} profileˋ` (L11), `h2` (L14), `h3` (L24), `FiUser` (L25), `FiPhone` (L30), `FiMail` (L34), `FiCalendar` (L38), `h3` (L46), `FiTruck` (L47), `h3` (L68), `FiMapPin` (L69), `h3` (L82), `FiShield` (L83), `button → onClick=onEdit` (L99)
- **Event handlers, callbacks and links** `button.onClick → onEdit` (L99)
- **Conditional branches, validation and state transitions** `profile?.profileImage` (L11), `profile?.accountStatus === 'active'` (L88), `onEdit &&` (L98)
- **Responsive, focus and motion classes** `sm:p-6`, `sm:gap-4"`, `sm:w-20`, `sm:h-20`, `sm:text-2xl`, `sm:text-sm`, `sm:space-y-4"`, `sm:mb-3`, `sm:space-y-3"`, `sm:gap-3`, `sm:text-sm"`, `sm:pt-4`, `sm:px-3`, `sm:mt-4`, `sm:px-6`, `sm:h-12`

### src/components/delivery/SearchBar.jsx

- **Source and status** [src/components/delivery/SearchBar.jsx:1](../frontend/web/src/components/delivery/SearchBar.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SearchBar` · `SearchBar({ placeholder, onSearch, className = '' })` (L4), `handleSearch(value)` (L7), `handleClear()` (L14)
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiSearch`, `FiX`)
- **Consumers** [src/pages/DeliveryPartner/AssignedOrders.jsx](../frontend/web/src/pages/DeliveryPartner/AssignedOrders.jsx)
- **State and refs with defaults** `[searchTerm, setSearchTerm] → useState('')` (L5)
- **Hooks and contexts** `useState`
- **UI structure, form fields and accessibility attributes** `FiSearch` (L23), `input → type="text" placeholder=placeholder &#124;&#124; 'Search...' onChange=(e) => handleSearch(e.target.value)` (L24), `button → type="button" onClick=handleClear aria-label="Clear search"` (L32), `FiX` (L38)
- **Event handlers, callbacks and links** `input.onChange → (e) => handleSearch(e.target.value)` (L24), `button.onClick → handleClear` (L32)
- **Conditional branches, validation and state transitions** `onSearch` (L9), `onSearch` (L16), `placeholder &#124;&#124;` (L26), `searchTerm &&` (L31)
- **Responsive, focus and motion classes** `sm:left-4`, `sm:pl-10`, `sm:pr-10`, `sm:h-12`, `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`, `focus:border-transparent`, `sm:right-4`

### src/components/delivery/StatusBadge.jsx

- **Source and status** [src/components/delivery/StatusBadge.jsx:1](../frontend/web/src/components/delivery/StatusBadge.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default StatusBadge` · `StatusBadge({ status })` (L3), `getStatusConfig(status)` (L4)
- **Imports** `react` (`React`)
- **Consumers** [src/components/delivery/DeliveryCard.jsx](../frontend/web/src/components/delivery/DeliveryCard.jsx), [src/pages/DeliveryPartner/Dashboard.jsx](../frontend/web/src/pages/DeliveryPartner/Dashboard.jsx), [src/pages/DeliveryPartner/History.jsx](../frontend/web/src/pages/DeliveryPartner/History.jsx), [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx)

### src/components/delivery/TimelineTracker.jsx

- **Source and status** [src/components/delivery/TimelineTracker.jsx:1](../frontend/web/src/components/delivery/TimelineTracker.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default TimelineTracker` · `TimelineTracker({ currentStatus, isCod = false, paymentPaid = false })` (L4)
- **Imports** `react` (`React`), `react-icons/fi` (`FiCheck`, `FiClock`, `FiPackage`, `FiTruck`, `FiCheckCircle`, `FiCreditCard`)
- **Consumers** [src/pages/DeliveryPartner/OrderDetails.jsx](../frontend/web/src/pages/DeliveryPartner/OrderDetails.jsx)
- **Rendered headings and control labels** `Delivery Timeline` (L24)
- **UI structure, form fields and accessibility attributes** `h3` (L24), `Icon → size=16` (L51)
- **Conditional branches, validation and state transitions** `isCod` (L10), `isCod && paymentPaid && normalizedStatus === 'out_for_delivery'` (L18), `showCompleted` (L44), `isCurrent` (L46), `showCompleted &#124;&#124; isCurrent` (L51), `showCompleted &#124;&#124; isCurrent` (L57), `isCurrent && !showCompleted &&` (L62), `showCompleted &&` (L65)
- **Responsive, focus and motion classes** `sm:p-6"`, `sm:text-base`, `sm:mb-6"`, `sm:left-6`, `sm:space-y-6"`, `sm:gap-4"`, `sm:w-12`, `sm:h-12`, `sm:pt-2"`, `sm:text-sm`

### src/components/sections/BusinessFeatures.jsx

- **Source and status** [src/components/sections/BusinessFeatures.jsx:1](../frontend/web/src/components/sections/BusinessFeatures.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default BusinessFeatures` · `BusinessFeatures()` (L4)
- **Imports** `react` (`React`), `lucide-react` (`ShoppingBag`, `CreditCard`, `Truck`, `Receipt`, `Activity`, `ShieldCheck`)
- **Consumers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Rendered headings and control labels** `Everything You Need to Scale` (L48)
- **UI structure, form fields and accessibility attributes** `ShoppingBag` (L7), `CreditCard` (L13), `Truck` (L19), `Receipt` (L25), `Activity` (L31), `ShieldCheck` (L37), `section` (L45), `h2` (L48), `h3` (L61)

### src/components/sections/MobileAppPromotion.jsx

- **Source and status** [src/components/sections/MobileAppPromotion.jsx:1](../frontend/web/src/components/sections/MobileAppPromotion.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `MobileAppPromotion()` (L3)
- **Imports** `react` (`React`, `memo`)
- **Consumers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Rendered headings and control labels** `Manage Your Business On The Go` (L34)
- **UI structure, form fields and accessibility attributes** `section` (L5), `h2` (L34), `a → href="#" aria-label="Get it on Google Play"` (L66), `img → alt="Get it on Google Play" loading="lazy"` (L67), `a → href="#" aria-label="Download on the App Store"` (L76), `img → alt="Download on the App Store" loading="lazy"` (L77)
- **Event handlers, callbacks and links** `a.href → "#"` (L66), `a.href → "#"` (L76)

### src/components/sections/ProductCategories.jsx

- **Source and status** [src/components/sections/ProductCategories.jsx:1](../frontend/web/src/components/sections/ProductCategories.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default ProductCategories` · `ProductCategories()` (L8)
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`Link`), `lucide-react` (`ArrowRight`, `LayoutGrid`), [src/services/categoryService.js](../frontend/web/src/services/categoryService.js) (`categoryService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`, `unwrapApiList`), [src/utils/categoryMapper.js](../frontend/web/src/utils/categoryMapper.js) (`mapBackendCategories`)
- **Consumers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **State and refs with defaults** `[categories, setCategories] → useState([])` (L9), `[loading, setLoading] → useState(true)` (L10)
- **Hooks and contexts** `useState`, `useEffect`
- **Effects and dependency arrays** `finally, catch, then, categoryService.getCategories, unwrapApiList, unwrapApiData, filter, mapBackendCategories, setCategories, mapped.slice, setLoading → []` (L12)
- **Rendered headings and control labels** `Product Categories` (L38), `Register your business` (L88)
- **UI structure, form fields and accessibility attributes** `section` (L35), `h2` (L38), `Link → to="/register"` (L55), `img → alt=category.name loading="lazy"` (L62), `LayoutGrid → size=28` (L65), `h3` (L70), `ArrowRight → size=14` (L75), `LayoutGrid → size=40 aria-hidden="true"` (L83), `Link → to="/register"` (L88), `ArrowRight → size=14` (L89)
- **Event handlers, callbacks and links** `Link.to → "/register"` (L55), `Link.to → "/register"` (L88)
- **Conditional branches, validation and state transitions** `mounted` (L20), `mounted` (L23), `mounted` (L26), `loading` (L42), `categories.length > 0` (L52), `category.image` (L61), `category.description &#124;&#124;` (L72)
- **Direct service bindings** `categoryService.getCategories` (L15)

### src/components/sections/SocialProof.jsx

- **Source and status** [src/components/sections/SocialProof.jsx:1](../frontend/web/src/components/sections/SocialProof.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SocialProof` · `SocialProof()` (L4)
- **Imports** `react` (`React`), `lucide-react` (`Building2`, `ShoppingCart`, `Package`, `Users`)
- **Consumers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **Rendered headings and control labels** `Built for B2B Commerce` (L16)
- **UI structure, form fields and accessibility attributes** `section` (L13), `h2` (L16), `Icon → size=24` (L25), `h3` (L27)

### src/components/sections/WholesaleDeals.jsx

- **Source and status** [src/components/sections/WholesaleDeals.jsx:1](../frontend/web/src/components/sections/WholesaleDeals.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default WholesaleDeals` · `WholesaleDeals()` (L8)
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-router-dom` (`Link`), `lucide-react` (`ArrowRight`, `Package`), [src/services/productService.js](../frontend/web/src/services/productService.js) (`productService`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`unwrapApiData`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`mapBackendProducts`)
- **Consumers** [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx)
- **State and refs with defaults** `[products, setProducts] → useState([])` (L9), `[loading, setLoading] → useState(true)` (L10)
- **Hooks and contexts** `useState`, `useEffect`
- **Effects and dependency arrays** `finally, catch, then, productService.getAllProducts, unwrapApiData, Array.isArray, setProducts, slice, mapBackendProducts, setLoading → []` (L12)
- **Rendered headings and control labels** `Wholesale Deals` (L38), `Register to Order` (L85), `Register to get started` (L99)
- **UI structure, form fields and accessibility attributes** `section` (L35), `h2` (L38), `img → alt=product.name loading="lazy"` (L59), `Package → size=28` (L67), `h3` (L76), `Link → to="/register"` (L85), `ArrowRight → size=14` (L86), `Package → size=40 aria-hidden="true"` (L94), `Link → to="/register"` (L99), `ArrowRight → size=14` (L100)
- **Event handlers, callbacks and links** `Link.to → "/register"` (L85), `Link.to → "/register"` (L99)
- **Conditional branches, validation and state transitions** `Array.isArray(payload?.products)` (L19), `mounted` (L20), `mounted` (L23), `mounted` (L26), `loading` (L42), `products.length > 0` (L53), `product.id &#124;&#124;` (L56), `product.image &#124;&#124; product.imageUrl` (L58), `product.image &#124;&#124;` (L60), `product.category &#124;&#124; product.categoryName &#124;&#124;` (L74), `product.minOrderQty &#124;&#124; product.moq &#124;&#124;` (L82)
- **Direct service bindings** `productService.getAllProducts` (L15)

### src/components/settings/SettingsPage.jsx

- **Source and status** [src/components/settings/SettingsPage.jsx:1](../frontend/web/src/components/settings/SettingsPage.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SettingsPage` · `Toast({ message, type, onClose })` (L27), `SettingsPage({ PageHeader, role = 'vendor' })` (L40), `handleProfileSubmit(e)` (L93), `handleSettingsSubmit(e)` (L98), `handlePasswordSubmit(e)` (L103), `handlePhotoChange(e)` (L116)
- **Imports** `react` (`React`, `useEffect`, `useState`), `react-icons/fi` (`FiBell`, `FiLock`, `FiUser`, `FiShield`, `FiMonitor`, `FiSave`, `FiLogOut`, `FiRefreshCw`), [src/hooks/useSettings.js](../frontend/web/src/hooks/useSettings.js) (`useSettings`), [src/utils/authValidationPolicy.js](../frontend/web/src/utils/authValidationPolicy.js) (`getPasswordRequirementsText`), [src/components/vendor/VendorAddressFields.jsx](../frontend/web/src/components/vendor/VendorAddressFields.jsx) (`VendorAddressFields`), [src/services/uploadService.js](../frontend/web/src/services/uploadService.js) (`uploadService`)
- **Consumers** [src/pages/Admin/Settings.jsx](../frontend/web/src/pages/Admin/Settings.jsx), [src/pages/DeliveryPartner/Settings.jsx](../frontend/web/src/pages/DeliveryPartner/Settings.jsx), [src/pages/SuperAdmin/Settings.jsx](../frontend/web/src/pages/SuperAdmin/Settings.jsx), [src/pages/Vendor/Settings.jsx](../frontend/web/src/pages/Vendor/Settings.jsx)
- **State and refs with defaults** `[activeTab, setActiveTab] → useState(role === 'delivery' ? 'account' : 'profile')` (L65), `[profileForm, setProfileForm] → useState({})` (L66), `[settingsForm, setSettingsForm] → useState({})` (L67), `[passwordForm, setPasswordForm] → useState({ oldPassword: '', newPassword: '', confirmPassword: '' })` (L68), `[otpCode, setOtpCode] → useState('')` (L69), `[disablePassword, setDisablePassword] → useState('')` (L70), `[showDisable2FA, setShowDisable2FA] → useState(false)` (L71), `[uploadingQr, setUploadingQr] → useState(false)` (L72)
- **Hooks and contexts** `useSettings`, `useState`, `useEffect`
- **Effects and dependency arrays** `setProfileForm → [profile]` (L74), `setSettingsForm → [settings]` (L78)
- **Rendered headings and control labels** `×` (L34), `Profile Settings` (L163), `Upload Photo` (L175), `Full Name` (L183), `Mobile Number` (L187), `Email` (L191), `Business Name` (L197), `Owner Name` (L209), `GST Number` (L217), `Vehicle Type` (L229), `Select vehicle type` (L231), `Vehicle Number` (L238), `License Number` (L242), `Business Details & Address` (L249), `Payment Settings` (L259), `UPI ID` (L264), `QR Image` (L273), `Address` (L315), `Change Password` (L330), `Current Password` (L334), `New Password` (L338), `Confirm Password` (L342), `Update Password` (L346), `Active Sessions` (L354), `Logout All Devices` (L358), `Revoke` (L374), `Two-Factor Authentication` (L387), `Enable 2FA` (L393), `Enter OTP from authenticator app` (L417), `Verify & Enable` (L420), `Disable 2FA` (L429), `Enter password to disable 2FA` (L434), `Confirm Disable` (L437), `Cancel` (L438), `Notification Settings` (L449), `Save Notifications` (L467), `Preferences` (L474), `Language` (L477), `English` (L479), `Hindi` (L480), `Telugu` (L481), `Theme` (L485), `Light` (L487), `Dark` (L488), `System` (L489), `Dashboard Layout` (L493), `Default` (L495), `Compact` (L496), `Detailed` (L497), `Save Preferences` (L502), `Refresh` (L508)
- **UI structure, form fields and accessibility attributes** `button → type="button" onClick=onClose` (L34), `PageHeader → title="Settings" subtitle="Loading your settings..."` (L124), `PageHeader → title="Settings" subtitle="Manage your account, security, and preferences."` (L134), `Toast → message=error type="error" onClose=clearMessages` (L136), `Toast → message=success type="success" onClose=clearMessages` (L137), `nav` (L142), `button → type="button" onClick=() => setActiveTab(tab.id)` (L144), `form → onSubmit=handleProfileSubmit` (L162), `h2` (L163), `img → alt="Profile"` (L168), `label` (L175), `input → type="file" onChange=handlePhotoChange disabled=saving` (L177), `label` (L183), `input → onChange=(e) => setProfileForm({ ...profileForm, name: e.target.value }) required` (L184), `label` (L187), `input → onChange=(e) => setProfileForm({ ...profileForm, mobile: e.target.value }) required` (L188), `label` (L191), `input → type="email" onChange=(e) => setProfileForm({ ...profileForm, email: e.target.value }) required` (L192), `label` (L197), `input → onChange=(e) => setProfileForm({ ...profileForm, businessName: e.target.value, companyName: e.target.value, })` (L198), `label` (L209), `input → onChange=(e) => setProfileForm({ ...profileForm, ownerName: e.target.value })` (L210), `label` (L217), `input → onChange=(e) => setProfileForm({ ...profileForm, gstNumber: e.target.value.toUpperCase() })` (L218), `label` (L229), `select → onChange=(e) => setProfileForm({ ...profileForm, vehicleType: e.target.value })` (L230), `label` (L238), `input → onChange=(e) => setProfileForm({ ...profileForm, vehicleNumber: e.target.value })` (L239), `label` (L242), `input → onChange=(e) => setProfileForm({ ...profileForm, licenseNumber: e.target.value })` (L243), `h3` (L249), `VendorAddressFields → value=profileForm.vendorAddress &#124;&#124; {} onChange=(vendorAddress) => setProfileForm({ ...profileForm, vendorAddress }) idPrefix="settings-vendor-address"` (L250), `h3` (L259), `label` (L264), `input → onChange=(e) => setProfileForm({ ...profileForm, upiId: e.target.value.trim() }) placeholder="name@upi"` (L265), `label` (L273), `img → alt="UPI QR"` (L276), `label` (L283), `input → type="file" disabled=uploadingQr onChange=async (event) => { const file = event.target.files?.[0]; if (!file) return; setUploadingQr(true); try { c …` (L285), `label` (L315), `textarea → onChange=(e) => setProfileForm({ ...profileForm, address: e.target.value })` (L316), `button → type="submit" disabled=saving` (L321), `FiSave → size=16` (L322), `form → onSubmit=handlePasswordSubmit` (L329), `h2` (L330), `label` (L334), `input → type="password" onChange=(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value }) required` (L335), `label` (L338), `input → type="password" onChange=(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value }) required` (L339), `label` (L342), `input → type="password" onChange=(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value }) required` (L343), `button → type="submit" disabled=saving` (L346), `h2` (L354), `button → type="button" onClick=logoutAllDevices disabled=saving` (L357), `FiLogOut → size=16` (L358), `button → type="button" onClick=() => revokeSession(session.id) disabled=saving` (L374), `h2` (L387), `button → type="button" onClick=start2FASetup disabled=saving` (L393), `img → alt="2FA QR Code"` (L402), `label` (L417), `input → onChange=(e) => setOtpCode(e.target.value) placeholder="6-digit code" maxLength=8` (L418), `button → type="button" onClick=() => confirm2FASetup(otpCode) disabled=saving &#124;&#124; !otpCode` (L420), `button → type="button" onClick=() => setShowDisable2FA(true)` (L429), `label` (L434), `input → type="password" onChange=(e) => setDisablePassword(e.target.value)` (L435), `button → type="button" onClick=() => disable2FA(disablePassword) disabled=saving` (L437), `button → type="button" onClick=() => setShowDisable2FA(false)` (L438), `form → onSubmit=handleSettingsSubmit` (L448), `h2` (L449), `label` (L451), `input → type="checkbox" onChange=(e) => setSettingsForm({ ...settingsForm, notifications: { ...settingsForm.notifications, [key]: e.target …` (L453), `button → type="submit" disabled=saving` (L466), `FiSave → size=16` (L467), `form → onSubmit=handleSettingsSubmit` (L473), `h2` (L474), `label` (L477), `select → onChange=(e) => setSettingsForm({ ...settingsForm, preferences: { ...settingsForm.preferences, language: e.target. …` (L478), `label` (L485), `select → onChange=(e) => setSettingsForm({ ...settingsForm, preferences: { ...settingsForm.preferences, theme: e.target.val …` (L486), `label` (L493), `select → onChange=(e) => setSettingsForm({ ...settingsForm, preferences: { ...settingsForm.preferences, dashboardLayout: e. …` (L494), `button → type="submit" disabled=saving` (L501), `FiSave → size=16` (L502), `button → type="button" onClick=loadAll disabled=loading` (L507), `FiRefreshCw → size=14` (L508)
- **Event handlers, callbacks and links** `button.onClick → onClose` (L34), `Toast.onClose → clearMessages` (L136), `Toast.onClose → clearMessages` (L137), `button.onClick → () => setActiveTab(tab.id)` (L144), `form.onSubmit → handleProfileSubmit` (L162), `input.onChange → handlePhotoChange` (L177), `input.onChange → (e) => setProfileForm({ ...profileForm, name: e.target.value })` (L184), `input.onChange → (e) => setProfileForm({ ...profileForm, mobile: e.target.value })` (L188), `input.onChange → (e) => setProfileForm({ ...profileForm, email: e.target.value })` (L192), `input.onChange → (e) => setProfileForm({ ...profileForm, businessName: e.target.value, companyName: e.target.value, })` (L198), `input.onChange → (e) => setProfileForm({ ...profileForm, ownerName: e.target.value })` (L210), `input.onChange → (e) => setProfileForm({ ...profileForm, gstNumber: e.target.value.toUpperCase() })` (L218), `select.onChange → (e) => setProfileForm({ ...profileForm, vehicleType: e.target.value })` (L230), `input.onChange → (e) => setProfileForm({ ...profileForm, vehicleNumber: e.target.value })` (L239), `input.onChange → (e) => setProfileForm({ ...profileForm, licenseNumber: e.target.value })` (L243), `VendorAddressFields.onChange → (vendorAddress) => setProfileForm({ ...profileForm, vendorAddress })` (L250), `input.onChange → (e) => setProfileForm({ ...profileForm, upiId: e.target.value.trim() })` (L265), `input.onChange → async (event) => { const file = event.target.files?.[0]; if (!file) return; setUploadingQr(true); try { const uploaded = await uploadService …` (L285), `textarea.onChange → (e) => setProfileForm({ ...profileForm, address: e.target.value })` (L316), `form.onSubmit → handlePasswordSubmit` (L329), `input.onChange → (e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })` (L335), `input.onChange → (e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })` (L339), `input.onChange → (e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })` (L343), `button.onClick → logoutAllDevices` (L357), `button.onClick → () => revokeSession(session.id)` (L374), `button.onClick → start2FASetup` (L393), `input.onChange → (e) => setOtpCode(e.target.value)` (L418), `button.onClick → () => confirm2FASetup(otpCode)` (L420), `button.onClick → () => setShowDisable2FA(true)` (L429), `input.onChange → (e) => setDisablePassword(e.target.value)` (L435), `button.onClick → () => disable2FA(disablePassword)` (L437), `button.onClick → () => setShowDisable2FA(false)` (L438), `form.onSubmit → handleSettingsSubmit` (L448), `input.onChange → (e) => setSettingsForm({ ...settingsForm, notifications: { ...settingsForm.notifications, [key]: e.target.checked }, })` (L453), `form.onSubmit → handleSettingsSubmit` (L473), `select.onChange → (e) => setSettingsForm({ ...settingsForm, preferences: { ...settingsForm.preferences, language: e.target.value } })` (L478), `select.onChange → (e) => setSettingsForm({ ...settingsForm, preferences: { ...settingsForm.preferences, theme: e.target.value } })` (L486), `select.onChange → (e) => setSettingsForm({ ...settingsForm, preferences: { ...settingsForm.preferences, dashboardLayout: e.target.value } })` (L494), `button.onClick → loadAll` (L507)
- **Conditional branches, validation and state transitions** `!message` (L28), `type === 'error'` (L29), `role === 'delivery'` (L65), `profile` (L75), `settings` (L79), `isDelivery` (L86), `passwordForm.newPassword !== passwordForm.confirmPassword` (L105), `file` (L118), `loading` (L121), `activeTab === tab.id` (L149), `activeTab === 'profile' &&` (L161), `profileForm.profileImage` (L167), `profileForm.name &#124;&#124;` (L184), `profileForm.mobile &#124;&#124;` (L188), `profileForm.email &#124;&#124;` (L192), `isVendor &#124;&#124; role === 'admin' &#124;&#124; role === 'super-admin' &&` (L194), `profileForm.businessName &#124;&#124; profileForm.companyName &#124;&#124;` (L200), `profileForm.ownerName &#124;&#124;` (L212), `profileForm.gstNumber &#124;&#124;` (L220), `isDelivery &&` (L226), `profileForm.vehicleType &#124;&#124;` (L230), `profileForm.vehicleNumber &#124;&#124;` (L239), `profileForm.licenseNumber &#124;&#124;` (L243), `isVendor &&` (L247), `profileForm.vendorAddress &#124;&#124;` (L251), `isVendor &&` (L257), `profileForm.upiId &#124;&#124;` (L267), `profileForm.qrImage` (L274), `uploadingQr` (L284), `profileForm.qrImage` (L284), `!file` (L292), `!isVendor &&` (L313), `profileForm.address &#124;&#124;` (L316), `saving` (L322), `activeTab === 'account' &&` (L327), `sessions.length === 0` (L361), `[session.browser, session.os].filter(Boolean).join(' · ') &#124;&#124;` (L370), `session.location` (L371), `activeTab === 'security' &&` (L385), `profile?.twoFactorEnabled` (L389), `!profile?.twoFactorEnabled && !twoFASetup &&` (L392), `twoFASetup &&` (L398), `twoFASetup.qrCode &&` (L400), `twoFASetup.backupCodes?.length > 0 &&` (L406), `saving &#124;&#124;` (L420), `profile?.twoFactorEnabled &&` (L426), `!showDisable2FA` (L428), `activeTab === 'notifications' &&` (L447), `key === 'orders'` (L452), `settingsForm.notifications?.[key] ??` (L455), `activeTab === 'preferences' &&` (L472), `settingsForm.preferences?.language &#124;&#124;` (L478), `settingsForm.preferences?.theme &#124;&#124;` (L486), `settingsForm.preferences?.dashboardLayout &#124;&#124;` (L494), `loading` (L508)
- **Responsive, focus and motion classes** `sm:left-auto`, `sm:max-w-md`, `sm:space-y-6"`, `animate-pulse"`, `lg:grid-cols-4`, `sm:gap-6"`, `sm:p-4`, `overflow-x-auto"`, `lg:flex-col`, `lg:min-w-0"`, `sm:px-4`, `sm:text-sm`, `sm:p-6`, `sm:text-lg`, `sm:flex-row`, `sm:items-center`, `sm:w-20`, `sm:h-20`, `sm:grid-cols-2`, `sm:gap-4"`, `sm:px-6`, `sm:w-48`, `sm:h-48"`, `sm:grid-cols-3`, `focus:ring-blue-500"`
- **Direct service bindings** `uploadService.uploadImage` (L295)

### src/components/settings/WarehouseOriginPanel.jsx

- **Source and status** [src/components/settings/WarehouseOriginPanel.jsx:1](../frontend/web/src/components/settings/WarehouseOriginPanel.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default WarehouseOriginPanel` · `unwrap(payload)` (L4), `WarehouseOriginPanel()` (L6), `save()` (L14)
- **Imports** `react` (`React`, `useEffect`, `useState`), [src/services/warehouseService.js](../frontend/web/src/services/warehouseService.js) (`warehouseService`)
- **Consumers** [src/pages/Admin/Settings.jsx](../frontend/web/src/pages/Admin/Settings.jsx), [src/pages/SuperAdmin/Settings.jsx](../frontend/web/src/pages/SuperAdmin/Settings.jsx)
- **State and refs with defaults** `[warehouse, setWarehouse] → useState(null)` (L7), `[form, setForm] → useState({ name: '', address: '', latitude: '', longitude: '' })` (L8), `[loading, setLoading] → useState(true)` (L9), `[saving, setSaving] → useState(false)` (L10), `[message, setMessage] → useState('')` (L11), `[error, setError] → useState('')` (L12)
- **Hooks and contexts** `useState`, `useEffect`
- **Effects and dependency arrays** `finally, catch, then, warehouseService.list, unwrap, rows.find, setWarehouse, setForm, setError, setLoading → []` (L13)
- **Rendered headings and control labels** `Warehouse Pickup Location` (L16), `Name` (L16), `Address` (L16), `Latitude` (L16), `Longitude` (L16)
- **UI structure, form fields and accessibility attributes** `h2` (L16), `label` (L16), `input → onChange=(e) => setForm({ ...form, name: e.target.value })` (L16), `label` (L16), `input → onChange=(e) => setForm({ ...form, address: e.target.value })` (L16), `label` (L16), `input → type="number" min="-90" max="90" step="any" onChange=(e) => setForm({ ...form, latitude: e.target.value })` (L16), `label` (L16), `input → type="number" min="-180" max="180" step="any" onChange=(e) => setForm({ ...form, longitude: e.target.value })` (L16), `button → type="button" onClick=save disabled=saving` (L16)
- **Event handlers, callbacks and links** `input.onChange → (e) => setForm({ ...form, name: e.target.value })` (L16), `input.onChange → (e) => setForm({ ...form, address: e.target.value })` (L16), `input.onChange → (e) => setForm({ ...form, latitude: e.target.value })` (L16), `input.onChange → (e) => setForm({ ...form, longitude: e.target.value })` (L16), `button.onClick → save` (L16)
- **Conditional branches, validation and state transitions** `!form.name.trim() &#124;&#124; !form.address.trim() &#124;&#124; !Number.isFinite(latitude) &#124;&#124; latitude < -90 &#124;&#124; latitude > 90 &#124;&#124; !Number.isFinite(longitude) &#124;&#124; longitude …` (L14), `loading` (L15), `error &&` (L16), `message &&` (L16), `warehouse` (L16), `saving` (L16)
- **Responsive, focus and motion classes** `sm:p-6`, `sm:grid-cols-2`
- **Direct service bindings** `warehouseService.list` (L13), `warehouseService.update` (L14)

### src/components/superadmin/ActivityFeed.jsx

- **Source and status** [src/components/superadmin/ActivityFeed.jsx:1](../frontend/web/src/components/superadmin/ActivityFeed.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default ActivityFeed` · `ActivityFeed({ activities })` (L4), `getIcon(type)` (L5), `getIconBg(type)` (L22)
- **Imports** `react` (`React`), `react-icons/fi` (`FiUserPlus`, `FiShoppingBag`, `FiTruck`, `FiPackage`, `FiCheckCircle`)
- **Consumers** [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx)
- **UI structure, form fields and accessibility attributes** `FiUserPlus` (L8), `FiShoppingBag` (L10), `FiPackage` (L12), `FiTruck` (L14), `FiCheckCircle` (L16), `FiCheckCircle` (L18)
- **Responsive, focus and motion classes** `sm:space-y-4"`, `sm:gap-4"`, `sm:p-3`, `sm:text-sm`, `sm:mt-1`, `sm:mt-1"`

### src/components/superadmin/DashboardCard.jsx

- **Source and status** [src/components/superadmin/DashboardCard.jsx:1](../frontend/web/src/components/superadmin/DashboardCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `DashboardCard({ title, value, growth, icon: Icon, color = 'blue', to, onClick, ariaLabel, })` (L5)
- **Imports** `react` (`React`), `react-router-dom` (`Link`), `react-icons/fi` (`FiTrendingUp`, `FiTrendingDown`)
- **Consumers** [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx), [src/pages/SuperAdmin/Platform.jsx](../frontend/web/src/pages/SuperAdmin/Platform.jsx)
- **UI structure, form fields and accessibility attributes** `h3` (L42), `FiTrendingUp → size=14` (L46), `FiTrendingDown → size=14` (L48), `Icon → size=20` (L58), `Link → to=to aria-label=label` (L72), `button → type="button" onClick=onClick aria-label=label` (L80)
- **Event handlers, callbacks and links** `Link.to → to` (L72), `button.onClick → onClick` (L80)
- **Conditional branches, validation and state transitions** `isInteractive` (L35), `typeof growth === 'number' &&` (L43), `isPositive` (L45), `isPositive` (L50), `isPositive` (L51), `isInteractive` (L64), `to` (L70), `onClick` (L78)
- **Responsive, focus and motion classes** `sm:text-sm`, `sm:text-3xl`, `sm:mb-2"`, `sm:gap-2"`, `sm:inline"`, `sm:p-4`

### src/components/superadmin/DataTable.jsx

- **Source and status** [src/components/superadmin/DataTable.jsx:1](../frontend/web/src/components/superadmin/DataTable.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default DataTable` · `ActionCell({ children })` (L5), `onDoc(e)` (L11), `shortenId(val)` (L72), `DataTable({ columns, data, onRowClick })` (L78)
- **Imports** `react` (`React`, `useState`, `useRef`, `useEffect`), [src/components/common/TableResponsive.jsx](../frontend/web/src/components/common/TableResponsive.jsx) (`TableResponsive`), [src/hooks/useViewport.js](../frontend/web/src/hooks/useViewport.js) (`useViewport`)
- **Consumers** [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/Analytics.jsx](../frontend/web/src/pages/SuperAdmin/Analytics.jsx), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx)
- **State and refs with defaults** `[open, setOpen] → useState(false)` (L6), `ref → useRef(null)` (L7)
- **Hooks and contexts** `useState`, `useRef`, `useViewport`, `useEffect`
- **Effects and dependency arrays** `ref.current.contains, setOpen, document.addEventListener, document.removeEventListener → []` (L10)
- **Rendered headings and control labels** `✕` (L30), `✕` (L56)
- **UI structure, form fields and accessibility attributes** `button → type="button" aria-haspopup="menu" aria-expanded=open onClick=(e) => { e.stopPropagation(); setOpen((s) => !s); }` (L23), `button → type="button" aria-haspopup="menu" aria-expanded=open onClick=(e) => { e.stopPropagation(); setOpen((s) => !s); }` (L49), `TableResponsive` (L82), `table` (L83), `ActionCell` (L119)
- **Event handlers, callbacks and links** `button.onClick → (e) => { e.stopPropagation(); setOpen((s) => !s); }` (L23), `div.onClick → () => setOpen(false)` (L35), `div.onClick → (e) => e.stopPropagation()` (L37), `button.onClick → (e) => { e.stopPropagation(); setOpen((s) => !s); }` (L49), `div.onClick → (e) => e.stopPropagation()` (L60), `tr.onClick → () => onRowClick && onRowClick(row)` (L101)
- **Conditional branches, validation and state transitions** `!ref.current` (L12), `!ref.current.contains(e.target)` (L13), `isMobile` (L20), `open &&` (L33), `open &&` (L59), `!val &#124;&#124; typeof val !== 'string'` (L73), `val.length <= 12` (L74), `isActions` (L91), `onRowClick` (L104), `column.render` (L108), `!column.render && column.key === 'id' && typeof row[column.key] === 'string'` (L110), `isActions` (L116), `isActions` (L117), `isMobile && isActions` (L119)
- **Responsive, focus and motion classes** `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500"`, `sm:px-6`, `lg:right-0`, `lg:bg-white`, `lg:z-20`, `lg:w-20'`, `lg:sticky`

### src/components/superadmin/FilterDropdown.jsx

- **Source and status** [src/components/superadmin/FilterDropdown.jsx:1](../frontend/web/src/components/superadmin/FilterDropdown.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default FilterDropdown` · `FilterDropdown({ options = [], selected, onSelect, label = 'Filter', onClear, clearValue = 'all', })` (L8), `handleClickOutside(event)` (L23), `handleEscape(event)` (L28), `handleSelect(value)` (L40), `handleClear()` (L45)
- **Imports** `react` (`React`, `useState`, `useRef`, `useEffect`, `useId`), `react-icons/fi` (`FiFilter`)
- **Consumers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **State and refs with defaults** `[isOpen, setIsOpen] → useState(false)` (L16), `dropdownRef → useRef(null)` (L17)
- **Hooks and contexts** `useState`, `useRef`, `useId`, `useEffect`
- **Effects and dependency arrays** `dropdownRef.current.contains, setIsOpen, document.addEventListener, document.removeEventListener → []` (L22)
- **Rendered headings and control labels** `Clear filter` (L100)
- **UI structure, form fields and accessibility attributes** `button → type="button" onClick=() => setIsOpen((open) => !open) aria-haspopup="listbox" aria-expanded=isOpen aria-controls=listboxId` (L53), `FiFilter → aria-hidden="true"` (L63), `button → type="button" role="option" aria-selected=selected === option.value onClick=() => handleSelect(option.value)` (L82), `button → type="button" onClick=handleClear` (L96)
- **Event handlers, callbacks and links** `button.onClick → () => setIsOpen((open) => !open)` (L53), `button.onClick → () => handleSelect(option.value)` (L82), `button.onClick → handleClear` (L96)
- **Conditional branches, validation and state transitions** `dropdownRef.current && !dropdownRef.current.contains(event.target)` (L24), `event.key === 'Escape'` (L29), `onClear` (L46), `isActive` (L60), `isActive` (L65), `isActive &&` (L67), `isOpen &&` (L74), `selected === option.value` (L89), `isActive &&` (L95)
- **Responsive, focus and motion classes** `sm:px-4`, `sm:text-sm`
- **Colocated and directly importing tests** [src/pages/SuperAdmin/Dashboard.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.hardening.test.jsx)

### src/components/superadmin/Modal.jsx

- **Source and status** [src/components/superadmin/Modal.jsx:1](../frontend/web/src/components/superadmin/Modal.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default Modal` · `Modal({ isOpen, onClose, title, children, size = 'md' })` (L4)
- **Imports** `react` (`React`, `useEffect`, `useId`), `react-icons/fi` (`FiX`)
- **Consumers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseReceiptModal.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseReceiptModal.jsx), [src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestAcknowledgeModal.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierAllocationPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx), [src/pages/SuperAdmin/SupplierProductCreateModal.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductCreateModal.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SupplierDashboard/SupplierCategories.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategories.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx)
- **Hooks and contexts** `useId`, `useEffect`
- **Effects and dependency arrays** `[isOpen]` (L13)
- **UI structure, form fields and accessibility attributes** `h2 → id=titleId` (L32), `button → onClick=onClose type="button" aria-label="Close dialog"` (L33), `FiX → size=20` (L39)
- **Event handlers, callbacks and links** `div.onClick → onClose` (L29), `button.onClick → onClose` (L33)
- **Conditional branches, validation and state transitions** `isOpen` (L14), `!isOpen` (L25)
- **Responsive, focus and motion classes** `sm:flex`, `sm:rounded-2xl`, `sm:max-h-[90vh]`, `sm:p-6`, `sm:text-xl`, `sm:p-6"`

### src/components/superadmin/NotificationDrawer.jsx

- **Source and status** [src/components/superadmin/NotificationDrawer.jsx:1](../frontend/web/src/components/superadmin/NotificationDrawer.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default NotificationDrawer` · `NotificationDrawer({ isOpen, onClose, notifications, loading, error, onRetry, onMarkRead, onMarkAllRead })` (L5), `handleClickOutside(event)` (L10)
- **Imports** `react` (`React`, `useState`, `useEffect`, `useRef`), `react-icons/fi` (`FiBell`, `FiX`, `FiCheck`), `react-router-dom` (`useNavigate`)
- **Consumers** [src/components/superadmin/NotificationDrawer.test.jsx](../frontend/web/src/components/superadmin/NotificationDrawer.test.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx)
- **State and refs with defaults** `drawerRef → useRef(null)` (L6)
- **Hooks and contexts** `useRef`, `useNavigate`, `useEffect`
- **Effects and dependency arrays** `drawerRef.current.contains, onClose, document.addEventListener, document.removeEventListener → [isOpen, onClose]` (L9)
- **Rendered headings and control labels** `Notifications` (L33), `Mark all as read` (L33), `Retry` (L44), `View all notifications` (L73)
- **UI structure, form fields and accessibility attributes** `h2` (L33), `button → type="button" onClick=onMarkAllRead` (L33), `button → onClick=onClose` (L34), `FiX → size=20` (L38), `button → type="button" onClick=onRetry` (L44), `FiBell → size=16` (L58), `button → type="button" aria-label="Mark notification as read" onClick=(event) => { event.stopPropagation(); onMarkRead?.(notification.id); }` (L66), `FiCheck → size=14` (L67), `button → type="button" onClick=() => { navigate('/super-admin/notifications'); onClose(); }` (L73)
- **Event handlers, callbacks and links** `div.onClick → onClose` (L27), `button.onClick → onMarkAllRead` (L33), `button.onClick → onClose` (L34), `button.onClick → onRetry` (L44), `div.onClick → async () => { if (!notification.read) await onMarkRead?.(notification.id); if (notification.actionUrl) { navigate(notification.actionUrl); o …` (L47), `button.onClick → (event) => { event.stopPropagation(); onMarkRead?.(notification.id); }` (L66), `button.onClick → () => { navigate('/super-admin/notifications'); onClose(); }` (L73)
- **Conditional branches, validation and state transitions** `drawerRef.current && !drawerRef.current.contains(event.target)` (L11), `isOpen` (L16), `!isOpen` (L23), `loading &&` (L43), `error &&` (L44), `!loading && !error && notifications.length === 0 &&` (L45), `notification.actionUrl` (L49), `notification.actionUrl` (L50), `!notification.read` (L51), `notification.actionUrl` (L51), `notification.read` (L53), `!notification.read &&` (L65)
- **Responsive, focus and motion classes** `sm:max-w-md`, `sm:p-6`, `sm:text-xl`, `sm:p-4`, `sm:space-y-3`, `sm:h-[calc(100vh-80px)]"`
- **Colocated and directly importing tests** [src/components/superadmin/NotificationDrawer.test.jsx](../frontend/web/src/components/superadmin/NotificationDrawer.test.jsx)

### src/components/superadmin/PageHeader.jsx

- **Source and status** [src/components/superadmin/PageHeader.jsx:1](../frontend/web/src/components/superadmin/PageHeader.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default PageHeader` · `PageHeader({ title, subtitle, actions })` (L3)
- **Imports** `react` (`React`)
- **Consumers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/Analytics.jsx](../frontend/web/src/pages/SuperAdmin/Analytics.jsx), [src/pages/SuperAdmin/CompanyDocuments.jsx](../frontend/web/src/pages/SuperAdmin/CompanyDocuments.jsx), [src/pages/SuperAdmin/Dashboard.jsx](../frontend/web/src/pages/SuperAdmin/Dashboard.jsx), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/Notifications.jsx](../frontend/web/src/pages/SuperAdmin/Notifications.jsx), [src/pages/SuperAdmin/Orders.jsx](../frontend/web/src/pages/SuperAdmin/Orders.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx), [src/pages/SuperAdmin/Platform.jsx](../frontend/web/src/pages/SuperAdmin/Platform.jsx), [src/pages/SuperAdmin/ProcurementDemand.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementDemand.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseRequestCreate.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequestCreate.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/Settings.jsx](../frontend/web/src/pages/SuperAdmin/Settings.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **UI structure, form fields and accessibility attributes** `h1` (L8)
- **Conditional branches, validation and state transitions** `subtitle &&` (L9), `actions &&` (L11)
- **Responsive, focus and motion classes** `sm:mb-8"`, `sm:flex-row`, `sm:items-center`, `sm:justify-between`, `sm:text-3xl`, `sm:text-base`

### src/components/superadmin/SearchBar.jsx

- **Source and status** [src/components/superadmin/SearchBar.jsx:1](../frontend/web/src/components/superadmin/SearchBar.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SearchBar` · `SearchBar({ placeholder = 'Search...', onSearch, value })` (L4), `handleChange(e)` (L7)
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiSearch`)
- **Consumers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **State and refs with defaults** `[searchTerm, setSearchTerm] → useState(value &#124;&#124; '')` (L5)
- **Hooks and contexts** `useState`
- **UI structure, form fields and accessibility attributes** `FiSearch → size=18 =20` (L17), `input → type="text" placeholder=placeholder onChange=handleChange` (L18)
- **Event handlers, callbacks and links** `input.onChange → handleChange` (L18)
- **Conditional branches, validation and state transitions** `onSearch` (L10)
- **Responsive, focus and motion classes** `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`, `focus:border-transparent`, `sm:text-base"`

### src/components/superadmin/StatusBadge.jsx

- **Source and status** [src/components/superadmin/StatusBadge.jsx:1](../frontend/web/src/components/superadmin/StatusBadge.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default StatusBadge` · `StatusBadge({ status })` (L3), `getStatusStyles(status)` (L4), `getDotColor(status)` (L23)
- **Imports** `react` (`React`)
- **Consumers** [src/components/superadmin/SuperAdminOrderManagement.jsx](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx), [src/pages/SuperAdmin/AdminApprovals.jsx](../frontend/web/src/pages/SuperAdmin/AdminApprovals.jsx), [src/pages/SuperAdmin/DeleteRequests.jsx](../frontend/web/src/pages/SuperAdmin/DeleteRequests.jsx), [src/pages/SuperAdmin/DeliveryPartners.jsx](../frontend/web/src/pages/SuperAdmin/DeliveryPartners.jsx), [src/pages/SuperAdmin/OtherRoles.jsx](../frontend/web/src/pages/SuperAdmin/OtherRoles.jsx), [src/pages/SuperAdmin/Payments.jsx](../frontend/web/src/pages/SuperAdmin/Payments.jsx), [src/pages/SuperAdmin/ProcurementPlan.jsx](../frontend/web/src/pages/SuperAdmin/ProcurementPlan.jsx), [src/pages/SuperAdmin/PurchaseRequests.jsx](../frontend/web/src/pages/SuperAdmin/PurchaseRequests.jsx), [src/pages/SuperAdmin/StaffOnboarding.jsx](../frontend/web/src/pages/SuperAdmin/StaffOnboarding.jsx), [src/pages/SuperAdmin/SupplierAllocationPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierAllocationPanel.jsx), [src/pages/SuperAdmin/SupplierCategoriesPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierCategoriesPanel.jsx), [src/pages/SuperAdmin/SupplierComparison.jsx](../frontend/web/src/pages/SuperAdmin/SupplierComparison.jsx), [src/pages/SuperAdmin/SupplierProductsCatalog.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsCatalog.jsx), [src/pages/SuperAdmin/SupplierProductsPanel.jsx](../frontend/web/src/pages/SuperAdmin/SupplierProductsPanel.jsx), [src/pages/SuperAdmin/SupplierSummaryCard.jsx](../frontend/web/src/pages/SuperAdmin/SupplierSummaryCard.jsx), [src/pages/SuperAdmin/Suppliers.jsx](../frontend/web/src/pages/SuperAdmin/Suppliers.jsx), [src/pages/SuperAdmin/UserManagement.jsx](../frontend/web/src/pages/SuperAdmin/UserManagement.jsx), [src/pages/SuperAdmin/Vendors.jsx](../frontend/web/src/pages/SuperAdmin/Vendors.jsx), [src/pages/SupplierDashboard/SupplierCategoryProducts.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierCategoryProducts.jsx), [src/pages/SupplierDashboard/SupplierDetails.jsx](../frontend/web/src/pages/SupplierDashboard/SupplierDetails.jsx), [src/pages/SupplierDashboard/Suppliers.jsx](../frontend/web/src/pages/SupplierDashboard/Suppliers.jsx)
- **Responsive, focus and motion classes** `sm:gap-2`, `sm:px-3`, `sm:w-2`, `sm:h-2`

### src/components/superadmin/SuperAdminOrderManagement.jsx

- **Source and status** [src/components/superadmin/SuperAdminOrderManagement.jsx:1](../frontend/web/src/components/superadmin/SuperAdminOrderManagement.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SuperAdminOrderManagement` · `PaymentMethodBadge({ method, emphasize = false })` (L63), `SuperAdminOrderManagement({ title = 'Global Orders', subtitle = 'Manage all platform orders across regions', })` (L81), `applyKpi(key)` (L199), `clearFilters()` (L212), `renderOrderCard(order)` (L246)
- **Imports** `react` (`React`, `useCallback`, `useEffect`, `useMemo`, `useRef`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/components/admin/ProcurementPanel.jsx](../frontend/web/src/components/admin/ProcurementPanel.jsx) (`ProcurementPanel`), `react-router-dom` (`useSearchParams`), `react-icons/fi` (`FiEye`, `FiPackage`, `FiCheckCircle`, `FiDollarSign`, `FiRefreshCw`), [src/components/superadmin/PageHeader.jsx](../frontend/web/src/components/superadmin/PageHeader.jsx) (`PageHeader`), [src/components/superadmin/SearchBar.jsx](../frontend/web/src/components/superadmin/SearchBar.jsx) (`SearchBar`), [src/components/superadmin/FilterDropdown.jsx](../frontend/web/src/components/superadmin/FilterDropdown.jsx) (`FilterDropdown`), [src/components/superadmin/StatusBadge.jsx](../frontend/web/src/components/superadmin/StatusBadge.jsx) (`StatusBadge`), [src/components/superadmin/Modal.jsx](../frontend/web/src/components/superadmin/Modal.jsx) (`Modal`), [src/components/admin/Card.jsx](../frontend/web/src/components/admin/Card.jsx) (`Card`), [src/services/orderService.js](../frontend/web/src/services/orderService.js) (`orderService`), [src/utils/orderMapper.js](../frontend/web/src/utils/orderMapper.js) (`extractAdminOrdersResponse`, `formatPaymentMethodLabel`), [src/hooks/useDebouncedValue.js](../frontend/web/src/hooks/useDebouncedValue.js) (`useDebouncedValue`), [src/hooks/useViewport.js](../frontend/web/src/hooks/useViewport.js) (`useViewport`)
- **Consumers** [src/pages/SuperAdmin/Orders.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Orders.hardening.test.jsx)
- **State and refs with defaults** `[kpiFilter, setKpiFilter] → useState( initialKpi === KPI_KEYS.completed &#124;&#124; initialKpi === KPI_KEYS.cod ? initialKpi : KPI_KEYS.total )` (L88), `[orders, setOrders] → useState([])` (L91), `[pagination, setPagination] → useState(null)` (L92), `[kpiCounts, setKpiCounts] → useState({ total: 0, completed: 0, cod: 0 })` (L93), `[loading, setLoading] → useState(true)` (L94), `[error, setError] → useState(null)` (L95), `[searchInput, setSearchInput] → useState('')` (L96), `[selectedStatus, setSelectedStatus] → useState('all')` (L98), `[paymentMethodFilter, setPaymentMethodFilter] → useState('all')` (L99), `[paymentStatusFilter, setPaymentStatusFilter] → useState('all')` (L100), `[startDate, setStartDate] → useState('')` (L101), `[endDate, setEndDate] → useState('')` (L102), `[page, setPage] → useState(1)` (L103), `[selectedOrder, setSelectedOrder] → useState(null)` (L104), `[isViewModalOpen, setIsViewModalOpen] → useState(false)` (L105), `[filtersOpen, setFiltersOpen] → useState(false)` (L106), `hasLoadedOnceRef → useRef(false)` (L107)
- **Hooks and contexts** `useViewport`, `useSearchParams`, `useState`, `useDebouncedValue`, `useRef`, `useMemo`, `useCallback`, `useEffect`
- **Route and query bindings** `[searchParams, setSearchParams] → useSearchParams` (L86), `kpi` (L87)
- **Effects and dependency arrays** `setPage → [debouncedSearch, selectedStatus, startDate, endDate, paymentMethodFilter, paymentStatusFilter, kpiFilter]` (L187), `loadOrders → [loadOrders]` (L191), `loadKpiCounts → [loadKpiCounts]` (L195)
- **Rendered headings and control labels** `View` (L269), `Filters` (L321), `Clear filters` (L322), `Reset filters (` (L331), `)` (L332), `Refresh` (L343), `View` (L391), `Prev` (L407), `Next` (L408)
- **UI structure, form fields and accessibility attributes** `Card` (L247), `StatusBadge → status=order.status` (L254), `PaymentMethodBadge → method=order.paymentMethod emphasize=emphasizePaymentMethod` (L255), `button → type="button" onClick=() => { setSelectedOrder(order); setIsViewModalOpen(true); }` (L261), `FiEye → size=14` (L269), `PageHeader → title=title subtitle=subtitle` (L278), `Card` (L280), `button → type="button" onClick=() => applyKpi(card.key) aria-pressed=active aria-label=card.description` (L286), `Card` (L310), `SearchBar → placeholder="Search by order ID or vendor..." value=searchInput onSearch=setSearchInput` (L314), `button → type="button" onClick=() => setFiltersOpen((open) => !open) aria-expanded=filtersOpen` (L321), `FilterDropdown → label="Order status" options=STATUS_OPTIONS selected=selectedStatus onSelect=setSelectedStatus onClear=() => setSelectedStatus('all')` (L322), `FilterDropdown → label="Payment method" options=PAYMENT_METHOD_OPTIONS selected=paymentMethodFilter onSelect=setPaymentMethodFilter onClear=() => setPaymentMethodFilter('all')` (L322), `FilterDropdown → label="Payment status" options=PAYMENT_STATUS_OPTIONS selected=paymentStatusFilter onSelect=setPaymentStatusFilter onClear=() => setPaymentStatusFilter('all')` (L322), `input → type="date" onChange=(event) => setStartDate(event.target.value) aria-label="Start date"` (L322), `input → type="date" onChange=(event) => setEndDate(event.target.value) aria-label="End date"` (L322), `button → type="button" onClick=() => { clearFilters(); setFiltersOpen(false); }` (L322), `button → type="button" onClick=clearFilters` (L327), `button → type="button" onClick=() => { loadOrders(); loadKpiCounts(); }` (L335), `FiRefreshCw → size=16` (L343), `Card` (L350), `Card` (L354), `Card` (L360), `table` (L362), `StatusBadge → status=order.status` (L376), `PaymentMethodBadge → method=order.paymentMethod emphasize=emphasizePaymentMethod` (L378), `button → type="button" onClick=() => { setSelectedOrder(order); setIsViewModalOpen(true); }` (L383), `FiEye → size=14` (L391), `button → type="button" disabled=page <= 1 onClick=() => setPage((p) => p - 1)` (L407), `button → type="button" disabled=page >= pagination.pages onClick=() => setPage((p) => p + 1)` (L408), `Modal → isOpen=isViewModalOpen onClose=() => setIsViewModalOpen(false) title="Order Details" size="lg"` (L413), `PaymentMethodBadge → method=selectedOrder.paymentMethod emphasize` (L424), `StatusBadge → status=selectedOrder.status` (L429), `ProcurementPanel → orderId=selectedOrder.raw?._id &#124;&#124; selectedOrder.id` (L444)
- **Event handlers, callbacks and links** `button.onClick → () => { setSelectedOrder(order); setIsViewModalOpen(true); }` (L261), `button.onClick → () => applyKpi(card.key)` (L286), `SearchBar.onSearch → setSearchInput` (L314), `button.onClick → () => setFiltersOpen((open) => !open)` (L321), `FilterDropdown.onSelect → setSelectedStatus` (L322), `FilterDropdown.onClear → () => setSelectedStatus('all')` (L322), `FilterDropdown.onSelect → setPaymentMethodFilter` (L322), `FilterDropdown.onClear → () => setPaymentMethodFilter('all')` (L322), `FilterDropdown.onSelect → setPaymentStatusFilter` (L322), `FilterDropdown.onClear → () => setPaymentStatusFilter('all')` (L322), `input.onChange → (event) => setStartDate(event.target.value)` (L322), `input.onChange → (event) => setEndDate(event.target.value)` (L322), `button.onClick → () => { clearFilters(); setFiltersOpen(false); }` (L322), `button.onClick → clearFilters` (L327), `button.onClick → () => { loadOrders(); loadKpiCounts(); }` (L335), `button.onClick → () => { setSelectedOrder(order); setIsViewModalOpen(true); }` (L383), `button.onClick → () => setPage((p) => p - 1)` (L407), `button.onClick → () => setPage((p) => p + 1)` (L408), `Modal.onClose → () => setIsViewModalOpen(false)` (L413)
- **Conditional branches, validation and state transitions** `emphasize` (L69), `isCod` (L70), `initialKpi === KPI_KEYS.completed &#124;&#124; initialKpi === KPI_KEYS.cod` (L89), `selectedStatus !== 'all'` (L111), `paymentMethodFilter !== 'all' && kpiFilter !== KPI_KEYS.cod` (L112), `paymentStatusFilter !== 'all'` (L113), `startDate` (L114), `endDate` (L115), `selectedStatus !== 'all'` (L124), `paymentStatusFilter !== 'all'` (L127), `kpiFilter === KPI_KEYS.completed` (L130), `paymentMethodFilter !== 'all'` (L132), `kpiFilter === KPI_KEYS.cod` (L135), `paymentMethodFilter !== 'all'` (L137), `!silent` (L170), `!silent` (L183), `key === KPI_KEYS.cod` (L201), `key === KPI_KEYS.total &#124;&#124; key === KPI_KEYS.completed` (L203), `key === KPI_KEYS.total` (L207), `kpiFilter === KPI_KEYS.cod` (L214), `order.vendor &#124;&#124;` (L250), `order.amount?.toLocaleString() ??` (L252), `order.date &#124;&#124;` (L260), `error &&` (L280), `active` (L293), `active` (L303), `activeFilterCount` (L321), `filtersOpen &&` (L322), `kpiFilter !== KPI_KEYS.cod &&` (L322), `activeFilterCount > 0 &&` (L326), `loading && orders.length === 0` (L349), `isMobile` (L351), `orders.length === 0` (L353), `orders.length === 0 &&` (L399), `pagination &&` (L403), `selectedOrder &&` (L414), `selectedOrder.raw?._id &#124;&#124;` (L444)
- **Responsive, focus and motion classes** `sm:space-y-6`, `overflow-x-hidden"`, `sm:grid-cols-3`, `sm:gap-4"`, `sm:p-5`, `focus:outline-none`, `focus-visible:ring-2`, `focus-visible:ring-blue-500`, `sm:text-sm`, `sm:text-2xl`, `sm:p-6"`, `sm:flex-row`, `sm:gap-3`, `sm:items-center"`, `sm:px-6`, `sm:text-sm"`, `sm:grid-cols-2`
- **Direct service bindings** `orderService.getAllOrders` (L156), `orderService.getAllOrders` (L157), `orderService.getAllOrders` (L158), `orderService.getAllOrders` (L173)
- **Colocated and directly importing tests** [src/pages/SuperAdmin/Orders.hardening.test.jsx](../frontend/web/src/pages/SuperAdmin/Orders.hardening.test.jsx)

### src/components/vendor/AnalyticsCard.jsx

- **Source and status** [src/components/vendor/AnalyticsCard.jsx:1](../frontend/web/src/components/vendor/AnalyticsCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `AnalyticsCard({ title, value, change, icon, color = 'blue', trend, to, onClick, ariaLabel, })` (L4)
- **Imports** `react` (`React`), `react-router-dom` (`Link`)
- **Consumers** [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/Profile.jsx](../frontend/web/src/pages/Vendor/Profile.jsx)
- **UI structure, form fields and accessibility attributes** `Link → to=to aria-label=ariaLabel &#124;&#124; ˋView ${title}ˋ` (L59), `button → type="button" onClick=onClick aria-label=ariaLabel &#124;&#124; ˋView ${title}ˋ` (L67)
- **Event handlers, callbacks and links** `Link.to → to` (L59), `button.onClick → onClick` (L67)
- **Conditional branches, validation and state transitions** `trend && trend > 0` (L25), `trend && trend < 0` (L25), `interactive` (L28), `change &&` (L39), `trend !== undefined &&` (L49), `trend > 0` (L51), `trend < 0` (L51), `to` (L57), `ariaLabel &#124;&#124;` (L59), `onClick` (L65), `ariaLabel &#124;&#124;` (L67)
- **Responsive, focus and motion classes** `sm:mb-4"`, `sm:p-3`, `sm:text-sm`, `sm:text-2xl`, `sm:mt-2`

### src/components/vendor/BankTransferDetails.jsx

- **Source and status** [src/components/vendor/BankTransferDetails.jsx:1](../frontend/web/src/components/vendor/BankTransferDetails.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default BankTransferDetails` · `BankTransferDetails({ bankDetails, amount, loading })` (L3)
- **Imports** `react` (`React`)
- **Consumers** [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **Rendered headings and control labels** `Bank Transfer Details` (L16)
- **UI structure, form fields and accessibility attributes** `h3` (L16)
- **Conditional branches, validation and state transitions** `loading` (L4), `!bankDetails` (L12), `amount != null &&` (L35)
- **Responsive, focus and motion classes** `sm:grid-cols-2`

### src/components/vendor/BulkAddToCartModal.jsx

- **Source and status** [src/components/vendor/BulkAddToCartModal.jsx:1](../frontend/web/src/components/vendor/BulkAddToCartModal.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default BulkAddToCartModal` · `BulkAddToCartModal({ isOpen, products = [], quantities = {}, onQuantityChange, onClose, onConfirm, busy = false, progressLabel = '', })` (L7), `onKeyDown(event)` (L20), `handleClose()` (L40)
- **Imports** `react` (`React`, `useEffect`), `react-router-dom` (`Link`), `react-icons/fi` (`FiMinus`, `FiPlus`, `FiShoppingCart`), [src/components/admin/Modal.jsx](../frontend/web/src/components/admin/Modal.jsx) (`Modal`), [src/utils/bulkAddToCartUtils.js](../frontend/web/src/utils/bulkAddToCartUtils.js) (`getProductId`, `getLinePricingPreview`, `getSelectionTotals`)
- **Consumers** [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx)
- **Hooks and contexts** `useEffect`
- **Effects and dependency arrays** `onClose, window.addEventListener, window.removeEventListener → [isOpen, busy, onClose]` (L17)
- **Rendered headings and control labels** `Cancel` (L162), `View Cart` (L177)
- **UI structure, form fields and accessibility attributes** `Modal → isOpen=isOpen onClose=handleClose title="Selected Products" size="lg"` (L45), `img → alt=product.name` (L66), `h3` (L75), `button → type="button" aria-label=ˋDecrease quantity for ${product.name}ˋ onClick=() => onQuantityChange(product, -1) disabled=busy &#124;&#124; quantity <= minQty` (L99), `FiMinus` (L106), `button → type="button" aria-label=ˋIncrease quantity for ${product.name}ˋ onClick=() => onQuantityChange(product, 1) disabled=busy &#124;&#124; quantity >= maxQty` (L114), `FiPlus` (L121), `button → type="button" onClick=handleClose disabled=busy` (L157), `button → type="button" onClick=onConfirm disabled=busy &#124;&#124; products.length === 0` (L165), `FiShoppingCart` (L171), `Link → to="/vendor/cart"` (L177)
- **Event handlers, callbacks and links** `Modal.onClose → handleClose` (L45), `button.onClick → () => onQuantityChange(product, -1)` (L99), `button.onClick → () => onQuantityChange(product, 1)` (L114), `button.onClick → handleClose` (L157), `button.onClick → onConfirm` (L165), `Link.to → "/vendor/cart"` (L177)
- **Conditional branches, validation and state transitions** `!isOpen` (L18), `event.key === 'Escape' && !busy` (L21), `!busy` (L41), `products.length === 1` (L48), `imageSrc` (L65), `bulkApplied &&` (L81), `bulkApplied &&` (L86), `discountPerItem > 0` (L91), `busy &#124;&#124;` (L103), `busy &#124;&#124;` (L118), `busy &&` (L150), `progressLabel &#124;&#124;` (L152), `busy &#124;&#124;` (L168), `busy` (L172)
- **Responsive, focus and motion classes** `sm:space-y-6"`, `sm:p-4"`, `sm:flex-row`, `sm:gap-4"`, `sm:w-20`, `sm:items-center`, `sm:text-sm`, `sm:w-10`, `sm:h-10`, `sm:text-right"`, `sm:px-6`

### src/components/vendor/BulkOfferPreview.jsx

- **Source and status** [src/components/vendor/BulkOfferPreview.jsx:1](../frontend/web/src/components/vendor/BulkOfferPreview.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `getActiveBulkTierIndex`, `formatBulkUnitPrice`, `default BulkOfferPreview` · `getActiveBulkTierIndex(tiers = [], quantity = 0)` (L4), `formatBulkUnitPrice(value)` (L16), `BulkOfferPreview({ bulkPricing = [], basePrice = 0, quantity = 1 })` (L22)
- **Imports** `react` (`React`, `useMemo`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`normalizeBulkPricing`)
- **Consumers** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx)
- **Hooks and contexts** `useMemo`
- **Conditional branches, validation and state transitions** `!tiers.length` (L5), `Number(quantity) >= Number(tier.minQty ?? tier.minQuantity ?? 0)` (L9), `!Number.isFinite(amount)` (L18), `!tiers.length` (L33), `isActive` (L53), `isActive` (L57), `savePerUnit > 0 &&` (L60), `isActive` (L61)
- **Responsive, focus and motion classes** `sm:mb-3`, `sm:text-xs`
- **Colocated and directly importing tests** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx)

### src/components/vendor/BulkPricingTable.jsx

- **Source and status** [src/components/vendor/BulkPricingTable.jsx:1](../frontend/web/src/components/vendor/BulkPricingTable.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default BulkPricingTable` · `getMinQty(tier)` (L3), `BulkPricingTable({ bulkPricing, basePrice, currentQuantity })` (L5)
- **Imports** `react` (`React`)
- **Consumers** [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx)
- **Rendered headings and control labels** `Bulk Offers` (L27)
- **UI structure, form fields and accessibility attributes** `h3` (L27)
- **Conditional branches, validation and state transitions** `!bulkPricing &#124;&#124; bulkPricing.length === 0` (L6), `activeTierIndex >= 0` (L22), `basePrice > 0 &&` (L28), `basePrice > 0` (L34), `isActive` (L41), `isActive` (L45), `isActive &&` (L48), `isActive` (L53), `savingsPerUnit > 0 &&` (L56)

### src/components/vendor/CartItem.jsx

- **Source and status** [src/components/vendor/CartItem.jsx:1](../frontend/web/src/components/vendor/CartItem.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CartItem` · `CartItem({ item, onUpdateQuantity, onRemove, quantityEditingDisabled = false, removing = false, })` (L4), `calculateSavings()` (L13)
- **Imports** `react` (`React`), `react-icons/fi` (`FiTrash2`, `FiPlus`, `FiMinus`)
- **Consumers** [src/pages/Vendor/Cart.jsx](../frontend/web/src/pages/Vendor/Cart.jsx)
- **UI structure, form fields and accessibility attributes** `img → alt=item.productName` (L25), `h3` (L40), `button → onClick=() => onRemove && onRemove(item.productId) disabled=removing` (L43), `FiTrash2` (L49), `button → type="button" aria-label=ˋDecrease ${item.productName} quantityˋ onClick=() => onUpdateQuantity(item.productId, Math.max(item.minimumOrderQuantity, item.quantity - 1)) disabled=removing &#124;&#124; item.quantity <= item.minimumOrderQuantity` (L90), `FiMinus` (L90), `button → type="button" aria-label=ˋIncrease ${item.productName} quantityˋ onClick=() => onUpdateQuantity(item.productId, Math.min(item.availableStock, item.quantity + 1)) disabled=removing &#124;&#124; item.quantity >= item.availableStock` (L92), `FiPlus` (L92)
- **Event handlers, callbacks and links** `button.onClick → () => onRemove && onRemove(item.productId)` (L43), `button.onClick → () => onUpdateQuantity(item.productId, Math.max(item.minimumOrderQuantity, item.quantity - 1))` (L90), `button.onClick → () => onUpdateQuantity(item.productId, Math.min(item.availableStock, item.quantity + 1))` (L92)
- **Conditional branches, validation and state transitions** `item.unitPrice && item.bulkPrice` (L14), `item.productImage` (L24), `item.unitPrice !== item.bulkPrice &&` (L55), `item.unitPrice !== item.bulkPrice &&` (L65), `item.specialDiscountAmount > 0 &#124;&#124; item.bulkDiscountAmount > 0 &&` (L77), `item.specialDiscountAmount > 0 &&` (L79), `item.bulkDiscountAmount > 0 &&` (L80), `isQuantityLocked` (L88), `removing &#124;&#124;` (L90), `removing &#124;&#124;` (L92), `isQuantityLocked &&` (L96), `item.quantity >= item.availableStock && item.availableStock > 0 &&` (L107), `item.quantity < item.minimumOrderQuantity &&` (L113)
- **Responsive, focus and motion classes** `sm:p-4`, `sm:mb-4"`, `sm:flex-row`, `sm:gap-4"`, `sm:w-24`, `sm:h-24`, `sm:text-sm`, `sm:mb-3"`, `sm:text-lg`, `sm:items-center`, `sm:text-sm"`

### src/components/vendor/FilterPanel.jsx

- **Source and status** [src/components/vendor/FilterPanel.jsx:1](../frontend/web/src/components/vendor/FilterPanel.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default FilterPanel` · `getCategoryId(category)` (L4), `getCategoryName(category)` (L11), `FilterPanel({ categories, brands, onFilterChange, className = '' })` (L18), `handleCategoryToggle(category)` (L26), `handleBrandToggle(brand)` (L35), `handlePriceChange(field, value)` (L43), `handleAvailabilityChange(value)` (L49), `handleSortChange(value)` (L54), `applyFilters(filters)` (L59), `clearFilters()` (L73)
- **Imports** `react` (`React`, `useState`), `react-icons/fi` (`FiFilter`, `FiChevronDown`, `FiChevronUp`)
- **Consumers** [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx)
- **State and refs with defaults** `[isExpanded, setIsExpanded] → useState(true)` (L19), `[selectedCategoryIds, setSelectedCategoryIds] → useState([])` (L20), `[selectedBrands, setSelectedBrands] → useState([])` (L21), `[priceRange, setPriceRange] → useState({ min: '', max: '' })` (L22), `[availability, setAvailability] → useState('all')` (L23), `[sortBy, setSortBy] → useState('relevance')` (L24)
- **Hooks and contexts** `useState`
- **Rendered headings and control labels** `Filters` (L104), `Clear All` (L111), `Sort By` (L131), `Relevance` (L137), `Price: Low to High` (L138), `Price: High to Low` (L139), `Highest Rated` (L140), `Newest First` (L141), `Popularity` (L142), `Categories` (L148), `Brands` (L170), `Price Range (₹)` (L188), `Availability` (L209), `All` (L215), `In Stock` (L216), `Out of Stock` (L217)
- **UI structure, form fields and accessibility attributes** `FiFilter` (L103), `h3` (L104), `button → onClick=clearFilters` (L108), `button → onClick=() => setIsExpanded(!isExpanded)` (L115), `FiChevronUp` (L120), `FiChevronDown` (L122), `label` (L131), `select → onChange=(e) => handleSortChange(e.target.value)` (L132), `label` (L148), `label` (L153), `input → type="checkbox" onChange=() => handleCategoryToggle(category)` (L154), `label` (L170), `label` (L173), `input → type="checkbox" onChange=() => handleBrandToggle(brand)` (L174), `label` (L188), `input → type="number" placeholder="Min" onChange=(e) => handlePriceChange('min', e.target.value)` (L190), `input → type="number" placeholder="Max" onChange=(e) => handlePriceChange('max', e.target.value)` (L198), `label` (L209), `select → onChange=(e) => handleAvailabilityChange(e.target.value)` (L210)
- **Event handlers, callbacks and links** `button.onClick → clearFilters` (L108), `button.onClick → () => setIsExpanded(!isExpanded)` (L115), `select.onChange → (e) => handleSortChange(e.target.value)` (L132), `input.onChange → () => handleCategoryToggle(category)` (L154), `input.onChange → () => handleBrandToggle(brand)` (L174), `input.onChange → (e) => handlePriceChange('min', e.target.value)` (L190), `input.onChange → (e) => handlePriceChange('max', e.target.value)` (L198), `select.onChange → (e) => handleAvailabilityChange(e.target.value)` (L210)
- **Conditional branches, validation and state transitions** `typeof category === 'object'` (L5), `typeof category === 'object'` (L12), `selectedCategoryIds.includes(categoryId)` (L28), `selectedBrands.includes(brand)` (L36), `onFilterChange` (L60), `onFilterChange` (L79), `hasActiveFilters &&` (L107), `isExpanded` (L119), `isExpanded &&` (L128), `categories && categories.length > 0 &&` (L146), `brands && brands.length > 0 &&` (L168)
- **Responsive, focus and motion classes** `sm:p-4`, `sm:w-5`, `sm:h-5`, `sm:text-sm`, `sm:space-y-6"`, `sm:mb-2"`, `sm:px-4`, `sm:h-12`, `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`, `sm:text-sm"`, `sm:max-h-40`, `focus:ring-blue-500"`

### src/components/vendor/NotificationDrawer.jsx

- **Source and status** [src/components/vendor/NotificationDrawer.jsx:1](../frontend/web/src/components/vendor/NotificationDrawer.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default NotificationDrawer` · `NotificationDrawer({ isOpen, onClose, notifications = [] })` (L4), `getNotificationIcon(type)` (L5), `getNotificationColor(type)` (L22)
- **Imports** `react` (`React`), `react-icons/fi` (`FiBell`, `FiX`, `FiCheck`, `FiShoppingCart`, `FiTruck`, `FiPackage`, `FiTag`)
- **Consumers** [src/components/vendor/NotificationDrawer.test.jsx](../frontend/web/src/components/vendor/NotificationDrawer.test.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx)
- **Rendered headings and control labels** `Notifications` (L68), `Mark All as Read` (L118)
- **UI structure, form fields and accessibility attributes** `FiCheck` (L8), `FiTruck` (L10), `FiPackage` (L12), `FiShoppingCart` (L14), `FiTag` (L16), `FiBell` (L18), `FiBell` (L61), `h2` (L68), `button → onClick=onClose` (L70), `FiX` (L74), `FiBell` (L82), `button` (L118)
- **Event handlers, callbacks and links** `div.onClick → onClose` (L45), `button.onClick → onClose` (L70)
- **Conditional branches, validation and state transitions** `isOpen &&` (L44), `isOpen` (L54), `unreadCount > 0 &&` (L62), `notifications.length === 0` (L80), `!notification.read` (L91), `!notification.read &&` (L101), `notifications.length > 0 &&` (L116)
- **Responsive, focus and motion classes** `duration-300`
- **Colocated and directly importing tests** [src/components/vendor/NotificationDrawer.test.jsx](../frontend/web/src/components/vendor/NotificationDrawer.test.jsx)

### src/components/vendor/OrderCard.jsx

- **Source and status** [src/components/vendor/OrderCard.jsx:1](../frontend/web/src/components/vendor/OrderCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `OrderCard({ order, onViewDetails, onViewInvoice, onDownloadInvoice, onTrack, })` (L7), `getStatusColor(status)` (L14), `getStatusIcon(status)` (L37), `handleView()` (L54), `handleInvoice()` (L55), `handleDownload()` (L56), `handleTrack()` (L57)
- **Imports** `react` (`React`), `react-icons/fi` (`FiEye`, `FiFileText`, `FiDownload`, `FiMapPin`, `FiTruck`, `FiPackage`, `FiClock`)
- **Consumers** [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx)
- **UI structure, form fields and accessibility attributes** `FiPackage` (L40), `FiTruck` (L46), `FiClock` (L48), `FiPackage` (L50), `h3` (L65), `button → type="button" onClick=handleView aria-label="View order"` (L78), `FiEye` (L85), `button → type="button" onClick=handleInvoice aria-label="View invoice"` (L87), `FiFileText` (L94), `button → type="button" onClick=handleDownload aria-label="Download invoice"` (L96), `FiDownload` (L103), `button → type="button" onClick=handleTrack aria-label="Track order"` (L105), `FiMapPin` (L112), `FiTruck` (L169)
- **Event handlers, callbacks and links** `button.onClick → handleView` (L78), `button.onClick → handleInvoice` (L87), `button.onClick → handleDownload` (L96), `button.onClick → handleTrack` (L105)
- **Conditional branches, validation and state transitions** `onViewInvoice` (L55), `onDownloadInvoice` (L56), `onTrack` (L57), `order.items.length === 1` (L72), `order.items.length > 3 &&` (L127), `order.status === 'delivered' &#124;&#124; order.status === 'completed'` (L141), `order.status === 'completed'` (L144), `order.deliveryDate &#124;&#124; order.orderDate &#124;&#124;` (L147), `order.estimatedDelivery` (L150), `order.deliveryPartner &&` (L166)
- **Responsive, focus and motion classes** `sm:p-4`, `sm:mb-4"`, `sm:text-base`, `sm:text-sm`, `sm:w-5`, `sm:h-5"`, `sm:mb-4`, `sm:gap-2"`, `sm:flex-row`, `sm:items-center`, `sm:gap-4`, `sm:pt-4`, `sm:text-lg`

### src/components/vendor/OrderTimeline.jsx

- **Source and status** [src/components/vendor/OrderTimeline.jsx:1](../frontend/web/src/components/vendor/OrderTimeline.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default OrderTimeline` · `OrderTimeline({ timeline })` (L4), `getStepIcon(status)` (L9)
- **Imports** `react` (`React`), `react-icons/fi` (`FiCheck`, `FiClock`, `FiPackage`, `FiTruck`, `FiHome`)
- **Consumers** [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **Rendered headings and control labels** `Order Timeline` (L32)
- **UI structure, form fields and accessibility attributes** `FiCheck` (L12), `FiCheck` (L14), `FiPackage` (L16), `FiTruck` (L18), `FiTruck` (L20), `FiHome` (L22), `FiClock` (L24), `h3` (L32), `FiCheck` (L60), `h4` (L69)
- **Conditional branches, validation and state transitions** `!timeline &#124;&#124; timeline.length === 0` (L5), `currentStepIndex === -1` (L40), `step.completed` (L52), `index === currentStepIndex` (L54), `step.completed` (L59), `step.completed` (L69), `step.date &&` (L72), `step.completed` (L73), `index === currentStepIndex && !step.completed &&` (L78)
- **Responsive, focus and motion classes** `duration-500"`

### src/components/vendor/PageHeader.jsx

- **Source and status** [src/components/vendor/PageHeader.jsx:1](../frontend/web/src/components/vendor/PageHeader.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default PageHeader` · `PageHeader({ title, subtitle, actions, breadcrumbs })` (L3)
- **Imports** `react` (`React`)
- **Consumers** [src/pages/DeliveryPartner/Settings.jsx](../frontend/web/src/pages/DeliveryPartner/Settings.jsx), [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/Cart.jsx](../frontend/web/src/pages/Vendor/Cart.jsx), [src/pages/Vendor/Categories.jsx](../frontend/web/src/pages/Vendor/Categories.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx), [src/pages/Vendor/Profile.jsx](../frontend/web/src/pages/Vendor/Profile.jsx), [src/pages/Vendor/Settings.jsx](../frontend/web/src/pages/Vendor/Settings.jsx), [src/pages/Vendor/Wishlist.jsx](../frontend/web/src/pages/Vendor/Wishlist.jsx)
- **UI structure, form fields and accessibility attributes** `nav` (L8), `React.Fragment` (L10), `a → href=crumb.href` (L13), `h1` (L29)
- **Event handlers, callbacks and links** `a.href → crumb.href` (L13)
- **Conditional branches, validation and state transitions** `breadcrumbs && breadcrumbs.length > 0 &&` (L7), `index > 0 &&` (L11), `crumb.href` (L12), `index === breadcrumbs.length - 1` (L17), `subtitle &&` (L30), `actions &&` (L36)
- **Responsive, focus and motion classes** `sm:mb-6"`, `sm:gap-2`, `sm:text-sm`, `sm:mb-3"`, `sm:flex-row`, `sm:items-start`, `sm:gap-4"`, `sm:text-2xl`

### src/components/vendor/PaymentProofForm.jsx

- **Source and status** [src/components/vendor/PaymentProofForm.jsx:1](../frontend/web/src/components/vendor/PaymentProofForm.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default PaymentProofForm` · `PaymentProofForm({ orderId, onSuccess, disabled = false, submitLabel = 'Submit Payment Proof' })` (L6), `handleSubmit(event)` (L12)
- **Imports** `react` (`React`, `useState`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), `react-icons/fi` (`FiUpload`, `FiFileText`), [src/services/paymentService.js](../frontend/web/src/services/paymentService.js) (`paymentService`)
- **Consumers** [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **State and refs with defaults** `[utrNumber, setUtrNumber] → useState('')` (L7), `[screenshot, setScreenshot] → useState(null)` (L8), `[submitting, setSubmitting] → useState(false)` (L9), `[error, setError] → useState('')` (L10)
- **Hooks and contexts** `useState`
- **Rendered headings and control labels** `UTR Number` (L55), `Payment Screenshot` (L67)
- **UI structure, form fields and accessibility attributes** `form → onSubmit=handleSubmit` (L47), `label` (L55), `input → type="text" onChange=(e) => setUtrNumber(e.target.value) disabled=disabled &#124;&#124; submitting placeholder="Enter bank transfer UTR / reference number"` (L56), `label` (L67), `label` (L68), `FiFileText` (L74), `FiUpload` (L79), `input → type="file" disabled=disabled &#124;&#124; submitting onChange=(e) => setScreenshot(e.target.files?.[0] &#124;&#124; null)` (L84), `button → type="submit" disabled=disabled &#124;&#124; submitting` (L94)
- **Event handlers, callbacks and links** `form.onSubmit → handleSubmit` (L47), `input.onChange → (e) => setUtrNumber(e.target.value)` (L56), `input.onChange → (e) => setScreenshot(e.target.files?.[0] &#124;&#124; null)` (L84)
- **Conditional branches, validation and state transitions** `!utrNumber.trim()` (L16), `!screenshot` (L21), `onSuccess` (L36), `error &&` (L48), `disabled &#124;&#124;` (L60), `disabled` (L69), `screenshot` (L72), `disabled &#124;&#124;` (L88), `disabled &#124;&#124;` (L96), `submitting` (L99)
- **Responsive, focus and motion classes** `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`
- **Direct service bindings** `paymentService.uploadBankTransferProof` (L33)

### src/components/vendor/ProductCard.jsx

- **Source and status** [src/components/vendor/ProductCard.jsx:1](../frontend/web/src/components/vendor/ProductCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `ProductCard({ product, onAddToCart, onAddToWishlist, onViewDetails, selectable = false, selected = false, onToggleSelect, hideAddToCart = false, hideStock = false, })` (L7), `calculateDiscount()` (L32), `handleQuantityChange(delta)` (L39), `handleAddToCartClick()` (L49)
- **Imports** `react` (`React`, `useMemo`, `useState`), `react-router-dom` (`Link`), `react-icons/fi` (`FiShoppingCart`, `FiHeart`, `FiEye`, `FiStar`, `FiPlus`, `FiMinus`), [src/utils/productMapper.js](../frontend/web/src/utils/productMapper.js) (`getProductImageKey`), [src/utils/pricingCalculator.js](../frontend/web/src/utils/pricingCalculator.js) (`resolveEffectiveUnitPrice`)
- **Consumers** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx), [src/pages/Vendor/Dashboard.jsx](../frontend/web/src/pages/Vendor/Dashboard.jsx), [src/pages/Vendor/ProductDetails.jsx](../frontend/web/src/pages/Vendor/ProductDetails.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx)
- **State and refs with defaults** `[quantity, setQuantity] → useState(product.minimumOrderQuantity ?? product.moq ?? 1)` (L24)
- **Hooks and contexts** `useState`, `useMemo`
- **UI structure, form fields and accessibility attributes** `img → alt=product.name loading="lazy"` (L64), `label` (L74), `input → type="checkbox" disabled=!canSelect onChange=() => onToggleSelect?.(product) aria-label=ˋSelect ${product.name}ˋ` (L75), `button → onClick=() => onAddToWishlist && onAddToWishlist(product) type="button"` (L94), `FiHeart` (L100), `button → onClick=() => onViewDetails(product) type="button"` (L103), `FiEye` (L109), `Link → to=ˋ/vendor/products/${productId}ˋ title="View Details"` (L112), `FiEye` (L117), `h3` (L126), `FiStar` (L142), `button → type="button" onClick=() => handleQuantityChange(-1) disabled=quantity <= (product.minimumOrderQuantity ?? product.moq ?? 1)` (L167), `FiMinus` (L173), `button → type="button" onClick=() => handleQuantityChange(1) disabled=quantity >= (product.stock ?? 999)` (L176), `FiPlus` (L182), `button → type="button" onClick=handleAddToCartClick disabled=product.status === 'out_of_stock'` (L187), `FiShoppingCart` (L197)
- **Event handlers, callbacks and links** `input.onChange → () => onToggleSelect?.(product)` (L75), `button.onClick → () => onAddToWishlist && onAddToWishlist(product)` (L94), `button.onClick → () => onViewDetails(product)` (L103), `Link.to → ˋ/vendor/products/${productId}ˋ` (L112), `button.onClick → () => handleQuantityChange(-1)` (L167), `button.onClick → () => handleQuantityChange(1)` (L176), `button.onClick → handleAddToCartClick` (L187)
- **Conditional branches, validation and state transitions** `product.mrp && product.price` (L33), `newQuantity >= minQty && newQuantity <= maxStock` (L44), `onAddToCart` (L50), `selected` (L60), `selectable &&` (L72), `calculateDiscount() > 0 &&` (L86), `onViewDetails` (L102), `product.promotionEligibility?.special &&` (L131), `product.promotionEligibility?.bulk &&` (L132), `brand &&` (L135), `i < Math.floor(rating)` (L145), `product.mrp && product.mrp > product.price &&` (L159), `product.minimumOrderQuantity ?? product.moq ??` (L163), `!hideAddToCart &&` (L186), `product.status === 'out_of_stock'` (L192), `product.status === 'out_of_stock'` (L198)
- **Responsive, focus and motion classes** `duration-300`, `sm:h-48`, `sm:top-3`, `sm:left-3`, `focus:ring-blue-500"`, `sm:right-3"`, `sm:bottom-3`, `sm:right-3`, `sm:gap-2"`, `sm:p-4"`, `sm:text-base`, `sm:min-h-[40px]"`, `sm:mb-3"`, `sm:w-4`, `sm:h-4`, `sm:text-xl`, `sm:text-sm`, `sm:w-10`, `sm:h-10`, `sm:w-16`, `sm:h-12`
- **Colocated and directly importing tests** [src/components/vendor/ProductCard.test.jsx](../frontend/web/src/components/vendor/ProductCard.test.jsx)

### src/components/vendor/SearchBar.jsx

- **Source and status** [src/components/vendor/SearchBar.jsx:1](../frontend/web/src/components/vendor/SearchBar.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SearchBar` · `SearchBar({ onSearch, placeholder = 'Search products...', className = '' })` (L6), `scheduleSearch(value, immediate = false)` (L16), `handleSearch(value)` (L35), `handleClear()` (L40)
- **Imports** `react` (`React`, `useEffect`, `useRef`, `useState`), `react-icons/fi` (`FiSearch`, `FiX`)
- **Consumers** [src/components/vendor/SearchBar.test.jsx](../frontend/web/src/components/vendor/SearchBar.test.jsx), [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx), [src/pages/Vendor/Products.jsx](../frontend/web/src/pages/Vendor/Products.jsx)
- **State and refs with defaults** `[searchTerm, setSearchTerm] → useState('')` (L7), `debounceRef → useRef(null)` (L8)
- **Hooks and contexts** `useState`, `useRef`, `useEffect`
- **Effects and dependency arrays** `clearTimeout → []` (L10)
- **UI structure, form fields and accessibility attributes** `FiSearch` (L47), `input → type="text" onChange=(e) => handleSearch(e.target.value) placeholder=placeholder` (L48), `button → onClick=handleClear` (L56), `FiX` (L60)
- **Event handlers, callbacks and links** `input.onChange → (e) => handleSearch(e.target.value)` (L48), `button.onClick → handleClear` (L56)
- **Conditional branches, validation and state transitions** `debounceRef.current` (L11), `debounceRef.current` (L17), `!onSearch` (L21), `immediate` (L25), `searchTerm &&` (L55)
- **Responsive, focus and motion classes** `sm:left-4`, `sm:w-5`, `sm:h-5"`, `sm:pl-10`, `sm:pr-10`, `sm:h-12`, `focus:outline-none`, `focus:ring-2`, `focus:ring-blue-500`, `focus:border-transparent`, `sm:right-4`
- **Colocated and directly importing tests** [src/components/vendor/SearchBar.test.jsx](../frontend/web/src/components/vendor/SearchBar.test.jsx)

### src/components/vendor/StatsCard.jsx

- **Source and status** [src/components/vendor/StatsCard.jsx:1](../frontend/web/src/components/vendor/StatsCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `StatsCard({ title, value, icon })` (L3)
- **Imports** `react` (`React`)
- **Consumers** [src/pages/Vendor/Orders.jsx](../frontend/web/src/pages/Vendor/Orders.jsx)
- **Responsive, focus and motion classes** `sm:p-4`, `sm:text-xl`

### src/components/vendor/StatusBadge.jsx

- **Source and status** [src/components/vendor/StatusBadge.jsx:1](../frontend/web/src/components/vendor/StatusBadge.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default CallExpression` · `StatusBadge({ status, size = 'md' })` (L3), `getStatusConfig(status)` (L4)
- **Imports** `react` (`React`)
- **Consumers** [src/components/vendor/StatusBadge.test.jsx](../frontend/web/src/components/vendor/StatusBadge.test.jsx), [src/pages/Vendor/BankTransferPayment.jsx](../frontend/web/src/pages/Vendor/BankTransferPayment.jsx), [src/pages/Vendor/Invoices.jsx](../frontend/web/src/pages/Vendor/Invoices.jsx), [src/pages/Vendor/OrderDetails.jsx](../frontend/web/src/pages/Vendor/OrderDetails.jsx)
- **Colocated and directly importing tests** [src/components/vendor/StatusBadge.test.jsx](../frontend/web/src/components/vendor/StatusBadge.test.jsx)

### src/components/vendor/VendorAddressFields.jsx

- **Source and status** [src/components/vendor/VendorAddressFields.jsx:1](../frontend/web/src/components/vendor/VendorAddressFields.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default VendorAddressFields` · `VendorAddressFields({ value, onChange, errors = {}, idPrefix = 'vendor-address', })` (L6), `updateField(field, fieldValue)` (L12)
- **Imports** `react` (`React`)
- **Consumers** [src/components/settings/SettingsPage.jsx](../frontend/web/src/components/settings/SettingsPage.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx)
- **Rendered headings and control labels** `Address Line 1` (L22), `Address Line 2 (optional)` (L36), `Area` (L49), `City` (L60), `District` (L71), `State` (L82), `Country` (L93), `Pincode` (L103)
- **UI structure, form fields and accessibility attributes** `label → htmlFor=ˋ${idPrefix}-line1ˋ` (L22), `input → id=ˋ${idPrefix}-line1ˋ onChange=(e) => updateField('line1', e.target.value) required` (L25), `label → htmlFor=ˋ${idPrefix}-line2ˋ` (L36), `input → id=ˋ${idPrefix}-line2ˋ onChange=(e) => updateField('line2', e.target.value)` (L39), `label → htmlFor=ˋ${idPrefix}-areaˋ` (L49), `input → id=ˋ${idPrefix}-areaˋ onChange=(e) => updateField('area', e.target.value) required` (L50), `label → htmlFor=ˋ${idPrefix}-cityˋ` (L60), `input → id=ˋ${idPrefix}-cityˋ onChange=(e) => updateField('city', e.target.value) required` (L61), `label → htmlFor=ˋ${idPrefix}-districtˋ` (L71), `input → id=ˋ${idPrefix}-districtˋ onChange=(e) => updateField('district', e.target.value) required` (L72), `label → htmlFor=ˋ${idPrefix}-stateˋ` (L82), `input → id=ˋ${idPrefix}-stateˋ onChange=(e) => updateField('state', e.target.value) required` (L83), `label → htmlFor=ˋ${idPrefix}-countryˋ` (L93), `input → id=ˋ${idPrefix}-countryˋ onChange=(e) => updateField('country', e.target.value) required` (L94), `label → htmlFor=ˋ${idPrefix}-pincodeˋ` (L103), `input → id=ˋ${idPrefix}-pincodeˋ onChange=(e) => updateField('pincode', e.target.value) required` (L104)
- **Event handlers, callbacks and links** `input.onChange → (e) => updateField('line1', e.target.value)` (L25), `input.onChange → (e) => updateField('line2', e.target.value)` (L39), `input.onChange → (e) => updateField('area', e.target.value)` (L50), `input.onChange → (e) => updateField('city', e.target.value)` (L61), `input.onChange → (e) => updateField('district', e.target.value)` (L72), `input.onChange → (e) => updateField('state', e.target.value)` (L83), `input.onChange → (e) => updateField('country', e.target.value)` (L94), `input.onChange → (e) => updateField('pincode', e.target.value)` (L104)
- **Conditional branches, validation and state transitions** `errors.line1` (L27), `value.line1 &#124;&#124;` (L28), `errors.line1 &&` (L32), `value.line2 &#124;&#124;` (L42), `errors.area` (L52), `value.area &#124;&#124;` (L53), `errors.area &&` (L57), `errors.city` (L63), `value.city &#124;&#124;` (L64), `errors.city &&` (L68), `errors.district` (L74), `value.district &#124;&#124;` (L75), `errors.district &&` (L79), `errors.state` (L85), `value.state &#124;&#124;` (L86), `errors.state &&` (L90), `errors.country` (L96), `value.country &#124;&#124;` (L97), `errors.pincode` (L106), `value.pincode &#124;&#124;` (L107), `errors.pincode &&` (L111)
- **Responsive, focus and motion classes** `sm:space-y-4"`, `sm:grid-cols-2`, `sm:gap-4"`

### src/components/vendor/WishlistCard.jsx

- **Source and status** [src/components/vendor/WishlistCard.jsx:1](../frontend/web/src/components/vendor/WishlistCard.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default WishlistCard` · `WishlistCard({ item, onAddToCart, onRemove, onToggleNotify, disabled = false })` (L4), `getStatusColor(status)` (L5), `getStatusText(status)` (L18)
- **Imports** `react` (`React`), `react-icons/fi` (`FiHeart`, `FiShoppingCart`, `FiTrash2`, `FiBell`)
- **Consumers** [src/pages/Vendor/Wishlist.jsx](../frontend/web/src/pages/Vendor/Wishlist.jsx)
- **UI structure, form fields and accessibility attributes** `img → alt=item.productName` (L36), `h3` (L47), `button → onClick=() => onRemove && onRemove(item.id)` (L53), `FiTrash2` (L58), `button → onClick=() => onAddToCart && onAddToCart(item) disabled=disabled &#124;&#124; item.status === 'out_of_stock'` (L105), `FiShoppingCart` (L114), `button → onClick=() => onToggleNotify(item.id)` (L118), `FiBell` (L127)
- **Event handlers, callbacks and links** `button.onClick → () => onRemove && onRemove(item.id)` (L53), `button.onClick → () => onAddToCart && onAddToCart(item)` (L105), `button.onClick → () => onToggleNotify(item.id)` (L118)
- **Conditional branches, validation and state transitions** `item.brand &&` (L49), `item.mrp &&` (L72), `item.wholesalePrice &&` (L75), `item.rating != null &&` (L82), `i < Math.floor(item.rating)` (L89), `item.reviews != null &&` (L97), `disabled &#124;&#124;` (L107), `item.status === 'out_of_stock'` (L109), `item.status === 'out_of_stock'` (L115), `onToggleNotify &&` (L117), `item.notifyWhenAvailable` (L121), `item.notifyWhenAvailable` (L125)
- **Responsive, focus and motion classes** `sm:p-4`, `sm:flex-row`, `sm:gap-4"`, `sm:w-24`, `sm:h-24`, `sm:text-sm`, `sm:mb-3"`, `sm:text-lg`, `sm:w-4`, `sm:h-4`, `sm:h-12`, `sm:px-4`

### src/context/AuthContext.jsx

- **Source and status** [src/context/AuthContext.jsx:1](../frontend/web/src/context/AuthContext.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `useAuth`, `AuthProvider` · `useAuth()` (L12), `AuthProvider({ children })` (L20), `initializeAuth()` (L92), `onStorage(e)` (L102), `login(mobile, password)` (L120), `verify2FALogin(userId, code)` (L136), `register(userData)` (L147), `logout()` (L178)
- **Imports** `react` (`createContext`, `useCallback`, `useContext`, `useEffect`, `useState`), [src/services/authService.js](../frontend/web/src/services/authService.js) (`authService`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`), [src/utils/loginErrorMapper.js](../frontend/web/src/utils/loginErrorMapper.js) (`mapLoginError`), [src/utils/apiResponse.js](../frontend/web/src/utils/apiResponse.js) (`getUserFacingErrorMessage`), [src/utils/authStorage.js](../frontend/web/src/utils/authStorage.js) (`clearAuthStorage`, `getCsrfToken`, `getRefreshToken`, `persistSession`), [src/utils/csrf.js](../frontend/web/src/utils/csrf.js) (`fetchCsrfToken`), [src/utils/roleMap.js](../frontend/web/src/utils/roleMap.js) (`mapBackendRoleToFrontend`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx), [src/context/AuthContext.test.jsx](../frontend/web/src/context/AuthContext.test.jsx), [src/hooks/useLogout.js](../frontend/web/src/hooks/useLogout.js), [src/hooks/useProfile.js](../frontend/web/src/hooks/useProfile.js), [src/layouts/AdminLayout.jsx](../frontend/web/src/layouts/AdminLayout.jsx), [src/layouts/DashboardLayout.jsx](../frontend/web/src/layouts/DashboardLayout.jsx), [src/layouts/SuperAdminLayout.jsx](../frontend/web/src/layouts/SuperAdminLayout.jsx), [src/layouts/SupplierDashboardLayout.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.jsx), [src/layouts/VendorLayout.jsx](../frontend/web/src/layouts/VendorLayout.jsx), [src/pages/Admin/Profile.jsx](../frontend/web/src/pages/Admin/Profile.jsx), [src/pages/Auth/Login.jsx](../frontend/web/src/pages/Auth/Login.jsx), [src/pages/Auth/Login.test.jsx](../frontend/web/src/pages/Auth/Login.test.jsx), [src/pages/Auth/Register.jsx](../frontend/web/src/pages/Auth/Register.jsx), [src/pages/Auth/Register.test.jsx](../frontend/web/src/pages/Auth/Register.test.jsx), [src/pages/Home/Home.jsx](../frontend/web/src/pages/Home/Home.jsx), [src/pages/Vendor/Checkout.jsx](../frontend/web/src/pages/Vendor/Checkout.jsx), [src/routes/ProtectedRoute.jsx](../frontend/web/src/routes/ProtectedRoute.jsx)
- **State and refs with defaults** `[user, setUser] → useState(null)` (L21), `[role, setRole] → useState(null)` (L22), `[isAuthenticated, setIsAuthenticated] → useState(false)` (L23), `[loading, setLoading] → useState(true)` (L24)
- **Hooks and contexts** `useContext`, `useState`, `useCallback`, `useEffect`, `AuthContext`
- **Effects and dependency arrays** `restoreSession, setLoading, initializeAuth → [restoreSession]` (L91), `clearSession, JSON.parse, localStorage.getItem, window.alert, window.addEventListener, window.removeEventListener → [clearSession]` (L101)
- **UI structure, form fields and accessibility attributes** `AuthContext.Provider → value=value` (L207)
- **Conditional branches, validation and state transitions** `!context` (L14), `!frontendRole` (L29), `!refreshToken` (L65), `e.key !== 'session_replaced'` (L103), `payload.requires2FA` (L125), `refreshToken` (L182), `!getCsrfToken()` (L183)
- **Direct service bindings** `authService.getCurrentUser` (L54), `authService.refreshToken` (L76), `authService.login` (L122), `authService.verify2FALogin` (L138), `authService.register` (L151), `authService.logout` (L186)
- **Colocated and directly importing tests** [src/context/AuthContext.test.jsx](../frontend/web/src/context/AuthContext.test.jsx), [src/pages/Auth/Login.test.jsx](../frontend/web/src/pages/Auth/Login.test.jsx), [src/pages/Auth/Register.test.jsx](../frontend/web/src/pages/Auth/Register.test.jsx)

### src/context/MaintenanceContext.jsx

- **Source and status** [src/context/MaintenanceContext.jsx:1](../frontend/web/src/context/MaintenanceContext.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `MaintenanceProvider`, `useMaintenanceMode`, `default MaintenanceProvider` · `refreshMaintenanceStatus()` (L9), `unwrapPayload(response)` (L12), `MaintenanceProvider({ children })` (L16), `useMaintenanceMode()` (L56)
- **Imports** `react` (`createContext`, `useCallback`, `useContext`, `useEffect`, `useMemo`, `useState`), [src/services/api.js](../frontend/web/src/services/api.js) (`api`), [src/utils/loginErrorMapper.js](../frontend/web/src/utils/loginErrorMapper.js) (`getFriendlyMaintenanceMessage`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx), [src/components/common/MaintenanceBanner.jsx](../frontend/web/src/components/common/MaintenanceBanner.jsx), [src/pages/SuperAdmin/SystemSettings.jsx](../frontend/web/src/pages/SuperAdmin/SystemSettings.jsx)
- **State and refs with defaults** `[maintenanceMode, setMaintenanceMode] → useState(false)` (L17), `[maintenanceMessage, setMaintenanceMessage] → useState('')` (L18), `[loading, setLoading] → useState(true)` (L19)
- **Hooks and contexts** `useState`, `useCallback`, `useEffect`, `useMemo`, `useContext`, `MaintenanceContext`
- **Effects and dependency arrays** `refreshMaintenanceStatus → [refreshMaintenanceStatus]` (L37)
- **UI structure, form fields and accessibility attributes** `MaintenanceContext.Provider → value=value` (L52)

### src/layouts/AdminLayout.jsx

- **Source and status** [src/layouts/AdminLayout.jsx:1](../frontend/web/src/layouts/AdminLayout.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default AdminLayout` · `AdminLayout()` (L26), `isActive(path)` (L53)
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiBox`, `FiFolder`, `FiPackage`, `FiTruck`, `FiSettings`, `FiMenu`, `FiX`, `FiBell`, `FiLifeBuoy`, `FiTag`, `FiUser`, `FiShare2`, `FiRotateCcw`), [src/components/admin/NotificationDrawer.jsx](../frontend/web/src/components/admin/NotificationDrawer.jsx) (`NotificationDrawer`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js) (`useNotifications`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx), [src/layouts/AdminLayout.supplierNav.test.jsx](../frontend/web/src/layouts/AdminLayout.supplierNav.test.jsx), [tests/integration/auth-logout-flow.integration.test.jsx](../frontend/web/tests/integration/auth-logout-flow.integration.test.jsx), [tests/integration/navigation-flow.integration.test.jsx](../frontend/web/tests/integration/navigation-flow.integration.test.jsx)
- **State and refs with defaults** `[sidebarOpen, setSidebarOpen] → useState(true)` (L27), `[notificationOpen, setNotificationOpen] → useState(false)` (L28)
- **Hooks and contexts** `useState`, `useLocation`, `useLogoutConfirm`, `useMobileSidebar`, `useNotifications`, `useAuth`
- **UI structure, form fields and accessibility attributes** `PortalSidebar → id="admin-sidebar" menuItems=menuItems brandSubtitle="Admin Portal" sidebarOpen=sidebarOpen mobileMenuOpen=mobileMenuOpen onMobileClose=closeMobileMenu onLogoutClick=requestLogout isActive=isActive` (L57), `button → type="button" onClick=toggleMobileMenu aria-label=mobileMenuOpen ? 'Close menu' : 'Open menu' aria-expanded=mobileMenuOpen aria-controls="admin-sidebar"` (L72), `FiX → size=20` (L80), `FiMenu → size=20` (L80), `button → type="button" onClick=() => setSidebarOpen(!sidebarOpen) aria-label="Toggle sidebar"` (L82), `FiMenu → size=20` (L88), `button → type="button" onClick=() => setNotificationOpen(true) aria-label="Notifications"` (L93), `FiBell → size=20` (L99), `main` (L120), `Outlet` (L121), `NotificationDrawer → isOpen=notificationOpen onClose=() => setNotificationOpen(false) notifications=notifications onMarkAsRead=markAsRead onMarkAllAsRead=markAllAsRead` (L125), `LogoutConfirmDialog` (L133)
- **Event handlers, callbacks and links** `PortalSidebar.onMobileClose → closeMobileMenu` (L57), `PortalSidebar.onLogoutClick → requestLogout` (L57), `button.onClick → toggleMobileMenu` (L72), `button.onClick → () => setSidebarOpen(!sidebarOpen)` (L82), `button.onClick → () => setNotificationOpen(true)` (L93), `NotificationDrawer.onClose → () => setNotificationOpen(false)` (L125), `NotificationDrawer.onMarkAsRead → markAsRead` (L125), `NotificationDrawer.onMarkAllAsRead → markAllAsRead` (L125)
- **Conditional branches, validation and state transitions** `sidebarOpen` (L68), `mobileMenuOpen` (L76), `mobileMenuOpen` (L80), `unreadCount > 0 &&` (L100), `unreadCount > 9` (L102)
- **Responsive, focus and motion classes** `overflow-x-hidden"`, `duration-300`, `sm:px-6`, `sm:py-4`, `sm:gap-4"`, `sm:gap-4`, `lg:flex`, `sm:p-2`, `md:block`, `sm:p-6`
- **Colocated and directly importing tests** [src/layouts/AdminLayout.supplierNav.test.jsx](../frontend/web/src/layouts/AdminLayout.supplierNav.test.jsx), [tests/integration/auth-logout-flow.integration.test.jsx](../frontend/web/tests/integration/auth-logout-flow.integration.test.jsx), [tests/integration/navigation-flow.integration.test.jsx](../frontend/web/tests/integration/navigation-flow.integration.test.jsx)

### src/layouts/DashboardLayout.jsx

- **Source and status** [src/layouts/DashboardLayout.jsx:1](../frontend/web/src/layouts/DashboardLayout.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default DashboardLayout` · `DashboardLayout({ role })` (L6), `handleLogout()` (L11)
- **Imports** `react` (`useState`), `react-router-dom` (`Outlet`, `useNavigate`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), `react-icons/fa` (`FaBars`, `FaTimes`, `FaUserCircle`, `FaSignOutAlt`, `FaHome`, `FaBox`, `FaUsers`, `FaTruck`, `FaChartBar`, `FaCog`, `FaShieldAlt`)
- **State and refs with defaults** `[sidebarOpen, setSidebarOpen] → useState(false)` (L9)
- **Hooks and contexts** `useAuth`, `useNavigate`, `useState`
- **UI structure, form fields and accessibility attributes** `FaHome` (L18), `FaUsers` (L19), `FaBox` (L20), `FaChartBar` (L21), `FaCog` (L22), `FaHome` (L25), `FaBox` (L26), `FaTruck` (L27), `FaUsers` (L28), `FaCog` (L29), `FaHome` (L32), `FaBox` (L33), `FaBox` (L34), `FaChartBar` (L35), `FaCog` (L36), `FaHome` (L39), `FaTruck` (L40), `FaChartBar` (L41), `FaCog` (L42), `aside` (L63), `nav` (L80), `a → href=item.path` (L82), `FaUserCircle` (L97), `button → onClick=handleLogout` (L104), `FaSignOutAlt` (L108), `button → onClick=() => setSidebarOpen(!sidebarOpen)` (L119), `FaTimes → size=24` (L123), `FaBars → size=24` (L123), `main` (L134), `Outlet` (L135)
- **Event handlers, callbacks and links** `a.href → item.path` (L82), `button.onClick → handleLogout` (L104), `button.onClick → () => setSidebarOpen(!sidebarOpen)` (L119), `div.onClick → () => setSidebarOpen(false)` (L141)
- **Conditional branches, validation and state transitions** `sidebarOpen` (L65), `user?.name &#124;&#124;` (L100), `sidebarOpen` (L123), `sidebarOpen &&` (L140)
- **Responsive, focus and motion classes** `duration-300`, `lg:translate-x-0ˋ`, `lg:ml-64"`, `sm:px-6`, `lg:px-8"`, `sm:p-6`, `lg:p-8"`, `lg:hidden"`

### src/layouts/DeliveryLayout.jsx

- **Source and status** [src/layouts/DeliveryLayout.jsx:1](../frontend/web/src/layouts/DeliveryLayout.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default DeliveryLayout` · `DeliveryLayout()` (L20), `isActive(path)` (L43)
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiPackage`, `FiFileText`, `FiDollarSign`, `FiUser`, `FiSettings`, `FiMenu`, `FiX`, `FiBell`), [src/components/delivery/NotificationDrawer.jsx](../frontend/web/src/components/delivery/NotificationDrawer.jsx) (`NotificationDrawer`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`), [src/hooks/useDelivery.js](../frontend/web/src/hooks/useDelivery.js) (`useDelivery`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx)
- **State and refs with defaults** `[sidebarOpen, setSidebarOpen] → useState(true)` (L21), `[notificationOpen, setNotificationOpen] → useState(false)` (L22)
- **Hooks and contexts** `useState`, `useLocation`, `useLogoutConfirm`, `useMobileSidebar`, `useDelivery`
- **UI structure, form fields and accessibility attributes** `PortalSidebar → id="delivery-sidebar" menuItems=menuItems brandSubtitle="Delivery Portal" sidebarOpen=sidebarOpen mobileMenuOpen=mobileMenuOpen onMobileClose=closeMobileMenu onLogoutClick=requestLogout isActive=isActive` (L47), `button → type="button" onClick=toggleMobileMenu aria-label=mobileMenuOpen ? 'Close menu' : 'Open menu' aria-expanded=mobileMenuOpen aria-controls="delivery-sidebar"` (L62), `FiX → size=20` (L70), `FiMenu → size=20` (L70), `button → type="button" onClick=() => setSidebarOpen(!sidebarOpen) aria-label="Toggle sidebar"` (L72), `FiMenu → size=20` (L78), `button → type="button" onClick=() => setNotificationOpen(true) aria-label="Notifications"` (L83), `FiBell → size=20` (L89), `main` (L106), `Outlet` (L107), `NotificationDrawer → isOpen=notificationOpen onClose=() => setNotificationOpen(false) notifications=deliveryNotifications onMarkAsRead=markNotificationRead onMarkAllAsRead=markAllNotificationsRead` (L111), `LogoutConfirmDialog` (L119)
- **Event handlers, callbacks and links** `PortalSidebar.onMobileClose → closeMobileMenu` (L47), `PortalSidebar.onLogoutClick → requestLogout` (L47), `button.onClick → toggleMobileMenu` (L62), `button.onClick → () => setSidebarOpen(!sidebarOpen)` (L72), `button.onClick → () => setNotificationOpen(true)` (L83), `NotificationDrawer.onClose → () => setNotificationOpen(false)` (L111), `NotificationDrawer.onMarkAsRead → markNotificationRead` (L111), `NotificationDrawer.onMarkAllAsRead → markAllNotificationsRead` (L111)
- **Conditional branches, validation and state transitions** `sidebarOpen` (L58), `mobileMenuOpen` (L66), `mobileMenuOpen` (L70), `unreadCount > 0` (L90), `deliveryProfile?.name &#124;&#124;` (L98)
- **Responsive, focus and motion classes** `overflow-x-hidden"`, `duration-300`, `sm:px-6`, `sm:py-4`, `sm:gap-4"`, `sm:gap-4`, `lg:flex`, `sm:p-2`, `md:block`, `sm:p-6`

### src/layouts/SuperAdminLayout.jsx

- **Source and status** [src/layouts/SuperAdminLayout.jsx:1](../frontend/web/src/layouts/SuperAdminLayout.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SuperAdminLayout` · `SuperAdminLayout()` (L29), `isActive(path)` (L56)
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiMonitor`, `FiPackage`, `FiBarChart2`, `FiSettings`, `FiMenu`, `FiX`, `FiBell`, `FiUserCheck`, `FiUserPlus`, `FiTool`, `FiClipboard`, `FiShare2`, `FiCreditCard`, `FiFileText`, `FiRotateCcw`, `FiTrash2`), [src/components/superadmin/NotificationDrawer.jsx](../frontend/web/src/components/superadmin/NotificationDrawer.jsx) (`NotificationDrawer`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js) (`useNotifications`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx), [src/layouts/SuperAdminLayout.test.jsx](../frontend/web/src/layouts/SuperAdminLayout.test.jsx)
- **State and refs with defaults** `[sidebarOpen, setSidebarOpen] → useState(true)` (L30), `[notificationOpen, setNotificationOpen] → useState(false)` (L31)
- **Hooks and contexts** `useState`, `useLocation`, `useAuth`, `useLogoutConfirm`, `useMobileSidebar`, `useNotifications`
- **UI structure, form fields and accessibility attributes** `PortalSidebar → id="super-admin-sidebar" menuItems=menuItems brandSubtitle="Platform" sidebarOpen=sidebarOpen mobileMenuOpen=mobileMenuOpen onMobileClose=closeMobileMenu onLogoutClick=requestLogout isActive=isActive` (L70), `button → type="button" onClick=toggleMobileMenu aria-label=mobileMenuOpen ? 'Close menu' : 'Open menu' aria-expanded=mobileMenuOpen aria-controls="super-admin-sidebar"` (L85), `FiX → size=20` (L93), `FiMenu → size=20` (L93), `button → type="button" onClick=() => setSidebarOpen(!sidebarOpen) aria-label="Toggle sidebar"` (L95), `FiMenu → size=20` (L101), `button → type="button" onClick=() => setNotificationOpen(true) aria-label="Notifications"` (L106), `FiBell → size=20` (L112), `main` (L133), `Outlet` (L134), `NotificationDrawer → isOpen=notificationOpen onClose=() => setNotificationOpen(false) notifications=notifications loading=notificationsLoading error=notificationsError onRetry=refreshNotifications onMarkRead=markAsRead onMarkAllRead=markAllAsRead` (L138), `LogoutConfirmDialog` (L149)
- **Event handlers, callbacks and links** `PortalSidebar.onMobileClose → closeMobileMenu` (L70), `PortalSidebar.onLogoutClick → requestLogout` (L70), `button.onClick → toggleMobileMenu` (L85), `button.onClick → () => setSidebarOpen(!sidebarOpen)` (L95), `button.onClick → () => setNotificationOpen(true)` (L106), `NotificationDrawer.onClose → () => setNotificationOpen(false)` (L138), `NotificationDrawer.onRetry → refreshNotifications` (L138), `NotificationDrawer.onMarkRead → markAsRead` (L138), `NotificationDrawer.onMarkAllRead → markAllAsRead` (L138)
- **Conditional branches, validation and state transitions** `sidebarOpen` (L81), `mobileMenuOpen` (L89), `mobileMenuOpen` (L93), `unreadCount > 0 &&` (L113), `unreadCount > 9` (L115)
- **Responsive, focus and motion classes** `overflow-x-hidden"`, `duration-300`, `sm:px-6`, `sm:py-4`, `sm:gap-4"`, `sm:gap-4`, `lg:flex`, `sm:p-2`, `md:block`, `sm:p-6`
- **Colocated and directly importing tests** [src/layouts/SuperAdminLayout.test.jsx](../frontend/web/src/layouts/SuperAdminLayout.test.jsx)

### src/layouts/SupplierDashboardLayout.jsx

- **Source and status** [src/layouts/SupplierDashboardLayout.jsx:1](../frontend/web/src/layouts/SupplierDashboardLayout.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default SupplierDashboardLayout` · `SupplierDashboardLayout()` (L17)
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiUsers`, `FiFolder`, `FiPackage`, `FiSettings`, `FiMenu`, `FiX`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx), [src/layouts/SupplierDashboardLayout.test.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.test.jsx)
- **State and refs with defaults** `[sidebarOpen, setSidebarOpen] → useState(true)` (L18)
- **Hooks and contexts** `useState`, `useLocation`, `useAuth`, `useLogoutConfirm`, `useMobileSidebar`
- **UI structure, form fields and accessibility attributes** `PortalSidebar → id="supplier-dashboard-sidebar" menuItems=menuItems brandSubtitle="Supplier Dashboard" sidebarOpen=sidebarOpen mobileMenuOpen=mobileMenuOpen onMobileClose=closeMobileMenu onLogoutClick=requestLogout isActive=(path) => location.pathname === path` (L29), `button → type="button" onClick=toggleMobileMenu aria-label=mobileMenuOpen ? 'Close menu' : 'Open menu' aria-expanded=mobileMenuOpen aria-controls="supplier-dashboard-sidebar"` (L43), `FiX → size=20` (L51), `FiMenu → size=20` (L51), `button → type="button" onClick=() => setSidebarOpen((open) => !open) aria-label="Toggle sidebar"` (L53), `FiMenu → size=20` (L59), `main` (L72), `Outlet` (L73), `LogoutConfirmDialog` (L77)
- **Event handlers, callbacks and links** `PortalSidebar.onMobileClose → closeMobileMenu` (L29), `PortalSidebar.onLogoutClick → requestLogout` (L29), `button.onClick → toggleMobileMenu` (L43), `button.onClick → () => setSidebarOpen((open) => !open)` (L53)
- **Conditional branches, validation and state transitions** `sidebarOpen` (L40), `mobileMenuOpen` (L47), `mobileMenuOpen` (L51)
- **Responsive, focus and motion classes** `overflow-x-hidden`, `duration-300`, `sm:px-6`, `sm:py-4"`, `lg:hidden"`, `lg:flex"`, `sm:block"`, `sm:p-6"`
- **Colocated and directly importing tests** [src/layouts/SupplierDashboardLayout.test.jsx](../frontend/web/src/layouts/SupplierDashboardLayout.test.jsx)

### src/layouts/VendorLayout.jsx

- **Source and status** [src/layouts/VendorLayout.jsx:1](../frontend/web/src/layouts/VendorLayout.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default VendorLayout` · `VendorLayout()` (L27), `isActive(path)` (L58)
- **Imports** `react` (`React`, `useState`), `react-router-dom` (`Outlet`, `Link`, `useLocation`), `react-icons/fi` (`FiGrid`, `FiBox`, `FiFolder`, `FiShoppingCart`, `FiTruck`, `FiFileText`, `FiHeart`, `FiUser`, `FiSettings`, `FiMenu`, `FiX`, `FiBell`, `FiRotateCcw`), [src/components/vendor/NotificationDrawer.jsx](../frontend/web/src/components/vendor/NotificationDrawer.jsx) (`NotificationDrawer`), [src/components/common/PortalSidebar.jsx](../frontend/web/src/components/common/PortalSidebar.jsx) (`PortalSidebar`), [src/hooks/useLogoutConfirm.jsx](../frontend/web/src/hooks/useLogoutConfirm.jsx) (`useLogoutConfirm`), [src/hooks/useMobileSidebar.js](../frontend/web/src/hooks/useMobileSidebar.js) (`useMobileSidebar`), [src/hooks/useNotifications.js](../frontend/web/src/hooks/useNotifications.js) (`useNotifications`), [src/hooks/useCart.js](../frontend/web/src/hooks/useCart.js) (`useCart`), [src/hooks/useWishlist.js](../frontend/web/src/hooks/useWishlist.js) (`useWishlist`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx)
- **State and refs with defaults** `[sidebarOpen, setSidebarOpen] → useState(true)` (L28), `[notificationOpen, setNotificationOpen] → useState(false)` (L29)
- **Hooks and contexts** `useState`, `useLocation`, `useLogoutConfirm`, `useMobileSidebar`, `useNotifications`, `useCart`, `useWishlist`, `useAuth`
- **UI structure, form fields and accessibility attributes** `PortalSidebar → id="vendor-sidebar" menuItems=menuItems brandSubtitle="Vendor Portal" sidebarOpen=sidebarOpen mobileMenuOpen=mobileMenuOpen onMobileClose=closeMobileMenu onLogoutClick=requestLogout isActive=isActive` (L62), `button → type="button" onClick=toggleMobileMenu aria-label=mobileMenuOpen ? 'Close menu' : 'Open menu' aria-expanded=mobileMenuOpen aria-controls="vendor-sidebar"` (L77), `FiX → size=20` (L85), `FiMenu → size=20` (L85), `button → type="button" onClick=() => setSidebarOpen(!sidebarOpen) aria-label="Toggle sidebar"` (L87), `FiMenu → size=20` (L93), `Link → to="/vendor/cart" aria-label="Cart"` (L98), `FiShoppingCart → size=20` (L103), `Link → to="/vendor/wishlist" aria-label="Wishlist"` (L111), `FiHeart → size=20` (L116), `button → type="button" onClick=() => setNotificationOpen(true) aria-label="Notifications"` (L124), `FiBell → size=20` (L130), `main` (L151), `Outlet` (L152), `NotificationDrawer → isOpen=notificationOpen onClose=() => setNotificationOpen(false) notifications=notifications` (L156), `LogoutConfirmDialog` (L162)
- **Event handlers, callbacks and links** `PortalSidebar.onMobileClose → closeMobileMenu` (L62), `PortalSidebar.onLogoutClick → requestLogout` (L62), `button.onClick → toggleMobileMenu` (L77), `button.onClick → () => setSidebarOpen(!sidebarOpen)` (L87), `Link.to → "/vendor/cart"` (L98), `Link.to → "/vendor/wishlist"` (L111), `button.onClick → () => setNotificationOpen(true)` (L124), `NotificationDrawer.onClose → () => setNotificationOpen(false)` (L156)
- **Conditional branches, validation and state transitions** `sidebarOpen` (L73), `mobileMenuOpen` (L81), `mobileMenuOpen` (L85), `cartCount > 0 &&` (L104), `cartCount > 9` (L106), `wishlistCount > 0 &&` (L117), `wishlistCount > 9` (L119), `unreadCount > 0 &&` (L131), `unreadCount > 9` (L133)
- **Responsive, focus and motion classes** `overflow-x-hidden"`, `duration-300`, `sm:px-6`, `sm:py-4`, `sm:gap-4"`, `sm:gap-4`, `lg:flex`, `sm:p-2`, `md:block`, `sm:p-6`

### src/routes/ProtectedRoute.jsx

- **Source and status** [src/routes/ProtectedRoute.jsx:1](../frontend/web/src/routes/ProtectedRoute.jsx#L1) · Implemented in source. See part 5 for directly observed test results.
- **Exports and signatures** `default ProtectedRoute` · `ProtectedRoute({ children, requiredRole })` (L5)
- **Imports** `react-router-dom` (`Navigate`), [src/context/AuthContext.jsx](../frontend/web/src/context/AuthContext.jsx) (`useAuth`), [src/utils/roleMap.js](../frontend/web/src/utils/roleMap.js) (`getDashboardRoute`)
- **Consumers** [src/App.jsx](../frontend/web/src/App.jsx), [src/routes/ProtectedRoute.test.jsx](../frontend/web/src/routes/ProtectedRoute.test.jsx), [src/routes/SupplierDashboardAuthorization.test.jsx](../frontend/web/src/routes/SupplierDashboardAuthorization.test.jsx)
- **Hooks and contexts** `useAuth`
- **UI structure, form fields and accessibility attributes** `Navigate → to="/login" replace` (L17), `Navigate → to=getDashboardRoute(role) replace` (L21)
- **Event handlers, callbacks and links** `Navigate.to → "/login"` (L17), `Navigate.to → getDashboardRoute(role)` (L21)
- **Conditional branches, validation and state transitions** `loading` (L8), `!isAuthenticated` (L16), `requiredRole && role !== requiredRole` (L20)
- **Colocated and directly importing tests** [src/routes/ProtectedRoute.test.jsx](../frontend/web/src/routes/ProtectedRoute.test.jsx), [src/routes/SupplierDashboardAuthorization.test.jsx](../frontend/web/src/routes/SupplierDashboardAuthorization.test.jsx)

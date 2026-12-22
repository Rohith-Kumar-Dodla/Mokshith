# DailyDropp Supplier Dashboard redesign

**Functional lock decision · NOT READY FOR LOCK**

## 1. Executive summary

The Supplier Dashboard is a Super Admin workspace for a shared supplier catalogue, procurement requests, warehouse receipts and supplier finance. The new interface uses the same customer orders, product records, supplier allocations, receipts and session as the other DailyDropp dashboards. Procurement receipt values are available across both finance views. Actual supplier payments and balances require a settlement ledger and approved accounting rules.

## 2. Initial repository audit

The starting branch was `clientChanges` at `9cf9459c`, with earlier home, Super Admin and procurement changes already in the working tree. The audit covered the frontend and backend handovers, priority reports, readiness audit and the latest Super Admin report. The workspace already had a Super Admin role gate, supplier cards, canonical products/categories, supplier-specific mapping and price-history records, order allocation and partial receipt APIs, and delivery assignment checks. The network product list was organized by association. Request browsing, warehouse receiving and supplier payments had no dedicated Supplier Dashboard routes. The existing supplier finance handler returned procurement amounts and had no settlement ledger. [Super Admin finalization](DAILYDROPP_SUPER_ADMIN_FINALIZATION.md) · [Readiness audit](DAILYDROPP_FINAL_READINESS_AUDIT.md)

## 3. Existing functionality reused

The shared portal sidebar and Super Admin design system, authentication, settings, notification centre, supplier onboarding, supplier category associations, supplier product mapping and price-history writes, customer orders, allocation API, warehouse receipt API, delivery gates and transaction views remain operational. The earlier per-supplier category and product URLs are retained.

## 4. Supplier Dashboard sidebar

| Section | Links |
| --- | --- |
| Overview | Dashboard |
| Supplier Network | Suppliers, Categories, Products |
| Procurement | Procurement Requests, Warehouse Receiving |
| Finance | Supplier Payments |
| Dashboard switch and footer | Open Super Admin Dashboard, Logout |

The header includes the sidebar toggle, current workspace, actual unread notification link and profile menu. The supplier settings URL redirects to the same Super Admin Preferences tab. The existing persisted refresh interval controls the supplier overview while it is visible.

## 5. Frontend changes

The overview uses unique catalogue counts, canonical request statuses, actual recent supplier notifications and explicit unavailable states for supplier payments. Suppliers retain cards and gain a link into centralized onboarding and four detail tabs. Category cards have a detail route and a category-prefilled product editor. The product workspace supports search, supplier/category/status filters, unique product cards in a responsive list, product creation or selection, and multiple independently configured supplier associations. Product details show quotes, quantities and status with a management dialog.

Procurement Requests and Warehouse Receiving present the same supplier request records with progress, line-level actions and linked Super Admin records. The Supplier Payments list presents procurement value and verified receipt value. It offers a date filter and starts with all accessible history.

## 6. Backend changes

- Added protected procurement catalogue reads and create actions so the Supplier Dashboard can use canonical identities and paginate unique products independently of the existing association-list API.
- Added protected Admin catalogue draft reads, configuration and explicit publication actions. These use the original category/product identity and validate the fields accepted on write.
- Extended the existing supplier transaction response with receiving summaries, filters and receipt values. The previous response fields and omitted-date behavior for existing API callers remain supported.
- Added procurement state and actor history, unit snapshots, paid-or-COD eligibility, supplier minimum checks, consistent idempotency and scoped CSRF to procurement and supplier writes. The older direct supplier order creation endpoint delegates to shared allocation and request creation.
- Extended existing notification producers for supplier associations and connected related request links.

## 7. Product and category architecture

`Category` remains the shared category identity. New procurement categories carry an internal visibility flag and are visible to authorized catalogue staff. Explicit publication through Admin is required for customer visibility. A child category needs an active published parent before publication.

`Product` remains the canonical item identity. New master records require a unique SKU, a canonical category, unit and pack size for packs and boxes. They use the existing `SUPPLIER_ONLY` scope. No units are automatically converted and no product identities are merged by name. Admin can save a customer listing draft or explicitly publish it against the same record, with its own selling price, description, GST and minimum quantity. Existing Admin product editing remains available for published listings.

## 8. Supplier-product associations

`SupplierProduct` continues to identify a supplier/product pair and store its own procurement price, recorded quantity, minimum purchase quantity, availability and price history. The new workflow can associate the canonical category using the existing supplier category service. Supplier cards and product details reflect these shared associations. Supplier quote updates preserve the storefront selling price. Multi-supplier price ranking is omitted because currently persisted quotes do not have a comparable tax-basis field. The interface shows each quote individually.

## 9. Admin catalogue integration

Admin Categories can see internal procurement categories and publish them with confirmation. Admin Products includes a procurement listings panel for configuring and publishing the original identities. Customer pricing comes from the listing configuration. The Admin order detail shows the backend receiving summary. The existing role-specific Admin portal remains in place.

## 10. Super Admin integration

The Super Admin Supplier Allocation remains order-card based and manages both ordinary and split allocations. Supplier requests link back to the order and allocation routes. Super Admin Payments and Supplier Payments share the supplier transaction endpoint and use the same receipt values. The dashboard switch, inbox and Settings reuse the current Super Admin session. Existing authorization rejects unrelated roles.

## 11. Single and split allocation

Allocations link to the original customer order and exact order product. Existing grouping supports several suppliers for the same item and consolidates compatible allocations by supplier and customer order. The server checks quantities and availability state, uses the original order's payment eligibility, rejects the total above the ordered amount and snapshots the agreed price. Changes to a product or to a supplier’s current quote do not rewrite existing requests. MongoDB’s per-order allocation claim and existing unique keys serialize writes and deduplicate requests.

## 12. Request lifecycle

The Supplier Requests workspace exposes canonical states and actor-attributed transitions. A user can prepare a WhatsApp draft and separately record manual dispatch, acknowledgement, confirmation, preparation or collection. Draft generation in the new workspace does not record dispatch, acceptance or delivery. The older WhatsApp API continues its legacy stage when called without the new draft option. The link sends no client address or personal information. Rejection and cancellation before receiving preserve the original record and release affected active allocations for later sourcing. Legacy requests that predate the allocation link are retained.

## 13. Warehouse receiving

Both portals invoke `POST /supplier-orders/:id/receipts`. The shared service stores only accepted quantities, actor, time and operation identifier. The per-order lock and document version comparison prevent cumulative over-receipt. Repeating identical receipt input returns the prior result. Reuse of the key for a different quantity is rejected. Receipt completion is derived by product for the linked order. Customer stock reservations already happen through checkout. The supplier receipt does not reapply the checkout stock adjustment. A damaged, incorrect or short-closed receipt with stock or financial adjustments still needs an explicit reconciliation workflow.

## 14. Delivery assignment eligibility

Managed orders require all required product quantities plus the existing eligible order/payment state. Supplier selection, request creation, dispatch and partial receipt remain insufficient. The same check protects assignment and offer APIs. Historical unmanaged orders retain the prior behavior. In-progress legacy orders with inconsistent request/mapping links need review using actual shipment and receipt evidence.

## 15. Supplier payments

The two finance views use one supplier transaction endpoint. Open commitments use request snapshot costs excluding cancelled or rejected requests. Verified receipt value is accepted units multiplied by the line’s agreed unit price, using integer paise for summation. It is a procurement gross value. Supplier paid amounts, net payable balances, invoice/proof history, adjustments and overpayment safeguards require actual settlement records and approved terms. There is no supplier settlement mutation, payout button or inferred paid status in this delivery.

## 16. Notifications

The supplier top bar links to the existing Super Admin inbox. It uses persisted notifications and the same unread count. The overview refreshes on the existing notification listener and persisted polling interval. Existing onboarding, supplier status, mapping price and request event publishers are reused. Association edits, warehouse receipts and order readiness are connected to the corresponding staff workflow. External delivery failure and supplier payment events have no authoritative provider or settlement producer here.

## 17. Affected API inventory

All paths retain the existing application API prefixes.

| Endpoint | Scope and effect |
| --- | --- |
| `GET/POST /procurement-catalog/products` | Super Admin. Unique or master product reads, product association detail via `productId`, and canonical product creation |
| `GET /procurement-catalog/categories/:id`, `POST /procurement-catalog/categories` | Super Admin. Read or create shared procurement categories |
| `GET /categories/manage` | Admin and Super Admin. Includes internal category identities |
| `GET/PATCH /staff-catalog/drafts[/:id]` | Staff draft list and explicit customer listing configuration or publication |
| `PATCH /staff-catalog/categories/:id/publish` | Staff explicit category publication |
| `GET /super-admin/supplier-network/{dashboard,categories,settings}` | Existing network reads, unique counts and persisted preference |
| `PATCH /super-admin/supplier-network/settings` | Existing preference write with CSRF |
| `/super-admin/suppliers` and existing onboarding and category/product association endpoints | Existing Super Admin routes. `linkCategory` opts into maintaining canonical supplier category association during product linking |
| `GET /super-admin/transactions` | Existing query with optional `requestId`, `requestSearch`, `requestStage`, `receiving` and `includeSupplierReceiving` |
| `POST /supplier-allocations`, `POST /supplier-allocations/requests` | Shared allocation and request creation with Super Admin write authority and CSRF |
| `POST /supplier-orders[/...status,receipts,send-whatsapp,whatsapp-opened]` | Existing routes use Super Admin mutation authority and CSRF. WhatsApp supports an opt-in draft-only query |
| `GET /orders?receiving=true`, assignment and offer APIs, notification reads | Existing order, delivery and notification contracts reused |

## 18. Database schema and indexing

Optional fields extend existing models. Category adds a procurement-only visibility flag, Product adds pack size, and SupplierOrder adds optional unit snapshots and status history. Existing SKU, supplier-product pair, request allocation key and receipt structures are reused. No new collection or index migration was introduced. Legacy records continue to load when they lack these fields.

## 19. Migration requirements

No destructive migration or backfill was executed. Existing names, catalogue scope, mappings, prices, receipts and fulfilment history were retained. Review historical in-progress orders before closing them, as the platform cannot reconstruct physical receipt from historic request status alone.

## 20. Security and authorization

Supplier dashboard access and procurement mutations require Super Admin. Staff catalogue publication uses the existing Admin or Super Admin role. Customer-facing catalogue routes omit internal identities and supplier quotes. Scoped writes validate input and use CSRF. Supplier app routes do not expose banking credentials, provider secrets or protected customer details. Test fixtures were isolated and outbound delivery was not used.

## 21. Test execution

| Check | Result |
| --- | --- |
| Pre-change frontend baseline | 91 suites, 372 tests passed |
| Pre-change scoped backend baseline | 4 suites, 31 tests passed |
| Frontend `npm.cmd test -- --run --maxWorkers=3` | 91 suites, 372 tests passed |
| Backend `npm.cmd test -- --runInBand --forceExit` with the six integration suites below | 6 suites, 47 tests passed |
| Frontend `npm.cmd run lint` | Passed without warnings |
| Backend `npm.cmd run lint` | Passed with zero errors and 31 warnings, matching the prior count |
| Frontend `npm.cmd run build` | Passed |
| `git diff --check` | Passed |

The backend run selected `supplierDashboard.workflow`, `supplier.superAdmin`, `supplierCategory.superAdmin`, `supplierCatalog.superAdmin`, `warehouseAssignment.superAdmin` and `superAdmin.finalization`. The new workflow exercised a customer-created test order, protected draft publication, independent supplier prices, one single-supplier line, one split line, repeated request creation, receipt idempotency, alternate-role denial, warehouse receipt values and delivery assignment after full receipt. It also verified that receipt did not deduct the customer's inventory again.

During verification, a catalogue API test found a missing default grouped view. The default was made explicit in the service and the final test passed. An early frontend run found an ambiguous Logout selector after opening the profile menu, and a dashboard KPI timing failure. The selector was corrected and both checks passed in the full rerun.

## 22. Browser verification

The Chromium regression passed **42 tests** using `npx.cmd playwright test --config=playwright.p2.config.ts supplier-dashboard.spec.ts superadmin-operations.spec.ts p2-portal.spec.ts superadmin-finalization.spec.ts`. This exercised workspace switching, product creation and association, Admin configuration, request and receipt workflows, and all seven primary routes at 320, 375, 768, 1024, 1280, 1440 and 1920 px. Browser tests used isolated API fixtures. The backend integration suites exercised persisted records.

WebKit passed **11 Supplier Dashboard tests**. Its activity fixture returned one notification for several unrelated category queries, which revealed duplicate activity rows in the interface. The overview now deduplicates by notification ID, and the fixture applies category filters. A final targeted Chromium run passed the activity deep link and workspace settings checks after that correction.

## 23. Files changed

- Frontend Supplier Dashboard pages and layout · `layouts/SupplierDashboardLayout.jsx`, `pages/SupplierDashboard/{Dashboard,Suppliers,SupplierDetails,Categories,Products,ProductEditor,ProductDetails,Operations,Settings}.jsx`, `App.jsx`.
- Frontend integrations · `pages/Admin/{Products,Categories,Orders,ProcurementListings,PublishProcurementCategory}.jsx`, `components/admin/AdminOrderManagement.jsx`, `pages/SuperAdmin/{Orders,Payments,Settings}.jsx`, `components/settings/SettingsPage.jsx`, `components/superadmin/OperationsView.jsx`, `hooks/useCategories.js`, `services/{categoryService,procurementCatalogService,supplierAllocationService}.js`.
- Backend · `routes/v1.routes.js`, `modules/category/{category.controller,category.model,category.repository,category.routes,category.service}.js`, `modules/product/{product.model,product.service}.js`, `modules/supplier/{networkCatalog.routes,networkCatalog.service,supplierCategory.service,supplierProduct.service,supplierProduct.validation}.js`, `modules/procurement/{orderReceiving,supplierAllocation.routes,supplierAllocation.service,supplierOrder.controller,supplierOrder.model,supplierOrder.routes,supplierOrder.service,supplierOrder.validation}.js`, `modules/superAdmin/{operations.service,operations.validation,superAdmin.routes}.js`, `modules/notification/businessNotification.service.js`.
- Verification · `tests/e2e/supplier-dashboard.spec.ts`, `playwright.p2.config.ts`, `layouts/SupplierDashboardLayout.test.jsx` and `tests/integration/supplierDashboard.workflow.test.js`.

## 24. Existing functionality preserved

Existing supplier onboarding, catalogue variants, supplier association routes, operational prices, prior Super Admin workspace routes and settings, orders, order history, checkout and customer payment records remain in use. Legacy route aliases remain mounted.

## 25. Limitations and unresolved blockers

- Supplier settlement, payment proof, accounting approvals, available supplier inventory with reserved/available quantities, and cross-supplier tax-basis comparison lack authoritative records or approved policy. Recorded association quantity reflects a supplier quote or catalogue record.
- Supplier communications require manual send and confirmation. WhatsApp provider delivery acknowledgements and failure reconciliation are unverified.
- Warehouse exception workflows for damaged, wrong or short-closed lines require business rules and reconciliation. Existing receipt quantities remain protected.
- Production verification of private data handling, session/CSRF across origins, provider callbacks, operational monitoring, backups and release deployment remains open. [Production readiness audit](DAILYDROPP_FINAL_READINESS_AUDIT.md)

## 26. Client decisions still required

Confirm which supplier receipt lines become payable, supplier tax and invoice accounting, whether and how partial payments and adjustments are handled, payment evidence requirements, purchase approval authority, expiry/reconciliation of supplier requests, and how to handle damaged or short deliveries after partial intake.

## 27. Manual acceptance checklist

- Onboard a supplier through User Management, verify supplier counts and open all four details tabs.
- Create a procurement category and product, associate two suppliers at different quotes, and verify the records are private until explicitly published.
- Configure the same product in Admin at a different selling price and confirm it is published only after approval.
- Place a synthetic two-item order, source one item from a single supplier and split the other, then open both requests in the Supplier Dashboard.
- Record supplier responses, receive part of the request, verify assignment remains blocked, complete intake and assign an eligible driver.
- Reconcile the verified receipt values shown in the two finance workspaces. Confirm actual paid status only after an authorized settlement ledger exists.
- Switch dashboards, verify unread notifications and confirm the refresh interval persists after reauthentication.

## 28. Final readiness

**NOT READY FOR LOCK.** The integrated catalogue, procurement and receiving workflows are implemented in the repository. Financial settlement remains a functional acceptance blocker. Staging, client acceptance, operational exception handling and external delivery confirmation still require evidence. No deployment, production seed, customer notification or real payment was performed.

## 29. Recommendations for the Admin phase

Keep the existing procurement discovery surfaces and receiving status in the Admin catalogue and order workflow. Preserve role separation for allocation, receipt and future settlements. Carry forward shared product identity and independent selling and procurement prices. Bring the approved settlement and receiving-exception policies into scope before adding financial or inventory adjustment actions.

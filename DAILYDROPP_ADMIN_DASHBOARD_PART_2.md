# DailyDropp Admin Dashboard Part 2

## Status

Implementation is partial. Delivery operations, support, account settings, notifications, and deletion-request improvements are integrated with the existing services. Supplier reservations and territorial authorization are release blockers. Client acceptance and production release remain open.

## Baseline and audit

Part 1 reported 750 backend tests, 373 frontend tests, and 148 fixture-based Chrome tests. The workspace was on `clientChanges` at `9cf9459c` with in-progress changes across client workspaces. Part 2 uses that working tree as its baseline.

Reviewed the Part 1 implementation report, repository handover and README material, Super Admin finalization, Supplier Dashboard redesign, readiness and procurement reports. Traced Admin route handlers and role middleware, warehouse quantity checks, allocation and receipt state, and the existing authentication, support, and notification services. The source showed warehouse-driven checkout, supplier mapping quantities used as quotes, an existing DeliveryOffer lifecycle, a case-insensitive category index declaration, and no Admin-to-territory relationship. Support previously sent customer reply details to a global operations audience and lacked per-operator read state. The legacy user password endpoint skipped current-password verification.

## Delivery Partners

The existing assignment page reuses offer creation, ownership, confirmation, warehouse receiving and versioned assignment. Both staff workspaces load receiving information, recheck eligibility before submission, and link to the corresponding order and supplier allocation. The page adds four operational tabs, counts, date and area filters, page navigation, a directory, and tracking. Only recorded position updates with timestamps are presented as location data. The distance service uses warehouse and destination coordinates with the Haversine formula. The UI labels this as straight-line distance. Replacing an active offer requires a reason, which is recorded in the offer audit. Offer writes reuse idempotency keys across retries.

The directory shows real account status and assignment counts. Partner-declared availability, online presence, route-provider guidance, and territorial constraints remain open. Queue pagination in this page is client-side over existing backend results, and the order discovery request is bounded by the existing order endpoint. Backend delivery detail enforces buyer ownership and delivery-partner assignment. Archived offer history is limited to the authenticated delivery partner's entries. Tracking coordinates are read via the authorized endpoint. No new proof download or cancellation contract was added.

## Support

Admin uses the existing ticket collection and customer conversation, with server pagination, escaped search, status, priority and assignee filters, overview counts, a responsive list-to-detail workspace, and a linked-order action. A customer's linked order is checked against ownership at creation. Assignment and customer replies persist before notification. Support socket activity is addressed to the customer, involved assignees and Super Admin, and does not contain chat text. The Admin page polls while visible as a fallback.

Replies use optimistic version checks and optional message keys for safe retry. Each staff user has an independent read timestamp. The mark-read request includes the timestamp the operator saw, preserving a customer reply that arrives between the detail fetch and read update. Resolution notes are customer-visible. A private internal note or attachment-store workflow is still unavailable. Historical attachment URLs retain their storage format and newly supplied references require HTTPS. No new upload or direct attachment download is exposed.

## Settings, profile and account security

`/admin/profile` redirects to the Profile tab of `/admin/settings`. The shared settings page supplies Profile, Account, Security, Notifications and Preferences. Admin can edit their name or replace the profile image through the authorized upload. The profile refresh updates the navbar identity. Registered identifiers stay read-only for Admin because the repository lacks a verified identifier-change workflow. Warehouse pickup information is read-only in the Admin account tab, with the existing Super Admin configuration authority preserved.

Profile writes accept approved fields and route uploaded profile images through the existing storage handler. Profile reads use private no-store responses. Upload validation, progress and preview are available in the UI. The authenticated password route and its legacy alias require the current password, enforce existing policy and rate limits, revoke refresh tokens and clear the active session. The UI signs the Admin out after success. Login, TOTP setup and secure token-based password recovery retain their existing contracts. Future OTP-based password recovery remains pending. Test provider credentials were unavailable for real OTP delivery.

Admin's optional order preference controls confirmations of their own order status actions. Required operational and security alerts stay enabled. The persisted dashboard refresh interval controls the dashboard polling fallback. Dates remain in the business timezone.

## Notification architecture and recipients

The existing notification collection stores per-user rows and deduplication keys. The navbar bell shows the real unread count and opens the Admin inbox. Read changes use CSRF-protected writes and emit a per-user invalidation. The inbox supports read state, category, pagination and authorized portal links. Other tabs update on socket events and refresh on focus or polling. Retention remains the existing application policy.

| Business event | Recipients and authority |
| --- | --- |
| Catalogue category changes, product commercial changes, offer changes, supplier allocation prepared | Active Super Admins via mandatory monitored events |
| Order status update by an Admin | Super Admin monitoring and optional confirmation to the acting Admin under their persisted preference |
| Delivery status | Existing customer and partner recipients, Super Admin monitoring, and the creating Admin where the current offer supplies an actor |
| Support creation, reply, assignment, escalation, resolution and reopening | Super Admin monitoring. Assigned Admin receives assignment and customer reply alerts. Customer receives staff replies and status updates. |
| Delete request and review | Super Admin receives new requests. The requester receives the existing decision notification. |
| Password and profile changes | Super Admin security or profile monitoring. Admin receives a mandatory personal password-change notification. |
| Payments, refunds, returns and supplier requests | Existing domain publishers and existing role rules. A complete provider-run event matrix and territorial recipients remain open. |

## Delete requests

The shared request dialog and API require a meaningful reason. Existing duplicate-pending protection, stale-record checks, reference integrity, Super Admin review, archive behavior and decision notification remain authoritative. Direct restricted catalogue deletion stays blocked. The test suite exercises the established protected deletion workflow.

## Supplier inventory and checkout

Supplier procurement price and recorded quote quantity live on `SupplierProduct`. Allocations capture units and the procurement price snapshot per order line. Supplier requests group those lines. Warehouse receiving records what arrived and preserves checked-out warehouse balances from double deduction. Existing orders and invoices hold their historical financial snapshots.

No authoritative supplier physical balance, reservation source, supplier-side fulfillment confirmation, or reconciliation ownership was identified. Supplier quotes may represent advisory or stale quantities. Reserving against them could either reject valid procurement or permit overselling. The client must approve the physical stock source, who confirms and updates it, treatment of partial and damaged receipts, and how cancellations release stock across existing requests. A reservation ledger would then need atomic availability checks, idempotent receipts, and reconciliation for pre-existing allocations. The current quote values cannot safely be backfilled as available units.

Checkout continues to use warehouse inventory. Supplier-only stock still cannot make a product orderable. No production stock or financial data was changed.

## Territorial authorization

`User.serviceArea` is free text associated with delivery partner information. Customer addresses carry city and PIN, and warehouses carry locations. No persisted relationship identifies which staff user controls which territory, how an order is assigned at creation, or how a change in address or warehouse affects an existing order. Existing global Admin permissions for these operational requests remain in the code. No new Admin or supplier was assigned a territory.

| Resource | Current enforcement | Territorial status |
| --- | --- | --- |
| Catalogue and commercial settings | Existing catalogue Admin and Super Admin roles | Global catalogue treatment remains existing behavior |
| Dashboard, orders, returns, procurement, warehousing and delivery | Existing staff roles and customer or partner ownership checks where applicable | Area filtering, direct object lookup and write restrictions are unresolved |
| Support | Customer ticket ownership, Admin/Super Admin staff queue, and targeted realtime and notification recipients | Staff ticket and reassignment territories are unresolved |
| Notifications and sockets | Per-user records and rooms, plus existing operator event channels | Persisted recipient routing is narrower for support and delivery. General operational rooms still require territorial enforcement. |
| Documents and export | Existing document/role/ownership rules | No scope-driven resolution of historical ownership or exports |
| Unassigned Admin | Existing role access | The release policy must define the restricted state and require explicit assignment or explicit global delegation. |

The required client decision is the authoritative territory key, its derivation for existing and new orders and tickets, Super Admin-only assignment and delegation, supplier/driver eligibility, and the handling of users or records with missing assignments. Production rollout must wait for enforcement in queries, mutations, protected files, exports and sockets.

## Navigation and branding

The Admin sidebar groups Dashboard, Catalogue, Operations and Customer Service. Staff settings and profile are in the navbar menu, with the bell linking to the inbox. Direct URLs remain available. The shell uses the repository DailyDropp brand assets and responsive sidebar.

## Implementation paths

Frontend under `Production/ME`

- `src/App.jsx`, `src/layouts/AdminLayout.jsx`, `src/layouts/AdminLayout.supplierNav.test.jsx`
- `src/pages/Admin/Dashboard.jsx`, `src/pages/Admin/DeliveryAssignment.jsx`, `src/pages/Admin/Support.jsx`, `src/pages/Admin/Support.assignees.test.jsx`, `src/pages/Admin/Settings.jsx`, `src/pages/Admin/Notifications.jsx`
- `src/components/admin/DeleteRequestDialog.jsx`, `src/components/settings/SettingsPage.jsx`, `src/components/settings/WarehouseOriginPanel.jsx`
- `src/hooks/useDeliveryAssignment.js`, `src/hooks/useNotifications.js`, `src/hooks/useSettings.js`
- `src/services/authService.js`, `src/services/supportService.js`, `src/utils/adminDeliveryMapper.js`
- `playwright.admin-live.config.ts`, `tests/e2e/helpers/adminLiveServer.ts`, `tests/e2e/admin-live.spec.ts`, `tests/e2e/superadmin-finalization.spec.ts`

Backend under `Production/b2b-backend`

- `src/config/loadEnv.js`
- `src/modules/admin/admin.service.js`, `src/modules/auth/auth.routes.js`, `src/modules/auth/auth.service.js`, `src/modules/category/category.controller.js`, `src/modules/deleteRequest/deleteRequest.validation.js`
- `src/modules/logistics/logistics.controller.js`, `src/modules/logistics/logistics.model.js`, `src/modules/logistics/logistics.routes.js`, `src/modules/logistics/logistics.service.js`, `src/modules/logistics/logistics.validation.js`
- `src/modules/notification/businessNotification.service.js`, `src/modules/notification/notification.routes.js`, `src/modules/notification/notification.service.js`, `src/modules/order/order.service.js`, `src/modules/procurement/supplierAllocation.service.js`
- `src/modules/promotion/promotion.controller.js`, `src/modules/promotion/promotion.service.js`, `src/modules/supplier/staffCatalog.service.js`
- `src/modules/support/support.controller.js`, `src/modules/support/support.model.js`, `src/modules/support/support.routes.js`, `src/modules/support/support.service.js`, `src/modules/support/support.validation.js`
- `src/modules/user/user.controller.js`, `src/modules/user/user.routes.js`, `src/modules/user/user.service.js`, `src/modules/userSettings/userSettings.model.js`, `src/modules/userSettings/userSettings.validation.js`
- `tests/integration/admin.part2.integration.test.js`, `tests/helpers/adminBrowserBackend.js`

## Database and endpoints

The Support collection adds optional message keys, last customer message timestamp, per-staff read dates, resolution notes and the assignee/update index. Logistics gains an optional location timestamp. UserSettings gains an optional Admin dashboard interval. Existing records can omit all new fields. Historic ticket read state and GPS timestamps are not inferred. The new Support index can be dropped independently on rollback.

- `GET /api/v1/support/all` gains paged staff summaries, assignee filtering and per-user unread flags. `PATCH /api/v1/support/:id/read` marks through a supplied timestamp. `POST /api/v1/support`, `POST /api/v1/support/:id/reply`, and the assign/status writes use existing ownership controls and CSRF.
- `GET /api/v1/admin/users?role=DELIVERY_PARTNER` returns an operational directory with workload aggregation. `GET /api/v1/logistics/:id` checks buyer ownership or assignment for non-staff callers. Offer creation accepts an audited replacement reason. Staff shipment/offer mutations use CSRF.
- `GET /api/v1/users/me`, `PUT /api/v1/users/me`, `POST /api/v1/users/profile-image`, `POST /api/v1/auth/change-password`, `PUT /api/v1/users/change-password`, and `PUT /api/v1/settings` use shared account and preference services.
- `GET /api/v1/notifications`, `GET /api/v1/notifications/unread-count`, `PATCH /api/v1/notifications/:id/read`, and `PATCH /api/v1/notifications/read-all` continue to operate per user. `POST /api/v1/delete-requests` requires a reason.
- No new production migration was executed. The authorized staging category-name duplicate preflight from the Part 1 report still applies before the new unique index is built. Check the staging index status and resolve reviewed collisions with the catalogue owner before applying the index. Rollback can remove the named case-insensitive index independently of the original index.

## Verification and manual acceptance

Local regression runs use official Node 22.23.5 after checksum verification. Isolated HTTP regression and browser scenarios use synthetic accounts. Staging access and provider test credentials are unconfirmed.

| Check | Observed result |
| --- | --- |
| Backend full Jest regression | 753 passed in 80 suites. Jest forced worker exit after the suites completed. |
| Frontend full Vitest regression | 373 passed in 91 files. An earlier run timed out in an AuthContext assertion under concurrent load. The two-worker rerun passed. |
| Chrome with isolated API fixtures | 148 passed |
| Chrome against the real local backend | 1 passed. Exercised real authenticated sessions, profile save and reload, creation of a persisted support ticket, and reading the Admin reply as the customer. |
| Focused backend follow-up | 4 passed in 2 suites, covering Part 2 support, notifications, profile and password change, delivery isolation, and synthetic payment webhook idempotency. |
| Frontend production build and lint | Passed |
| Backend lint | Zero errors and 30 existing warnings |
| Whitespace check | `git diff --check` passed |

- Exercise category, product, offer, supplier mapping, checkout, allocation, warehouse receiving, delivery and return with one synthetic order and reconcile the original invoice.
- Verify Admin and Super Admin actions and private files against approved territories after the assignment rules are implemented.
- Verify profile image storage and replacement, customer ticket/attachment access, account recovery, and signed payment or notification provider callbacks with authorized staging credentials.
- Review branded desktop and mobile layouts and complete client approval after these workflow checks.

## Acceptance gates

| Gate | Status |
| --- | --- |
| Supplier stock reservations | Blocked on authoritative inventory and reconciliation decisions |
| Territorial Admin permissions | Blocked on approved assignment and access model |
| Staging category index | Pending authorized read-only staging preflight |
| Node 22 | Local runtime verified |
| Provider callbacks | Partially resolved. The synthetic payment capture test verified a signed payload, recorded payment and order transitions, and idempotent replay. Staging provider and notification callback verification remain pending. |
| Real backend browser verification | Partially resolved. Profile and support passed against isolated MongoDB and the running Express app with test Redis. Full checkout-to-delivery and return browser journeys remain open. |
| Client acceptance and production release | Open. Keep the Admin Dashboard unlocked. |


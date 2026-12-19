# DailyDropp Admin Dashboard Part 1

## 1. Executive summary

The eight Admin routes now use the existing operational data and catalogue. Admin can configure and publish an existing product, assemble product offers across catalogue pages, inspect stock and supplier quotes, and use the shared order, return, and supplier allocation workspaces.

Part 1 acceptance remains open. Supplier quote quantities lack an authoritative supplier stock and reservation ledger. The repository grants Admin access by role and lacks per-Admin territorial assignments for these operations. These gaps affect the requested supplier-stock, serviceability, and assignment-scope guarantees.

## 2. Pre-implementation audit

- Branch `clientChanges` began at `9cf9459c`, after `cc8c8828`, `f54e4a25`, `34a71fae`, `0e359225`, and `ba10c6ec`. The worktree had substantial in-progress storefront, Super Admin, Supplier, procurement, returns, and platform changes. The implementation used those files as the current baseline.
- Reviewed the frontend and backend project documentation and the Supplier Dashboard redesign, Super Admin finalization, readiness, and procurement/warehouse implementation reports. The Supplier report distinguishes supplier quotes from physical inventory and describes the Super Admin-only supplier request and intake boundaries.
- Traced routes in `Production/ME/src/App.jsx` and `Production/b2b-backend/src/routes/v1.routes.js`. Legacy Admin screens included a public product-list source, duplicate category displays, a native multi-select capped by the first 100 product results, a warehouse stock editor, and older order and return views.
- Traced `Product`, `Category`, `Supplier`, `SupplierProduct`, `Inventory`, `Promotion`, `Order`, `Logistics`, `ReturnRequest`, `SupplierAllocation`, and `SupplierOrder`. Existing indexes include the product SKU, supplier/product pair, inventory product/warehouse pair, allocation idempotency key, supplier request key, and order status and date indexes.
- Authenticated routes use existing role, CSRF, validation, protected file, idempotency, and audit middleware. Customer ownership checks are implemented per object in order and return services. The operational staff role currently has no stored area or warehouse membership to apply.

## 3. Architecture reused

The implementation uses Mongoose models and MongoDB aggregations, Express route modules, Axios services, the shared dashboard table, modal and request-state components, and Recharts. It uses existing persisted order, return, logistics, audit, promotion, warehouse, supplier, and catalogue data.

## 4. Module status

| Admin route | Implemented | Remaining acceptance |
| --- | --- | --- |
| `/admin/dashboard` | Date controls in Asia/Kolkata, order and payment counts, order value, four charts, inventory and operational snapshots, linked exceptions, recent records, refresh, retry, order-event refresh, and a two-minute fallback when the page is visible | COD collection and restricted revenue totals require an authorized data contract. Return and delivery snapshots use available lifecycle records. |
| `/admin/categories` | Canonical list with search, status, sorting, pagination, published and active counts, image upload progress, editing, inline status changes, and deletion requests | Verify the existing media provider and check old category-name collisions before applying the unique index. |
| `/admin/products` | Canonical selection, server pagination and filters, master details and supplier quotes, optimistic commercial save, publication control, GST and MOQ, bulk tiers, quantity pricing preview, and Super Admin-reviewed deletion requests | Verify storefront availability and staging supplier updates for existing catalogue data. The previously available compatibility product APIs have their existing authorization. |
| `/admin/discounts` | Paged offer management, cross-page product selection, selection review, page bulk selection, flat and percentage offers, schedule, enable and disable, and backend preview | Representative preview shows the proposed offer in isolation. Live orders evaluate existing eligible offers and preserve established precedence. |
| `/admin/inventory` | Checkout stock, inventory thresholds, supplier filters, stock status, inventory timestamps, and supplier quote detail | Supplier physical, reserved and sellable balances, supplier serviceability, and concurrent supplier stock reservation require a supplier inventory model. |
| `/admin/orders` | Shared order workspace, list sorting and allocation filters, protected document downloads, supplier and delivery links, procurement and order history, and supported conditional status updates | Shipment and procurement service calls retain the existing operational scope. Paid or already-deducted cancellation needs a reliable stock and financial reversal workflow before it is surfaced in the new status form. |
| `/admin/returns` | Shared return workspace with existing approval, rejection, receive, inspection, refund and replacement routes; authenticated evidence | Staging verification of pickup and refund callbacks remains open. |
| `/admin/supplier-allocation` | Shared queue and order detail, outstanding and response filters, supplier selection and split allocations, idempotent request preparation, and audit records | Supplier receipt, outbound send, and request lifecycle updates retain Super Admin authority. Supplier stock reservation and territorial scope remain open. |

## 5. Global product ownership

`Product._id` represents the canonical identity. Super Admin creates procurement catalogue products through `POST /api/v1/procurement-catalog/products`. Supplier links share the product ID and are uniquely indexed by supplier and product. Admin configures an existing record through the staff catalogue. Customer queries return a single product per identity.

## 6. Supplier and customer pricing

`SupplierProduct.currentSupplierPrice` stores the procurement quote. `Product.price`, `gst`, `moq`, `minOrderQty`, and `bulkPricing` store the customer terms. The new commercial endpoint accepts commercial fields, synchronizes the two legacy MOQ fields, and uses the product update timestamp to detect stale submissions. Admin can retain publication or publish an eligible listing. Deactivation retains the existing Super Admin approval boundary. Customer endpoints omit procurement quote data. Existing order-line and allocation snapshots are untouched by commercial edits.

## 7. Publication

Staff can configure a procurement draft or publish it after its category is active and published. The new commercial endpoint also requires an active, priced supplier mapping for first-time publication. Checkout still requires an existing warehouse inventory record and sufficient sellable warehouse quantity. Customer views hide inactive categories and their products, and checkout rejects orders for products in inactive categories. The category list API retains its established inactive-record response for compatibility.

## 8. Discount calculation and precedence

- Base prices and bulk tier prices are GST-exclusive. The pricing preview calls the same quantity pricing and GST functions as cart and order creation. Existing product tiers take precedence over legacy quantity percentage tiers when configured.
- New offer product membership is an explicit product-ID snapshot. A flat one-time offer is applied once per eligible line. The new product-targeted percentage rule applies the percentage to the full line for per-unit offers and one base unit for one-time offers. Existing percentage offers retain their stored calculation semantics.
- Existing stacking remains authoritative. In the explicit offer branch the best eligible special and best eligible promotional bulk amounts combine up to the undiscounted line total, replacing standalone quantity pricing. The legacy branch compares the promotion against quantity pricing. Order creation snapshots the accepted discounts and taxes. Later offer edits leave these historical snapshots intact.

## 9. Inventory source of truth

`Inventory.stock` is the warehouse balance checked by checkout and decremented by the existing inventory service. The Admin listing sums the same quantity by product and labels it checkout stock. The stock monitor uses the highest configured warehouse reorder threshold for the product and reports zero checkout stock separately. `Product.stock` is a catalogue mirror. `SupplierProduct.quantity` is displayed as a quote and is never used to seed warehouse stock. Supplier eligibility counts correspond to active mappings, active and non-deleted suppliers, and positive procurement quotes.

## 10. Shared workflow and permissions

- Orders share `Production/ME/src/pages/SuperAdmin/Orders.jsx`. Delivery links preserve the workspace prefix. The backend returns the allowed operational actions and uses the previous status in the atomic Admin update. Private COD proof stays Super Admin-only. Bank proof and invoices use the existing authorized download paths.
- Returns share `Production/ME/src/pages/SuperAdmin/Returns.jsx` and the existing return service. Return evidence and operations remain authenticated, and refund and replacement actions retain operation idempotency.
- Supplier allocation shares `Production/ME/src/pages/SuperAdmin/Allocation.jsx` and `supplierAllocation.service.js`. Admin has the requested permission to allocate and prepare requests. Outbound communication, warehouse receipt, supplier lifecycle transitions, and settlement retain their existing authorization.

## 11. Frontend files changed

Paths in this section are relative to the repository root.

- `Production/ME/src/App.jsx`
- `Production/ME/src/pages/Admin/Dashboard.jsx`, `Production/ME/src/pages/Admin/Categories.jsx`, `Production/ME/src/pages/Admin/Catalogue.jsx`, `Production/ME/src/pages/Admin/CommercialEditor.jsx`, `Production/ME/src/pages/Admin/SupplierQuotes.jsx`, `Production/ME/src/pages/Admin/Discounts.jsx`, `Production/ME/src/pages/Admin/Orders.jsx`
- `Production/ME/src/pages/SuperAdmin/Orders.jsx`, `Production/ME/src/pages/SuperAdmin/Returns.jsx`, `Production/ME/src/pages/SuperAdmin/Allocation.jsx`, `Production/ME/src/pages/Vendor/ProductDetails.jsx`
- `Production/ME/src/components/common/ImageUpload.jsx`, `Production/ME/src/components/superadmin/OperationsView.jsx`, `Production/ME/src/hooks/useCategories.js`
- `Production/ME/src/services/adminService.js`, `Production/ME/src/services/procurementCatalogService.js`, `Production/ME/src/services/promotionService.js`
- `Production/ME/src/pages/Admin/Admin.hardening.test.jsx`, `Production/ME/tests/e2e/admin-operations.spec.ts`, `Production/ME/tests/e2e/supplier-dashboard.spec.ts`, `Production/ME/tests/e2e/superadmin-finalization.spec.ts`, `Production/ME/playwright.p2.config.ts`

## 12. Backend files changed

- `Production/b2b-backend/src/modules/admin/admin.routes.js`, `Production/b2b-backend/src/modules/admin/operationsDashboard.service.js`
- `Production/b2b-backend/src/modules/category/category.controller.js`, `Production/b2b-backend/src/modules/category/category.model.js`, `Production/b2b-backend/src/modules/category/category.repository.js`, `Production/b2b-backend/src/modules/category/category.service.js`
- `Production/b2b-backend/src/modules/supplier/networkCatalog.routes.js`, `Production/b2b-backend/src/modules/supplier/staffCatalog.service.js`, `Production/b2b-backend/src/modules/supplier/supplierProduct.service.js`, `Production/b2b-backend/src/modules/product/product.controller.js`, `Production/b2b-backend/src/modules/product/product.service.js`
- `Production/b2b-backend/src/modules/promotion/promotion.controller.js`, `Production/b2b-backend/src/modules/promotion/promotion.model.js`, `Production/b2b-backend/src/modules/promotion/promotion.routes.js`, `Production/b2b-backend/src/modules/promotion/promotion.service.js`, `Production/b2b-backend/src/modules/promotion/promotion.validation.js`, `Production/b2b-backend/src/utils/bulkPricing.utils.js`
- `Production/b2b-backend/src/modules/order/order.controller.js`, `Production/b2b-backend/src/modules/order/order.service.js`, `Production/b2b-backend/src/modules/order/order.validation.js`, `Production/b2b-backend/src/modules/order/orderStatusSync.js`
- `Production/b2b-backend/src/modules/procurement/supplierAllocation.routes.js`, `Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js`, `Production/b2b-backend/src/modules/procurement/supplierAllocation.validation.js`
- `Production/b2b-backend/tests/integration/supplierDashboard.workflow.test.js`, `Production/b2b-backend/tests/integration/product.integration.test.js`

## 13. Database

Category declares a case-insensitive unique index on `{name: 1, parentId: 1}` in addition to the existing exact-name index. Promotion has an optional `target: PRODUCTS` marker for explicit new product offers. Existing products, order history, supplier mappings, and promotion documents keep their identifiers and persisted financial values. The application uses the current Product model for customer pricing.

## 14. API inventory

| Endpoint | Change |
| --- | --- |
| `GET /api/v1/admin/operations-dashboard` | Date range dashboard and current snapshots. Existing `GET /api/v1/admin/stats` is available for existing callers. |
| `GET /api/v1/staff-catalog/products` and `GET /api/v1/staff-catalog/products/:id` | Staff catalogue list and detail with stock and private supplier reference fields. |
| `POST /api/v1/staff-catalog/products/preview` and `PATCH /api/v1/staff-catalog/products/:id` | Quantity and GST preview and versioned customer commercial update. |
| `GET /api/v1/categories/manage`, `GET /api/v1/categories/:id`, `GET /api/v1/products`, `GET /api/v1/products/:id` | Accurate category counts and publication visibility. |
| `GET /api/v1/promotions` and `POST /api/v1/promotions/preview` | Optional paged listing and authoritative offer preview. |
| `POST /api/v1/promotions`, `PUT /api/v1/promotions/:id`, `PATCH /api/v1/promotions/:id/toggle`, `DELETE /api/v1/promotions/:id` | Product offer validation and CSRF enforcement for staff mutations. |
| `GET /api/v1/orders`, `GET /api/v1/orders/:id`, and `PATCH /api/v1/orders/:id/status` | Business-day, delivery and supplier-allocation filtering, bounded ordering and pagination, Admin receiving and permitted-action data, and conditional status update. |
| `GET /api/v1/supplier-allocations`, `GET /api/v1/supplier-allocations/order/:orderId`, `POST /api/v1/supplier-allocations` and `POST /api/v1/supplier-allocations/requests` | Shared allocation views, area context, and authorized Admin allocation and request preparation. |
| `/api/v1/returns`, `/api/v1/orders/:id/invoice`, `/api/v1/orders/:id/cod-proof`, `/api/v1/payments/bank-transfer/order/:id/file` | Reused protected paths. |

## 15. Migration and rollback

Before creating the declared category index on existing data, run the following read-only check against an isolated copy or an authorized staging database.

```javascript
db.categories.aggregate([
  { $group: { _id: { name: "$name", parentId: { $ifNull: ["$parentId", null] } }, count: { $sum: 1 }, ids: { $push: "$_id" } } },
  { $match: { count: { $gt: 1 } } }
], { collation: { locale: "en", strength: 2 } })
```

Review any matches with the catalogue owner and preserve product and supplier references before any resolution. Create the named index after the check succeeds. If the application release is rolled back, pause active percentage offers with `target: PRODUCTS` before returning traffic to the previous pricing implementation. That version ignores the marker and interprets percentage application differently. Preserve offer records and historical order snapshots. The new named category index can be removed independently of the original index if required. No production data operations ran for this task.

## 16. Security verification

Synthetic integration coverage checks buyer denial for staff catalogue, dashboard, and allocation paths, current CSRF behavior for protected mutations, rejection of identity edits through the commercial endpoint, customer response omission of supplier prices, and preservation of Super Admin-only warehouse intake and financial access. Further verification is required for actual operational area isolation because the schema lacks assignment data.

## 17. Automated test results

- Final frontend full Vitest run passed 91 files and 373 tests. The final focused Admin Home and Orders run also passed 2 files and 4 tests.
- Final backend Jest regression passed 79 suites and 750 tests with two workers and a 600 MB worker recycling limit.
- The intermediate focused backend run verified 32 of 33 tests, including the expanded catalogue, promotion, allocation, and dashboard integration. It exposed the category list compatibility failure, which was corrected by retaining inactive rows in the API and filtering customer views.
- The focused Product and Supplier workflow rerun passed 2 suites and 48 tests after correcting the inactive-product lookup and updating the status regression to assert the existing Admin denial and Super Admin approval authority.
- The final Orders and Supplier workflow rerun passed 2 suites and 39 tests. It exercised authorized allocation filtering, stale status rejection, buyer denial and existing delivery handoff.

## 18. Browser test results

The full Chromium regression executed 148 tests using local Chrome and isolated API fixtures. It passed 147 and failed one legacy deletion-request fixture that still called the public product endpoint. The Admin route retains the deletion request with the canonical staff catalogue. The fixture was updated. The targeted Chrome rerun passed all 38 Admin, Supplier, and Super Admin workflow tests, including deletion requests. The subsequent full Chrome run passed all 148 tests.

New browser checks passed for discount selection across pages, offer save and reload, inventory drill-down at 375 and 1440 pixels, and the canonical product commercial save and reload. MongoDB persistence is exercised in API integration tests. The browser tests use isolated HTTP fixtures.

## 19. Build and lint

Frontend production build and lint passed. Backend lint passed with zero errors and 30 warnings on existing code paths. `git diff --check` passed. The available local runtime was Node 26.13.1. The repository pins Node 22 for release, which remains a staging verification item.

## 20. Regression results

The initial full backend Jest run exhausted the Node heap. The first bounded-worker run passed 748 of 750 tests. The fixes preserved internal reads of inactive products and aligned the legacy Product test with the previously implemented Super Admin deactivation approval. The final run passed 750 of 750 tests. The 148-test browser regression passed with synthetic API fixtures. There was no clean full baseline run against the pre-existing working tree.

## 21. Known limitations

- The procurement queue still performs broad order reads for some views. The order workspace offers direct active-allocation filtering and links to the allocation workspace for supplier request and receiving states.
- Regional serviceability, supplier reservation accounting, and Admin area-specific access have no authoritative schema in this repository.
- Order value is available for operations. Collected revenue and provider accounting stay under the existing Super Admin financial authority.
- Current inventory alerts report the checkout warehouse balance. The data cannot support per-supplier physical or net available stock totals. Customer cancellation after stock deduction requires an approved reversal workflow.

## 22. Business decisions

Confirm the supplier stock source and reservation authority, the warehouse-versus-supplier dependency for customer availability, territorial assignments for staff, and the financial and stock treatment for cancelling orders after payment or deduction.

## 23. Blockers

Supplier stock and geographic authorization cannot be verified against fields absent from the current model. The staging category index preflight and end-to-end provider verification remain open.

## 24. Part 2 handover

Carry forward the order and allocation route links into delivery assignment, and retain the protected role boundaries when adding settings, support, profile, notifications, and real-time refresh. Verify provider callbacks and operational scope using staging accounts and synthetic orders.

## 25. Acceptance checklist

- [x] Eight Admin routes render operational interfaces backed by the repository’s existing APIs and data models.
- [x] Canonical catalogue identity, supplier quote and selling price separation, GST, MOQ, quantity pricing, and historical snapshots are covered by integration checks.
- [x] Staff category changes, protected commercial edits, product selection, and bounded discount workflows persist through existing storage.
- [x] Shared Orders, Returns, and Allocation workspaces reuse existing lifecycle services.
- [x] Available full frontend and backend regressions, the Chrome suite, lint, and the production build passed.
- [ ] Confirm no category index collisions on staging data.
- [ ] Confirm supplier stock ownership, supplier reservation and serviceability, Admin operational scope, cancellation reversal, and external callbacks.
- [ ] Run client acceptance with staging data before considering production release.

# DailyDropp Super Admin redesign phase 2

## Executive summary

Phase 2 updates Orders, Returns, Supplier Allocation and Payments in the existing DailyDropp Super Admin shell. The four routes retain their existing role guard. The main workflow change is server-authoritative delivery eligibility based on quantities received against customer-order supplier requests. The financial workspace separates customer collections from supplier procurement commitments.

## Pre-implementation audit

The audit used the frontend and backend handovers, the final readiness audit, the supplier procurement and warehouse implementation report, the existing redesign work, and the checked-out code. The current source took precedence where the reports described an earlier implementation.

| Area | Source and dependencies | Finding |
|---|---|---|
| Orders | `App.jsx`, order routes, `Order` and embedded items, logistics routes and offers, payment status | The list supported server-side filtering and paging. Assignment actions lacked a quantity-based warehouse gate. |
| Supplier Allocation | `SupplierAllocation`, `SupplierOrder`, product and supplier mappings, supplier price snapshots | The workflow supported split allocation and WhatsApp preparation. Receiving on a customer-linked supplier request previously recorded a whole-request status. Recreating requests could rewrite historical items. |
| Warehouse replenishment | `PurchaseRequest`, receipt records, inventory and warehouse | This workflow serves aggregate replenishment. Its receipts have no authoritative customer-order-line link. |
| Returns | `ReturnRequest`, order items, return logistics, refund, replacement and notification services | Item-level lifecycle and customer notifications existed. The interface assumed full receipt and sellable inspection. Evidence upload and delivery were absent. |
| Customer Payments | `Payment`, `Refund`, `PaymentProof`, authorized invoice and proof routes, COD collection fields on `Order` | Payment records drive online collections. COD collection is recorded on the order. The refund total was previously scoped to payment records on the visible page. |
| Supplier Payments | `SupplierOrder` cost snapshots | The endpoint reported procurement requests. The repository had no supplier settlement ledger or authorized payout action. |

## Implementation

### Orders

The operational overview shows total orders, orders awaiting products, ready for delivery, in delivery, completed, and cancelled. Counts use server totals or procurement summaries. The total, in-delivery, completed and cancelled metrics can apply supported filters. Payment-method selection is independent of the operational status, with existing payment and delivery filters and a date range available in the toolbar.

Rows show the order reference and date, business, product lines, amount, payment, receipt progress, order status, partner and a context-sensitive details action. The details use the ownership-checked order route and show the stored customer address, product prices, totals, payment and procurement information, delivery eligibility and recorded history. Invoice and proof actions use authenticated file routes.

### Supplier Allocation

The new Super Admin page uses a paginated card queue with Active Orders, Fully Received and All Orders views. Order details load on selection and use the existing customer order ID in the URL. Product sections expose the associated supplier mappings, purchase prices, current allocations and ordered versus received quantities. Operators choose a supplier and confirm quantity and estimated cost manually.

Request creation uses the existing endpoint and snapshots prices when the allocation is made. Split allocations remain available. Additional allocations create additional supplier requests without rewriting previously issued items. The WhatsApp action prepares a message for the configured warehouse and records use of the existing WhatsApp-open workflow. Older stored destinations are ignored during message generation because prior allocation code could store a customer address there. Acknowledgement and warehouse receipt remain distinct actions.

After collection, the operator can record a subset of outstanding quantities. Per-request version checks, an order-scoped receipt lock and operation IDs guard concurrent updates and retries. The receipt service validates quantities against both the request and the total customer-order requirement. The Warehouse Receiving entry in the Supplier Dashboard opens the same workspace. Its role guard and existing catalog pages remain intact.

### Delivery eligibility

For new orders from Vendor or B2B Customer checkout, and orders already using customer-order allocations or supplier requests, delivery assignment requires full receipt of the authoritative quantities for every product. Multiple lines of the same existing product reference are summed. Quantities received for another product do not satisfy a shortfall. A managed order also needs COD or an existing paid state and a nonterminal order. Existing delivery status, partner activity and offer transition checks still apply.

The same service gates direct assignment, reassignment through the assignment service, and offer creation. Previous automatic post-payment assignment skips managed procurement orders. Legacy orders with no procurement relationship retain their existing workflow, and return pickup keeps its existing eligibility. Existing completed and cancelled records require no backfill. Orders identify the missing receiving work and link to the correct allocation workspace.

### Returns

The default queue is Awaiting Review. Server totals, status filters, exact return or order-ID search, and pagination stay available. Review opens the original order, customer, item quantities, existing return value basis, reason, evidence, status and recorded history. Approval and rejection require confirmation. Rejection requires a customer-facing reason. Warehouse receipt and inspection accept actual item quantities and conditions. Existing refund and replacement commands remain separate from approval.

The buyer-side change is limited to attaching JPEG or PNG evidence to an owned pending return. The existing return notification mechanisms continue to report persisted decisions. Approval, rejection and cancellation claim the pending state conditionally, preventing conflicting decisions. A refund or replacement request continues to display its recorded state, including pending outcomes.

### Customer Payments

Customer Payments shows successful collections, pending payment attempts, successful refunds linked to the filtered payment records, and the all-date bank verification queue. The underlying single-date filter follows the existing India business-day scope. Recent transaction time, order reference, vendor, method and status accompany the authoritative amount. Selecting COD shows paid orders with a recorded collection timestamp in that business-day scope. Pending or failed filters retain transaction-attempt visibility.

Bank verification uses the existing protected proof and approve or reject endpoints. Approving requires a confirmed amount, and rejecting requires a reason. A submitted proof alone supplies no collection amount. The opt-in collection summary excludes failed attempts, unpaid COD, and duplicate counting of COD payment records.

### Supplier Payments

The supplier tab displays request references, supplier contact, customer order, receiving status, and procurement amounts from historical unit prices and quantities. Commitments exclude cancelled and rejected requests. Actual payments and outstanding settlements are unavailable because there is no supplier ledger. The interface exposes the supporting procurement record and does not convert receipt into a payment event.

## Cross-module sources and status displays

Receiving and allocation changes refresh the active workspace and its queue. Orders and Payments refetch their respective authoritative records on navigation or refresh. The existing routes share the same order, allocation, supplier request, payment and return documents.

| Stored state | Display and use |
|---|---|
| `REQUESTED` return | Awaiting Review |
| `APPROVED`, `REJECTED`, `RESOLUTION_PENDING` | Approved, Rejected, Resolution Pending |
| `REFUND_PENDING`, `REPLACEMENT_CREATED` | Refund Pending, Replacement Created |
| `NOT_ALLOCATED`, `PARTIALLY_ALLOCATED`, `FULLY_ALLOCATED` | Allocation progress labels |
| `SENT`, `ACKNOWLEDGED`, `COLLECTED` supplier request | Separate supplier milestones |
| Partial receipt with outstanding quantities | Partially Received, derived from recorded quantities |
| `RECEIVED_AT_WAREHOUSE` | Fully received for that request. Order readiness still evaluates all product quantities. |
| `SUCCESS` payment | Successful transaction. COD uses the recorded order collection fields. |
| `PENDING`, `INITIATED`, `FAILED` payments | Existing attempt states |

## Files and contracts

**Frontend.** The route changes are in `Production/ME/src/App.jsx`. The main implementations are `pages/SuperAdmin/Orders.jsx`, `Returns.jsx`, `Allocation.jsx` and `Payments.jsx`. Shared work is in `components/superadmin/OperationsView.jsx`, `BankProofReview.jsx` and `layouts/superAdmin.css`. `layouts/SupplierDashboardLayout.jsx` links warehouse operators to Allocation. `pages/Admin/DeliveryAssignment.jsx` and `hooks/useDeliveryAssignment.js` load deep-linked orders and recheck readiness for the Super Admin route. The buyer evidence entry is in `pages/Returns/ReturnsPage.jsx` and `ReturnEvidenceUpload.jsx`. Existing service modules were extended for receipts and evidence. Browser coverage is in `tests/e2e/superadmin-operations.spec.ts`.

| Backend area and files | Reason, compatibility and regression evidence |
|---|---|
| `order/order.model.js`, `order.service.js`, `order.validation.js`, `procurement/orderReceiving.js`, `logistics/logistics.service.js` | Adds the optional receipt requirement on new vendor orders and authorized receiving projections. The existing Orders, assignment, reassign and offer endpoints remain. Direct assignment and offer regression coverage exercises partial and full receipt. |
| `procurement/supplierAllocation.service.js`, `supplierAllocation.validation.js`, `supplierOrder.model.js`, `supplierOrder.service.js`, `supplierOrder.routes.js`, `supplierOrder.controller.js`, `supplierOrder.validation.js` | Adds the optional queue view, receiving summaries, quantity receipts and receipt history. Existing allocation, request creation, WhatsApp and status routes remain. The existing full-receipt transition calls the same receiving service. The new CSRF-protected `POST /api/v1/supplier-orders/:id/receipts` records actual quantities. Tests exercise split allocation, duplicate creation, replay, over-receipt and dispatch gating. |
| `return/return.model.js`, `return.service.js`, `return.routes.js`, `return.controller.js` | Adds optional evidence and conditional pending decisions without changing existing request bodies or item rules. `POST /api/v1/returns/:id/evidence` is CSRF-protected and owner-only. `GET /api/v1/returns/:id/evidence/:attachmentId` is scoped to the owning buyer or authorized reviewer. Tests cover upload, replay, unauthorized access and protected delivery. |
| `superAdmin/operations.service.js` and `operations.validation.js` | Retains `GET /api/v1/super-admin/transactions`, adds opt-in COD collection reporting and corrects pagination-dependent refund summaries. Tests exercise collection exclusions and unauthorized finance requests. |

Schema changes are additive. Existing order records default to their legacy behavior until linked to procurement. A legacy supplier request in the received state still reports its stored quantities as received. Older returns have an empty evidence list. There is no migration, reseed, new collection, status-enum change or payment-provider change. Evidence bytes are bounded to three 1 MB images per return, excluded from normal return queries and served only by the protected endpoint with private caching disabled.

Reused endpoints include `GET /orders`, `GET /orders/:id`, private invoice and proof routes, `GET /supplier-allocations`, `GET /supplier-allocations/order/:id`, allocation and request creation, supplier WhatsApp and lifecycle actions, Returns list/detail/decisions/receive/inspect/refund/replacement, and bank proof pending/approve/reject. Backend evidence comes from the warehouse, returns, payment, procurement fulfillment, delivery isolation and operations test suites.

## Verification

| Check | Outcome |
|---|---|
| Frontend baseline | 372 passed across 91 files |
| Frontend post-change regression | 372 passed across 91 files |
| Backend baseline | 28 passed across five focused suites |
| Backend post-change | 31 passed across six focused suites. 53 more passed across checkout, delivery status synchronization and Supplier Dashboard authorization compatibility suites. |
| Browser | 11 focused Chromium journeys passed, including the direct assignment bookmark and all four pages at 320, 375, 768, 1024, 1280, 1440 and 1920 px. The 768 px run used a landscape-height viewport. The preceding combined Chromium regression run passed 46 tests, including the Phase 02.1 Super Admin and public authentication checks. |
| Build and lint | Production build and ESLint passed |

Testing used synthetic browser responses and disposable MongoDB records. Payment-provider tests used the repository mock. No test ran against production financial accounts.

The first integration passes exposed an embedded-image projection bug and two fixture mismatches involving the required order address and the existing PATCH assignment route. The projection and fixtures were corrected, and the focused integration tests passed on rerun.

## Limits and outstanding decisions

- Supplier settlement, advances, partial settlement, payment execution and outstanding balance reporting require an approved settlement policy and authoritative records.
- Existing warehouse replenishment receipts do not identify individual customer order lines. Warehouse Receiving opens customer-order allocation, and the replenishment workflow remains separate.
- Product association follows the existing product IDs in the order and supplier mapping. The inspected allocation contract has no separate variant identifier to match.
- Legacy open orders with no supplier relationship retain their existing dispatch workflow. An active-order backfill would require a policy and data mapping.
- The allocation endpoint paginates its response and batch-loads source records. It still derives status over the matched order set on the server. Validate its performance against representative volumes.
- Images are previewed from the private endpoint. Other attachment types and production media-retention rules are outside this change.
- The workflow keeps the existing refund and replacement process. Live external provider settlement and production media behavior are outside the isolated verification.

## Manual client acceptance

- [ ] Sign in as Super Admin, open all four routes and verify Orders expands to show Returns.
- [ ] Open a new vendor order and verify the Orders and Allocation references agree.
- [ ] Split a product quantity across two eligible suppliers. Confirm unit prices and prepare the WhatsApp messages.
- [ ] Record a partial receipt and confirm the order remains ineligible for delivery. Receive the other required quantities and assign an eligible partner.
- [ ] Submit an item-level return as the buyer, attach an image, and review it as Super Admin. Confirm a different buyer cannot view the evidence.
- [ ] Review an eligible return, confirm the decision and check the customer notification and resolution records.
- [ ] Review a pending bank proof, compare expected and verified amounts, and check the actual transaction record after the decision.
- [ ] Compare the Customer Payments and Supplier Payments tabs. Confirm that a procurement receipt changes receiving status while settlement remains unavailable.

The next development step is client acceptance of these workflows with representative operational data, followed by a decision on supplier settlement and legacy order rollout.

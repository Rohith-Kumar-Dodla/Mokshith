# DailyDropp P0 implementation report

## 1. Executive summary

This change set addresses all seven P0 workstreams from the [readiness audit](DAILYDROPP_FINAL_READINESS_AUDIT.md). It introduces authenticated file delivery, a common order payment claim, one-use authentication credentials, a verified-amount bank review, a single-winner deletion decision, locked dependency installs, and local environment safeguards. P0 acceptance remains open pending the policy decisions, operational evidence, and end-to-end checks recorded below.

## 2. Initial repository checkpoint

Work began on `v2/supplier` at `cc8c882868aab080fe22633659c42f8a7fa720c7`. The tracked tree was clean. The existing frontend and backend handovers and the readiness audit were present as untracked files and were preserved. All verification used isolated workspaces and synthetic fixtures. No production environment, real funds, deployment, branch update, or data migration was authorized for this phase.

## 3. P0 task status matrix

| Task | Status | Remaining acceptance condition |
|---|---|---|
| WEB-001 | IMPLEMENTED — EXTERNAL VERIFICATION PENDING | Confirm deployed storage privacy, legacy-link inventory and migration, retention, and complete portal file coverage. |
| WEB-005 | IMPLEMENTED — EXTERNAL VERIFICATION PENDING | Confirm hosted CI and runtime against the proposed Node 22 contract and resolve residual quality findings in section 19. |
| WEB-003 | IMPLEMENTED — EXTERNAL VERIFICATION PENDING | Validate the recovery provider, ingress origins and cookies, and authenticated browser journeys. |
| WEB-002 | PARTIALLY IMPLEMENTED — CLARIFICATION REQUIRED | Define late capture, refund and uncertain-side-effect handling. Verify replica-set and standalone consistency across all payment methods. |
| WEB-006 | PARTIALLY IMPLEMENTED — CLARIFICATION REQUIRED | Approve underpayment, overpayment, partial settlement, adjustments and bank refunds. Reconcile historic records. |
| WEB-004 | PARTIALLY IMPLEMENTED — CLARIFICATION REQUIRED | Approve the requester and target matrix, audit retention, and operator ownership for unresolved claims. |
| WEB-007 | IMPLEMENTED — EXTERNAL VERIFICATION PENDING | Complete release verification after P1, P2, client changes and UAT. |

## 4. WEB-001 implementation and evidence

- **Finding and reproduction.** The audited checkout exposed an upload tree through generic static handlers. Invoices and proofs lived in that tree. Company documents could also link directly to a public provider. Reproduced the visibility distinction with synthetic nested product images, proof images, invoice PDFs, missing files, and a filesystem alias to a private folder.
- **Implementation.** Public upload delivery accepts image extensions and safe filenames and excludes known sensitive folders. Private download resolves an exact stored reference inside its expected directory and sets `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`. Bank proof and invoice download use order ownership or existing Admin/Super Admin authorization. COD proof download uses the existing Super Admin review scope. New COD uploads use delivery-partner-bound local references. New S3 company documents omit the public object ACL and can return a 300-second link after role authorization. Local archive cleanup uses the same path resolver.
- **Files and tests.** `src/app.js`, `src/utils/privateMedia.js`, `src/middlewares/upload.middleware.js`, `src/modules/invoice/invoice.controller.js`, `src/modules/order/{order.controller,order.routes,order.service}.js`, `src/modules/payment-proof/{paymentProof.controller,paymentProof.routes,paymentProof.service}.js`, `src/modules/{upload/upload.routes,logistics/logistics.service,superAdmin/operations.controller,superAdmin/operations.service}.js`, `src/services/{fileUpload,s3}.service.js`, and `tests/unit/privateMedia.test.js` in the backend. Web consumers are `PaymentProofDownload.jsx`, `BankTransferPayment.jsx`, `OrderDetails.jsx`, `Payments.jsx` and `BankProofReview.jsx`. `p0.safeguards.test.js` checks actual role-gated file responses and uploads with synthetic fixtures.
- **Acceptance and dependencies.** Authenticated resources must resolve only for an authorized actor. Public product and category images must continue to load. Local fixture evidence is in section 18. Legacy external links require a provider-side inventory and migration before they can be considered private. Historical inline or remote COD references and any alternate proof stores require rollout review. Company document delivery depends on bucket policy, object ownership, and authorization at the configured ingress. Legacy provider-backed company records require migration to regain download availability.
- **Status.** IMPLEMENTED — EXTERNAL VERIFICATION PENDING.

## 5. WEB-005 implementation and evidence

- **Finding and reproduction.** Historical CI selected Node 18, Docker selected Node 20 and the baseline audit used Node 26. Frontend ESLint had no working configuration. Backend lint reported 12 errors and 66 warnings and its script could mask failure.
- **Implementation.** The proposed runtime is Node 22. The root workflow uses clean npm installs, frontend lint, unit tests and build, and backend lint and Jest. Docker and package engine declarations use the same Node major. Lockfiles are eligible for version control and the frontend lock is included. ESLint flags unused declarations and keeps tool exit codes. Cleanup preserves live call sites and removes code that had no readers, including unmounted card renderers and unused JSX imports.
- **Files and tests.** `.nvmrc`, `.gitignore`, `.github/workflows/quality.yml`, `Production/ME/{Dockerfile,package.json,package-lock.json,.eslintrc.cjs}`, and `Production/b2b-backend/{Dockerfile,package.json,package-lock.json,eslint.config.js}`. The exact affected lint-only sources are in section 11. The current full test commands are in section 18.
- **Acceptance and dependencies.** Clean install, lint and build must work on the common runtime. The Windows install evidence and levels of verification are recorded in sections 18–20. Hosted Linux CI, deployment runtime and any obsolete nested workflow ownership are external checks. Existing package deprecations need their own upgrade review.
- **Status.** IMPLEMENTED — EXTERNAL VERIFICATION PENDING.

## 6. WEB-003 implementation and evidence

- **Finding and reproduction.** The client exempted an obsolete 2FA route and used different password defaults. Session and recovery flows performed check and mutation separately. Development recovery logged sensitive material.
- **Implementation.** The client and maintenance middleware recognize `/auth/2fa/verify`. A password-validated login supplies a five-minute opaque challenge and completing 2FA atomically consumes it when setting the active session. Backup-code consumption shares that update. New refresh rows contain a digest and session id. Rotation conditionally revokes the presented credential so one caller wins. Compatible legacy refresh rows remain accepted until rotation, revocation, or expiry. Reset claims a valid one-use token and revokes sessions. Production write requests carrying an unapproved browser `Origin` are rejected. Morgan omits the query string and auth logging omits raw identifiers and recovery tokens at changed call sites.
- **Files and tests.** Backend `src/modules/auth/{auth.controller,auth.service,auth.validation}.js`, `src/modules/user/user.model.js`, `src/models/RefreshToken.model.js`, `src/middlewares/maintenance.middleware.js`, `src/config/cors.js`, `src/app.js`, and `src/services/{email,fraudDetection}.service.js`. Frontend `src/{context/AuthContext.jsx,pages/Auth/Login.jsx,services/api.js,services/authService.js,utils/authValidationPolicy.js}`. Added concurrent rotation and one-use 2FA assertions in `tests/integration/auth.refresh_logout.test.js`, and assertions for a digested token and stable rotation family in `tests/integration/auth.integration.test.js`. The first full run caught a login `ReferenceError` after extracting session issuance. It was corrected before subsequent verification.
- **Acceptance and dependencies.** A replayed refresh must fail, active-session replacement must remain effective, and public browser endpoints must preserve their approved origins. Complete recovery-provider delivery and configured origin/TLS/cookie checks in an authorized environment. Client token storage and the existing single-session policy remain part of the supported web contract. Native storage and cookie/CSRF interoperability need an integration test during mobile work.
- **Status.** IMPLEMENTED — EXTERNAL VERIFICATION PENDING.

## 7. WEB-002 implementation and evidence

- **Finding and reproduction.** Webhook and browser verification used separate settlement sequences. Reconciliation could race verification and Redis lock failure could leave concurrent writes. Expiry could attempt to restore stock that had merely been reserved.
- **Implementation.** Mongo serializes affected order payment operations through a conditional claim. Verified payment identity is bound to its gateway order and application order, with exact minor-unit comparison for captured webhooks. Replays return the already-settled transaction. Uncertain side effects retain a claim for reconciliation. Inventory finalization uses a reservation lock and a Mongo transaction where available, with warehouse-level compensation in the standalone path. Timeout releases the reservation rather than adding units to stock. Hybrid initiation shares the order claim and can return the pending gateway remainder on repeat. Refund initiation shares that claim and uses a successful captured payment to cap the refundable amount.
- **Files and tests.** Backend `src/modules/order/{order.model,order.service,paymentOperation}.js`, `src/modules/payment/{payment.model,payment.repository,payment.service}.js`, `src/modules/inventory/inventory.service.js`, and `src/jobs/paymentReconcile.job.js`. Added Mongo claim and uncertain-outcome test in `tests/integration/p0.safeguards.test.js`. Existing `inventory.reservation.test.js`, `payment.webhook.idempotency.test.js` and payment integration suites remain in the regression set.
- **Acceptance and dependencies.** One settlement and one inventory effect across browser callbacks, webhook, worker reconciliation and retries. A mandatory missing reservation prevents automatic fulfillment. Older rows can require an explicit inventory review. Current Redis reservations record candidate stock rather than reducing sales availability at reservation time. Gateway, Mongo, Redis and queue changes are not one distributed transaction. An interrupted write can require a manually reviewed claim. Signed browser verification is checked against a recorded order. Independent live gateway capture-state confirmation and exact treatment of late payments, hybrid credit reversals, flush/restart outages and stock restoration remain open. Mixed refund and return entry points require further integration verification.
- **Status.** PARTIALLY IMPLEMENTED — CLARIFICATION REQUIRED.

## 8. WEB-006 implementation and evidence

- **Finding and reproduction.** The approval path could treat an uploaded proof as the whole payable amount. Submitted and settled amounts were conflated and retries could duplicate payment records.
- **Implementation.** Proof metadata distinguishes buyer-reported amount, server-owned payable and reviewer-verified settlement. Full-match approval requires a verified amount. Discrepancies receive `BANK_AMOUNT_REVIEW_REQUIRED` before money or inventory changes. Approval, rejection and resubmission share the order claim. Approved payments use a stable proof-linked identifier and carry `BANK_TRANSFER` into reporting. The existing Super Admin Payments view uses the pending review endpoint and authenticated download.
- **Files and tests.** All five files in backend `src/modules/payment-proof/`, `src/modules/payment/payment.model.js`, `src/modules/order/paymentOperation.js`, and the web `BankTransferDetails.jsx`, `PaymentProofForm.jsx`, `BankTransferPayment.jsx`, `OrderDetails.jsx`, `Payments.jsx`, `BankProofReview.jsx`, `paymentService.js`, and `paymentService.test.js`. `tests/integration/p0.safeguards.test.js` checks that mismatched proof changes no financial state.
- **Acceptance and dependencies.** A reviewer sees the evidence and confirms an independently verified amount. An eligible matches-only approval yields one payment linked to the proof and order. Invoice and queue behavior depends on successfully finalized inventory. Historical amount provenance, bank refunds, overpayment, underpayment, partial settlement, and accounting adjustments need approved policy. End-to-end proof-to-invoice and actual bank statement reconciliation remain release checks.
- **Status.** PARTIALLY IMPLEMENTED — CLARIFICATION REQUIRED.

## 9. WEB-004 implementation and evidence

- **Finding and reproduction.** Two decisions could read the same pending request and both advance. A guessed target could return metadata outside the established read permissions.
- **Implementation.** A single atomic approval/rejection claim precedes any domain side effect. Existing target deletion safeguards still run. Missing, modified or inactive targets are marked stale. An ambiguously failed domain operation retains its pending claim and reconciliation marker to prevent automatic replay. Account display text omits names and email addresses. Account request eligibility checks the existing read permission. Warehouse requests are restricted to Admin until the requested target policy is confirmed. Review buttons disable while a decision is in progress and display claimed or reconciliation state.
- **Files and tests.** Backend `src/modules/deleteRequest/{deleteRequest.model,deleteRequest.service}.js`, `tests/integration/p0.safeguards.test.js`, and frontend `src/pages/SuperAdmin/DeleteRequests.jsx`. Fixture coverage includes duplicate pending requests, opposite simultaneous decisions, terminal audit consistency, and an unauthorized account target.
- **Acceptance and dependencies.** One Super Admin decision per pending request. Durable recording and reconciliation need operational ownership. A version check precedes the domain deletion. Concurrent unrelated target edits and manual reconciliation of an interrupted claim require operational verification. The client must approve the full requester and target matrix and audit policy. No requester submission screen was introduced.
- **Status.** PARTIALLY IMPLEMENTED — CLARIFICATION REQUIRED.

## 10. WEB-007 implementation and evidence

- **Finding and reproduction.** Compose named a legacy database outside the relevant environment policy and allowed override variables to point elsewhere. Notification enqueue attempted work with the queue disabled. Readiness accepted degraded Redis even where the queue required it.
- **Implementation.** Local Compose uses the named development database, loopback ports, paired web origin, and a separate persistent private volume. The queues, workers and cron are disabled by default. The backend container takes disposable signing keys through `DAILYDROPP_LOCAL_JWT_SECRET` and `DAILYDROPP_LOCAL_JWT_REFRESH_SECRET` and omits the project’s general-purpose `.env` from its runtime. Docker build ignores local env files, private uploads and dependencies. Readiness gates required Redis. Raw-body capture is restricted to the two V1 payment webhook aliases. Mongo input sanitation now follows parsing. Metrics accept header credentials and remove query-token acceptance. Notifications initialize BullMQ only when enabled and supply both job name and data.
- **Files and tests.** `Production/docker-compose.yml`, both Dockerfiles and `.dockerignore` files, backend `src/{app.js,config/cors.js,config/security.js,controllers/health.controller.js,utils/destructiveGuard.js,queues/notification.queue.js,modules/notification/notification.service.js}`. Local verification and limitations are in sections 18 and 23. Repository migration and backup commands were reviewed. No production database or host was contacted.
- **Acceptance and dependencies.** Local startup and health, disposable backup/restore, disabled/enabled background processing, paired release identity, hosting, ingress, providers, alerts and rollback must all be evidenced. Production closure follows P1, P2, client-requested changes, UAT and authorized release verification.
- **Status.** IMPLEMENTED — EXTERNAL VERIFICATION PENDING.

## 11. Consolidated changed-file inventory

This P0 change set has **118 files**, including this report. Prior handovers and the readiness audit remain outside this list.

### Repository configuration and report

- `.github/workflows/quality.yml`
- `.gitignore`
- `.nvmrc`
- `DAILYDROPP_P0_REPORT.md`

### Docker Compose

- `Production/docker-compose.yml`

### Frontend

- `Production/ME/.dockerignore`
- `Production/ME/.eslintrc.cjs`
- `Production/ME/Dockerfile`
- `Production/ME/package.json`
- `Production/ME/package-lock.json`
- `Production/ME/src/App.jsx`
- `Production/ME/src/components/admin/AdminOrderManagement.jsx`
- `Production/ME/src/components/admin/NotificationDrawer.jsx`
- `Production/ME/src/components/admin/StatusBadge.jsx`
- `Production/ME/src/components/common/ImageUpload.jsx`
- `Production/ME/src/components/common/ImageUpload.test.jsx`
- `Production/ME/src/components/common/PaymentProofDownload.jsx`
- `Production/ME/src/components/common/PortalSidebar.jsx`
- `Production/ME/src/components/delivery/OrderDetailsCard.jsx`
- `Production/ME/src/components/Navbar.jsx`
- `Production/ME/src/components/settings/SettingsPage.jsx`
- `Production/ME/src/components/superadmin/BankProofReview.jsx`
- `Production/ME/src/components/superadmin/NotificationDrawer.jsx`
- `Production/ME/src/components/vendor/BankTransferDetails.jsx`
- `Production/ME/src/components/vendor/PaymentProofForm.jsx`
- `Production/ME/src/components/vendor/ProductCard.jsx`
- `Production/ME/src/components/vendor/SearchBar.test.jsx`
- `Production/ME/src/components/vendor/WishlistCard.jsx`
- `Production/ME/src/context/AuthContext.jsx`
- `Production/ME/src/layouts/DashboardLayout.jsx`
- `Production/ME/src/layouts/SuperAdminLayout.jsx`
- `Production/ME/src/pages/Admin/Analytics.jsx`
- `Production/ME/src/pages/Admin/Products.jsx`
- `Production/ME/src/pages/Admin/Reports.jsx`
- `Production/ME/src/pages/Auth/Login.jsx`
- `Production/ME/src/pages/Home/Home.jsx`
- `Production/ME/src/pages/Shared/SupplierAllocation.jsx`
- `Production/ME/src/pages/SuperAdmin/DeleteRequests.jsx`
- `Production/ME/src/pages/SuperAdmin/DeliveryPartners.jsx`
- `Production/ME/src/pages/SuperAdmin/Payments.jsx`
- `Production/ME/src/pages/SuperAdmin/Suppliers.catalog.test.jsx`
- `Production/ME/src/pages/SuperAdmin/UserManagement.jsx`
- `Production/ME/src/pages/SuperAdmin/Vendors.jsx`
- `Production/ME/src/pages/Vendor/BankTransferPayment.jsx`
- `Production/ME/src/pages/Vendor/Checkout.jsx`
- `Production/ME/src/pages/Vendor/OrderDetails.jsx`
- `Production/ME/src/pages/Vendor/Orders.jsx`
- `Production/ME/src/pages/Vendor/OrderSuccess.jsx`
- `Production/ME/src/pages/Vendor/ProductDetails.jsx`
- `Production/ME/src/routes/ProtectedRoute.test.jsx`
- `Production/ME/src/services/api.js`
- `Production/ME/src/services/authService.js`
- `Production/ME/src/services/paymentService.js`
- `Production/ME/src/services/paymentService.test.js`
- `Production/ME/src/utils/authValidationPolicy.js`
- `Production/ME/src/utils/orderStatusSync.js`
- `Production/ME/tests/setup.js`

### Backend

- `Production/b2b-backend/Dockerfile`
- `Production/b2b-backend/eslint.config.js`
- `Production/b2b-backend/package.json`
- `Production/b2b-backend/package-lock.json`
- `Production/b2b-backend/src/app.js`
- `Production/b2b-backend/src/config/cors.js`
- `Production/b2b-backend/src/config/db.js`
- `Production/b2b-backend/src/config/env.js`
- `Production/b2b-backend/src/config/redis.js`
- `Production/b2b-backend/src/config/security.js`
- `Production/b2b-backend/src/config/sentry.js`
- `Production/b2b-backend/src/controllers/health.controller.js`
- `Production/b2b-backend/src/jobs/notification.job.js`
- `Production/b2b-backend/src/jobs/paymentReconcile.job.js`
- `Production/b2b-backend/src/middlewares/maintenance.middleware.js`
- `Production/b2b-backend/src/middlewares/mongoSanitize.middleware.js`
- `Production/b2b-backend/src/middlewares/upload.middleware.js`
- `Production/b2b-backend/src/middlewares/xssSanitize.middleware.js`
- `Production/b2b-backend/src/models/RefreshToken.model.js`
- `Production/b2b-backend/src/modules/auth/auth.controller.js`
- `Production/b2b-backend/src/modules/auth/auth.service.js`
- `Production/b2b-backend/src/modules/auth/auth.validation.js`
- `Production/b2b-backend/src/modules/deleteRequest/deleteRequest.model.js`
- `Production/b2b-backend/src/modules/deleteRequest/deleteRequest.service.js`
- `Production/b2b-backend/src/modules/inventory/inventory.service.js`
- `Production/b2b-backend/src/modules/invoice/invoice.controller.js`
- `Production/b2b-backend/src/modules/logistics/logistics.service.js`
- `Production/b2b-backend/src/modules/notification/notification.service.js`
- `Production/b2b-backend/src/modules/order/order.controller.js`
- `Production/b2b-backend/src/modules/order/order.model.js`
- `Production/b2b-backend/src/modules/order/order.routes.js`
- `Production/b2b-backend/src/modules/order/order.service.js`
- `Production/b2b-backend/src/modules/order/paymentOperation.js`
- `Production/b2b-backend/src/modules/payment/payment.controller.js`
- `Production/b2b-backend/src/modules/payment/payment.model.js`
- `Production/b2b-backend/src/modules/payment/payment.repository.js`
- `Production/b2b-backend/src/modules/payment/payment.service.js`
- `Production/b2b-backend/src/modules/payment-proof/paymentProof.controller.js`
- `Production/b2b-backend/src/modules/payment-proof/paymentProof.model.js`
- `Production/b2b-backend/src/modules/payment-proof/paymentProof.routes.js`
- `Production/b2b-backend/src/modules/payment-proof/paymentProof.service.js`
- `Production/b2b-backend/src/modules/payment-proof/paymentProof.validation.js`
- `Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js`
- `Production/b2b-backend/src/modules/superAdmin/operations.controller.js`
- `Production/b2b-backend/src/modules/superAdmin/operations.service.js`
- `Production/b2b-backend/src/modules/superAdmin/superAdmin.service.js`
- `Production/b2b-backend/src/modules/upload/upload.routes.js`
- `Production/b2b-backend/src/modules/user/user.model.js`
- `Production/b2b-backend/src/queues/notification.queue.js`
- `Production/b2b-backend/src/services/email.service.js`
- `Production/b2b-backend/src/services/fileUpload.service.js`
- `Production/b2b-backend/src/services/fraudDetection.service.js`
- `Production/b2b-backend/src/services/s3.service.js`
- `Production/b2b-backend/src/utils/destructiveGuard.js`
- `Production/b2b-backend/src/utils/migration/inspector.js`
- `Production/b2b-backend/src/utils/privateMedia.js`
- `Production/b2b-backend/src/workers/index.js`
- `Production/b2b-backend/tests/integration/auth.integration.test.js`
- `Production/b2b-backend/tests/integration/auth.refresh_logout.test.js`
- `Production/b2b-backend/tests/integration/p0.safeguards.test.js`
- `Production/b2b-backend/tests/unit/privateMedia.test.js`

## 12. API contract additions and modifications

Paths below are relative to `/api/v1`. The existing unversioned compatibility mount remains available where applicable.

| Contract | Behavior |
|---|---|
| `GET /payments/bank-transfer/order/:orderId/file` | Authenticated file download for the order owner or existing Admin/Super Admin scope. Missing or unresolved storage returns a controlled error. |
| `GET /orders/:id/cod-proof` | Super Admin download of the order’s privately stored cash-collection evidence. |
| `GET /orders/:id/invoice` | Existing authenticated download uses an exact invoice file reference and private response headers. `GET /invoices/:orderId` retains its existing metadata contract. |
| `GET /super-admin/company-documents/:id/file` | Existing Super Admin authorization gates local download or a short-lived S3 redirect. |
| `POST /auth/2fa/verify` | `userId`, `code` and `challengeToken` from the preceding login are required. An invalid or expired challenge requires sign-in again. |
| `POST /auth/refresh-token` | Body or supported web cookie credential. Rotation yields a replacement token, and repeated use fails. |
| `PATCH /payments/bank-transfer/:id/approve` | Super Admin supplies numeric `verifiedAmount`. Discrepancies produce HTTP 409 `BANK_AMOUNT_REVIEW_REQUIRED`. |
| `POST /payments/bank-transfer/upload` | Multipart submission accepts `transferredAmount`. When omitted by a legacy client, `submittedAmount` has unknown provenance. |
| Payment and deletion decisions | Competing order payment operations and already claimed deletion decisions return HTTP 409. Read current server state before repeating an ambiguous mutation. |

## 13. Database schema and migration impact

Changes add optional fields for refresh session id, a pending 2FA challenge, an order payment claim, a deletion decision timestamp, and proof submission/settlement amounts and payment linkage. `BANK_TRANSFER` is an added payment method value. Existing account and proof documents remain readable. Newly issued refresh credentials are digested. Existing plaintext rows age out or are revoked. No destructive schema migration or historic amount backfill was performed. Private-asset migration, stored link replacement, historical financial review and coordinated rollback compatibility require authorized plans.

## 14. Security and authorization changes

Local public delivery excludes known sensitive upload folders and filesystem aliases. Private media resolution checks stored paths and privileges. Login-to-2FA proof, one-use refresh rotation, recovery consumption, browser origin enforcement, scoped webhook byte capture, and header-only metrics credentials reduce inappropriate access and reuse. Deletion target and reviewer checks remain enforced by the backend. Earlier provider links and copies held outside the application require independent evidence of revocation.

## 15. Payment and inventory consistency verification

The backend binds a capture to an application payment and order, compares the signed captured amount against the recorded gateway payable and serializes settlement with timeout processing. Tests distinguish a competing Mongo claim from an uncertain side effect, and a disputed bank amount from an accepted settlement. Local fixture outcomes are in section 18. Cross-process Redis failover, real gateway behavior, stock allocation for simultaneous outstanding estimates, and recovery of cross-resource partial writes remain open.

## 16. Frontend behavior changes

Buyer payment proof submission includes the actual amount sent. Buyer and staff views request payment-proof files with API credentials and revoke temporary object URLs. The Super Admin Payments page shows pending bank proofs with payable and submitted amounts, a verified-amount approval, and rejection. The Delete Requests page reflects claimed and reconciled decisions. Login handles the new short-lived 2FA challenge and restricts auth refresh retry loops.

## 17. Shared-backend mobile compatibility notes

Native clients can consume the same versioned auth, media, payment and deletion APIs. Use the server-issued 2FA challenge for the second login call, serialize refresh rotation, keep bearer and refresh data in OS-protected storage, and request media with backend authorization. Treat signed document redirects as expiring credentials. Confirm bearer, origin and CSRF behavior with a native harness before relying on it. The existing centralized backend remains the source of financial and inventory state.

## 18. Complete test and build results

Verification used disposable source snapshots, Node **22.23.5**, npm **11.20.0**, synthetic fixture data and MongoDB **7.0.24** through `mongodb-memory-server`. The first regression run used Node **26.13.1** and the earlier installed dependency tree. Redis-backed integration paths used the repository’s test double. Build API URLs and the browser server pointed to loopback.

| Gate | Command | Result |
|---|---|---|
| Frontend clean dependency install | `node <npm-cli.js> ci --legacy-peer-deps --no-audit --no-fund --cache <temp-cache>` | Exit 0 on Node 22 after declaring `@testing-library/dom` and `react-is`. Installed 509 packages. The initial offline repeat missed a tarball. |
| Backend clean dependency install | `node <npm-cli.js> ci --legacy-peer-deps --offline --no-audit --no-fund --cache <temp-cache>` | Exit 0 on Node 22 using the warmed cache. |
| Frontend ESLint | `node node_modules/eslint/bin/eslint.js . --ext js,jsx --report-unused-disable-directives --max-warnings 0` | Exit 0, 0 errors and 0 warnings on the clean snapshot. |
| Backend ESLint | `node node_modules/eslint/bin/eslint.js src` | Exit 0, 0 errors and 32 warnings in the final source pass. The remaining warnings were unused bindings. |
| Frontend Vitest | `node node_modules/vitest/vitest.mjs run --maxWorkers=2` | Exit 0, 340 passed in 86 files, 0 skipped. The first clean pass exposed an undeclared testing peer. The unbounded run after correcting dependencies had 339 passes and one dashboard timeout. The bounded repeat passed the existing assertions. |
| Frontend production build | `node node_modules/vite/bin/vite.js build` | Exit 0 on Node 22 with clean locked dependencies and a loopback API URL. The first clean build exposed the undeclared `react-is` peer. The retest built in 33.09 seconds. |
| Backend Jest | `node --experimental-vm-modules node_modules/jest/bin/jest.js --config=jest.config.cjs --maxWorkers=2 --workerIdleMemoryLimit=350MB --silent --json --outputFile=<temp-result.json>` | The first pass on Node 26 recorded 652 passes and 52 failures in 69 suites. The next Node 22 full run had 711 passes, 1 failure and 0 skipped in 71 suites. That failure was the old plaintext-token lookup in the rotation-family test. Its updated assertion tests the digest and checks for absence of a plaintext row. |
| Focused backend auth, media, bank, finance, reservation and webhook | Same Jest entry point with `--runInBand --runTestsByPath` and `tests/integration/{p0.safeguards,auth.refresh_logout,payment.webhook.idempotency,inventory.reservation,finance.access.integration}.test.js` and `tests/unit/privateMedia.test.js` | Exit 0, 41 passed in 6 suites, 0 skipped. The disabled notification-queue fix removed the earlier focused webhook timeout. |
| Focused backend payment, readiness and later safeguards | Same Jest entry point with `--runInBand --runTestsByPath` and `tests/integration/{p0.safeguards,payment.integration.stable,health.endpoint,infrastructure}.test.js` | Exit 0, 58 passed in 4 suites, 0 skipped. This snapshot included the later COD upload safeguard and the bank payment timeout regression. Jest emitted an open-handle warning before process exit. |
| Final auth and safeguards repeat | Same Jest entry point with `--runInBand --runTestsByPath` and `tests/integration/{auth.refresh_logout,p0.safeguards}.test.js` | Exit 0, 12 passed in 2 suites, 0 skipped. These runs overlap with the other focused suites. |
| Backend timeout confirmation | Same Jest entry point with `--runInBand --runTestsByPath` and `tests/integration/{supplierCatalog.superAdmin.integration,inventory.reservation}.test.js` | Exit 0, 37 passed in 2 suites, 0 skipped, with the original assertions and timeout values. This rerun isolates two suites that timed out during the final full regression. |
| Playwright public and portal shell subset | `node node_modules/@playwright/test/cli.js test --config=readiness.public-and-shell.manual.config.cjs` with temporary Vite on `127.0.0.1:45175` | Exit 1, 4 passed, 12 locator failures, 0 skipped and 0 flaky. Matches baseline. The run used synthetic shell/session mocks and exercised no live API. |
| Environment and configuration | `node -e` fixture probes using `js-yaml` and `validateEnv` | The Compose and root CI YAML parsed and passed local assertions for DB identity, loopback ports, private mount and disabled cron. The allowed development database URI passed environment validation and a wrong database URI exited 1 before connection. |
| Docker, native Redis and backup tooling | Disposable environment inspection | No local Docker or Redis server command was available. The real BullMQ infrastructure suite was not run. The tracked `scripts/backup.js` is a zero-byte placeholder. A native backup and restore drill was not established. |

The full Node 22 repeat after the refresh digest assertion was updated passed **715 tests across 71 suites**, with zero failed or skipped tests. Jest reported one worker required forced teardown. The two later safeguards were added after that snapshot and passed in the focused runs above.

The **final working-tree snapshot** ran **717 backend tests across 71 suites**. It recorded **715 passed, 2 timed out, and 0 skipped** with exit 1. The timeouts occurred in the supplier catalog inactive-mapping hook and the expired inventory reservation case. Both suites passed in the isolated repeat above. The complete final-snapshot Jest gate therefore remains open even though those assertions passed in isolation. `git diff --check` exited 0 with the Windows line-ending configuration.

## 19. Lint and dependency verification

The proposed environment is Node 22 and locked npm installs. The initial `npm.cmd` installs used the system Node 26 due to the Windows npm shim. The clean-install retest invoked the npm CLI JavaScript file directly under Node 22. The backend installed from the warmed disposable npm cache. The frontend install fetched the locked peer tarballs. Deprecation notices include ESLint 8 and transitive packages. Environment and final lint counts are listed in section 18. External CI and deployment validation remain pending.

## 20. Regression comparison against baseline

The frontend kept its 340 passing tests in 86 files and passing production build, and gained a passing lint gate. Backend coverage rose from 704 tests in 69 suites to 717 tests in 71 suites. Backend lint moved from 12 errors and 66 warnings to 0 errors and 32 warnings. The final full backend run had two timeouts that passed in isolation. Playwright repeated the baseline result of 4 passes and 12 locator failures. The bank approval test checks the required verified-amount request body, and the rotation-family test checks hashed storage and prior family behavior.

## 21. Remaining blockers and client clarifications

- Approve late capture, gateway reconciliation, refunds, mixed credit and payment outcomes, and how operators resolve retained payment claims.
- Decide underpayment, overpayment, partial bank settlement, adjustments, historic amount provenance, invoice eligibility during inventory review and bank refunds.
- Confirm the deletion requester and target matrix, data returned to requesters, audit retention, and reconciliation ownership.
- Approve sensitive-document retention, deployed provider privacy controls, and how existing links and provider objects will be migrated or revoked.
- Confirm the approved recovery delivery channel, supported production web origins, candidate runtime and release ownership.

## 22. P1 carry-forward requirements

The readiness audit remains the authoritative P1 backlog. WEB-104 depends on confirmed WEB-004 requester policy for submission and paging. Payment-dependent buyer and operations features depend on the remaining settlement and inventory decisions. P1 is not approved to begin as a phase while the current P0 acceptance gate is open.

## 23. Production release prerequisites

Verify the exact deployed and candidate frontend and backend SHAs, hosting and ingress, API URLs/TLS and allowed origins, provider privacy, Razorpay and email delivery, Redis and queue operation, alerts, production backup recency, restore and rollback rehearsals, and explicit client approval and release authority. Complete P1, P2, client-requested web changes and signed UAT before production release review.

## 24. Final acceptance checklist

- [x] Branch and baseline identified and existing handovers preserved.
- [x] Source changes across the seven P0 workstreams and only one new root Markdown report.
- [x] Synthetic data used for local tests. Working tree changes only.
- [ ] All end-to-end finance, deletion, media and browser acceptance checks signed off.
- [ ] Live provider, ingress, backup, rollback, and hosting evidence signed off.
- [ ] Client policy decisions and authorized release approval recorded.

## 25. Final P0 verdict

**P0 is partially implemented and the phase gate remains open.** The local changes address the confirmed defects described here. Final acceptance depends on the unresolved consistency cases, pending client decisions and authorized external verification. DailyDropp is not certified for production release.

## 26. Final stabilization and technical acceptance

### 1. Initial stabilization checkpoint

Stabilization began on `v2/supplier` at `cc8c882868aab080fe22633659c42f8a7fa720c7`, with the existing 118-file P0 change set and prior handovers preserved. The starting full backend regression was 715 passes and two timeouts across 71 suites. The two affected suites had passed 37 tests in isolation. The work used disposable source snapshots and synthetic data. P1 and later work remained outside the implementation scope.

### 2. Root causes of backend regression failures

The reservation suite used multi-second wall-clock sleeps within five-second test budgets. It also tested a narrow pre-expiry window vulnerable to scheduling delay. The supplier catalog failure occurred in a fixture hook. Both suites passed under isolation, and no deterministic supplier catalog defect reproduced. The shared harness issued an unnecessary database drop before discarding each in-memory server, waited a fixed time after teardown, and could hide fixture cleanup failures. Razorpay deadline timers remained pending after fast SDK responses. The second complete run still emitted a worker teardown warning. Further inspection then found a password-breach HTTP deadline left outstanding when its fetch rejected. The timer now clears in all outcomes. Neither the original supplier hook timeout nor the remaining full-run warning was isolated to a single cause.

### 3. Corrections implemented

- Reservation TTL tests advance the Redis test double’s clock while preserving stock and expiration assertions. Suite teardown awaits Mongoose disconnect and MongoDB Memory Server stop. Fixture collection errors propagate. The shared hooks omit teardown sleeps and process exception listeners.
- Razorpay deadline timers clear on completion. The browser callback checks provider capture before settlement. Checkout lets the existing timeout and reconciliation paths own eventual state when a payment request fails or conflicts.
- Inventory catalog projections compare the product version before publishing totals. Unknown transaction commits preserve the order claim for reconciliation. Fully credit-funded hybrid checkout and a switch from a reserved online order to COD must finalize stock before confirmation.
- Deletion applies the reviewed update timestamp in the destructive write for each existing target type. A stale conditional write gets a terminal stale decision. Uncertain side effects retain the claim.
- New bank invoices require paid status and no inventory-review marker. Existing issued invoices remain accessible through the established ownership and file controls.

### 4. Inventory concurrency verification

Redis reservations continue to represent candidate stock. Multiple unpaid orders can obtain candidate reservations for the final units. The authoritative deduction uses conditional warehouse updates and cannot allocate those same units to multiple successful settlements. A competing-order integration test checks three candidates against five remaining units across two warehouses, one successful finalization, zero remaining stock, a matching product projection, and duplicate release with no stock increase.

The disposable MongoDB topology probes verified standalone compensation and replica-set rollback when a later item lacked stock. They also verified successful retry, rejection after consumption, unavailable-lock refusal, and safe refusal after flushing the isolated Redis test double. An additional fixture submitted two browser callbacks and two signed webhooks for two competing customers and one final unit. Exactly one payment succeeded, one order confirmed, and stock reached zero. Native Redis restarts, cross-process failover, and interruption after reservation admission remain unverified. No change was made to the policy for unpaid commercial stock holds.

### 5. Payment capture verification

The signed browser callback must match the persisted gateway order and application order. A gateway fetch must match the submitted payment ID and gateway order, return INR and an integer amount in paise matching the payable, and report captured status. The webhook must be signed and contain matching captured evidence. Tests cover a valid signature with uncaptured status, wrong currency, wrong amount, a captured match, and webhook replay with synthetic credentials. [Razorpay payment webhook contract](https://hdfcbank-collectnow-docs.razorpay.com/webhooks/payments/)

An operator resolving a retained claim needs the application and payment IDs, claim ID and start time, provider order/payment/refund IDs, expected and captured minor-unit amounts and currency, order/invoice status, warehouse stock and ledger evidence, credit debits or reversals, and event/audit history. The operator must establish which side effects committed before any authorized correction. No automatic refund, late-capture recovery, or blind claim replay was added.

### 6. Bank settlement and deletion verification

Fixtures check a mismatched bank amount with no financial write, an exact match with two competing reviewers, a stable payment ID on repeated approval, and invoice generation only after accepted payment and completed stock allocation. Existing role checks and private file boundaries apply. An isolated deletion fixture changed a category after initial validation and before the delete. The conditional write preserved the edited category and recorded the stale audit outcome. Domain dependency checks still run. Changes to referencing records outside the versioned target can have their own races, and distinct approval-versus-rejection timing with actual accounting dependencies remains a release check.

### 7. Authentication and private media compatibility

The existing invoice, bank-proof, COD, and company-document consumers continue using the protected V1 routes. Earlier private-media tests cover owner/staff scope and local public media. The current auth test verifies expiry and one-time use of a password-issued 2FA challenge and concurrent rotation of a refresh credential. Frontend checkout no longer converts a 409 or capture-lookup error into an automatic failure write. The native application and provider-backed storage and email journeys remain pending.

### 8. Backup and infrastructure readiness

`scripts/backup.js` now supports `dump` and `restore` for explicitly selected `development` or `test` environments. Set `DAILYDROPP_BACKUP_URI` to the direct loopback URI of the environment database. The tool creates a unique archive in `backups/`. Restore plans by default and requires `--confirm RESTORE_TO_EMPTY_DATABASE` before writing to a separately named empty disposable database. It never passes a drop flag and refuses a production runtime or mismatched database.

The installed MongoDB Database Tools copied a synthetic document and its unique index from a standalone MongoDB fixture. Production rejection, wrong-database rejection, plan mode, source preservation and populated-target refusal passed. This is a local drill. Production restore, backup recency and rollback remain unverified. Node 22 and the existing Docker/CI `npm ci --legacy-peer-deps` commands were preserved.

### 9. Additional changed files

- Frontend `Production/ME/src/hooks/useCheckout.js`.
- Backend `scripts/backup.js`, `tests/setup.js`, `tests/helpers/testUtils.js`, and `tests/integration/{auth.refresh_logout,inventory.reservation,p0.safeguards,payment.integration.stable,payment.webhook.idempotency}.test.js`.
- Backend `src/modules/payment/{payment.gateway,payment.service}.js`, `src/modules/{inventory/inventory.service,invoice/invoice.service,deleteRequest/deleteRequest.service}.js`, and the `.service.js` and `.repository.js` files in `src/modules/{category,product,user,warehouse}/`.
- Backend `src/utils/passwordPolicy.js` and `tests/unit/passwordPolicy.test.js`.
- This existing report. No additional Markdown report was created.

### 10. Updated API contracts

| Existing path or behavior | Stabilized contract |
|---|---|
| `POST /api/v1/payments/verify` | A signed callback requires a matching captured provider payment. An uncaptured payment returns 409 `PAYMENT_CAPTURE_PENDING`. Provider lookup failure returns 503 `PAYMENT_CAPTURE_UNAVAILABLE`. Identity and currency mismatches return 409. Captured amount mismatches retain the existing 400 behavior. |
| V1 payment webhook | Signed `payment.captured` events require ID, order ID, integer amount, INR, captured status, and the provider’s captured flag. A valid replay is idempotent. |
| Invoice generation for bank transfer | A new invoice awaiting payment or cleared allocation returns 409 `INVOICE_PENDING_SETTLEMENT`. |
| Delete approval | A target version conflict returns 409 `DELETE_TARGET_STALE` and audits the stale outcome. |

### 11. Exact final test and build results

| Gate | Command | Stabilization result |
|---|---|---|
| Clean installs | Node 22 npm CLI `ci --legacy-peer-deps --offline --no-audit --no-fund --cache <disposable-cache>` | Exit 0 in both packages. The manifests and lockfiles retain the P0 dependency selections. |
| Frontend lint | `node node_modules/eslint/bin/eslint.js . --ext js,jsx --report-unused-disable-directives --max-warnings 0` | Exit 0, 0 errors and 0 warnings. |
| Frontend production build | `node node_modules/vite/bin/vite.js build`, with a loopback API URL | Exit 0 in 20.10 s. |
| Frontend full | `node node_modules/vitest/vitest.mjs run --maxWorkers=2` | Exit 0. 340 passed in 86 files, 0 skipped, 376.17 s. |
| Backend lint | `node node_modules/eslint/bin/eslint.js src` | Exit 0. 0 errors and 30 warnings, down from 32. Two unused invoice bindings were removed alongside the invoice change. |
| Initial timeout and provider focus | `node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --detectOpenHandles --runTestsByPath` on supplier catalog, inventory reservations, stable payments and webhook idempotency | Exit 0. 42 passed in 4 suites, 0 skipped, 69.36 s. No open handles were reported. |
| Follow-up P0 focus | Same focused command plus `p0.safeguards.test.js` and `auth.refresh_logout.test.js` | Exit 0. 56 passed in 6 suites, 0 skipped, 98.83 s. No open handles were reported. |
| Later fixture cleanup and conditional delete | Same focused command with the supplier catalog and inventory reservation suites and a temporary conditional-deletion fixture | Exit 0. 39 passed in 3 suites, 0 skipped, 157.50 s. This used the final fixture-cleanup changes. No open handles were reported. |
| Concurrent browser/webhook captures | Same focused command with a temporary cross-order capture fixture | Exit 0. 1 passed in 1 suite, 0 skipped, 13.11 s. No open handles were reported. |
| Browser | Prior P0 evidence retained | 4 passed and 12 locator failures remain WEB-201. No browser suite repair was attempted. |
| Database Tools | `node scripts/backup.js dump --environment test` and guarded `restore` against a memory-server fixture | Exit 0 for dump, dry-run and confirmed restore. Guard invocations rejected production, wrong DB and populated targets. |
| Inventory topology | Node integration probe with MongoDB Memory Server and MongoDB Memory Repl Set plus the isolated Redis test double | Exit 0 for standalone compensation and replica-set transaction rollback. The probe compared the exact inventory counts around simulated cache loss. |

The full backend command on Node 22.23.5 was `node --experimental-vm-modules node_modules/jest/bin/jest.js --maxWorkers=2 --workerIdleMemoryLimit=350MB --silent --json --outputFile=<disposable-result.json>`. Run 1 exited 0 with **719 passed in 71 suites**, zero failures or skips, in **584.55 s**. It emitted no open-handle or worker-teardown warning. The full-run snapshots contain current application source and use the revised Mongo lifecycle and TTL tests. The later change that makes fixture collection cleanup errors propagate was checked separately in the 39-test focused repeat. The backup CLI is independently exercised by the disposable Database Tools run.

Run 2 exited 0 with **719 passed in 71 suites**, zero failures or skips, in **288.70 s**. Neither full run reproduced the two original timeouts. Jest reported one automatic worker forced teardown on run 2. No `--forceExit` flag or manual forced termination was used. The password-breach timer cleanup was added after the two full runs with independent focused coverage. Clean full-suite teardown on the final source remains unverified.

The final authentication focus ran `node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --detectOpenHandles --runTestsByPath tests/unit/passwordPolicy.test.js tests/integration/auth.refresh_logout.test.js`. It exited 0 with **26 passed in 2 suites**, zero skips, in **8.36 s**. No open handles were reported. Both mocked password-breach outcomes were checked. Final backend lint still exited 0 with 30 warnings. `git diff --check` passed.

### 12. Updated P0 task status matrix

| Workstream | Stabilization status | Remaining gate |
|---|---|---|
| WEB-001 | Technical safeguards verified locally | Hosted object privacy, legacy migrations, retention and portal coverage. |
| WEB-002 | Capture and allocation safeguards strengthened | Native Redis failure tests, production provider validation, retained-claim operations, late capture and refund policy. |
| WEB-003 | Technical safeguards verified locally | Recovery delivery, hosted origins/cookies and authenticated browser journeys. |
| WEB-004 | Conditional deletion writes and audit behavior stabilized | Client requester/target policy, audit retention, side-effect reconciliation ownership and remaining cross-resource edges. |
| WEB-005 | Local Node 22 build, lint and two full test passes | One Jest worker teardown warning, focused-only verification of the later timer fix, hosted CI and runtime. |
| WEB-006 | Exact-match settlement verified locally | Partial or mismatched amounts, historic reconciliation and bank refunds require policy. |
| WEB-007 | Local database backup and restore verified | Native Redis and Compose operation, production infrastructure, backup recency and authorized rollback and release rehearsal. |

### 13. Remaining technical blockers

- True Redis restart/failover, BullMQ worker integration, and distributed gateway/stock/ledger interruption tests.
- Reconciliation ownership, visibility and validated recovery procedures for retained claims. Cross-resource operations can still require manual investigation.
- Existing browser locator failures remain WEB-201. Hosted private-media and authentication journeys remain unverified.
- One Jest worker emitted a teardown warning on the second full run. Focused diagnostics did not report handles, and a warning-free full repeat after the final auth timer fix is still outstanding.

### 14. Remaining client-policy decisions

Approve late captures, mixed-credit and refund outcomes, partial or mismatched bank settlements, historical accounting and invoice treatment, deletion eligibility and audit retention, document retention and legacy migration, and the approved recovery channel and production origins.

### 15. Remaining external verification requirements

Verify hosted CI and deployed SHAs, platform runtime, ingress/TLS and web origins, provider and bucket privacy, live gateway and recovery delivery, native Redis/queue behavior, alerting, production backup age and restore/rollback, and formal UAT and release authority.

### 16. P1 dependency and readiness matrix

| Task | Classification | Dependency |
|---|---|---|
| WEB-101 · Support assignee routing | SAFE TO BEGIN | Existing support scopes and the literal route can be tested independently. |
| WEB-102 · Returns controls and inspection | BLOCKED BY P0 TECHNICAL DEPENDENCY | Receipt, restock and refund changes depend on the remaining cross-resource reconciliation tests in WEB-002. Partial inspection and refund policy also require approval. |
| WEB-103 · Invoice deep links | SAFE WITH RESTRICTIONS | Implement against current owned invoice metadata and local protected downloads. Historic settlement classification and hosted legacy links must stay outside the change. |
| WEB-104 · Delete submission and paging | BLOCKED BY CLIENT POLICY | Submission by portal depends on the authorized requester and target matrix. Paging for the existing authorized review queue can be scoped separately. |
| WEB-105 · Branding and links | BLOCKED BY CLIENT POLICY | Requires approved brand assets, public links and legacy-copy decisions. |
| WEB-106 · Permission errors in UI | SAFE TO BEGIN | Render the existing 403s distinctly without expanding access, replaying a mutation or changing settlement rules. |

### 17. Final stabilization verdict

The stabilization changes reduce the known payment, inventory, deletion and test-lifecycle risks. P0 remains open while policy and external release evidence are pending. The matrix identifies independent P1 work that can be authorized separately. No P1 implementation was started.

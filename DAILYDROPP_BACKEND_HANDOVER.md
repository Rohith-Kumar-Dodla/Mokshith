# DailyDropp backend technical handover

**Evidence baseline** `v2/supplier`, commit `cc8c882868aab080fe22633659c42f8a7fa720c7`, committed 2 October 2026 IST. Backend workspace `Production/b2b-backend`. Audit date 5 December 2026. The matching web checkout is `Production/ME`. Use this SHA to reproduce the evidence below. The deployed SHA still requires confirmation.

## Master index

Transfer this file, all five numbered parts, and the authorized Git checkout. Source links are repository-relative. The source, routes and DTOs at the baseline take precedence over historical documentation for current behavior.

| Part | Contents |
| --- | --- |
| [01 · Repository and module inventory](DAILYDROPP_BACKEND_HANDOVER_01.md) | Tracked tree and file-level definitions, imports, callers, model dependencies, persistence operations and related tests |
| [02 · Database and models](DAILYDROPP_BACKEND_HANDOVER_02.md) | Model and collection names, field definitions, full schema expressions, references, indexes, hooks, and state constants |
| [03 · HTTP API and validation](DAILYDROPP_BACKEND_HANDOVER_03.md) | Mounted method/path table, controller and service dossiers, middleware in source order, request validators and caller evidence |
| [04 · Testing inventory](DAILYDROPP_BACKEND_HANDOVER_04.md) | Individual suites/cases, setup, fixtures, assertions, and execution status with provenance |
| [05 · Configuration, jobs and history](DAILYDROPP_BACKEND_HANDOVER_05.md) | Environment variable names and consumers, workers/queues/jobs, Git timeline, refs, and historical documentation |

**Status meanings.** Implemented and verified indicates observed execution for the stated scope. Implemented but not verified indicates source presence with runtime acceptance open. Partially implemented indicates a known gap in the stated workflow. Approved but not implemented requires explicit approval evidence. Proposed but not approved identifies an unconfirmed future idea. Deprecated or replaced identifies a superseded interface or retained compatibility component. Unknown or unavailable identifies evidence that could not be recovered. A pasted implementation request records task scope; it does not establish production activation or client acceptance.

## 1. Project identity and business requirements

The owner identifies **DailyDropp** as the current name and **Mokshith B2B E-commerce / Mokshith Enterprises B2B Platform** as the previous name. The current application uses DailyDropp domains in deployment/client settings and retains Mokshith package, database and repository names. The branding approval, exact cutover and legacy domain policy are unavailable.

The backend supports wholesale product discovery, business registration and governance, customer purchasing, GST, payment, fulfillment, supplier procurement, inventory, refunds and administrative operations. Currency and integration conventions are India-oriented. The backend role enum includes `SUPER_ADMIN`, `ADMIN`, `VENDOR`, `B2B_CUSTOMER`, `B2C_CUSTOMER`, `DELIVERY_PARTNER`, `SUPPLIER` and `INTERNAL_STAFF`. A role value is different from an approved portal and permissions. The browser recognizes a shared Vendor/B2B customer portal and Admin, Super Admin and Delivery portals. Some protected backend routers accept B2C; evidence for its independent checkout/portal is missing. Staff may manage suppliers in the internal Super Admin workspace. External supplier app and native mobile backend scope are unconfirmed.

| Term | Backend meaning |
| --- | --- |
| Vendor or B2B customer | Buyer-facing identity. Vendor, Company and User are separate persisted records where used. |
| Supplier, SupplierProduct, SupplierCategory | Internal procurement identities and upstream catalog mappings. Supplier price, active mapping and MOQ are separate from customer price. |
| Order, Payment, Invoice | Customer-facing commerce and settlement records. Price, address and applicable tax are persisted as snapshots. |
| Inventory, Warehouse | Sellable/reservable stock and fulfillment location. Warehouse may be configured as delivery origin. |
| Logistics, DeliveryOffer, Shipment | Existing fulfillment aggregates and assignment offers. Exact state/ownership depends on the command. |
| SupplierAllocation, SupplierOrder, ProcurementPlan, PurchaseRequest | Coexisting internal allocation, supplier commitment, planning and receipt objects. They are not interchangeable. |
| ReturnRequest, Refund | Item-level return and financial resolution, with a possible replacement order. |
| MOQ | Minimum eligible quantity, with separate product, bulk tier and supplier interpretation. |

Requested rules in the phase prompts include server-authoritative totals, tenant and role isolation, existing service reuse, supplier/catalog separation, privileged delete authority, one canonical warehouse origin, no automatic payout based on supplier commitments, and preservation of historical records. Reported launch feedback focused on GST/cart/invoice reconciliation, faulty allocation/category navigation, misleading assignment errors, post-checkout stock handling, supplier pricing exposure, and payment reporting. The available original prompts and reports are indexed in the companion [frontend historical evidence](DAILYDROPP_FRONTEND_HANDOVER_06.md). The original client acceptance record was unavailable.

## 2. Development history and current status

| Stage | Evidence and implementation scope |
| --- | --- |
| June V1 foundation and restructure | Architecture freeze `298be518`, restructuring `72933043`, then June merges. Existing auth, catalog, order, payment, logistics, audit and test guidance date from this period. |
| V1 testing, payment and database work | Historical reports cover Razorpay, ESM Jest stabilization, role checks, inventory and order/payment regression. Later branches isolate development, QA, UAT and production data. The historical JSON, narrative report and current run are separate execution snapshots. |
| Discount/cart and early supplier work | August commits add discount and cart behavior, supplier phases and a later supplier conflict-resolution merge `e473ac5b`. Catalog and procurement price ownership were recurring constraints. |
| V2 foundation and Admin/Delivery | Phases split shell/order operations, offers and distance, inventory/catalog/discounts, support/settings, and then hardening. Delivery separated operational offer actions and view models while reusing Logistics. Checkpoint `bb2f5bfe`. |
| Customer/Super Admin V2 | `567ae29b` covers a cross-portal phase. Prompts cover checkout and invoices, supplier allocation, user/admin consolidation, monitoring, notification, payments/documents, returns, and report analysis. |
| Supplier V2 and launch work | `f9caa350`, `ba10c6ec`, `0e359225`, `34a71fae`, and `f54e4a25` record supplier work and pre-launch polish. The procurement/warehouse report covers supplier lifecycle, WhatsApp handoff, origin snapshots and focused tests. |
| Latest committed backend work | `cc8c8828` changes 22 backend files. It adds DeleteRequest routes/model/service/validation, expands Super Admin transaction and financial aggregation, changes bootstrap/CORS/request telemetry, removes selected redundant indexes, modifies notification persistence and platform settings, and updates order/operations tests. |

Local refs include `origin/v2/supplier` at the audited SHA, `origin/main` at `fb707dd23514eb76cfe5b4ac67658f8d508353c1`, `origin/develop` at `ab49c60d`, and local `main` at `cba9b0b2`. These are local Git references. The October delta is present in the current checkout and absent from the local `origin/main` comparison. No verified deployment or unresolved task note accompanies it. The last committed change is known; the last open original-thread task and client sign-off are unknown. Source [commit ledger and historical reports](DAILYDROPP_BACKEND_HANDOVER_05.md).

## 3. Complete backend technology stack

The single backend package is JavaScript ESM on Node, with Express 5, MongoDB with Mongoose 9, Joi, JSON Web Tokens, bcryptjs, OTP/TOTP and QRCode, Winston and Morgan, Multer, PDFKit, Socket.IO, BullMQ, Redis/ioredis, node-cron, Razorpay, AWS S3/Cloudinary adapters, Sentry, Jest, Supertest and MongoDB Memory Server. Some technologies appear as package dependencies or helpers without active runtime wiring, including noted security middleware and job placeholders. See sections 14–18 before inferring production activation.

Node `>=20` is the manifest declaration, Docker uses `node:20-alpine`, and the isolated audit used Node `26.13.1` / npm `11.20.0`. The checked-in CI workflow shows a Node 18 matrix, which conflicts with the manifest. The audit machine has a mixed installed dependency tree with pnpm junction layout and a tracked npm lockfile. Capture the selected release dependency provenance and do a clean Docker/CI build before using it as certification. The installed versions are observations, separate from the lockfile.

### Complete package.json

```json
{
  "name": "b2b-backend",
  "version": "1.0.0",
  "description": "B2B + B2C E-commerce Backend",
  "main": "server.js",
  "type": "module",
  "engines": {
    "node": ">=20"
  },
  "scripts": {
    "start": "node server.js",
    "dev": "cross-env NODE_ENV=development nodemon server.js",
    "dev:qa": "cross-env NODE_ENV=qa nodemon server.js",
    "dev:uat": "cross-env NODE_ENV=uat nodemon server.js",
    "test": "node --experimental-vm-modules ./node_modules/jest/bin/jest.js --config=jest.config.cjs",
    "test:unit": "cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/unit",
    "test:integration": "cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/integration",
    "test:e2e": "cross-env NODE_OPTIONS=--experimental-vm-modules jest tests/e2e",
    "test:infrastructure": "cross-env NODE_OPTIONS=--experimental-vm-modules jest --config=jest.infrastructure.cjs",
    "test:coverage": "cross-env NODE_OPTIONS=--experimental-vm-modules jest --coverage",
    "test:watch": "cross-env NODE_OPTIONS=--experimental-vm-modules jest --watch",
    "lint": "eslint . || echo 'ESLint not configured'",
    "lint:fix": "eslint . --fix || echo 'ESLint not configured'",
    "format": "prettier --write . || echo 'Prettier not configured'",
    "format:check": "prettier --check . || echo 'Prettier not configured'",
    "verify:superadmin": "node scripts/verifySuperAdmin.js",
    "clear:auth-limits": "node scripts/clearAuthRateLimits.js",
    "fix:user-phone": "node scripts/fixUserPhoneIndex.js",
    "db:init": "cross-env NODE_ENV=qa node scripts/db/init-db.js",
    "db:seed:qa": "cross-env NODE_ENV=qa node scripts/db/seed-qa.js",
    "load:probe": "node scripts/load/v1-capacity-probe.mjs"
  },
  "dependencies": {
    "@aws-sdk/client-s3": "^3.1057.0",
    "@aws-sdk/s3-request-presigner": "^3.1057.0",
    "@otplib/preset-default": "^12.0.1",
    "@sentry/node": "^10.55.0",
    "@sentry/profiling-node": "^10.55.0",
    "@socket.io/redis-adapter": "^8.3.0",
    "bcryptjs": "^3.0.3",
    "bullmq": "^5.41.6",
    "cloudinary": "^2.10.0",
    "compression": "^1.7.4",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "crypto": "^1.0.1",
    "dotenv": "^17.4.2",
    "express": "^5.2.1",
    "express-rate-limit": "^7.5.0",
    "helmet": "^8.0.0",
    "http-status": "^2.1.0",
    "ioredis": "^5.5.0",
    "joi": "^17.13.3",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^9.6.2",
    "morgan": "^1.10.0",
    "multer": "^1.4.5-lts.1",
    "node-cron": "^4.2.1",
    "pdfkit": "^0.18.0",
    "qrcode": "^1.5.4",
    "razorpay": "^2.9.6",
    "redis": "^6.0.0",
    "socket.io": "^4.8.3",
    "validator": "^13.12.0",
    "winston": "^3.17.0"
  },
  "devDependencies": {
    "@babel/core": "^7.24.0",
    "@babel/plugin-syntax-import-meta": "^7.10.4",
    "@babel/preset-env": "^7.24.0",
    "babel-jest": "^25.0.0",
    "cross-env": "^7.0.3",
    "eslint": "^9.20.1",
    "ioredis-mock": "^8.9.0",
    "jest": "^30.4.2",
    "mongodb-memory-server": "^10.1.2",
    "nodemon": "^3.1.9",
    "cross-env": "^7.0.3",
    "prettier": "^3.5.1",
    "supertest": "^7.0.0"
  }
}
```

### Manifest ranges, lockfile versions and installed versions

| Package | Manifest range | Lockfile | Installed audit tree |
| --- | --- | --- | --- |
| `@aws-sdk/client-s3` | `^3.1057.0` | `3.1057.0` | `3.1140.0` |
| `@aws-sdk/s3-request-presigner` | `^3.1057.0` | `3.1057.0` | `3.1140.0` |
| `@otplib/preset-default` | `^12.0.1` | `12.0.1` | `12.0.1` |
| `@sentry/node` | `^10.55.0` | `10.55.0` | `10.75.3` |
| `@sentry/profiling-node` | `^10.55.0` | `10.55.0` | `10.75.3` |
| `@socket.io/redis-adapter` | `^8.3.0` | `8.3.0` | `8.3.0` |
| `bcryptjs` | `^3.0.3` | `3.0.3` | `3.0.3` |
| `bullmq` | `^5.41.6` | `5.77.2` | `5.81.5` |
| `cloudinary` | `^2.10.0` | `2.10.0` | `2.11.0` |
| `compression` | `^1.7.4` | `1.8.1` | `1.8.2` |
| `cookie-parser` | `^1.4.7` | `1.4.7` | `1.4.7` |
| `cors` | `^2.8.5` | `2.8.6` | `2.8.6` |
| `crypto` | `^1.0.1` | `1.0.1` | `1.0.1` |
| `dotenv` | `^17.4.2` | `17.4.2` | `17.4.2` |
| `express` | `^5.2.1` | `5.2.1` | `5.2.1` |
| `express-rate-limit` | `^7.5.0` | `7.5.1` | `7.5.1` |
| `helmet` | `^8.0.0` | `8.1.0` | `8.3.0` |
| `http-status` | `^2.1.0` | `2.1.0` | `2.1.0` |
| `ioredis` | `^5.5.0` | `5.10.1` | `5.11.1` |
| `joi` | `^17.13.3` | `17.13.4` | `17.13.8` |
| `jsonwebtoken` | `^9.0.2` | `9.0.3` | `9.0.3` |
| `mongoose` | `^9.6.2` | `9.6.2` | `9.10.2` |
| `morgan` | `^1.10.0` | `1.10.1` | `1.12.1` |
| `multer` | `^1.4.5-lts.1` | `1.4.5-lts.2` | `1.4.5-lts.2` |
| `node-cron` | `^4.2.1` | `4.2.1` | `4.6.0` |
| `pdfkit` | `^0.18.0` | `0.18.0` | `0.18.0` |
| `qrcode` | `^1.5.4` | `1.5.4` | `1.5.4` |
| `razorpay` | `^2.9.6` | `2.9.6` | `2.9.8` |
| `redis` | `^6.0.0` | `6.0.0` | `6.2.1` |
| `socket.io` | `^4.8.3` | `4.8.3` | `4.8.4` |
| `validator` | `^13.12.0` | `13.15.35` | `13.15.35` |
| `winston` | `^3.17.0` | `3.19.0` | `3.19.0` |
| `@babel/core` | `^7.24.0` | `7.29.7` | `7.29.7` |
| `@babel/plugin-syntax-import-meta` | `^7.10.4` | `7.10.4` | `7.10.4` |
| `@babel/preset-env` | `^7.24.0` | `7.29.7` | `7.29.7` |
| `babel-jest` | `^25.0.0` | `25.0.0` | `25.5.1` |
| `cross-env` | `^7.0.3` | `7.0.3` | `7.0.3` |
| `eslint` | `^9.20.1` | `9.39.4` | `9.39.5` |
| `ioredis-mock` | `^8.9.0` | `8.13.1` | `8.13.1` |
| `jest` | `^30.4.2` | `30.4.2` | `30.5.2` |
| `mongodb-memory-server` | `^10.1.2` | `10.4.3` | `10.4.3` |
| `nodemon` | `^3.1.9` | `3.1.14` | `3.1.14` |
| `prettier` | `^3.5.1` | `3.8.3` | `3.9.9` |
| `supertest` | `^7.0.0` | `7.2.2` | `7.3.0` |

The manifest entry for `cross-env` appears twice with the same range. Effective dependency counts use the parsed package. The exact manifest excerpt preserves both source lines.

Architectural rationale documented in the guides and prompts favors domain modules, authoritative server checks, progressive hardening of V1, and test isolation. No approved wholesale runtime, framework or database replacement was recovered.

## 4. Complete repository and folder structure

Part 01 enumerates the actual tracked tree, including `server.js`, `src/app.js`, feature modules, config, middleware, errors, helpers, bootstrap, models, constants, routes, scripts, jobs, workers, queues, tests, configs, docs and deployment sources. Every tracked JavaScript module has a source dossier. The repository also contains separate frontend and QA workspaces under `Production/ME` and `tools/qa-dataset-builder`. Backend data scripts are in `scripts/db`, `scripts/migration`, `scripts/backup.js` and other labeled operational files. Data imports and maintenance scripts should be scoped to a verified DB target.

Generated `node_modules`, logs, coverage, ignored local connection files and rolling test artifacts are outside the durable tree. The audit uses historical JSON aggregate metadata and test status instead of forwarding logs. Existing physical uploads, local databases and backups are outside the transfer package.

## 5. Backend architecture and request lifecycle

```mermaid
flowchart TD
    Start[server.js] --> Config[Load config and validate environment]
    Config --> DB[Connect and check MongoDB]
    DB --> Cache[Attempt Redis and bootstrap platform access]
    Cache --> HTTP[HTTP server and Socket.IO]
    HTTP --> Early[Early health probes and upload readers]
    HTTP --> Global[Correlation, monitoring, CORS, timeout, parsers]
    Global --> Gate[Idempotency and API maintenance]
    Gate --> Router[Express router and ordered route middleware]
    Router --> Ctrl[Controller and validation]
    Ctrl --> Service[Domain service]
    Service --> Data[Mongoose models and repositories]
    Service --> Events[Audit, queues, realtime and provider interfaces]
    Ctrl --> Response[Response helper or route-specific response]
    Router --> Errors[404 and centralized error middleware]
```

`server.js` imports the app, initializes observability, validates/connects Mongo, runs bootstrap and attempts Redis, creates HTTP and Socket.IO, registers authenticated sockets/adapters as configured, starts eligible cron/workers, and binds to the port. `src/app.js` is separately importable in tests without invoking the listening bootstrap. The audit imported it in test mode for Express stack verification.

Order matters. The upload header layer, explicit upload readers, conditional static upload roots and health probes are registered early. After these come trust proxy configuration, Sentry handlers, correlation/monitoring/error tracking, compression, CORS, IP blocking, a 30 s timeout, CORS preflight, cookie/JSON/URL-encoded parsers, optional Morgan, idempotency, maintenance for `/api`, gated metrics, then the API routers. JSON parsing preserves raw webhook bytes for verification. 404, Sentry error processing and the final app error handler follow the routers. Read middleware adjacency in part 03 for route-specific behavior.

The v1 router is mounted at both `/api/v1` and `/api`. Super Admin is mounted using both `/super-admin` and `/superadmin`. The v2 router is a small health/welcome placeholder. Graceful shutdown handles signals, HTTP server, Socket.IO and adapter, workers, MongoDB and Redis. Cron stop helper relies on process termination for schedules. See [server](Production/b2b-backend/server.js), [application](Production/b2b-backend/src/app.js) and [route composition](Production/b2b-backend/src/routes/index.js).

## 6. Complete database architecture

Part 02 preserves full source schema declarations, including nested schemas and default/required/enum definitions. It lists concrete model names, derived collection names, ObjectId references, embedded docs, index definitions, hook methods, consuming modules and tests. The diagram conveys references declared in Mongoose. Query-based relationships beyond schema `ref` metadata remain in model consumers. A lazily created `Lock` model is in the Redis fallback and is part of the model inventory.

| Environment | Database mapping used by source |
| --- | --- |
| Development | `mokshith-dev` or legacy `test` per allowlist. |
| QA | `mokshith-qa`. |
| UAT | `mokshith-uat`. |
| Production | `mokshith-production`. |
| Test | `mokshith-test` for regular connections per allowlist, with source-specific in-memory mode. Jest test helper creates a disposable Mongo instance independently of production env. |

`MONGO_URI_DIRECT` takes priority over `MONGO_URI` when selected. The app checks URI and live DB identity against expected names before normal serving. It detects transaction support and uses sessions for selected order/payment/persistence paths when possible. Standalone branches have compensation, and cache/reservation or third-party side effects are separate consistency boundaries. Unique, compound, partial, TTL and application state constraints belong to individual schemas. For example, return and refund records preserve split item histories and references. Active/reserved/sold inventory counters are domain-specific. Soft delete/deactivation rules differ by model. Roles with active financial dependencies may be constrained by service-level checks.

Synthetic relationship example for reasoning about records: Product `507f1f77bcf86cd799439011` has an inventory row for Warehouse `507f1f77bcf86cd799439012` and can be referenced by an order item snapshot for a buyer User. A SupplierProduct mapping can reference that Product and a Supplier but has its own pricing and catalog status. A fresh order's product selling-price snapshot remains distinct from the supplier's cost snapshot. See part 02 for exact schema fields.

Environment migration helpers include inspect/preview/export/import/verify paths and the documented rollout checklist. Backup tooling, retention ownership, encryption of stored backups, recovery-point and recovery-time targets and actual restore history were not recovered. No production database was queried. Sources [environment mapping](Production/b2b-backend/src/config/environments.js), [DB connection](Production/b2b-backend/src/config/db.js), [migration docs](Production/b2b-backend/docs/migration/README.md).

## 7. Complete API endpoint registry

Part 03 lists every explicit public/private HTTP method/path registration found at this baseline and maps it to its declarations, ordered middleware, validation schemas, response and status expressions, handler, service/model usage, persistence and side effects, and relevant tests. Alias paths share handler dossiers. Express implicit HEAD/OPTIONS and the configuration-dependent files served by static mounts are recorded separately. The registered routes were compared with runtime Express stack enumeration. See the exact comparison in section 26.

Most v1 routes use JSON, authenticated endpoints use the current bearer authorization path, mutations may require CSRF header plus cookie, upload routes use multipart, and some report/invoice endpoints deliver blobs or streams. Auth/session semantics, provenance of public endpoints, and alias behavior are in sections 9–10. Health, metrics, conditional uploads and webhook exceptions are included. OpenAPI YAML has two documented path keys and the Postman file is historical. Neither is an exhaustive current registry.

Examples in this master use synthetic fixtures. `POST /api/v1/auth/login` accepts a mobile and password. A successful full session includes the sanitized user and tokens in the data envelope. A challenge returns the 2FA indicator and user identifier before full login. `PATCH /api/v1/cart/507f1f77bcf86cd799439011` accepts a body such as `{"quantity":2}` and returns the priced cart. `PATCH /api/v1/delete-requests/507f1f77bcf86cd799439012/reject` uses `{"rejectionReason":"Example request does not meet policy"}`. Part 03 preserves exact validators and syntactic request examples. Provider and partner DTO compatibility needs live or sandbox evidence.

## 8. Controllers, services and business logic

Feature modules under `src/modules` use route registrations plus validation and controllers that forward into domain services. Service modules own business checks and database orchestration, while repositories hold reusable query access and update helpers where present. Some workflows use models directly. Cross-module services such as pricing, credit, inventory reservation, status sync, notification and audit form the important shared boundaries. Non-feature shared modules in `src/services` provide provider, reporting, storage, media, monitoring and security support. Several represent older placeholders or side paths. Use importers and runtime registration evidence before removing them.

Parts 01 and 03 index every relevant executable module, function signature, caller/export, principal return/error branch, operation excerpt, endpoint, side effect and test link. For important paths the model and service code is the contract. Preserve exact response envelopes and calling conventions when editing repositories, because permissive compatibility reads exist alongside newer flows. Sections 11–13 summarize domain workflow and transaction dependencies.

## 9. Authentication and authorization

- **Registration and activation.** `POST /auth/register` uses the auth router database guard, rate limiter, registrations gate and Joi validator. The service normalizes identity, creates the relevant purchasing state, hashes the password with bcryptjs, and governs Activation/status through protected admin flows. Duplicate/contact behavior and exact pending state depend on auth policy and the service. `AUTH_STRICT_MODE` controls relaxed 6-character versus strict 12-character policy and related checks. Avoid copying test credentials.
- **Login and 2FA.** `POST /auth/login` validates credentials and status, applies configured limits, creates access and refresh session or returns a 2FA challenge. `POST /auth/2fa/verify` verifies the second factor; authenticated setup/enrollment validation and disable endpoints are separate. TOTP and recovery-related logic live in the 2FA service. The repository does not establish an active SMS provider or a universal email verification flow.
- **Access and refresh.** Active signing code in `auth.token.js` hardcodes 15 minutes for access and 7 days for refresh. Template expiry names are not evidence that this path reads them. Refresh token records track family, expiry, revocation, metadata and reuse. The service adds a random suffix to the signed refresh token and persists the resulting token value for lookup. Review storage protection and data access policy for this collection. Refresh reads supplied token, verifies persisted record/user state, rotates the family, and can revoke a family on detected reuse. Verify simultaneous refresh and device replacement behavior through the test cases and target session policy.
- **Cookies and CSRF.** The refresh controller can accept body or cookie. Browser login persists returned tokens in a scoped local-storage bucket. Auth logout route precedes the common authenticate layer. Session revocation, logout-all and credential changes use authenticated routes and CSRF. CSRF middleware uses an HttpOnly cookie, production Secure and SameSite none, local SameSite strict, and validates the expected request token header. Login and the separate token endpoint participate in issuance. See exact route and middleware order in part 03.
- **Recovery.** Forgot/reset endpoints use Joi, rate limiting and the password reset model/service with expiry and one-time handling. Confirm actual notification delivery provider before certifying recovery. For account activation, suspension, privileged provisioning and revocation, use Admin/Super Admin services and source guards. Direct staff claims and role names are not evidence of effective frontend provisioning.
- **Permissions.** Role checks, permission middleware and identity/owner filtering in specific services complement authentication. The route alias must preserve the same authorization chain. The app includes audit events and logs for selected auth/privileged actions. See source for which user fields and statuses are enforced.

Sources [auth routes](Production/b2b-backend/src/modules/auth/auth.routes.js), [token signing](Production/b2b-backend/src/modules/auth/auth.token.js), [auth service](Production/b2b-backend/src/modules/auth/auth.service.js), [RefreshToken](Production/b2b-backend/src/models/RefreshToken.model.js), [CSRF](Production/b2b-backend/src/middlewares/csrf.middleware.js).

## 10. Middleware and validation

Part 01 inventories the 24 middleware JavaScript files and their exports, input/return paths and local tests. Part 03 traces actual registration order for every route, including router-level prerequisites and nested payment guards. It preserves the validation source expressions and links local factory chains. The same Joi validator can be shared between module paths. Check whether a schema assumes `body`, `query` or `params`, how unknown properties are handled, and the validated object read by the controller.

Global middleware runs only for requests that reach it. Limiters in the exact route chains apply by endpoint. Auth and payment limiters specify five attempts per 15 minutes and skip when auth strict mode is disabled. Order limiter specifies ten per five minutes and keys by authenticated user when available. The separate API-wide limiter helper is not registered by the current app composition. The early health and upload handling has its own order, metrics is gated separately, and raw-body capture for Razorpay happens in JSON parsing. Declared but unmounted middleware appears in the file registry without an attached route. The presence of `config/security.js` or a package dependency alone cannot establish global Helmet or sanitization on this checkout. Verify wiring before describing a control as active.

## 11. E-commerce business modules

| Domain | Implemented behavior and boundaries | Verification status |
| --- | --- | --- |
| Identity, company and vendor | Auth, User, Company, Vendor and Admin Approvals are separate models/services. Business account and actor status constrain access. Super Admin governs staff, company documents, users and delete requests. | Implemented in source. Independent seller and B2C checkout are unconfirmed. |
| Product/catalog | Category, Product, pricing, promotion, search, review, wishlist and upload APIs. Product has physical/tax/catalog attributes and quantity pricing thresholds. | Implemented. Independent product-variant inventory architecture was not established. |
| Cart and checkout | Cart stores product refs and quantities. Current price, stock and promotions are checked server-side. Order creation snapshots address, price and tax. | Implemented. Full browser reconciliation remains open. |
| Credit, payment and invoice | Online, COD, credit, hybrid and bank transfer paths, with ledger, provider settlement, proof review, and payment/order-dependent invoice behavior. | Implemented. Live provider acceptance remains open. |
| Warehouses and inventory | Warehouse and inventory are separate. Active product governs normal catalog inventory. Reserve, finalize, release, restore and stock warnings have specific services. | Implemented. Replica/standalone and payment-retry behavior need focused verification. |
| Orders and delivery | Order, Logistics, DeliveryOffer and Shipment records, delivery and status sync, partner ownership, POD and COD. | Implemented. Historic checks have limited scope. |
| Suppliers and procurement | Upstream catalog, supplier price history, allocation, supplier orders, plans, requests and receipts. Internal prices and eligibility are separated from buyer data. | Implemented. External supplier portal and live fulfillment unverified. |
| Returns and refund | Delivered-order item requests, approve/reject, receive, inspect, refund and replacement order. | Partially implemented against phase scope. Buyer cancellation and operator inspection controls need paired frontend review. |
| Notifications/support/reporting | In-app notifications, settings, audit, support conversations, reports and analytics. | Mixed active implementation and provider placeholders. |
| Coupons, SMS, push and external carrier | Promotion codes can occur in models. Independent coupon redemption, dedicated SMS, native push or carrier booking integration was not established. | Unknown or unavailable. |

Sources [module catalog](DAILYDROPP_BACKEND_HANDOVER_01.md), [supplier report](SUPPLIER_PROCUREMENT_WAREHOUSE_DELIVERY_IMPLEMENTATION_REPORT.md), [Admin fixes](ADMIN_V2_PRE_NEXT_DASHBOARD_FIXES_REPORT.md).

## 12. Pricing, financial and inventory logic

For orders and cart, `calculateLinePricing` takes `price ?? basePrice ?? 0`, normalizes bulk tiers, and picks the highest eligible tier. The legacy percentage schedule supplies pricing in the absence of configured tiers. `applyBestProductPromotion` uses explicit SPECIAL and eligibility-qualified BULK offers if matching explicit promotion records exist. A percentage starts from gross line amount, and a fixed discount uses its configured value. PER_UNIT multiplies the computed amount by quantity. Each is capped by gross, and the combined discount is also capped by gross. The function picks the best offer within each kind. In the legacy path, a product promotion competes with the quantity-price result and the promotion cap applies where coded. A matching explicit promo can select that branch even when bulk quantity is below MOQ. Check agreed precedence before changing it.

GST is per product, falling back to 18% for missing/invalid values and honoring a zero rate. Line tax rounds taxable amount and resulting tax, then accumulates rounded tax across lines. `money` uses `Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100`. Cart subtotal is gross and discountedSubtotal is after discount. Current cart emits delivery 0 and `grandTotal = money(discountedSubtotal + tax)`. Stored order subtotal is after discount, and totalAmount is subtotal plus tax. Commission reads its own setting and applies to the order subtotal.

**Synthetic worked example.** Base ₹100, ten units, 10% SPECIAL applied to the line and ₹5 BULK per unit with MOQ 10. Gross ₹1,000, special discount ₹100, bulk discount ₹50, taxable ₹850, GST ₹153 at 18%, final ₹1,003. Cart gross subtotal is ₹1,000. Order subtotal is ₹850. [Pricing](Production/b2b-backend/src/utils/bulkPricing.utils.js), [tax](Production/b2b-backend/src/utils/tax.utils.js), [cart](Production/b2b-backend/src/modules/cart/cart.service.js), [orders](Production/b2b-backend/src/modules/order/order.service.js).

`createOrder` uses server amounts. COD and CREDIT confirm on creation, CREDIT deducts credit and sets order payment status PAID, and both reduce stock immediately. Other methods produce pending payment and a reservation with 900-second TTL. Settlement finalizes stock in its respective payment flow. Failure and timeout paths release or restore stock through several implementations. With Mongo transaction support, eligible writes use a session. The reservation service call does not take the transaction session and must be checked independently when testing concurrent failure. Conditional atomic stock updates, locks and reservation rules apply in their supported branches.

Razorpay converts amounts to minor units. Provider verification relies on server payment/order values. Bank proof and COD have separate settlement behavior. PDF invoices use order/item snapshots. Supplier costs, partner earnings and shopper totals are independent.

**Refund example and inventory restoration.** The return service snapshots unit refund from final unit price plus persisted line GST divided by original quantity, rounded to cents. Older items without a line GST amount allocate the order's tax in proportion to the line's net amount before dividing by quantity. Refund total is rounded after summing each unit refund times accepted quantity. For the example above, one unit refunds ₹100.30 and two accepted units refund ₹200.60. Inspect restores only accepted SELLABLE quantities once according to the persisted flag. Online methods with a successful Razorpay payment can use the provider. Otherwise the record enters manual refund processing. A replacement checks and deducts accepted quantities, creates a zero-value confirmed order preserving the original address, creates shipment and links the return. [Returns service](Production/b2b-backend/src/modules/return/return.service.js).

**Delivery distance and amount.** The distance service resolves the warehouse coordinate pair and destination from the order address snapshot or fallback, validates latitude/longitude, and rounds Haversine distance in km to two decimals using a 6,371 km radius. The current offer creation validates the Admin-entered positive INR amount with at most two decimal places and a maximum of ₹1,000,000. The separate suggestion helper uses an environment-configurable base, per-km increment and minimum, defaulting to ₹40 plus ₹12/km, minimum ₹40 and rounded up to a multiple of ₹10. Historical reports describe formula-driven amounts. Check the current offer path because the operator-entered amount is independently enforced. [Distance](Production/b2b-backend/src/modules/logistics/deliveryDistance.service.js), [amount validation](Production/b2b-backend/src/modules/logistics/deliveryAmount.service.js), [offer service](Production/b2b-backend/src/modules/logistics/logistics.service.js).

## 13. Order lifecycle and state machines

| State group | Entry and transition behavior |
| --- | --- |
| Order and payment | COD/CREDIT confirm; other order paths start pending payment. Pending/created can confirm, fail, or cancel. Confirmed flows through processing/packing, shipping/assignment and delivery. Delivered can complete or return. Failed, cancelled and refunded are terminal in the general transition map. |
| Logistics and offers | Offered → accepted, rejected, expired, cancelled or superseded, as allowed by the service. Only the eligible assigned actor decides. Accepted work progresses through pickup, delivery and completion; other branches cover failed, rejected and reassigned operations. |
| Supplier order | Pending → assigned → sent → acknowledged → confirmed → processing → ready → collected → warehouse receipt, using the exact `SUPPLIER_ORDER_TRANSITIONS` table. Cancel/reject are terminal for the attempt. |
| Returns/refunds | Requested → approved or rejected/cancelled. Receive from approved/pickup-related states. Inspect from received to resolution pending. Refund can remain pending for manual settlement, complete or fail. Replacement creates and links a new order. |
| Identity and verification | Auth registration status follows mode/account policy; Admin/Super Admin actions activate/suspend/reject where allowed. |
| Delete requests | Pending → approve/reject, with approval delegating to existing domain safeguards and tracking failure/stale outcomes. |

```mermaid
stateDiagram-v2
    [*] --> PendingPayment
    [*] --> Confirmed: COD or credit
    PendingPayment --> Confirmed: recognized settlement
    PendingPayment --> Failed
    PendingPayment --> Cancelled
    Confirmed --> Packed: after applicable processing
    Packed --> Assigned
    Assigned --> Accepted
    Accepted --> OutForDelivery: after pickup
    OutForDelivery --> Delivered
    Delivered --> Completed
    Delivered --> Returned
    Completed --> Returned
    Returned --> Refunded
```

The diagram is the mainline subset. Exact maps and DTOs are in part 02 and the source files. Role/owner checks occur at route and service boundaries. Do not equate an enum with permission to perform the transition. Sources [order workflow](Production/b2b-backend/src/modules/order/order.workflow.js), [logistics](Production/b2b-backend/src/modules/logistics/logistics.service.js), [supplier order transitions](Production/b2b-backend/src/constants/supplierOrderStatus.js), [returns](Production/b2b-backend/src/modules/return/return.service.js).

## 14. External integrations

| Integration | Wiring and status |
| --- | --- |
| Razorpay | Config and payment service provide order, verify, refund and webhook contracts. The webhook captures raw bytes and is mounted before the payment CSRF subrouter. Test harness uses a synthetic mock. Live subscriptions and sandbox merchant unconfirmed. |
| Bank transfer | Server bank details and amount policy plus uploaded proof and privileged decisions. Actual account configuration transfers through approved channels. No bank API integration was established. |
| S3 and Cloudinary | Feature media adapters select storage from configuration. Current code also supports local filesystem behavior. Validate policy for private objects and legacy file URLs. |
| Email | The shared email service is a logging stub. The worker has a TODO for a real adapter. Example SMTP settings and password reset calls do not establish delivery. |
| WhatsApp | SupplierOrder persists before generating a prefilled link. Message generation/opening is separate from supplier acknowledgement. No active Business API established. |
| Redis, BullMQ and Socket.IO | Cache/locking, job transport and optional realtime adapter. Test helpers selectively mock services. Production adapter behavior and provider identity remain unverified. |
| Sentry | Conditional configuration, tracing and error hooks. DSN configuration and verified production capture are unavailable. |
| Geocoding | Address lookup calls a configured HTTP provider and defaults to Nominatim. The service tries full address then locality, expects latitude/longitude and display name, and aborts an attempt on timeout. It computes an address fingerprint for storage/reuse. Active provider and data-handling approval are unknown. See [geocoding service](Production/b2b-backend/src/services/geocoding.service.js). |
| Carrier, SMS, native push | Server computes Haversine distance. No dedicated carrier booking, SMS, or native push service was established. |

## 15. Background jobs and real-time functionality

Part 05 supplies every job/worker/queue's exported entry point, triggers, operations and test links. `startCronJobs` schedules payment reconciliation every five minutes and fallback Mongo lock cleanup every ten minutes. Reconciliation selects up to 100 payments older than 15 minutes in PENDING or INITIATED, marks payment failed, and may update order and restore stock. Cron is disabled in test and controlled by production/opt-in conditions. The stop helper relies on process exit. Other job files need an actual calling site before classifying them as active schedules.

BullMQ paths include email, notification, inventory, payment, webhook, audit, image, archival and post-order/post-payment logic. Backoff and failure logic differ by job kind. Email/image processing and critical alerts have TODOs. Review activation flags and module loading before enabling worker lanes on a real queue. Socket.IO attaches to HTTP, authenticates clients, assigns rooms and emits scoped order, delivery and notification updates. Its event names are separate from HTTP routes. [Cron](Production/b2b-backend/src/jobs/cron.js), [reconciliation](Production/b2b-backend/src/jobs/paymentReconcile.job.js), [workers](Production/b2b-backend/src/workers/index.js).

## 16. Error handling and response conventions

`successResponse` returns `{success:true,message,data}` with configurable status defaulting to 200. Direct handlers may stream PDF/assets or return a route-specific shape. The generic `errorResponse` helper has success/message/data fields. Centralized error middleware adds nested statusCode, timestamp, path and optional error code/correlation ID. Joi, auth, preflight, health and rate-limit paths can construct their own response shapes.

```json
{
  "success": false,
  "message": "Please check the submitted identifiers and try again.",
  "error": {
    "statusCode": 400,
    "timestamp": "2026-01-01T00:00:00.000Z",
    "path": "/api/v1/products/example",
    "code": "INVALID_ID"
  },
  "data": null
}
```

This is a synthetic centralized CastError example. The handler maps duplicate keys and validation to 400, JWT invalid/expired to 401, permission to 403, and datastore connectivity to 503. Production 5xx and selected infrastructure-like details are masked. Structured logs may include correlation, request path, client IP and stacks where applicable. [Response helpers](Production/b2b-backend/src/utils/responseHandler.js), [central error middleware](Production/b2b-backend/src/middlewares/error.middleware.js).

## 17. Complete backend testing inventory

Part 04 records each test file, case, fixture, setup and assertion with source links and separately scoped execution results. The default Jest projects select unit and integration files. The test env disables cron/queues/workers and removes inherited deployment connection settings. Mongo Memory Server starts a disposable instance in the global helper. Teardown drops that disposable database. Selected gateway and Redis behavior is mocked. Infrastructure uses a separate config and should run only with approved isolated targets.

| Check | Isolated result |
| --- | --- |
| Jest unit and integration | 704 passed, 0 failed, 0 pending, 0 todo across 69 selected suites. 69 suites passed, 0 failed, 0 reported runtime errors. |
| Focused Super Admin operations repeat | 3 passed in the single selected suite. |
| ESLint source only | Exit 1. 12 errors and 66 warnings across 393 linted source files. Part 04 identifies the files and rule names. |
| Express route inventory | 714 explicit registrations in the imported test-mode app. Source and runtime method/path sets matched after regex normalization. |
| Pricing worked example | Executed directly against pricing and tax utilities. Gross 1000, special 100, bulk 50, subtotal 850, GST 153 and total 1003. |
| Infrastructure, live browser and provider | No current dedicated infrastructure project, production data, or live browser/provider verification. |

Jest used Node 26.13.1, the installed dependency tree, a temporary backend source copy without env files and a cached MongoDB 7.0.24 binary. The initial dependency copy flattened pnpm junction targets, and the intermediate copy location led to duplicate Jest Haste entries. The final run reused the installed dependency tree via a junction from the temporary workspace and moved duplicate package copies outside the Jest root. The serial run then exhausted the V8 heap and exited without a final report. The final run used two Jest workers configured to recycle after 350 MB of idle memory and collected per-suite JSON. From the isolated backend directory, the test command was:

```powershell
node --experimental-vm-modules node_modules/jest/bin/jest.js --config=jest.config.cjs --maxWorkers=2 --workerIdleMemoryLimit=350MB --silent --json --outputFile=jest-result.json
```

The June testing audit reported 41 passing suites and 493 tests, with 48.49% statements, 33.92% branches, 34.38% functions and 49.27% lines. The older local Jest JSON instead reports 48 groups, 19 passed / 29 failed suites, and 364 passed / 236 failed / 5 pending tests. Treat these as distinct snapshots. Admin/Delivery lock reported 4 backend suites / 12 tests, Admin pre-next 4 suites / 24 tests, and procurement report 5 focused suites / 24 tests plus 3 procurement integration suites / 24 tests, with live limitations. No fresh coverage or provider certification is inferred.

## 18. Security architecture

Source confirms bcrypt, JWT, refresh-family records, login throttling and optional strict policy, role/tenant/permission checks, CSRF, CORS, timeout, correlation, raw webhook signature handling, upload restrictions, request validation, audit and error mapping. Route and configuration order determine scope. The presence of Helmet and input sanitization code does not establish global mounting. Antivirus scanning is a placeholder. Account enumeration behavior and response wording vary by endpoint and policy, and duplicate-key handling can reveal the type of conflicting field. Verify private uploads, metric access, redaction and audit persistence in the approved environment. Production TLS, runtime dependency advisory status and provider configuration were not certified.

## 19. Configuration and environment variables

Part 05 lists variable names, safe default/guard expressions, consumers and templates. `loadEnv.js` checks environment-specific local/env candidates, then common local/env files, or injected settings, while preserving process values. `env.js` resolves Mongo connection and validates required/conditional groups. Some scripts read process env directly. No real environment or secret-bearing values were exported.

```dotenv
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/mokshith-dev
APP_DATABASE_NAME=mokshith-dev
JWT_SECRET=
JWT_REFRESH_SECRET=
AUTH_STRICT_MODE=false
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
ENABLE_QUEUE=false
ENABLE_WORKERS=false
ENABLE_CRON=false
ENABLE_FILE_LOGGING=false
USE_S3_STORAGE=false
USE_SOCKET_REDIS_ADAPTER=false
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Generate local signing secrets outside source. Fill provider groups only for the workflows being exercised, using their approved sandbox integration. Follow `env.js` for required startup values and environment database allowlists. Template expiry variables do not override the active signing helper.

## 20. Infrastructure and deployment

The Dockerfile uses Node 20 Alpine and probes `/health/live`. Compose declares Mongo, Redis, backend and frontend health/dependency settings. Verify its DB name against the runtime allowlist. The pipeline YAML under the backend directory references Node 18. In the audited monorepo GitHub Actions normally uses the root workflow directory. Confirm which repository/pipeline actually deploys. PM2 and Render references appear in docs/comments. The web production config points to `https://api.dailydropp.com/api/v1`. Actual platform, proxy, certificate settings, database hosting, deployed revision and CI gates are unavailable.

Before deployment pair the backend SHA with the web build, verify liveness/readiness, Mongo identity, CORS, credentialed auth, provider webhooks and intended Redis/worker/cron settings. Confirm known-good image/ref and migration-safe rollback. Retention, restore-point coverage, ownership, alert routing and workload limits require release-owner evidence.

## 21. Development and operational instructions

Use an authorized clone and verify `git rev-parse HEAD`. From repository root:

```powershell
Set-Location Production/b2b-backend
npm.cmd ci
Copy-Item .env.example .env.development.local
# Configure a local Mongo instance, local signing secrets, and the intended services.
npm.cmd run dev
```

Start a local database for the selected environment and verify health/readiness. Development accepts mokshith-dev or legacy test per code. Redis is required when the corresponding mode enables it. For QA/UAT use `dev:qa` or `dev:uat` and their matching database. Check migration and seed script environment guards and preview guide before running them. Run `npm.cmd run db:seed:qa` only once the intended QA target is verified. Provision an administrator using authorized bootstrap/configuration; read `src/bootstrap/superAdminBootstrap.js` and use the verification command to check the configured account. Follow [migration instructions](Production/b2b-backend/docs/migration/README.md).

```powershell
# In a disposable test workspace
npm.cmd test -- --runInBand
npm.cmd run test:coverage -- --runInBand
npm.cmd run test:infrastructure
npm.cmd exec -- eslint .
npm.cmd exec -- prettier --check .
```

Direct lint/formatter commands avoid the package script fallback that can mask an exit failure. Check Jest ESM transformer, Mongo binary, intended projects, and output counts when troubleshooting. The ESM backend has no separate compile script. Build the Docker image using the app directory as its context and deploy through the approved pipeline. Validate data migration and permissions before activating the production workload.

## 22. Frontend and mobile API compatibility

The browser uses the v1 base, credentials, bearer JWT, CSRF for applicable writes, refresh retries, and multipart with implicit boundary. Part 03 identifies source-level matching declarations. The [frontend API registry](DAILYDROPP_FRONTEND_HANDOVER_04.md) connects method and consuming page. Native client consumers are unknown. Route alias compatibility, exact response wrapper and pagination keys, line-level pricing and GST fields, status enum, payment verification/proof fields, scoped upload URLs, cookie/CORS rules, token/revocation behavior and non-HTTP event payloads all need paired review if changed.

The frontend accepts some envelope variants and maps selected analytics or proof 403s to a neutral response, so access failure can present like missing records. Some route parameters exist despite incomplete screen consumption. The current returns UI does not expose its buyer cancel action and operator inspection submits preset full received/accepted quantities with SELLABLE. The backend request validator supports configurable item outcomes. Check the paired web source when validating a contract.

## 23. Known issues and technical debt

| Priority | Evidence | Next check |
| --- | --- | --- |
| Release | Exact deployed SHA, paired frontend build and latest unfinished task unavailable. | Recover release metadata and original issue context. |
| Release | Jest execution evidence is scoped in section 17. Live production and authenticated multi-role acceptance remain unverified. | Stabilize and repeat a release matrix tied to an approved clean environment. |
| High | Nested CI file references Node 18, manifest requires at least Node 20 and Docker uses Node 20. | Confirm active CI entry point and compatible dependency/runtime baseline. |
| High | Maintenance gate runs before scoped API routers and reads platform settings. In the isolated app without Mongo, v2 health and CSRF token returned 500 while the early liveness aliases returned 200. The write allowlist uses verify-2fa wording while actual login verification is under /auth/2fa/verify. | Validate the maintenance and DB outage behavior, including intended 2FA access. |
| High | Reconciliation job restores stock while pending-payment creation uses reservations. | Verify actual stock effects during pending timeout, webhook overlap, and payment retries. |
| High | Returns API supports quantity/condition choices missing from current frontend controls. | Confirm approved role, stock and refund policy and validate each case end to end. |
| High | Environment naming and provider flags must agree across source, Compose, migrations and launch settings. | Verify safe readiness and DB identity, staging data and restore procedures. |
| High | ClamAV is a stub and global security middleware claims in older docs need wiring confirmation. | Verify ingress headers, uploads, malware scanning, ownership and log policy. |
| Medium | Email provider is a stub. Worker image-processing and critical-alert paths have TODOs. | Confirm provider ownership and release scope. |
| Medium | v2 router and pricing repository include placeholders. Additional alias routes and multiple procurement records coexist. | Verify intended consumers before removing or repurposing. |
| Medium | Current Jest logs emit the Mongoose deprecation warning for the findOneAndUpdate/new option. | Review affected persistence calls under the approved Mongoose version. |
| Medium | Active JWT path uses hardcoded lifetimes despite variables in templates. | Confirm intended expiry and deploy compatibility. |
| Medium | Installed tree differs from the lock, manifest declares cross-env twice, scripts can mask check failures. | Record clean release install, explicit tooling versions and raw exit codes. |

Part 05 locates the source TODOs. Do not treat the prior audit's passing cases or the compiled Express stack as certification of all features.

## 24. Approved decisions and non-negotiable constraints

The available prompts and implementation reports prioritize existing Node/Express/Mongo domains, backward compatibility and server-owned pricing, tax, inventory and settlements. Preserve exact v1 compatibility paths, ownership and RBAC, existing data snapshot semantics, supplier catalog isolation and customer financial separation from procurement and delivery amounts. Reuse the established warehouse, order, payment, inventory, notifications and logistics/offer paths. Keep refund and deletion audit, idempotency, history and authorization. Do not run destructive fixture scripts against production.

Recorded rejected approaches included parallel pricing/logistics engines, client-controlled totals, treating a WhatsApp launch as supplier acknowledgement, exposing internal supplier costs to buyers, or expanding adjacent locked features inside tightly scoped remediation. Independent client sign-off and formal naming/testing/deployment approval are unavailable.

## 25. Exact resumption plan

**Last verified checkpoint.** The checked-out v2/supplier source registered all 714 explicit HTTP method/path pairs and passed the 704 cases selected by the default unit/integration Jest projects. Read-only probes passed with disposable Mongo. Source-only lint remains open.

1. Use `cc8c882868aab080fe22633659c42f8a7fa720c7` as the documented source anchor. Confirm the authoritative development and release SHA before adopting it as deployment baseline. The earlier September refs differ from the October commit.
2. Recover the latest task and release acceptance. Most recent committed work spans DeleteRequest, Super Admin finance, platform settings, auth bootstrap, request telemetry and index edits. Read its tests and corresponding web changes. Last original-thread unfinished task remains unknown.
3. Reproduce exact registered routes and run the default and intended infrastructure suites in a clean disposable environment. Verify Node/lock versions and provider mock flags, and triage environment and product failures from section 17.
4. Validate deletion and reporting governance, concurrent auth refresh, pricing/GST/checkout/invoice reconciliation, stock reservation and failure recovery, settlement, procurement and warehouse delivery, then return/refund/replacement.
5. Confirm migrations, restores, runtime flags, external webhook/provider settings, CI/CD, monitoring and rollback with deployment owners. Complete signed-off release cases against the paired frontend and backend.

## 26. Evidence and completeness audit

| Audited item | Count and definition |
| --- | --- |
| Tracked backend workspace | 579 tracked paths at HEAD, including source, tests, config and docs. Six tracked invoice PDFs were excluded from content inspection and their filenames were omitted. |
| Source files | 402 counted paths under `src`, including 393 parsed JavaScript files. 0 parser errors in the backend JavaScript inventory. |
| Endpoints | 714 distinct explicit mounted method/path pairs including aliases and preflight. 0 source-only and 0 runtime-only pairs after normalization. Express implicit methods, dynamic file URLs, Socket.IO and static mounts are counted separately. |
| Route files | 37 tracked `*.routes.js` files. 36 files contain registered method declarations including app.js. Route composition-only files do not each add an endpoint. |
| Domain and middleware modules | 36 controller-named files, 67 service-named files, 25 repository-named files and 24 middleware JavaScript files. |
| Mongoose definitions | 42 model registrations, 50 schema declarations and 85 distinct direct reference pairs in the diagram. |
| Validators and env | 169 named registered or declared validator symbols inventoried from 43 validation/schema-pattern files. 96 variable names from static reads and tracked examples. |
| Jobs and external integrations | 8 tracked job files and 2 startup cron schedules. Provider categories in section 14, whose active deployment count is unknown. |
| Test source | 70 tracked backend case-pattern files, 699 case declarations and 198 suite declarations in the static scan. Current runner counts are in section 17. |

| Sections | Evidence |
| --- | --- |
| 1–3, 23–25 | Owner's transfer request, Git, backend manifest and installed packages, pasted phase prompts and implementation reports |
| 4–8, 10–13, 15–16 | Parsed source, real Express inspection in test mode, models, validation, state transitions and service/middleware wiring |
| 9, 14, 18–20, 22 | Auth/integration source, environment and deployment config, paired frontend transfer, runtime limitations |
| 17, 26 | Current isolated test attempt and auxiliary evidence, historical JSON/audits and counted inventories |
| 27 | Missing source information and unresolved approval/deployment questions |

Older backend docs, OpenAPI and Postman examples predate route and model changes. Observed installed packages differ from the committed lock. Jest artifacts from different sessions conflict and are labeled separately. Some frontend transport declarations use aliases/dynamic URLs, and some backend model behaviors depend on live data. Production/release environment, native client, original conversation threads, client approvals, provider delivery settings and DB contents were unavailable. Customer records, real credentials, local env values, uploads and backups were excluded. Complete live DTO examples and every runtime branch outcome cannot be inferred from the static schema. Use source-linked expressions and the corresponding paired integration tests to resolve open cases.

## 27. Mandatory clarification register

### Client requirements and business rules

1. Which B2B, B2C, supplier-facing and mobile buying/operations workflows are signed off for release?
2. Confirm promotion precedence, bulk MOQ, GST/rounding, delivery and cancellation policy, and how manual refunds and supplier commitments are approved.
3. Which roles can approve returns, choose inspection outcomes, delete/deactivate records and provision staff or supplier actors?

### Architecture and database

4. Which SupplierOrder, SupplierAllocation, ProcurementPlan and PurchaseRequest path is authoritative for each operational scenario?
5. What are the approved backend Node version, package manager/lock, topology, CI target and data migration/versioning rules?
6. What are the environment database mapping, tested backup/restore process, retention rules and approved fixture source?

### API contracts, authentication and authorization

7. Which deployed endpoint/response fixtures are authoritative, and which v1 legacy aliases must remain available? What is approved for v2?
8. Confirm login and refresh expiry/device policy, cookie scope, session revocation rules and recovery verification channel.
9. Confirm owner/tenant boundaries and effective permissions for buyers, Admin, Super Admin, Delivery Partner, Supplier and Internal Staff.

### Integrations, testing, infrastructure and deployment

10. Which providers, webhooks, media adapters, WhatsApp/email delivery mode and Redis/workers are active? Who owns the sandbox targets and production credentials?
11. Provide the latest CI/test reports, smoke/acceptance matrix and repeatable isolated runner settings. Which infrastructure tests are release gates?
12. Which source SHA/image is running, where does the release pipeline live, and how are HTTPS, proxies, database capacity, alarms and rollback handled?
13. Who owns the public domain, hosting and billing, backup/restore and operational alerts? What are the mandatory health and recovery targets?

### Current development status

14. Which original task was unfinished after `cc8c8828`, and what are its acceptance criteria and latest work?
15. Were the October changes merged, deployed or revised elsewhere? Supply the release ticket, authoritative ref and approval history.

## Final status

**INCOMPLETE — ADDITIONAL INFORMATION REQUIRED**

The source, database contracts, registered HTTP surface and scoped test evidence are documented. The exact deployed state and original unfinished task, approved client and provider configuration, and full authenticated release verification are still open. See the clarification register.

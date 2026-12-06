# DailyDropp frontend technical handover

Audit date **5 December 2026**. Source baseline **`v2/supplier` at `cc8c882868aab080fe22633659c42f8a7fa720c7`**. The application is in `Production/ME`. Backend references use the matching `Production/b2b-backend` tree. The working tree was clean before creation of these handover documents. This package adds Markdown documentation only.

## Master index

Read sections 2, 20 and 22 before choosing a development baseline. Transfer this master and all six numbered parts with a checkout of the source. The parts use repository-relative links and source line numbers from the audited revision.

| Part | Contents |
| --- | --- |
| [01 · Workspace and source modules](DAILYDROPP_FRONTEND_HANDOVER_01.md) | Full tracked frontend tree, file-level exports, import graph, state and source references |
| [02 · Routes and pages](DAILYDROPP_FRONTEND_HANDOVER_02.md) | Every router declaration and individual page source dossiers |
| [03 · Components and shared UI](DAILYDROPP_FRONTEND_HANDOVER_03.md) | Components, layouts, route guard and context providers |
| [04 · API registry](DAILYDROPP_FRONTEND_HANDOVER_04.md) | HTTP statements, service methods, inputs, consuming modules, validators, backend counterparts and unmatched route candidates |
| [05 · Test registry](DAILYDROPP_FRONTEND_HANDOVER_05.md) | Test files, case names, setups, fixtures, assertions and observed runner outcomes |
| [06 · Historical evidence](DAILYDROPP_FRONTEND_HANDOVER_06.md) | Pasted phase-prompt locators, topics, reachable frontend commit timeline and branch references |

### Evidence and status key

| Status | Meaning |
| --- | --- |
| Implemented and verified | Source exists and execution directly supports the stated behavior. Scope is identified as current compilation, an automated case, or a historical report. |
| Implemented but not verified | Source exists. Live or equivalent verification of the stated behavior remains open. |
| Partially implemented | Source covers part of a documented requirement. A confirmed gap or unverified acceptance criterion remains. |
| Approved but not implemented | A concrete, authorized requirement is recorded and the relevant implementation is missing from this snapshot. |
| Proposed but not approved | An idea, phase request or future option exists without evidence of stakeholder acceptance. |
| Deprecated or replaced | A compatibility path or legacy source remains and a current route, implementation, or documented phase supersedes its primary use. |
| Unknown or unavailable | No reliable implementation, client decision, runtime outcome, or transfer artifact was accessible. |

A prompt is evidence of scope for its task. Client approval and production sign-off need their own evidence. The checked-out implementation takes precedence for describing current behavior. Section 23 records material conflicts.

## 1. Project identity and business requirements

DailyDropp is the current project name supplied by the owner. Earlier records use Mokshith B2B E-Commerce, Mokshith Enterprises B2B Platform, and `mokshith-b2b-platform`. The code is mid-transition. `index.html`, `vercel.json`, and deployment settings reference DailyDropp domains, while the page title, public copy and npm package retain Mokshith. Branding approval, rebrand date, old-domain redirects, and migration ownership are unknown.

The repository implements an India-oriented wholesale web platform. INR display, GST, Indian postal/mobile validation, and Razorpay/UPI support are evidence of the implementation locale. Customer businesses register, browse products and tiers, order in quantity, pay or submit bank proof where available, track fulfillment, access invoices, and request returns or support. Staff manage retail catalog, discounts, warehouse inventory, orders, procurement, logistics, support, settings, and platform governance. Supplier costs and delivery earnings are separate financial records from customer sales. A V2 foundation prompt calls the product “B2B/B2C.” The implemented buyer route and role mapping support `VENDOR` and `B2B_CUSTOMER`. The backend role constants also define `B2C_CUSTOMER`, which some backend routes accept. A separate retail account and B2C checkout are unverified.

| Term | Current meaning in the code |
| --- | --- |
| Vendor / B2B customer | Purchasing business. Both backend roles enter `/vendor`. |
| Supplier / SupplierProduct | Upstream supplier and supplier-specific product mapping. Prices, mapping state and MOQ are internal data. |
| Supplier Dashboard | Super Admin's internal supplier-network workspace under `/supplier-dashboard`. A separate supplier sign-in portal is not evidenced. |
| Admin | Operations role across orders, catalog, support, inventory, allocations and delivery assignments. |
| Super Admin | Governance and cross-platform operations including users, staff, deletion approvals, financial analysis, supplier and procurement interfaces. |
| Delivery Partner | Role for delivery offers, assigned work, history, earnings, account and delivery milestones. |
| MOQ | Minimum order or eligible tier quantity. Scope matters because supplier MOQ and customer discount thresholds belong to different workflows. |
| Logistics / DeliveryOffer / Shipment | Related fulfillment records. Offer decisions, assigned delivery actions and shipment/order status sync use the existing backend. |
| SupplierAllocation / SupplierOrder / ProcurementPlan / PurchaseRequest | Distinct internal fulfillment surfaces coexisting in source. Verify the model and endpoint for the specific entry point before merging or changing behavior. |

The original prompts cover V2 planning, Admin phases 1–4, Delivery phases 0–2, Customer V2, Super Admin phases, supplier foundations through phase 3 and later operations, financial/document/staff work, returns, GST, and launch remediation. Part 06 ties each to its attachment. Documented scope constraints include preserving established auth and domain services, server-owned pricing and inventory, customer/supplier financial isolation, no supplier payout execution in the report-analysis design, and Admin operational actions with Super Admin deletion authority. There is no accessible consolidated client contract or sign-off matrix.

Concrete feedback captured in prompts and reports includes misleading add-to-cart feedback placement, line-item bulk savings with a zero order-summary bulk discount, duplicate “Paid” labels, supplier category navigation returning invalid IDs, supplier allocation collection issues, older procurement UI crashing in Super Admin Orders, an apparently inert Admin delivery confirmation, stale inventory rows, oversized order filter rows, and requested supplier tables. These observations belong to the original reported environment. Current Products code shows a fixed transient toast. Cart code maps bulk discount amounts from backend summary or line items. Invoices maps a single status value. Validate those fixes with the same purchase journey that exposed them. Sections 20 and 22 record remaining gaps.

Sources [HTML metadata](Production/ME/index.html), [role map](Production/ME/src/utils/roleMap.js), [supplier implementation report](SUPPLIER_PROCUREMENT_WAREHOUSE_DELIVERY_IMPLEMENTATION_REPORT.md), [historical phase index](DAILYDROPP_FRONTEND_HANDOVER_06.md).

## 2. Development history and current status

| Stage | Evidence and checkpoint |
| --- | --- |
| June 2026 groundwork | Git records architecture freeze `298be518` and restructure `72933043`. Existing frontend architecture and QA documents establish React SPA, V1 role portals, commerce/auth/logistics, and phased testing. |
| June–August V1 growth | Frontend history covers order placement and payment fixes, Playwright QA, discount/cart implementation, early supplier phases, then supplier merge-conflict resolution and catalog isolation at `e473ac5b`. See the complete reachable ledger in part 06. |
| V2 foundation | Phase 0 covers compatibility, existing domains and middleware, delivery offers, distance, inventory and auth rules. Treat future-phase promises in that prompt as planning unless source or a report confirms them. |
| Admin and Delivery V2 | Admin 1 shell/home/order and delivery foundation, 2 delivery operations, 3 products/categories/inventory/promotions, 4 support/notifications/settings/hardening. Delivery 0 reconnaissance and architecture lock, 1 safe operational contracts, 2 portal UI and certification. Git checkpoint `bb2f5bfe`. Lock report records focused automated evidence and browser gaps. |
| Customer and Super Admin V2 | `567ae29b` combines commerce modernization and Super Admin operations. Prompt families document dashboard, cart/checkout, reports, staff, allocation and platform UX. They also record earlier page consolidation and deprecation of some nav entries. |
| Supplier V2 | Phase 0 shell, phase 1 network/details, phase 2 supplier/category/product exploration, phase 3 editing and runtime navigation fixes, later operational controls. Branch checkpoints `f9caa350`, `ba10c6ec`, `0e359225`, and `34a71fae`. Procurement/warehouse report covers a distinct internal operational workstream. |
| Cross-portal launch work | Prompts cover deletion authority, returns/refunds/replacement, supplier price comparison and per-product GST, cart/discount/invoice fixes, pre-launch polish, and phase 7 blocker remediation. `f54e4a25` records remaining pre-deployment changes. |
| Audited HEAD | `cc8c8828`, 2 October 2026 IST. Changes include Super Admin Delete Requests route, sidebar and page, payment reporting split, Analytics financial summaries, bank-transfer URL handling, focused test adjustments, and smoke setup. The same commit adds matching backend delete-request code and other backend edits. |

The local `origin/main` ref at `fb707dd23514eb76cfe5b4ac67658f8d508353c1` and `origin/develop` at `ab49c60d` contain the September merge history. The local `main` is `cba9b0b2`. `v2-main` is `f890b0a97522058279fc949bcc1267e3581a0b43`. `git diff HEAD origin/main` showed 39 files, including 17 under the frontend. The local remote-tracking refs establish repository history only. Production deployment SHA is unknown. No fetch, checkout change, push, or deployment was run during the audit.

The most recent committed work is the October pre-launch changeset. The exact uncommitted task from the original conversation and its acceptance status could not be recovered. Keep this technical distinction when interpreting “final lock,” “done,” and “before launch.” See the resumption instructions in section 22.

Sources [commit and branch ledger](DAILYDROPP_FRONTEND_HANDOVER_06.md), [Admin/Delivery lock report](ADMIN_DELIVERY_V2_FINAL_LOCK_CERTIFICATION.md), [Admin pre-next fixes report](ADMIN_V2_PRE_NEXT_DASHBOARD_FIXES_REPORT.md).

## 3. Technology stack and manifest

| Layer | Checked-in implementation |
| --- | --- |
| Application | React 18, React DOM, JavaScript ESM and JSX. TypeScript is used in Playwright setup/specs. |
| Bootstrap/build | Vite with `@vitejs/plugin-react`, npm scripts, Node. Docker uses `node:20-alpine`. The audit machine ran Node `26.13.1`, npm `11.20.0`. |
| Routing | React Router DOM 6, `BrowserRouter`, lazy route components, nested `Outlet`, guards and redirects. |
| Styles | Tailwind 3, PostCSS and Autoprefixer, global CSS and screen/component utility classes. Home has substantial dedicated style rules. |
| State | React Context with local hooks and provider values. Server requests use Axios and feature service wrappers. |
| UI dependencies | `react-icons`, `lucide-react`, Recharts and project-owned components. CSS/Tailwind transitions and some browser observers drive animation. |
| Realtime | `socket.io-client`, with hook-managed updates in selected workflows. |
| Forms | Controlled React inputs, custom helpers and browser input constraints. Backend validators provide enforcement. |
| Tests | Vitest, jsdom, Testing Library, jest-dom, Playwright, axe-core and Vitest V8 coverage. See section 15 for actual selection. |
| Lint/format | ESLint 8 and installed React, hooks and refresh plugins. The manifest has a lint command. Formatter tooling or a checked-in frontend formatter configuration was not identified. |
| Deployment | Checked-in Vercel config, Docker/Nginx path and Compose wiring. Current runtime hosting and release owner unknown. |
| Integrations | Razorpay checkout script, Socket.IO, backend media adapters and manual WhatsApp handoff. Recharts analytics is a business reporting UI. |
| Mobile | No native manifest, Expo, React Native, Flutter, Capacitor, Android workspace or iOS workspace was found in tracked paths. |

The exact manifest is reproduced in section 3A below. The local resolved install is separate evidence because workspace lockfiles are ignored. Checkout verification uses the copied local dependency tree. Selection rationale is documented at a high level in architecture documents and phase prompts. Framework comparisons, rejected libraries and client approval of dependencies are unavailable.

### 3A. Complete frontend package.json

```json
{
  "name": "mokshith-b2b-platform",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview",
    "test": "vitest",
    "test:unit": "vitest",
    "test:integration": "vitest",
    "test:e2e": "playwright test",
    "test:smoke": "playwright test --config=playwright.smoke.config.ts",
    "test:functional": "playwright test --config=playwright.functional.config.ts",
    "test:validation": "playwright test --config=playwright.validation.config.ts",
    "test:cart-smoke": "playwright test --config=playwright.cart.smoke.config.ts",
    "test:cart-functional": "playwright test --config=playwright.cart.functional.config.ts",
    "test:cart-authorization": "playwright test --config=playwright.cart.authorization.config.ts",
    "test:cart-validation": "playwright test --config=playwright.cart.validation.config.ts",
    "test:wishlist-smoke": "playwright test --config=playwright.wishlist.smoke.config.ts",
    "test:wishlist-functional": "playwright test --config=playwright.wishlist.functional.config.ts",
    "test:wishlist-authorization": "playwright test --config=playwright.wishlist.authorization.config.ts",
    "test:wishlist-validation": "playwright test --config=playwright.wishlist.validation.config.ts",
    "test:orders-smoke": "playwright test --config=playwright.orders.smoke.config.ts",
    "test:orders-functional": "playwright test --config=playwright.orders.functional.config.ts",
    "test:orders-authorization": "playwright test --config=playwright.orders.authorization.config.ts",
    "test:orders-validation": "playwright test --config=playwright.orders.validation.config.ts",
    "test:inventory-smoke": "playwright test --config=playwright.inventory.smoke.config.ts",
    "test:inventory-functional": "playwright test --config=playwright.inventory.functional.config.ts",
    "test:inventory-authorization": "playwright test --config=playwright.inventory.authorization.config.ts",
    "test:inventory-validation": "playwright test --config=playwright.inventory.validation.config.ts",
    "test:payments-smoke": "playwright test --config=playwright.payments.smoke.config.ts",
    "test:payments-functional": "playwright test --config=playwright.payments.functional.config.ts",
    "test:payments-authorization": "playwright test --config=playwright.payments.authorization.config.ts",
    "test:payments-validation": "playwright test --config=playwright.payments.validation.config.ts",
    "test:logistics-smoke": "playwright test --config=playwright.logistics.smoke.config.ts",
    "test:logistics-functional": "playwright test --config=playwright.logistics.functional.config.ts",
    "test:logistics-authorization": "playwright test --config=playwright.logistics.authorization.config.ts",
    "test:logistics-validation": "playwright test --config=playwright.logistics.validation.config.ts",
    "test:notifications-smoke": "playwright test --config=playwright.notifications.smoke.config.ts",
    "test:admin-smoke": "playwright test --config=playwright.admin.smoke.config.ts",
    "test:superadmin-smoke": "playwright test --config=playwright.superadmin.smoke.config.ts",
    "test:superadmin-functional": "playwright test --config=playwright.superadmin.functional.config.ts",
    "test:superadmin-authorization": "playwright test --config=playwright.superadmin.authorization.config.ts",
    "test:superadmin-validation": "playwright test --config=playwright.superadmin.validation.config.ts",
    "test:admin-functional": "playwright test --config=playwright.admin.functional.config.ts",
    "test:admin-authorization": "playwright test --config=playwright.admin.authorization.config.ts",
    "test:admin-validation": "playwright test --config=playwright.admin.validation.config.ts",
    "test:notifications-functional": "playwright test --config=playwright.notifications.functional.config.ts",
    "test:notifications-authorization": "playwright test --config=playwright.notifications.authorization.config.ts",
    "test:notifications-validation": "playwright test --config=playwright.notifications.validation.config.ts",
    "test:coverage": "vitest --coverage",
    "test:accessibility": "playwright test tests/e2e/accessibility.spec.ts"
  },
  "dependencies": {
    "axios": "^1.6.7",
    "lucide-react": "^1.17.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-icons": "^5.0.1",
    "react-router-dom": "^6.22.0",
    "recharts": "^3.8.1",
    "socket.io-client": "^4.8.3"
  },
  "devDependencies": {
    "@playwright/test": "^1.40.0",
    "@testing-library/jest-dom": "^6.1.5",
    "@testing-library/react": "^14.1.2",
    "@testing-library/user-event": "^14.5.1",
    "@types/react": "^18.2.56",
    "@types/react-dom": "^18.2.19",
    "@vitejs/plugin-react": "^5.1.0",
    "@vitest/coverage-v8": "^4.1.8",
    "autoprefixer": "^10.4.18",
    "axe-core": "^4.8.2",
    "eslint": "^8.56.0",
    "eslint-plugin-react": "^7.33.2",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.5",
    "jsdom": "^23.0.1",
    "postcss": "^8.4.35",
    "tailwindcss": "^3.4.1",
    "vite": "^8.0.16",
    "vitest": "^4.1.8"
  }
}
```

### 3B. Local dependency resolutions

| Package | Manifest range | Installed in audit machine |
| --- | --- | --- |
| `axios` | `^1.6.7` | `1.20.0` |
| `lucide-react` | `^1.17.0` | `1.46.0` |
| `react` | `^18.2.0` | `18.3.1` |
| `react-dom` | `^18.2.0` | `18.3.1` |
| `react-icons` | `^5.0.1` | `5.7.0` |
| `react-router-dom` | `^6.22.0` | `6.30.6` |
| `recharts` | `^3.8.1` | `3.10.1` |
| `socket.io-client` | `^4.8.3` | `4.8.3` |
| `@playwright/test` | `^1.40.0` | `1.63.0` |
| `@testing-library/jest-dom` | `^6.1.5` | `6.10.0` |
| `@testing-library/react` | `^14.1.2` | `14.3.1` |
| `@testing-library/user-event` | `^14.5.1` | `14.6.7` |
| `@types/react` | `^18.2.56` | `18.3.31` |
| `@types/react-dom` | `^18.2.19` | `18.3.7` |
| `@vitejs/plugin-react` | `^5.1.0` | `5.2.0` |
| `@vitest/coverage-v8` | `^4.1.8` | `4.1.11` |
| `autoprefixer` | `^10.4.18` | `10.6.0` |
| `axe-core` | `^4.8.2` | `4.13.0` |
| `eslint` | `^8.56.0` | `8.57.1` |
| `eslint-plugin-react` | `^7.33.2` | `7.37.5` |
| `eslint-plugin-react-hooks` | `^4.6.0` | `4.6.2` |
| `eslint-plugin-react-refresh` | `^0.4.5` | `0.4.26` |
| `jsdom` | `^23.0.1` | `23.2.0` |
| `postcss` | `^8.4.35` | `8.5.28` |
| `tailwindcss` | `^3.4.1` | `3.4.19` |
| `vite` | `^8.0.16` | `8.3.0` |
| `vitest` | `^4.1.8` | `4.1.11` |

The installed Vite package declares Node `^20.19.0 || >=22.12.0`. Align production and development Node with the dependency set approved for release.

Sources [manifest](Production/ME/package.json), [Vite config](Production/ME/vite.config.js), [Vitest config](Production/ME/vitest.config.js), [frontend architecture](FRONTEND_DOCUMENTATION.md).

## 4. Repository structure and file inventory

The repository root is `C:\Users\USER\Mokshith` in the sending environment. `Production/ME/src/main.jsx` mounts `App.jsx` in React StrictMode and imports `index.css`. Under `src`, `pages` holds route and feature views, `layouts` hosts role shells, `routes` contains the guard, `components` contains feature and shared UI, `context` contains login and maintenance providers, `hooks` contains feature orchestration, `services` wraps transport, and `utils` contains mapping, validation, policy and storage. Actual structure and dependency edges are in part 01. The backend root is `Production/b2b-backend`. The repository also contains documentation and a separate QA dataset builder under `tools/qa-dataset-builder`. Treat `db-backups` as data governed by the migration owner's access policy.

Part 01 enumerates the tracked frontend hierarchy including public assets, configs, tests, tools, fixtures, and docs. Generated output and ignored local environment files are excluded there. The historical report analysis, returns, allocation, and supplier network differ from older source trees in the repository docs. Follow the checked-out file index for implementation.

## 5. Design system

| Area | Exact evidence or transfer limit |
| --- | --- |
| Tailwind colors | `primary #0F172A`, `secondary #2563EB`, `accent #38BDF8`, `background #F8FAFC`, `text #111827`, `success #10B981`, `warning #F59E0B`, `danger #EF4444`. Feature classes also use Tailwind slate, gray, blue, green, red, and amber values. |
| Breakpoints | `sm 320px`, `md 768px`, `lg 1024px`, `xl 1440px`, `2xl 1920px`. The `sm` override affects phones as small as 320 px. |
| Type | Tailwind defaults across portal layouts. Home CSS explicitly starts with `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen'`. No locally bundled font was identified. Inspect Home CSS for its full stack and individual page files for text sizes. |
| Global classes | `.btn-primary` and `.btn-secondary` use semibold, `py-3 px-6`, rounded-lg, 300 ms transitions. `.card` uses rounded-xl, `p-6`, shadow-lg with hover elevation. `.input-field` uses `px-4 py-3`, gray border, rounded-lg and a brand-blue focus ring. |
| Layout and overflow | `.page-container` caps width at 1200 px and applies responsive gutters. `.table-responsive` scrolls horizontally, with backdrop-filter sticky headers. `.modal` caps height at viewport minus 4 rem. `.bottom-sheet` uses fixed bottom positioning and 60 vh max height. `.img-responsive` uses object-contain. |
| Feedback | Lazy routes use a pulsing Loading fallback, guard restoration uses a spinner, resource pages use inline loading/empty/error/success states. Notifications and add-to-cart feedback belong to specific file-level patterns. |
| Navigation and UI | Desktop sidebar and smaller-screen drawer patterns are implemented per role layout. Badges, buttons, dialogs, cards, filters, charts and tables live in shared/role components. Parts 02–03 index exact classes, DOM control attributes and props. |
| Motion and accessibility | CSS transitions, page-specific loaders, responsive wrappers, focus styles and aria attributes are present. Accessibility and responsiveness have focused historic evidence. Complete keyboard, reduced-motion and screen-reader acceptance remain open. |
| Brand variants | Source includes text wordmarks and inline graphics, with store badges under `public/assets`. A final DailyDropp vector/raster brand kit, approval history and editable designs were unavailable. |

The certification report target matrix includes mobile, tablet, laptop and large desktop. These test targets are distinct from Tailwind media queries. Export the approved mockups, reference screenshots, brand kit, responsive revisions and approval notes as separate assets. Historical prompts mention screenshots of runtime issues and requested layouts whose underlying images were not available in the reviewed workspace.

Sources [Tailwind config](Production/ME/tailwind.config.js), [global CSS](Production/ME/src/index.css), [Home](Production/ME/src/pages/Home/Home.jsx), [responsive certification](ADMIN_DELIVERY_V2_FINAL_LOCK_CERTIFICATION.md).

## 6. Routing and navigation

Boot order is React StrictMode → AuthProvider → MaintenanceProvider → BrowserRouter → ErrorBoundary → MaintenanceBanner and Suspense → Routes. Public entry routes are `/`, `/login`, `/register`, `/forgot-password`, and `/reset-password`. Five protected shells cover `/super-admin/*`, `/supplier-dashboard/*`, `/admin/*`, `/vendor/*`, and `/delivery/*`. Each guard has a role string. It spins while auth loads, redirects an unauthenticated user to `/login`, redirects the wrong role to its dashboard, and renders children only after the checks. Server RBAC independently authorizes requests.

Shell indices generally redirect to dashboard routes using replacement. Supplier Dashboard uses the dashboard component at its index. Global wildcard redirects to `/`. Compatibility redirects map older Admin Approvals, Vendors and Delivery Partners views into User Management tabs using `?tab=approvals`, `?tab=vendors`, and `?tab=delivery`. `/super-admin/payment-verifications` redirects to Orders and `/super-admin/report-analysis` to Analytics. Delivery aliases `assigned-orders` and `deliveries` render the same page. A route can remain available while being absent from its sidebar. Examples include Vendor Support and Admin Notifications.

Route parameters are defined exactly in part 02. Supplier routes use `supplierId` and `categoryId`. Commerce, delivery details, invoices, payment, returns and purchase requests use `id` where declared. Query parsing and navigation events are traceable in each dossier. E2E error and deep-link behavior on the deployed hosting configuration remain unverified.

Sources [router](Production/ME/src/App.jsx), [guard](Production/ME/src/routes/ProtectedRoute.jsx), [route dossiers](DAILYDROPP_FRONTEND_HANDOVER_02.md).

## 7. Individual pages and screens

Part 02 documents each implemented page source individually, including routes, roles, component structure, signatures, state, form bindings, conditions, validation, UI labels, handlers, network dependencies, classes and tests. Pages used as nested tabs or supporting UI are identified by importers. Source references are the authority for expression branches displayed in shortened excerpts and for child hook logic. The part distinguishes page files from unique routed components, aliases and redirects. Native screen approvals, planned screens and acceptance remain open where no concrete record is available.

## 8. Component registry

Part 03 indexes the shared and role-specific JSX tree, including layouts, providers and the guard. Local components in page files appear in part 02 and all source modules appear in part 01. Signatures preserve source-level default values. Most props are untyped JavaScript, so infer their allowed values from runtime uses and calling pages only where the sources support it. Inspect dialog modules, shared pricing components, order table components, notification wrappers, and layout dependencies before adding alternate implementations. Section 18 records principal cross-cutting gaps.

## 9. API integration registry

Parts 01, 02 and 04 connect page and hook usage to service modules and transport. The shared Axios base precedence is `VITE_API_BASE_URL`, a pre-injected `window.__BACKEND_URL__`, then the development fallback `http://localhost:5000/api/v1`. Production requests are rejected if both configured sources are absent. `services/api.js` defaults to JSON, credentials enabled, and 10-second timeout. FormData unsets the default content type for boundary handling and raises timeout to at least 60 seconds. Access token attachment, CSRF retry and refresh queue are described in section 11.

Responses vary. Some services return `response.data`, some unwrap a nested `data` payload, and some call `utils/apiResponse.js` or a feature mapper. Some list APIs paginate and filter with query params. Endpoints using blob responses, multipart upload, explicit idempotency, or signals show the corresponding source options in part 04. There is no central query-cache dependency in the manifest. Cache, retries, cancellation and state invalidation remain method-specific. Some analytics and bank-transfer 403s resolve to a neutral `{ data: null, status: 200 }` in the shared interceptor. This can make permission failures resemble empty data.

The following examples illustrate the source contract using synthetic values. They are independent examples, and the headers and response envelope come from the linked service/controller pair. Runtime deployment parity is still open.

| Feature | Request expression / example | Response use |
| --- | --- | --- |
| Login | `POST /api/v1/auth/login` with `{"mobile":"9999990000","password":"<example-password>"}` | `response.data.data` at AuthContext after auth service unwrap, either a session with user and tokens or a challenge with `requires2FA` and `userId`. |
| Cart update | `PATCH /api/v1/cart/507f1f77bcf86cd799439011` with `{"quantity":2}` from the cart service | Vendor cart consumes the resulting backend cart and maps line quantities and authoritative amounts. |
| Maintenance | `GET /api/v1/settings/public/config` | The provider accepts nested response data or the object. Illustrative payload `{"success":true,"data":{"maintenanceMode":false,"maintenanceMessage":""}}`. |
| Supplier eligibility | `GET /api/v1/supplier-orders/eligible-for-order/507f1f77bcf86cd799439011` | Internal options include mapping, price, MOQ eligibility and recommended supplier from the matching backend service. |
| Delete decisions | `PATCH /api/v1/delete-requests/507f1f77bcf86cd799439011/approve` or `.../reject` with `{"rejectionReason":"Example reason"}` | Super Admin page refreshes the list after the decision. The reject validator requires a nonempty trimmed reason of 2–500 characters. |

Part 04 lists backend routes without direct static matches as review candidates. For example, the generic Returns command builds its action segment from a variable. A literal-only route matcher cannot prove which concrete actions call it. For a disputed response field, read the current backend controller/service and a corresponding authenticated integration result. This handover does not establish a verified live request/response catalog for all endpoints.

Sources [Axios client](Production/ME/src/services/api.js), [v1 router](Production/b2b-backend/src/routes/v1.routes.js), [API registry](DAILYDROPP_FRONTEND_HANDOVER_04.md).

## 10. State management architecture

| State owner | Defaults, actions and lifetime |
| --- | --- |
| `context/AuthContext.jsx` | `user=null`, `role=null`, `isAuthenticated=false`, `loading=true`. Provider exposes these plus login, 2FA verification, register and logout. Mount restores current user from saved refresh context. A valid session applies normalized role and writes storage. Reset clears session. |
| `utils/authStorage.js` | `sessionStorage.tabSessionId` identifies a `localStorage.auth_session_<tabSessionId>` bucket. Bucket includes access/refresh/CSRF values, user, role and auth flag. Legacy global keys migrate to the first applicable bucket. Fresh tabs generate a distinct ID and a duplicated tab may inherit the ID. |
| `context/MaintenanceContext.jsx` | `maintenanceMode=false`, `maintenanceMessage=''`, `loading=true`. Mount calls public config. Boolean flag and friendly text are exposed with `refreshMaintenanceStatus`. Failed fetch clears mode/text and finishes loading. |
| Axios and CSRF utilities | In-memory refresh flag and failed-request queue, single-flight CSRF, and transient request metadata. No persistence of the retry queue. |
| Cart, wishlist, checkout and order hooks | Server stores authoritative data. Hooks own asynchronous reads, list changes, action pending/error states, transient forms and result mapping. Inspect the cart hook and shared chrome before changing cart count or pricing updates. |
| Notifications and logistics | Feature hooks own notifications and unread counts, order status sync and delivery work. Read models are fetched or refreshed after actions and event signals. Check effect cleanup and fallback intervals in each hook. |
| Preferences and feature forms | Controlled state in page/component hooks, with some settings backed by APIs. Local storage and runtime option dependencies are indexed in parts 01 and 03. No separately identified Redux, Zustand or native state store. |

Auth provider local state follows the current tab's bootstrap and actions. The storage event handling for session replacement and explicit interceptor redirect are in section 11. React StrictMode in development can repeat effect setup. Any workflow involving duplicate requests needs its own cleanup/idempotency review. Current client selectors derive values from feature responses and component state. There is no separate selector library or persistent server-cache hydration.

Sources [AuthContext](Production/ME/src/context/AuthContext.jsx), [MaintenanceContext](Production/ME/src/context/MaintenanceContext.jsx), [auth storage](Production/ME/src/utils/authStorage.js), [source inventory](DAILYDROPP_FRONTEND_HANDOVER_01.md).

## 11. Authentication and authorization

1. Registration in `pages/Auth/Register.jsx` collects business and owner names, email, mobile, optional GST, address, password and confirmation. Validation covers required address fields, PIN, phone/email/GST formats, mode-specific password policy and matching confirmation. AuthContext sends normalized mobile digits, normalized name fields and address to `POST /auth/register`. On success it returns registered user and status for the page's feedback. Registration does not create the portal session in AuthContext.
2. Login submits mobile and password via `authService.login`. A 2FA challenge yields `userId`, message and a second-factor input. `POST /auth/2fa/verify` exchanges `{ userId, code }` for session data. Normal success or successful challenge maps backend role and uses the route helper. Error mappers cover login/account/maintenance messages and generic API errors.
3. Session bootstrap tries `GET /users/me` when there is a refresh token. On failure AuthContext tries `POST /auth/refresh-token`, stores rotated credentials, applies the returned user or fetches current user, and forces CSRF refresh. Failed restoration clears browser session data. `utils/authStorage.js` holds the per-tab storage scheme.
4. The interceptor adds bearer authorization, applies CSRF for non-exempt writes and preserves idempotency headers on retry. Public auth exemptions cover login, registration, refresh, password recovery/reset, verification of a login factor, and the token endpoint. A CSRF failure may retry once after obtaining a new token. A 401 queues behind a single refresh or executes the refresh flow. Login/refresh requests and the original request marked as retried bypass that branch. Failure clears session and sends a protected-page visitor to login. Configurations for credentialed cookies, CORS and CSRF live on both client and server.
5. Logout calls `POST /auth/logout` when the stored refresh token exists, ensures CSRF as needed, and clears the local session in a finally block. `SESSION_REPLACED` in an API response clears session and redirects; AuthContext also listens for the `session_replaced` storage event and displays a message. Source and legacy comments differ on broadcast expectations. Check browser behavior with fresh tabs, duplicated tabs and multiple devices before changing semantics.
6. Password reset uses `POST /auth/forgot-password` with identifier and `POST /auth/reset-password` with token/new password. Shared Settings includes password change, session list/revoke/logout-all, and self-service 2FA setup/verification/disable calls. Strict validation defaults to production mode unless overridden. Password length is 12 in strict mode and 6 in relaxed mode.
7. `roleMap.js` maps `SUPER_ADMIN → super-admin`, `ADMIN → admin`, `VENDOR/B2B_CUSTOMER → vendor`, and `DELIVERY_PARTNER → delivery`. Other roles can occur in backend staff/supplier workflows but currently have no corresponding portal mapping. Unauthorized UI behavior depends on both the route guard and backend RBAC. Payment and governance role checks must remain server enforced.

Tests for AuthContext, ProtectedRoute, validation, E2E authentication, and session flows are listed in part 05. Current build/component execution results and missing real-service coverage are in section 15.

Sources [auth service](Production/ME/src/services/authService.js), [AuthContext](Production/ME/src/context/AuthContext.jsx), [policy](Production/ME/src/utils/authValidationPolicy.js), [client interceptor](Production/ME/src/services/api.js).

## 12. Business workflows

| Workflow and status | Start, steps, authority and acceptance |
| --- | --- |
| Customer onboarding · implemented | Public Register → business identity/address form → backend registration → success/pending/error message → Login when eligible. Super Admin User Management/approval paths handle governance. Verify pending/rejected/approved account behavior against the target environment. |
| Catalog · implemented | Vendor Home, Categories, Products, Wishlist and `products/:id` provide discovery, filters/search, product detail, media, tier information and cart entry. Product and catalog mappers shape the data. Confirm search/filter query interactions and inventory/offer labels against the current product API. A separate configurable product-variant shopping flow was not established. |
| Pricing and GST · implemented, acceptance open | Backend prices, promotion decisions, MOQ/bulk thresholds, tax and order totals are the financial source. Product UI shows pricing preview and eligibility. Cart uses mapped backend line and summary values. Verify below, at and above MOQ with regular, special, bulk, and combined cases. Confirm GST and discount totals match cart, checkout, order, payment and invoice. |
| Cart and checkout · implemented | Vendor adds products/bulk quantity, edits/removes lines, reviews summary, chooses delivery address and payment method, then submits via `useCheckout`. Use backend response and order snapshot following submission. Frontend input validation, loading controls and supported payment branches are in part 02. Compare existing and newly created orders when testing pricing fallbacks. |
| Online payment · implemented, live unverified | Checkout creates order/payment initialization, invokes Razorpay and submits verification through payment service. Public frontend key required. Verify success, cancellation, failure, duplicate step protection and redirected order state in a test environment. |
| COD / credit / hybrid / bank transfer · implemented branches | Checkout maps method labels to backend codes. Settings and eligibility govern availability. Bank transfer uses a dedicated order payment route and proof upload, with Super Admin verification under Orders. COD collection belongs to delivery steps. Credit/hybrid eligibility and settlement require server test data. |
| Orders, tracking, invoices · implemented | Vendor Orders and detail consume order state and map payment/delivery. Invoice page supports list/detail and download flows. Navigation also reaches payment proof, order success and Returns. Confirm a completed test order reconciles with invoice figures, tracking and document access. |
| Returns, refunds and replacements · partially implemented against original scope | Shared `ReturnsPage` has buyer and managerial modes, quantity/item selection, reason including required details for OTHER, a refund/replacement selector, list filters, pagination, history and managerial commands. Source has basic confirmation and command payloads. The original phase includes item-level checks, stock disposition, financial and replacement flows that need end-to-end verification. |
| Order cancellation · verify exact eligibility | Buyer detail and internal action sets must be inspected with the orders service and backend state policy. Cancellation legality after fulfillment/payment and restoration of reserved stock require environment-specific evidence. |
| Warehouse and procurement · implemented, live unverified | Admin/Super Admin Orders and Allocation workspaces connect eligible order items to internal supplier mapping and split quantities. Supplier Orders, allocations and purchase requests expose distinct status/approval paths. Physical supplier collection precedes receipt at the client warehouse. Delivery origin uses warehouse identity/address snapshots. |
| Delivery · implemented, current live unverified | Admin creates/loads logistics, selects eligible partner, previews/calculates warehouse-to-customer distance and sends offer. Partner accepts/rejects, progresses assigned work and uploads POD/records COD where applicable. Notifications/realtime and server-side state propagation feed role portals. Verify accepted/rejected/expired, reassignment and completion paths with real staging fixtures. |
| Support and notifications · implemented | Vendor/Admin support surfaces and role layouts use existing services. User can view or update ticket conversations as permitted. Notification lists/bells derive unread count and support read actions. Separate native push integration was not identified. |
| Supplier-operated workflow · unknown outside staff portal | Staff manage supplier network, catalog and procurement. The manual WhatsApp link signals message prepared/opened, with separate supplier acknowledgement/status. An external supplier user journey described in a launch prompt has no verified standalone UI. |
| Retail/B2C and supplier payouts · unverified or deferred | The phrase B2C appears in an early prompt. No independent role/checkout was found. Super Admin supplier amounts are procurement commitments; payout execution was deferred in the report-analysis copy. |

The warehouse implementation report describes supplier order lifecycle `PENDING → ASSIGNED → SENT → ACKNOWLEDGED → CONFIRMED → PROCESSING → READY → COLLECTED → RECEIVED_AT_WAREHOUSE`, terminal cancellation/rejection and new attempts for reassignment. It describes internal supplier prices, order item snapshot, single active origin, validated coordinates, and safe WhatsApp handoff. Later allocation/launch prompts retained related but distinct workflows. Verify the current endpoint used by the exact entry point and preserve existing record compatibility.

Sources [supplier lifecycle and warehouse report](SUPPLIER_PROCUREMENT_WAREHOUSE_DELIVERY_IMPLEMENTATION_REPORT.md), [checkout hook](Production/ME/src/hooks/useCheckout.js), [returns page](Production/ME/src/pages/Returns/ReturnsPage.jsx), [route dossiers](DAILYDROPP_FRONTEND_HANDOVER_02.md), [test registry](DAILYDROPP_FRONTEND_HANDOVER_05.md).

## 13. Admin and role-specific interfaces

| Workspace | Current operations and boundaries |
| --- | --- |
| Admin | Sidebar includes Home, Categories, Products, Discounts, Inventory, Orders, Returns, Supplier Allocation, Delivery Partners, Support, Settings and Profile. Home contains operational KPIs and attention behavior. Orders include Total/Completed/COD summary, search, grouped filters and management/delivery/allocation actions. Admin Products/Categories/Discounts share page code with the Super Admin catalog routes. Admin's dedicated Notifications, Reports and Analytics routes remain declared. |
| Super Admin | Dashboard, platform monitoring, consolidated User Management, Staff Onboarding, Other Roles, global Orders, Returns, Supplier Allocation, Payments, Company Documents, Delete Requests, Notifications, Report Analysis and System/Account Settings. Additional routes cover shared catalog, supplier comparison, Supplier Dashboard, procurement demand, plans and purchase requests. Separate report and payments views distinguish authoritative revenue/refunds and procurement costs/commitments. |
| Internal Supplier Dashboard | Network home, supplier list/detail, supplier categories/products, supplier category drilldown, broad category/product views and settings. Table and navigation behavior is in part 02. The route guard is Super Admin. Supplier-specific price, state and mappings belong to upstream records. |
| Vendor | Home, Categories, Products, Orders, Returns, Invoices, Wishlist, Profile and Settings are navigation entries. Cart, checkout, success, payment and support have their own routes. |
| Delivery | Home, Deliveries, Earnings, History, Profile and Settings are primary entries. Performance and detail routes exist. Check the current hook and scoped API before granting new actions or adding views. |

Admin actions and deletion authority are split. `App.jsx` passes `canDelete` to Super Admin catalog wrappers, and `DeleteRequests.jsx` adds decisions over existing request types. Backend role middleware defines exact permissions. Shared returns pages receive `admin` or `superAdmin` flags on management routes. Staff creation and purpose-specific roles in `OtherRoles.jsx` need client confirmation of approved portal access. Table columns, query state, dialogs, upload/download controls, CSV helpers, report toggles and action conditions are linked in parts 01–04. Browser role, bulk action, download and cross-tenant checks need a release run.

Sources [Admin shell](Production/ME/src/layouts/AdminLayout.jsx), [Super Admin shell](Production/ME/src/layouts/SuperAdminLayout.jsx), [Delete Requests](Production/ME/src/pages/SuperAdmin/DeleteRequests.jsx), [component registry](DAILYDROPP_FRONTEND_HANDOVER_03.md).

## 14. Mobile application

**Unknown native status.** The tracked repo has one responsive web application. The store-badge SVGs and `MobileAppPromotion.jsx` describe mobile functionality in marketing UI. Both store links in that component use `href="#"`. Playwright's Pixel 5 and iPhone 12 device profiles simulate browser viewports. They provide no native bundle, device permission, push, deep link, iOS or Android evidence. No app ID, signing process, native authentication adapter, offline mode, app-store listing, build profile, or approved screen specification was recovered.

Preserve responsive website coverage while the migration owner identifies a separate mobile project or confirms mobile as future scope. Transfer approved mobile requirements, screenshots, source and release configuration by authorized means. Section 24 lists the decisions needed to resume native work.

Sources [mobile marketing component](Production/ME/src/components/sections/MobileAppPromotion.jsx), [Playwright device config](Production/ME/playwright.config.ts), [tracked frontend tree](DAILYDROPP_FRONTEND_HANDOVER_01.md).

## 15. Test inventory and verification

Part 05 gives all tracked case-pattern files, runner identification, literal suite and case titles, test subjects, setup/mocks, call anchors, concise assertions and current Vitest results where the title can be matched. Assertions with fixture literals point back to source. The part also lists all runner configs. The static declaration count and runner-executed count represent different things. Separate module configurations, parameterization, setup-only registration, test project multiplication and runner selection affect executed totals.

### Current isolated verification

| Check | Current result |
| --- | --- |
| Production build | Passed with Vite 8.3.0 in about 6.29 seconds. Vite finished with a plugin-timing notice. Main index chunk 217.38 kB / 64.97 kB gzip and a Recharts BarChart chunk 380.73 kB / 109.94 kB gzip, as reported by the build. |
| Vitest run | 340 passed, 0 failed, 0 pending across 86 result files. Isolated `vitest run --no-cache --reporter=json`. |
| Playwright discovery | All 40 checked-in configurations listed successfully after restoring the shared backend role constants import to the temporary snapshot. Default config listed 180 tests in 6 files. General smoke listed 193 tests in 20 files. These are discovery counts, and overlapping selections are expected. See part 05 for counts by config. |
| ESLint | Exit 2 on `npm run lint` because ESLint 8.57.1 could not find a configuration. No lint result for individual source files. |
| Live E2E, native, coverage | No new execution for these checks. |

The verification copied the current frontend source and installed dependency tree to a temp location, excluded real env files and generated outputs from the source snapshot, and set the API base to localhost. First copy attempt excluded dependency-internal `dist` folders and failed to resolve Vite/Vitest. The second copy included those dependency files and the build and Vitest runs completed. Runtime endpoint, browser, visual and authenticated journey execution were outside these checks. The Vitest log contained jsdom network diagnostics despite the green assertion result. Under `vitest.config.js`, include rules cover source and selected unit/integration JS/JSX tests. Coverage config uses V8, with 60% lines/functions/statements and 45% branches. This run did not collect fresh coverage.

### Available historical evidence

| Evidence | Reported result and boundary |
| --- | --- |
| `Production/TEST_EXECUTION_SUMMARY.md` | 43 frontend files and 153 tests passed according to the report. The separate local `test-results.log` contains an older 41-pass/2-fail, 151-pass/2-fail execution. Their dates or run settings are not proven identical. Neither supplies this checkout's current result. |
| Admin/Delivery V2 lock report | 11 focused frontend suites / 24 tests passed and 4 focused backend suites / 12 tests passed. Build and scoped verification reported. Browser and full cross-portal verification limitations apply. |
| Admin pre-next fixes report | 4 frontend files / 13 tests and 4 backend suites / 24 tests passed. Production compilation passed. The report blocks authenticated live verification. |
| Procurement/warehouse report | 3 frontend files / 10 tests, 5 focused backend suites / 24 tests, and 3 procurement-related backend integration suites / 24 tests passed. No dedicated live SupplierOrder integration or end-to-end WhatsApp fulfillment. |
| Local smoke artifacts | `.last-run.json` status failed with an empty failed-tests array. `junit-smoke.xml` root reports zero tests/failures/skips/errors and elapsed time around 240 s. This establishes a failure to certify via that artifact. |
| Local historical coverage | Ignored coverage files dated June 2026 were present. They are stale for October HEAD and are excluded from current coverage reporting. |

The default Playwright config discovers `tests/e2e` only and declares Chromium, Firefox, WebKit, Mobile Chrome and Mobile Safari. Module-specific smoke, functional, authorization and validation scripts use separate configs. Before claiming release readiness, jointly exercise buyer purchase/pricing/invoice, bank proof, Admin inventory and delivery assignment, returns, supplier allocation/receipt, Super Admin finance/deletion and role isolation, authenticated notifications, browser deep links and keyboard/viewport behavior. Package script presence does not guarantee that a script's config or path still selects the intended cases.

Sources [test registry](DAILYDROPP_FRONTEND_HANDOVER_05.md), [historical test summary](Production/TEST_EXECUTION_SUMMARY.md), [Admin/Delivery certification](ADMIN_DELIVERY_V2_FINAL_LOCK_CERTIFICATION.md), [Playwright config](Production/ME/playwright.config.ts).

## 16. Configuration and environment

A sanitized local frontend example follows. Use a client-safe Razorpay key ID only for an intended sandbox checkout run. Vite inlines its exposed variables into browser code. Keep secrets in the backend environment.

```dotenv
# Production/ME/.env.local
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_AUTH_STRICT_MODE=false
VITE_RAZORPAY_KEY_ID=
```

| Setting or file | Behavior |
| --- | --- |
| `VITE_API_BASE_URL` | Build/dev browser API origin plus `/api/v1`. Required in production unless an authorized runtime global is set before the modules load. Production config references `https://api.dailydropp.com/api/v1`. |
| `VITE_AUTH_STRICT_MODE` | Optional `true` or `false` override. Falls back to production mode when absent. Align frontend assistance and backend `AUTH_STRICT_MODE`. |
| `VITE_RAZORPAY_KEY_ID` | Public merchant/key identifier expected by client checkout when that branch runs. Empty during the isolated build/test run. |
| `window.__BACKEND_URL__` | Browser runtime override after the Vite value in the API client's precedence. Also used by bank-transfer and order sync utilities with their own URL normalization. |
| `.env.example`, `.env.production` | Frontend config sources, listed by filename. Values in local/production env files and merchant identifiers are excluded. |
| `vite.config.js` | React JSX plugin. No custom development proxy in this file. Direct frontend/backend development requires CORS. |
| `tailwind.config.js`, `postcss.config.js` | Tailwind content scan, theme overrides and postprocessing. |
| `vitest.config.js`, `playwright*.config.ts`, test setup | Runner selection, aliases, environment, targets and evidence capture. Relevant per-config options in part 05. |
| `tools/start-dev-with-backend.cjs` | Combined launcher used by smoke config. `TEST_API_BASE_URL` takes precedence for frontend startup. It manages backend/frontend child processes and readiness. Confirm targets before execution. |
| `Dockerfile`, `nginx.conf`, `vercel.json`, `Production/docker-compose.yml` | Build-time API env, static SPA hosting and fallbacks, container dependencies, headers and health checks. |
| `Production/b2b-backend/.github/workflows/ci-cd.yml` | Backend workspace CI/CD configuration exists. Verify the actual repository-level pipeline and production workload with the deployment owner. |

Backend names needed for local assembly include `NODE_ENV`, `PORT`, Mongo connection/environment selection, `FRONTEND_URL`, auth and refresh signing configuration, `AUTH_STRICT_MODE`, optional Redis/worker toggles and paired provider credentials. Use backend `.env.example`, `DATABASE_ENVIRONMENTS.md` and the relevant environment guide. Frontend testing includes QA/UAT concepts in tests/docs. The authoritative staging base URL, Mongo database, tenant/test account creation, CI secret management, security origins and reset process are unknown.

Sources [frontend config](Production/ME/vite.config.js), [Vercel config](Production/ME/vercel.json), [QA environment guide](Production/ME/tests/docs/ENVIRONMENTS.md), [database environments](Production/b2b-backend/DATABASE_ENVIRONMENTS.md).

## 17. Assets and external integrations

| Asset or service | Location and behavior |
| --- | --- |
| Store badge artwork | `public/assets/google-play-badge.svg`, `public/assets/app-store-badge.svg`. Mobile marketing UI uses lazy-loaded images and placeholder links. |
| Robots and favicon | `public/robots.txt`, `index.html` points at `/vite.svg`. No such public SVG was found in tracked assets. |
| Brand art and fonts | Text wordmarks, inline UI and CSS graphics plus system fonts. Final DailyDropp logo and brand source kit require separate export. |
| Product/media assets | Backend URLs and feature mappers/placeholder rendering. Upload service and media routes supply image/file data. Backend Cloudinary/S3 support depends on runtime configuration. Transfer approved original media and access separately. |
| Razorpay | `utils/razorpayCheckout.js` loads the external checkout script. Payment services use server initialization and verification. Vercel CSP permits selected Razorpay endpoints. |
| Location and mapping | Backend handles warehouse/customer coordinate requirements and distance. Delivery UI and utilities may expose location links and delivery map actions by workflow. No dedicated frontend mapping SDK is declared in the manifest. |
| WhatsApp | Supplier workflow opens a server-generated `wa.me` handoff. Opening is an application event distinct from supplier acknowledgement. |
| Notifications and realtime | Socket.IO client and API-backed notification hooks. No native push provider was evidenced. |
| Monitoring/analytics | Frontend business reporting charts. Backend declares Sentry support. A frontend telemetry SDK, production tracking ID and asset CDN deployment ownership were not recovered. |

Export external design assets, screenshots, product media ownership information, deployment configuration and validated test fixtures separately. A code checkout contains the static asset paths and loader logic.

## 18. Performance, security and accessibility

- **Performance.** Route-level React.lazy/Suspense, hook/component memoization where present, server pagination, explicit media loading and UI placeholders are implemented. Some list/search modules update requests on filter state changes, whereas others debounce or guard duplicate requests. Inspect the affected hook before generalizing. Nginx enables gzip for defined types. New build passed with a plugin-timing warning. No real-user performance metrics or release budget were established. Historic performance and selective responsive limits appear in the certification report.
- **Security.** Backend role and ownership checks accompany browser role gates. Axios uses credentials, bearer tokens and CSRF. Vercel declares CSP, frame restrictions, opener policy, referrer and permission headers. Nginx shown in source provides SPA fallback, gzip, and health, with separate security-header treatment. Browser-accessible token storage and development-only request logging remain material exposures to review before shipping shared dev traces. React normally escapes JSX text. Handling of manually loaded external URLs and backend media depends on the specific component or proxy.
- **Accessibility.** Existing code uses labeled controls, `aria-label`, `aria-modal`, live/status/alert roles, focus styles and responsive sizing in selected components. Some dialogs and click-only rows need keyboard/focus audit. Tables rely on scroll wrappers and responsive layouts. Historical lock validation includes a subset of accessibility targets. Confirm keyboard trap, focus return, tab order, labels, contrast, reduced motion and screen-reader interaction per workflow before final acceptance.

Sources [frontend source](DAILYDROPP_FRONTEND_HANDOVER_03.md), [Axios client](Production/ME/src/services/api.js), [Vercel config](Production/ME/vercel.json), [Nginx config](Production/ME/nginx.conf), [lock certification](ADMIN_DELIVERY_V2_FINAL_LOCK_CERTIFICATION.md).

## 19. Development and deployment instructions

Use the approved release ref once confirmed. To reproduce this handover baseline with an authorized repository checkout, start with `git switch v2/supplier` and confirm `git rev-parse HEAD` against the SHA above. For a clean environment without a tracked frontend lockfile, record the resolved install before using it as a release baseline. Docker's `npm ci --legacy-peer-deps` requires a usable lockfile in its build context. See the lockfile issue in section 20.

```powershell
Set-Location Production/ME
npm.cmd install --legacy-peer-deps
Copy-Item .env.example .env.local
# Set the three VITE variables using the sanitized development values above.
npm.cmd run dev
```

Open the Vite URL printed by the dev command, typically localhost port 5173. To exercise real workflows, configure backend secrets, local Mongo, CORS and optional services in the backend workspace using its documented environment selector. From repository root use a separate terminal for `Set-Location Production/b2b-backend`, dependency installation, and `npm.cmd run dev`. The frontend development fallback is localhost port 5000 and `/api/v1`. Confirm health and the selected local database before seeding or running write-capable browser suites. Use the official test data workflow from the backend environment and QA docs. The combined launcher is an additional checked-in workflow through `playwright.smoke.config.ts`.

```powershell
# From Production/ME using the intended local or QA environment.
npm.cmd exec -- vitest run
npm.cmd run test:coverage -- --run
npm.cmd exec -- playwright install
npm.cmd run test:e2e
npm.cmd run test:smoke
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

Per-domain scripts are in the complete manifest. Use `playwright test --list` with the intended configuration to validate selection. No verified frontend formatter command or native build command exists in this checkout. To deploy the SPA, inject the approved environment and API configuration before building, then deploy the generated `dist` via the Vercel or Nginx pathway the owner confirms. Deployed SPA deep links require index fallback. The frontend-specific Dockerfile expects its app workspace build context. Vercel project root/build command and deployed branch remain unverified. Confirm both environments' API CORS, cookie behavior, provider keys, webhooks, and source SHA during the release check.

Troubleshooting by symptom:

- API connection fails or URL missing. Check the configured Vite value and rebuild production bundles after changes. Validate backend readiness and allowed origins.
- Credentialed requests or auth refresh fail. Check dev host/origin consistency, CSRF, backend environment mode, cookie behavior and backend account status.
- Razorpay fails before checkout renders. Check the sandbox key ID, script CSP and backend order/payment initialization.
- Docker `npm ci` rejects missing lockfiles. Check the build context and recover the approved dependency lock from the deployment owner before treating the build as reproducible.
- Playwright reports zero smoke cases. Inspect config `testDir/testMatch`, project selection, the combined launcher and required API/web readiness.
- Branch lacks latest deletion/financial behavior. Compare exact SHA against current `v2/supplier` and the remote-tracking main reference.

Sources [frontend README](Production/ME/README.md), [Dockerfile](Production/ME/Dockerfile), [Compose](Production/docker-compose.yml), [test execution guide](Production/ME/tests/docs/TEST_EXECUTION_GUIDE.md).

## 20. Known issues and technical debt

| Priority for resumption | Status and affected code | Focused next check |
| --- | --- | --- |
| Release | Production ref/deployment status unavailable. `cc8c8828` contains changes absent from the local main remote-tracking snapshot. | Obtain authoritative release SHA and compare backend/frontend deployment pairing. |
| Release | Current build and Vitest passed. Live authenticated and full cross-portal release criteria are open. Historical smoke reports failed with zero cases. | Run the agreed staging journeys with controlled test records after environment selection. |
| High | Supplier financial and checkout consistency were reported in final launch prompts. Persisted totals, GST, credits, invoices and refund views need current cross-system reconciliation. | Run same-order checks with no discount, special, bulk, combined, COD, Razorpay and bank transfer data. |
| High | Deletion request and Super Admin financial changes span frontend/backend at HEAD. | Verify routes, permissions, idempotency, DTOs, pending/approval/rejection, and role ownership using the paired baseline. |
| High | Returns UI has two confirmed gaps. The buyer Cancel action is present in the action array but rendered inside the managerial-only block. Receiving defaults each line to approved quantity, and inspection submits received quantity as accepted and every item as SELLABLE. The backend accepts item-level quantities and other dispositions. | Confirm approved cancellation and inspection UX, then verify each action and stock/refund impact with an eligible test order. |
| High | ESLint command exits before lint checks because the checked-in checkout lacks a usable configuration. | Recover the intended lint policy and configuration, then run the full lint selection. |
| High | Dev Axios logger emits request headers and bodies. Auth values are browser-accessible in localStorage. | Review shared debugging artifacts for data exposure and confirm the intended auth storage policy. |
| High | Client converts certain 403 analytics and bank-transfer errors into a neutral response. | Verify visible behavior and intended distinction between denied reports and no results. |
| Medium | `/vite.svg` appears in `index.html`, with no corresponding tracked public asset. Home text, footer placeholders and branding remain mixed. | Confirm final brand files, approved content and public link targets. |
| Medium | Frontend workspace lockfiles are ignored by root policy while Docker uses `npm ci`. Workspace-local package versions can drift. | Establish and transfer the release lock or image provenance. |
| Medium | Vendor invoice route declares `/vendor/invoices/:id` but the current page loads the list and does not read a route param. The invoice mapper falls back to Paid when the linked order is an ID. | Verify invoice deep links and payment mapping for populated and ID-only orders. |
| Medium | The Products toast is fixed and has live-region roles. The `sm:` top-right layout activates at 320 px because Tailwind overrides the breakpoint. | Check the resolved placement against approved mobile designs. |
| Medium | The shared order status socket captures the initial access token and survives consumer unmount. | Verify session changes and reconnection in the intended browser environment. |
| Medium | Older Super Admin approval/vendor/delivery files, payment verification route and multiple procurement variants coexist. | Trace imports/routes and preserve compatibility aliases until the ops owner confirms removal. |
| Medium | Finance uses same-day date defaults and display copy tied to Asia/Kolkata; some date calculations use browser-local Date. | Verify day boundaries and filters from more than one timezone. |
| Medium | Supplier category invalid-ID and allocation list failures were user-reported. Old and newer procurement routes coexist. | Exercise navigation and valid empty states with real IDs, then confirm route and service parity. |
| Medium | Accessibility of click-only rows, modal focus management and small-screen horizontal tables is unverified across all roles. | Check keyboard and viewport scenarios with the exact certified screen matrix. |
| Medium | Landing badges use placeholder `#` links. Standalone mobile and supplier login journeys are unverified. | Ask for the external app/portal artifacts or remove them from the release acceptance scope with owner confirmation. |

The full source inventories preserve references to hardcoded display values, fixtures and dormant paths. Release priority here is an engineering assessment from repository evidence. The business owner still controls severity and scheduling.

## 21. Approved decisions and non-negotiable constraints

The prompts consistently require changes to the existing codebase and contracts. They preserve V1 customers, roles, orders, catalog, warehouses, inventory, logistics, delivery offers, payments and auth while layering V2 operations over them. The locked terms in repository reports apply to their scoped team decisions. Independent client approval or production release sign-off is unavailable.

- Validate on the backend and keep the frontend focused on presenting policy and service responses. Maintain buyer selling price, tax, total and invoice data separately from supplier cost and delivery earnings.
- Reuse existing catalog, pricing, inventory, order, notification, warehouse and logistics services. Persist source snapshots for financial and delivery history. Preserve existing order, shipment and supplier record compatibility.
- Retain scope separation across purchasing, staffing, procurement, platform oversight and delivery roles. Preserve supplier catalog isolation and Super Admin control of deletion authority. Route permissions and UI controls reflect backend rights.
- Keep offer lifecycle and existing delivery assignment paths. Canonical delivery origin is the warehouse and the customer destination comes from the order snapshot. The historical Admin change removed the manual primary order status control from Orders.
- Preserve document and proof upload controls, server-side ownership, idempotency on supported mutations, and status-aware feedback. Keep supplier WhatsApp events separate from actual supplier acceptance and supplier procurement commitments separate from payments.
- Use the current responsive shells and shared controls unless a later explicit approval changes them. The Admin/Delivery lock report and phase prompts scope each redesign. Treat eventual native or supplier-facing work and V3 payout work as separate approval decisions.

Rejected approaches documented in prompts include duplicate domain systems, parallel delivery/pricing engines, unscoped role expansion, client-authoritative totals or delivery calculations, and redesigning other locked workspaces within focused fixes. Rationale is contract/compatibility preservation and data-authority separation. Exact client code-style, design, release and naming approvals remain in the clarification register.

## 22. Exact resumption plan

**Resume anchor** `v2/supplier` at `cc8c882868aab080fe22633659c42f8a7fa720c7`, with the matching backend. The baseline is reproducible for local source, build and the recorded Vitest selection. Approval of this SHA as production source remains open.

1. Compare the intended release SHA with `cc8c8828`, `fb707dd2` and `ab49c60d`. Reconcile which work is expected before a release, with no assumptions drawn from branch names.
2. Recover the latest original-thread status and client/QA release checklist. Source confirms implementation of the October Super Admin Analytics, Payments and Delete Requests changes. The original conversation's last unfinished task is unknown. Start evidence gathering from those files and `src/services/superAdminService.js`, `src/layouts/SuperAdminLayout.jsx`, `src/App.jsx`, `src/utils/bankTransferUtils.js`, `tools/start-dev-with-backend.cjs`, and matching backend modules.
3. Bring up an authorized QA environment with matching auth mode, Mongo, frontend/backend pairing, sandbox payment configuration and seeded accounts for each role. Verify discovery and smoke bootstrap. Capture build, Vitest, Playwright, role/viewport and backend integration results tied to commit, base URLs and environment.
4. Run buyer pricing/cart/checkout/invoice and bank proof; then returns/refunds, Admin inventory and orders, supplier category and allocation flows, warehouse receipt and delivery. Check authorization boundaries and archived/legacy paths against the candidate release.
5. Verify Super Admin delete requests, company documents, staff, financial analysis and supplier commitment totals. Pay attention to day-boundary filters, status/authority transitions and missing-cost display.
6. Obtain sign-off for the launch criteria, final branding, native/mobile scope, supplier portal scope, deployment/rollback and release evidence. Preserve implemented behavior while addressing only the confirmed release gaps.

Latest verified work in this handover is the isolated production build and Vitest execution. Last historical feature-specific verification available in explicit reports was scoped and includes open browser/live cases. Sections 15, 20 and 24 record the differences needed to choose the immediate development task.

## 23. Evidence and completeness audit

| Measured item | Count and definition |
| --- | --- |
| Frontend source under `Production/ME/src` | 334 tracked files read, including 251 non-test files and 83 colocated case-pattern files. |
| Page files | 87 JSX files under `src/pages`, including nested/supporting JSX. 72 distinct JSX modules directly render page routes. |
| Routes | 100 JSX route declarations including five protected shells. 95 resolved path/index/wildcard entries, including 10 redirect declarations. |
| Components | 70 JSX files under `src/components`. 79 JSX files across components, layouts, route guards and context. Page-local declarations appear separately in part 02. |
| Global contexts | 2 React contexts. No standalone external app-state store identified. |
| API integrations | 230 direct syntactic Axios/fetch statements, including dynamic expressions and fallback calls. 216 distinct normalized method/path expressions under the registry rule. 218 of 341 literal backend route/method declarations matched by the static v1 crosswalk. |
| Automated tests | 165 tracked case-pattern files, 2443 static case registrations, 444 recognized suite declarations and 2 parameterized declarations. The 86 result files and 340 executed Vitest cases are the current dynamic result. |
| Supporting attachment text | 35 relevant pasted attachments indexed including the handover request. The attachment IDs are listed in part 06. |
| Syntax parser errors | 0 in the parsed inventory sources. |

| Sections | Primary evidence |
| --- | --- |
| 1–2, 20–22 | Owner's handover request, local Git history, 35 matching pasted attachments including the handover prompt, and Admin/Delivery, Admin pre-next and Supplier/Procurement reports |
| 3–5 | Tracked manifest, local resolved dependency metadata, Tailwind and global CSS, inventory scan, code and historic certification matrix |
| 6–8, 10–11, 13 | JSX/JS AST inspection, static route nesting, module/provider/hook/guard and component dossiers |
| 9, 12 | Frontend service/client AST, backend v1 router and validation/controller crosswalk, scoped implementation reports, prompt workflow requirements |
| 14, 17 | Tracked file tree, asset references, mobile marketing component, integrations, Playwright device projects |
| 15, 18–19 | Runner config, test declarations and observed isolated execution, local historical artifacts and implementation/certification reports |
| 16 | Config files and environment variable names; real environment values excluded |
| 24 | Unresolved source conflicts, inaccessible context and open verification |

**Source conflicts.** Older frontend docs omit current V2 views and sometimes describe role layouts or contracts differently. Current `App.jsx` and route/service code describe this checkout. The supplier procurement report predates the current internal Supplier Dashboard. Its statement that the phase added no Supplier Dashboard is limited to that phase and does not establish a supplier login portal now. Some launch prompts describe Supplier Login despite no corresponding frontend role mapping. Test execution reports and local logs disagree across unidentified runs. `cc8c8828` and the locally known mainline differ. No production SHA or accepted launch verdict is evidenced.

**Unverified or inaccessible.** Full original ChatGPT threads, decision notes not saved into accessible attachments, original screenshots, editable design files, final approved brand assets, production deployment history, staging access, native app source/release details, and client sign-offs were unavailable. The inventory exhausts tracked file paths and names by the definitions above. AST extraction covers source relationships with stated limits. It cannot establish live response values or complete runtime call graphs, approved design intent, full per-endpoint payload examples, or every prior user-facing implementation decision. Linked repository source is required to resolve truncated expressions, computed/indirect behavior and edge cases.

## 24. Mandatory clarification register

The receiving engineer can work on repository-grounded issues immediately. The questions below block complete historical and production certification.

### Business requirements

1. Is the launch scope wholesale B2B only, or is there an approved separate B2C journey? Which customer account and checkout rules were signed off?
2. What are the final eligibility rules for credit, hybrid, COD, bank transfer, order cancellation, item-level returns, refund and replacement? Which rules vary by product, customer or location?
3. Which supplier allocation, purchase request/plan and SupplierOrder paths are active for operations? Where is the authoritative rule for readiness, stock receipt, and V3 supplier payouts?

### Client decisions

4. Which requirements and exclusions were formally approved or rejected in the latest client review? Supply approval dates, owners and acceptance criteria, including the Admin/Delivery locks.
5. What was the last client feedback after the final launch-polish and phase 7 prompts? Which defects did the client close or reopen?

### UI and design

6. Export the final approved desktop/mobile design references and screenshots, including the requested supplier tables, Admin/Delivery responsive matrix and customer checkout feedback.
7. Provide the DailyDropp logo variants, fonts and token specs, final copy/contact details, favicon, and names or URLs for live store links. Which visible Mokshith references should survive the rebrand?

### Frontend architecture

8. Which ref is the intended development and release baseline? Are the compatibility routes and tab aliases still required?
9. Is the existing per-tab auth persistence and current analytics/payment 403 behavior formally accepted? Which frontend package and lockfile policy should the receiving engineer reproduce?

### Mobile architecture

10. Does a separate Android/iOS app, PWA or external supplier portal exist? If so, what are its repository/ref, approved screen and integration specifications, team ownership and release process?
11. Which native deep links, push, offline and permissions behaviors were approved, if any?

### API contracts

12. Provide the versioned deployed API contract or authenticated staging examples for checkout/payment, returns/refunds, supplier allocation/procurement, deletion decisions, warehouse and delivery assignment.
13. Which API route aliases and older contracts must stay supported? What are the authoritative finance data completeness and error mapping rules?

### Testing

14. Provide release candidate test reports and artifact references for the head SHA, with browser/device targets, skipped/failing cases and the latest manual verification matrix.
15. Which staging data, test identities, seed/reset procedure and payment mocks are approved for rerunning the open workflows?

### Configuration

16. What are the approved development/staging/production origins, authentication mode, local service requirements and vault references? Share credential access through the existing secret store.
17. What exact Node/npm pair and workspace lock/image provenance are approved for clean builds?

### Deployment

18. Which SHA, frontend host/project and backend environment are publicly deployed today? What CI job, build context, cache and rollback process should be used?
19. Who owns the deployed domain, backend provider settings, media assets, CORS/CSP and release sign-off?

### Current development status

20. What task was open at the end of the last coding conversation, and what are its exact files, expected result and unpublished work?
21. Were Delete Requests, Analytics and Payments at `cc8c8828` subsequently merged, deployed or revised elsewhere?
22. Which pre-launch defects remain open in the authoritative tracker, especially cart/invoice totals, supplier category navigation/allocation, bank verification, returns/refunds, and delivery reassignment?

## Final status

**INCOMPLETE — ADDITIONAL INFORMATION REQUIRED**

The current repository is inventoried, and the isolated production build and Vitest suite passed. The exact latest in-progress task, client approvals, source screenshots and brand materials, native/mobile status, production release SHA, and authenticated browser/API release evidence remain unresolved. Parts 01–06 and the clarification register preserve the handoff baseline and the missing evidence required for complete verification.

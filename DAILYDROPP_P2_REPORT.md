# DailyDropp P2 reliability and quality report

## 1. Executive summary

P2 repairs the original browser test selectors and the mobile drawer behavior they exposed. It adds a loopback-only Chromium harness, an isolated browser journey using the real API and disposable MongoDB, server-authoritative Socket.IO rooms, REST reconciliation, and scheduler and worker lifecycle corrections. Local evidence and external acceptance are recorded separately. The remaining policy and infrastructure gates carry forward from P0 and P1.

## 2. Initial repository checkpoint

Branch `v2/supplier` at `cc8c882868aab080fe22633659c42f8a7fa720c7`. The opening working tree already had 173 changed and untracked status entries. The existing handovers, audit, P0 stabilization, and P1 report are preserved. Verification used Node 22.23.5 and npm 11.20.0 with an isolated source copy and an existing local MongoDB 7.0.24 binary. [Original audit](DAILYDROPP_FINAL_READINESS_AUDIT.md), [P0 stabilization](DAILYDROPP_P0_REPORT.md#26-final-stabilization-and-technical-acceptance), [P1 report](DAILYDROPP_P1_REPORT.md).

## 3. Opening P0/P1 regression verification

| Gate | Opening result |
|---|---|
| Frontend Vitest | Exit 0, 368 passed in 90 files, zero failed or skipped, 231.63 s |
| Backend Jest | Exit 0, 722 passed in 72 suites, zero failed or skipped, 312.511 s, no timeout or force-exit diagnostic |
| Lint | Frontend zero errors and warnings, backend zero errors and 30 warnings |
| Vite production build | Exit 0, 17.26 s, Vite plugin timing advisory |
| Chromium original subset | 4 passed and 12 failed across 16 cases. Eleven cases reached unsupported `getByLabelText` calls and one selected two Orders links. |

The regression commands are listed in sections 21 and 24. The opening build and suites ran on a fixed copy of the starting source. The browser replay used the original two specs with Chromium, loopback Vite and the existing synthetic session fixtures.

## 4. P2 task status matrix

| Task | Starting readiness and reproduced finding | Status | Remaining acceptance |
|---|---|---|---|
| WEB-201 | Safe with restrictions. Original 12 locator failures and four newly reachable mobile close failures. | IMPLEMENTED — EXTERNAL VERIFICATION PENDING | Exercise the unverified operational journeys and client-approved browser and device matrix using disposable roles and providers. |
| WEB-202 | Safe with restrictions. Initial token pinned in the shared frontend socket, JWT-only handshake, global sensitive payload broadcasts and lossy reconnect state. | IMPLEMENTED — EXTERNAL VERIFICATION PENDING | Prove distributed room routing and session enforcement across Redis nodes, hosting ingress and TLS. |
| WEB-203 | Blocked by technical dependencies. Cron registered repeatedly and its stop function left tasks scheduled. Socket, queue and worker resources were not all awaited during shutdown. | PARTIALLY IMPLEMENTED — TECHNICAL DEPENDENCY REQUIRED | Run native Redis, worker restart, claim and reservation recovery, readiness and operator alerts in an authorized sandbox. |
| WEB-204 | Safe with restrictions. Mobile toggle sat behind the drawer, collapsed links lost names, and 390 px axe identified a small target and low-contrast avatar. | PARTIALLY IMPLEMENTED — TECHNICAL DEPENDENCY REQUIRED | Test populated tables and modals, long realistic content and all approved browsers and devices with keyboard and assistive technology. |

## 5. WEB-201 browser inventory

- Opening inventory contains 40 checked-in Playwright configurations and 79 specs under `tests`, with 6 E2E, 20 smoke, 36 functional and 17 validation specs. The 40 entries are configurations and select overlapping specs. The default projects are Chromium, Firefox, WebKit, Pixel 5 and iPhone 12. The dedicated P2 configuration adds a 41st entry.
- `auth.spec.ts` tests public browser behavior. `navigation.spec.ts` uses intercepted identity, notification, refresh, CSRF and logout calls. `p2-portal.spec.ts` and `p2-accessibility.spec.ts` use synthetic responses, with explicit errors for requests without a fixture. The separate full-stack script uses the Express app, its actual routes and disposable MongoDB.
- The older role specs have existing skipped groups and stale login assumptions. Smoke, functional, authorization and validation configs share page objects, flow helpers, factories, API checks and some server launchers. Classify them as environment-dependent until checked against the disposable API and fixtures. Their configured Node, Redis and API fallbacks make them unsuitable as an unrestricted local regression gate. Return, finance and deletion paths dependent on approvals stay listed as such.
- The standalone legacy browser diagnostic now records response status, storage keys and event types without capturing raw response bodies, cookies or token values. The package-wide lint pass exposed nine pre-existing errors in that diagnostic. P2 corrected them without changing the Playwright assertions or selection.
- The selected workflow starts Vite on loopback, intercepts the designated synthetic API and retains failure screenshots, traces and a JSON report under ignored `test-results/p2`. The full-stack script generates an isolated identity and session credentials for each run and closes browser, web server and database in `finally`. The existing Quality workflow covers unit suites, lint and build. Hosted Playwright acceptance is open. [Default configuration](Production/ME/playwright.config.ts), [Historical inventory and fixtures](DAILYDROPP_FRONTEND_HANDOVER_05.md), [Quality CI](.github/workflows/quality.yml).

## 6. WEB-201 locator repairs

Matched the shared sidebar by its named complementary landmark. Scoped exact Orders, Products and Logout names within it and retained URL, dialog content, confirmation and cancellation, Escape and body-scroll assertions. Replaced the forced backdrop click with a hit on the uncovered region of the backdrop. The repaired selectors exposed a real close-button obstruction at 320, 360, 390 and 768 px. WEB-204 moves dismissal inside the drawer. [Repaired tests](Production/ME/tests/e2e/navigation.spec.ts), [Sidebar](Production/ME/src/components/common/PortalSidebar.jsx).

## 7. WEB-201 portal journey verification

The synthetic browser cases exercise maintenance messaging and sign-in navigation, seeded portal boundaries, Admin shell navigation and logout, and authenticated customer invoice retrieval and download. The disposable API path tests real password login and identity, expiry and refresh rotation, access boundaries and logout. Section 22 identifies the unexecuted workflows. P0 and P1 API tests still verify private resources and existing business safeguards with synthetic data.

## 8. WEB-202 Socket.IO implementation and evidence

The server resolves the JWT identity against the persisted account and active session, checks account eligibility and expiration, and owns all room membership. It closes expired sockets and rechecks connected accounts every 30 seconds with one outstanding check per socket. That interval bounds ordinary revocation detection on an available database. The server disconnects when a revalidation fails. Scoped audience publishers retain the existing names and payload contracts for authorized recipients. Browser storage changes reauthenticate the shared socket, last-subscriber cleanup disconnects it, and coalesced reconnect or event signals refresh authorized REST state.

Loopback WebSocket tests exercise the Socket.IO handshake and room delivery with disposable MongoDB, including rejection of anonymous, expired and replaced credentials, order-owner and operator access, unrelated-user denial, and disconnect after a persisted session change. A separate actual `socket.io-client` probe passed expiry during an active connection, reconnection with a new token, and notification delivery after the local server restarted. The frontend lifecycle tests use a socket double to check token rotation, multiple subscribers, duplicate event coalescing and StrictMode. Hosted upgrades, multi-instance adapter delivery, reconnect across actual ingress, multiple browser tabs and adverse network timing require external evidence.

## 9. WEB-203 worker, cron and monitoring characterization

| Component | Existing contract, side effects and evidence |
|---|---|
| Payment reconciliation | `*/5 * * * *` in the process timezone. Starts in production by default unless disabled and elsewhere by explicit opt-in. Examines pending payment rows and follows existing payment-operation claim and timeout rules. Preserves unresolved settlement cases for investigation. |
| Expired lock cleanup | `*/10 * * * *` in the process timezone. Uses the same cron flags and clears expired fallback database locks. |
| Managed BullMQ workers | API process starts them with `ENABLE_WORKERS=true`, unless test or queue-disabled. Notification jobs can send scoped realtime signals, with durable records handled by the notification service. Webhooks POST provided payload and headers with existing timeout and retry handling. Email, image, audit forwarding, archival, generic inventory and payment worker handlers include placeholders or limited effects. Job retry settings vary by queue. |
| Post-order and post-payment | Separate producer queues are lazily created when enabled. Existing standalone worker modules implement order-side follow-up and invoice or notification work. The API's generic worker manager does not import these two workers. Confirm dedicated process ownership, deduplication and retained claims before enabling them. |
| Reservations | Existing inventory code uses stored reservation deadlines and rejects missing or expired reservations. Native expiry and recovery with stock consistency remain unverified. |
| Monitoring | Liveness, Mongo and Redis readiness, health, protected metrics, Sentry when configured, and local backup tooling exist. P2 makes enabled-but-absent local workers visible in health and removes job payloads, recipient details and webhook URLs from edited worker logs. Legacy logging, dashboard ownership, queue backlog alerts, storage outages, backup age and incident escalation require external review. |

P2 tracks individual cron handles and in-flight callbacks, prevents duplicate registration, and drains them at shutdown. Shutdown awaits Socket.IO, the adapter, and queue and worker closure before database and Redis teardown. The retry rules, production schedules, settlement paths and recipient configuration retain their existing behavior. [Cron and payments](Production/b2b-backend/src/jobs/cron.js), [Workers](Production/b2b-backend/src/workers/index.js), [Health](Production/b2b-backend/src/controllers/health.controller.js), [Backup](Production/b2b-backend/scripts/backup.js).

## 10. WEB-203 native infrastructure verification and blockers

No `redis-server` or Docker executable was discoverable on the Windows host. The WSL launcher reported that WSL was unavailable. No existing Redis service or queue was used for infrastructure acceptance. The normal Jest lane uses repository test isolation and does not establish durability or restart recovery.

Use a disposable Redis process bound to loopback and verify ownership of port 6379 before execution. The standalone infrastructure suite's Jest settings and test bootstrap must point to that exact instance. On an authorized Docker host, a local example is:

```text
docker run --rm --name dailydropp-p2-redis -p 127.0.0.1:6379:6379 redis:7
docker exec dailydropp-p2-redis redis-cli ping
```

Run the infrastructure spec from an authorized backend source copy with no local provider environment files. The regular Jest projects select only unit and integration suites. In PowerShell, use this standalone selection after checking the disposable Redis instance:

```powershell
$env:REDIS_HOST = '127.0.0.1'
$env:REDIS_PORT = '6379'
$config = '{"testEnvironment":"node","testMatch":["**/tests/infrastructure/bullmq.queue.test.js"],"transform":{}}'
node --experimental-vm-modules node_modules/jest/bin/jest.js --config $config --runInBand
```

Then exercise a synthetic queue with unique jobs and demonstrate enqueue, deduplication, job handling, configured retries, worker restart and Redis interruption, backlog recovery, graceful closure and health transition. Also verify reservation expiry and retained payment claims with disposable fixtures, independently of the generic queue smoke test. Use approved sandbox provider substitutes and sign off on queue process ownership and alerts. [Infrastructure spec](Production/b2b-backend/tests/infrastructure/bullmq.queue.test.js).

## 11. WEB-204 responsive verification

The responsive tests use 320, 360, 390, 768, 1024, 1440 and 1920 CSS px. They assert page width and visible route content. The navigation subset includes an additional 1280 px desktop case. The drawer close button sits inside the visible drawer, the closed drawer is inert, and a resize to desktop closes mobile navigation. The original CSS layout, routes and content design remain the basis of the portal.

## 12. WEB-204 accessibility verification

The 390 px baseline axe sample across sign-in, closed sidebar and logout found `target-size` on the password visibility toggle and `color-contrast` on the Admin avatar. The expanded error-state scan identified low contrast on the invalid sign-in message. The toggle now has a larger hit area and visible keyboard focus, and the avatar and error text use darker shades. Sign-in and recovery inputs have programmatically associated labels. Sign-in errors and recovery feedback have live roles. The shared sidebar maintains names in its collapsed state, exposes active routes and traps focus while open. Browser tests exercise Escape, reverse tab order, restoration and a keyboard-triggered protected invoice action. WCAG 2.2 AA is the proposed target and the automated scans apply to the measured states. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## 13. Performance and reliability findings

Several order and shipment events can correspond to one state change. A subscriber coalesces invalidations for 150 ms and reads the existing REST resource. Customer and Admin order views and notification lists ignore superseded responses. Scope still includes existing delivery polling, worker queue polling, and large build chunks. A lab throughput, browser performance or worst-case resource claim requires separate evidence.

## 14. Consolidated changed-file inventory

P2 changed 43 files, including this report. The opening Dockerfiles and frontend Docker ignore file are pre-existing changes.

| Workstream | Exact paths relative to the indicated project |
|---|---|
| WEB-201 · `Production/ME` | `playwright.p2.config.ts`, `scripts/p2-full-stack.mjs`, `tools/playwright-debug.js`, `tests/e2e/auth.spec.ts`, `tests/e2e/navigation.spec.ts`, `tests/e2e/helpers/localBrowser.ts`, `tests/e2e/helpers/localWebServer.ts`, `tests/e2e/p2-portal.spec.ts` |
| WEB-202 · `Production/ME` | `src/components/admin/AdminOrderManagement.jsx`, `src/hooks/useDelivery.js`, `src/hooks/useNotifications.js`, `src/hooks/useOrderStatusSync.js`, `src/hooks/useOrderStatusSync.test.jsx`, `src/hooks/useOrders.js`, `src/utils/authStorage.js` |
| WEB-202 · `Production/b2b-backend` | `server.js`, `src/config/realtime.js`, `src/config/socketAdapter.js`, `src/modules/logistics/logistics.controller.js`, `src/modules/logistics/logistics.service.js`, `src/modules/notification/notification.service.js`, `src/modules/order/orderStatusSync.js`, `src/modules/payment-proof/paymentProof.service.js`, `src/modules/payment/payment.service.js`, `src/modules/support/support.service.js`, `tests/integration/realtime.socket.test.js` |
| WEB-203 · `Production/b2b-backend` | `server.js` and `src/config/socketAdapter.js` also listed above, `src/controllers/health.controller.js`, `src/jobs/cron.js`, `src/queues/notification.queue.js`, `src/workers/index.js`, `tests/unit/cron.lifecycle.test.js` |
| WEB-204 · `Production/ME` | `src/components/common/PasswordInput.jsx`, `src/components/common/PortalSidebar.jsx`, `src/layouts/AdminLayout.jsx`, `src/layouts/DeliveryLayout.jsx`, `src/layouts/SuperAdminLayout.jsx`, `src/layouts/SupplierDashboardLayout.jsx`, `src/layouts/VendorLayout.jsx`, `src/pages/Auth/ForgotPassword.jsx`, `src/pages/Auth/Login.jsx`, `src/pages/Auth/ResetPassword.jsx`, `tests/e2e/p2-accessibility.spec.ts` |
| Repository root | `DAILYDROPP_P2_REPORT.md` |

## 15. Frontend component and route changes

The existing role routes serve the same pages. Shared sidebar controls, five portal header triggers, sign-in and recovery forms, password toggle focus visibility, and order and notification data reconciliation are the user-facing changes.

## 16. Backend API and event contract changes

No REST paths, request bodies, response schema or database migrations were added. The health response can report enabled local workers as unhealthy when none started. Socket.IO receives an existing JWT via `handshake.auth.token` or Bearer header and reports handshake rejection as `SOCKET_AUTH_REQUIRED`. Personal rooms, the operations room and the Super Admin room are server-owned. The previous client join request is unnecessary and grants zero room access. Notifications and offers target the relevant account, order and logistics events follow ownership and existing operator access, and bank proof events target the owner and Super Admin. Events are best-effort invalidations supported by existing REST authorization. The adapter still uses the existing optional deployment configuration.

## 17. Database schema and migration impact

Socket sessions read the existing user and `activeSessionId` fields. P2 adds no schema, index, backfill or production migration.

## 18. Security and authorization impact

The change narrows socket audiences and rejects credentials that disagree with persisted session and account state. Synthetic browser routes still use the existing frontend role gates. The Express backend keeps authority over requests and resource ownership. Private media and deletion safeguards carry forward from P0 and P1.

## 19. Financial and inventory impact

Realtime messages and browser reconciliation read authoritative order, notification and shipment records through existing contracts. Settlement rules, inventory quantities, reservations, GST, discounts, procurement costs, delivery earnings and payment transitions retain their prior logic.

## 20. Shared-backend mobile compatibility

Future native clients can use the centralized V1 API and authenticate a socket using a current access token. They should reauthenticate after token rotation, treat events as hints and reconcile with their authorized REST endpoints after reconnect. Durable replay, offline mutation coordination and push requirements depend on future approved scope.

## 21. Complete regression results

| Gate | Command and environment | Final result |
|---|---|---|
| Frontend complete | `npm run test:unit -- --run --maxWorkers=1` with the loopback API URL | Exit 0, 370 passed in 91 files, zero failed or skipped, 438.44 s |
| Backend complete | `node --experimental-vm-modules node_modules/jest/bin/jest.js --maxWorkers=2 --workerIdleMemoryLimit=350MB --silent --json --outputFile=<result>` with the installed isolated MongoDB binary | Exit 0, 727 passed in 74 suites, zero failed or skipped, 817.479 s |
| Opening selected Chromium replay | `node node_modules/@playwright/test/cli.js test -c p2-original-replay.config.cjs` in the opening source copy | Exit 1, 4 passed, 12 failed, zero skipped in the same 16 cases, 115.633 s |
| Final synthetic Chromium | `node node_modules/@playwright/test/cli.js test -c playwright.p2.config.ts --workers=1` using installed Chrome and loopback Vite | Exit 0, 33 passed, zero failed or skipped, 100.122 s. Includes all original 16 cases, 7 named portal journeys, 7 responsive cases and 3 axe and keyboard cases. |
| Full-stack browser | `node scripts/p2-full-stack.mjs` from the frontend, with `P2_BACKEND_DIR` targeting the isolated backend copy and `MONGOMS_SYSTEM_BINARY` targeting the installed MongoDB binary | Exit 0, one end-to-end journey, 21.50 s. Production-mode build served locally, real Express and MongoDB, repository test Redis behavior, no browser response interception for REST and no payment transaction. Socket transport was verified separately. |
| Local realtime transport | `node p2-real-socket.mjs` in the isolated backend copy using the frontend's installed `socket.io-client` | Exit 0, verified JWT expiry during a connection, reconnect with a rotated token, and delivery after server restart with the in-memory Socket.IO adapter. |

The passing full runs reported no test timeout, forced worker teardown or open-handle warning. An earlier frontend attempt under concurrent build, install and browser load reported one test timeout and two fork-start errors. The complete rerun used one unit worker with the same test selection and timeouts. Chromium used Google Chrome 158.0.8127.108. The stable Playwright workflow produces a JSON report and shuts down its in-process test server on completion.

## 22. Browser coverage matrix by portal

| Portal | Synthetic Chromium coverage | Real API browser coverage | Remaining browser work |
|---|---|---|---|
| Public and authentication | Homepage/maintenance, sign-in, missing input, anonymous redirect, invalid response, 2FA challenge exchange, forgot and reset password | Isolated password flow, session reload and rotation | Real delivery of recovery, registration approval, provider-backed 2FA and hosted expiry |
| Customer/Vendor | Sidebar, role boundary, catalogue/cart/invoice entry and fixture invoice download | Buyer identity, dashboard access and protected-route checks | Populated product/search/cart/checkout, price/GST/discount validation, proof handling, order detail and returns |
| Admin | Dashboard shell, Orders/Products navigation, logout and keyboard, support shell | — | Populated catalogue, inventory, warehouse, support assignment, analytics, authorized payment and notification workflows |
| Super Admin | Dashboard and entry to internal supplier workspace | — | Users, onboarding, finance and proof decisions, deletion pagination and reconciliation, documents and settings |
| Supplier workspace | Authorized entry and denial to customer | Customer denied by the frontend route gate with a real session | Catalogue/mapping/prices, allocation plans, purchase requests, orders, receiving and finance |
| Delivery | Admin boundary and assigned deliveries route | — | Synthetic assignment and status progression, proof and COD, history, earnings, settings and notification states |
| Cross-portal | Route boundaries and mock customer invoice authorization header | Real session and anonymous API denial in the authentication journey | Actual purchase through completion, procurement, proof, support, deletion decision, private PDF ownership across roles |

## 23. Responsive and accessibility coverage matrix

| Width | Public and auth | Portal layout | Other tested interaction |
|---|---|---|---|
| 320 | Home and login | Customer catalogue | Admin mobile navigation |
| 360 | Home and login | Customer cart | Admin mobile navigation |
| 390 | Home and login | Populated customer invoice table | Admin drawer and confirmation, axe, vendor backdrop, keyboard focus of the off-screen invoice action |
| 768 | Home and login | Admin support | Admin mobile navigation |
| 1024 | Home and login | Super Admin dashboard | Admin desktop navigation |
| 1440 | Home and login | Supplier workspace | Admin desktop navigation |
| 1920 | Home and login | Delivery assigned deliveries | Admin desktop navigation |

Default-width synthetic browser coverage also includes the invoice detail and download. At 390 px the populated invoice table preserved the long reference, amount and payment status and scrolled within its container when the download action received keyboard focus. The three 390 px follow-up axe scans found zero violations in the tested invalid sign-in, drawer-open and logout confirmation states. Additional browser engines, assistive technology, other populated tables, more error and loading variants, and product, checkout and order detail layouts remain further checks.

## 24. Build, lint and dependency verification

| Gate | Reproduction command | Evidence |
|---|---|---|
| Frontend lint | `npm run lint` from `Production/ME` | Exit 0, zero errors and warnings, 26.06 s |
| Backend lint | `npm run lint` from `Production/b2b-backend` | Exit 0, zero errors and 29 warnings. The removed warning was the unused BullMQ completion callback argument. |
| Frontend build | `npm run build` with `VITE_API_BASE_URL=http://127.0.0.1:45186/api/v1` | Exit 0 in 23.86 s. Largest listed application chunk was `BarChart` at 373.80 kB raw and 107.79 kB gzip. Vite reported CSS plugin timing. |
| Frontend clean install | `npm ci --legacy-peer-deps --offline --no-audit --no-fund --cache <verified cache>` in a new directory with the exact manifest and lockfile | Exit 0, 509 packages, 249.04 s. Existing deprecation advisories appeared. |
| Backend clean install | Same command with `MONGOMS_DISABLE_POSTINSTALL=1` and an installed test MongoDB binary | Exit 0, 1,286 packages, 253.52 s. npm reported existing install-script advisories. |
| Git validation | `git -c core.safecrlf=false -c core.whitespace=cr-at-eol diff --check` | Exit 0 |

## 25. Comparison with original audit and P1 baseline

P1 had 368 frontend and 722 backend passes, 4 selected browser passes and 12 failures, frontend source lint clean and backend lint at 30 warnings. P2 adds two frontend tests and five backend tests for 1,097 passing unit and integration tests. The repaired Chromium subset passes all 16 original cases. The dedicated Playwright selection adds 17 checks, and the full-stack browser journey is reported separately.

## 26. Remaining P0 technical and policy dependencies

Hosted media privacy and legacy links, hosted authentication and recovery, exceptional payment handling and retained claims, native Redis failure recovery and production operations acceptance remain open. [P0 updated status and remaining dependencies](DAILYDROPP_P0_REPORT.md#12-updated-p0-task-status-matrix).

## 27. Remaining P1 functional and approval dependencies

Return cancellation, inspection, refund and stock recovery, deletion requester permissions and information disclosure, historical invoice interpretation and branding approval remain open. [P1 remaining approvals](DAILYDROPP_P1_REPORT.md#22-remaining-p1-technical-blockers).

## 28. Remaining P2 technical and infrastructure dependencies

The work still needs hosted browser/device coverage, complete isolated portal journeys, multi-instance Socket.IO under actual ingress, Redis and worker restart evidence, payload-safe monitoring and verified alert delivery, and populated layout checks with assistive technology. See WEB-201 through WEB-204 in the register.

## 29. Consolidated client requirement and clarification register

The phase and task identifiers cross-reference prior decisions and evidence. Register order is the proposed execution order within each group.

### 1. Client financial policies

| ID, order and origin | Portal and frontend impact | Backend, business and risk | Client decision | Technical work and dependency | External verification and acceptance |
|---|---|---|---|---|---|
| FIN-01 · 1 · P0 WEB-002/004, P1 WEB-101 | Buyer and finance settlement, refund and exception states | Capture, credit and refunds can diverge from order or inventory after external failure | Approve late capture, mixed credit, refund eligibility and exception disposition | Implement only approved recovery behind retained operation claims | Sandbox callbacks, retries and reversal reconcile gateway, bank, order, inventory and ledger without duplication |
| FIN-02 · 2 · P0 WEB-005, P1 WEB-101 | Buyer proof and invoices, Super Admin review and discrepancy UX | Partial and mismatched bank transfer or incomplete historical payment fields affect posting and invoice truth | Approve mismatch and historical ledger/invoice treatment | Preserve explicit verified amounts and build approved reconciliation dependent on banking and accounting evidence | Verified synthetic mismatches, repeat decisions and historical records reconcile to approved accounting |

### 2. Client authorization policies

| ID, order and origin | Portal and frontend impact | Backend, business and risk | Client decision | Technical work and dependency | External verification and acceptance |
|---|---|---|---|---|---|
| AUTH-01 · 1 · P0 WEB-006, P1 WEB-104 | Requester and Super Admin deletion/review and visibility | Destructive action, disclosure and audit exposure | Approve requester/target matrix, eligible entities, identity visibility and retention | Preserve Super Admin decision authority and implement approved submission and minimal disclosure | Verify every allowed/denied actor combination, claimed state, retry and audit retention |
| AUTH-02 · 2 · P0 WEB-001/003, P1 WEB-101/106 | Protected documents and session recovery controls | Legacy links, retention and external delivery expose access and recovery risks | Approve document retention, legacy handling, recovery channel and origins | Configure private provider storage, legacy migration and approved delivery provider | Direct legacy access denied after migration, authorized browser access and hosted recovery/session revocation demonstrated |

### 3. Client operational workflows

| ID, order and origin | Portal and frontend impact | Backend, business and risk | Client decision | Technical work and dependency | External verification and acceptance |
|---|---|---|---|---|---|
| OPS-01 · 1 · P1 WEB-102 | Buyer return status and future cancellation, Admin inspection | Stock, replacement, refund and credit reversal are cross-resource | Approve cancellation windows, concurrent approval, receiving and inspection roles, damaged/partial items and refund/replacement treatment | Specify transitions and recoverability after approved finance and inventory decisions | Synthetic cancellation/approval races, receipt/inspection, stock and ledger entries reconcile |
| OPS-02 · 2 · P0 WEB-004/007, P2 WEB-203 | Operations visibility during delayed processing | Persistent claims and background failures require controlled recovery | Name claim owners, service targets and authorized alert recipients | Assign queue, reconciliation and incident ownership and implement reviewed recovery procedures | Demonstrate a retained claim, safe recovery, delivered alert and auditable operator action |
| OPS-03 · 3 · P2 WEB-202 | Order, notification and delivery status freshness across sessions | Ingress and socket loss can delay updates | Confirm launch needs for foreground and cross-device realtime | Exercise scoped sessions across nodes and reconcile through V1 REST | Verified reconnect and no cross-user data across approved browsers and session changes |

### 4. Branding and legal identity

| ID, order and origin | Portal and frontend impact | Backend, business and risk | Client decision | Technical work and dependency | External verification and acceptance |
|---|---|---|---|---|---|
| BRAND-01 · 1 · P1 WEB-105/106 | Public and portal identity, invoices, emails, favicon and links | Legal sender, contact and finance identity must be accurate | Supply approved logo variants, legal/contact identity, terms/privacy URLs, sender and copy, invoice and payment identity and later store URLs | Integrate approved assets and provider configuration | Check rendered pages, metadata and communications against signed-off assets and launch guidance |

### 5. Remaining technical defects

| ID, order and origin | Portal and frontend impact | Backend, business and risk | Client decision | Technical work and dependency | External verification and acceptance |
|---|---|---|---|---|---|
| TECH-01 · 1 · P2 WEB-201/204 | Unverified portal journeys, populated tables and assistive-technology states | Fixture gaps leave role and operation failures untested | Approve role accounts and technical device/browser and accessibility targets | Rework stale legacy tests and exercise remaining journeys with independent fixtures | Verified workflows and permission denials in approved browsers and widths, with keyboard and assistive technology |
| TECH-02 · 2 · P2 WEB-203, P0 WEB-002/004 | Deferred job state and operator visibility | Placeholder and standalone worker activation can silently defer operations | Confirm service owners and expected operational scope in OPS-02 | Verify active processes, retries, deduplication, reservation expiry and worker health | Disposable jobs recover without double side effects and make failure states observable |

### 6. External infrastructure verification

| ID, order and origin | Portal and frontend impact | Backend, business and risk | Client decision | Technical work and dependency | External verification and acceptance |
|---|---|---|---|---|---|
| INFRA-01 · 1 · P0 WEB-007, P2 WEB-202/203 | Shared state and status freshness across instances | Redis, BullMQ, TLS and adapter restart behavior may affect queue and realtime availability | Approve deployment roles, provider topology and origins | Stand up authorized staging stack and exercise disconnect, restart and backoff | Native Redis outage and restart, readiness, drain, cross-instance isolation and WebSocket upgrade evidence |
| INFRA-02 · 2 · P0 WEB-001/003/007, P1 WEB-101/106 | Auth, document and recovery journeys | Storage, provider and ingress configuration may affect privacy and availability | Approve providers, origins and AUTH-02 | Pair deployed SHAs, configure TLS, hosted CI, recovery and private media and rehearse legacy migration | Real provider delivery in sandbox, blocked untrusted origins and verified private download |
| INFRA-03 · 3 · P0 WEB-007, P2 WEB-203 | Operational availability and incident status | Data loss and silent failure risks | Approve alert and restore owners and operating targets | Configure monitoring, production backup, alert delivery and restore/rollback rehearsal | Observed end-to-end alerts and approved recovery rehearsal with evidence and rollback procedure |

### 7. Production release acceptance

| ID, order and origin | Portal and frontend impact | Backend, business and risk | Client decision | Technical work and dependency | External verification and acceptance |
|---|---|---|---|---|---|
| RELEASE-01 · 1 · P0 WEB-007, P1 release gates, P2 WEB-201–204 | All portals | Mismatched deployed versions, financial controls, privacy or operational failure | Name release authority and approve UAT and release windows | Complete sections 26–28 and client-scoped work, pin paired SHAs, rehearse rollout and rollback | Signed UAT, hosted CI and evidence for every release gate in section 30 |

### 8. Future mobile prerequisites

| ID, order and origin | Portal and frontend impact | Backend, business and risk | Client decision | Technical work and dependency | External verification and acceptance |
|---|---|---|---|---|---|
| MOBILE-01 · 1 · Audit MOB-301–303, P0/P1 compatibility and P2 WEB-202 | Future Android and iOS auth, orders, delivery and notifications | API drift, stale sessions, background events and private media permissions | Confirm scope, version support, provisioning and future push/offline needs | Finish web acceptance, publish and freeze approved V1/mobility contracts and verify revocation and compatibility | Approved API contract test suite, target device flows, privacy and rollout sign-off before native integration |

## 30. Final web acceptance and production release checklist

- [ ] Match candidate and deployed frontend/backend SHAs, pass hosted CI and approve hosting, ingress, TLS and origins.
- [ ] Prove hosted private storage, protected links and the approved migration and retention plan.
- [ ] Verify hosted authentication, session recovery delivery, payment provider callbacks and approved refund and reconciliation workflows.
- [ ] Demonstrate native Redis, worker, scheduler and adapter recovery, alert delivery, backup restore and rollback.
- [ ] Complete client UAT and obtain release authority and approval.

## 31. Future mobile development prerequisites

Complete approved web requirements and acceptance, pin the shared API contract and prove V1 authentication, refresh, logout, private-document security, role scopes, order and payment flows, and realtime fallback. Confirm version support, app identity and signing, and approved push, offline or deep-link scope before Android or iOS implementation.

## 32. Final P2 verdict

The local P2 candidate is suitable for isolated engineering and continued client-specific web development under separate scope authorization. Client UAT, production deployment and stable native API integration require the gates above.

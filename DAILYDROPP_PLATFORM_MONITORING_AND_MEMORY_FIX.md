# DailyDropp Platform Monitoring and memory diagnostics

## Monitoring incident

Platform Monitoring sent an Axios request to `GET /health` relative to the API base. This resolves to `http://localhost:5000/api/v1/health` in default development and to `https://api.dailydropp.com/api/v1/health` in the checked-in Vercel configuration. The production URL is derived from configuration. Verification used isolated local services.

| Original request | Observed result |
| --- | --- |
| `OPTIONS /api/v1/health` from `http://localhost:5173` | HTTP 204 with the origin allowed. |
| `GET /api/v1/health` with the original route ordering | HTTP 200 with `status: degraded` in the isolated reproduction. Database and Redis reported healthy, and the allocation-based memory check reported degraded. The response omitted `Access-Control-Allow-Origin`. |
| Same GET from Chrome | The browser console identified the missing CORS header. JavaScript received a network error and could read neither the response status nor the JSON. |
| Authenticated `GET /api/v1/super-admin/metrics` control | HTTP 200 with the allowed origin. |

Express registered the public probe aliases before the app-wide CORS middleware so that the probes could run independently of database-backed request middleware. The preflight reached CORS, and the actual GET returned before it. The frontend treated the resulting Axios network error as a platform outage. The investigation found no controller exception in the reproduced request. Route registration, API version, session, role, and normal authenticated requests were consistent with the CORS finding. Memory threshold logic affected the server's diagnostic payload independently of browser access to that payload.

## Memory incident

The supplied development warning came from `checkMemory` in the old health controller. Its rule warned at 80% allocated-heap use, 90% host use, or 60% RSS relative to host memory. At 85% RSS it reported a critical condition. Of the supplied readings, only 82.51% allocated-heap use crossed a warning threshold. The raw bytes and V8 limit for that moment are unavailable. The 87.58% host reading suggests less host headroom at the time, and a single 2.25% process RSS reading cannot describe a trend.

| Original metric | Original calculation | Current display and alert input |
| --- | --- | --- |
| `heapUsagePercent` | `heapUsed / heapTotal × 100` | Retained as heap used / allocated for context. The V8 pressure metric is `heapUsed / v8.getHeapStatistics().heap_size_limit × 100`. |
| `systemUsagePercent` | `(os.totalmem() − os.freemem()) / os.totalmem() × 100` | Displayed as the OS estimate of host usage. Node's process memory headroom and a smaller reported container limit are shown separately when available. |
| `rssPercent` | `rss / os.totalmem() × 100` | RSS divided by the smaller detected constraint when present, otherwise by host total. RSS includes memory outside the JavaScript heap. |
| External memory and array buffers | External memory formatted on the old probe | Shown separately from `process.memoryUsage()`. Array buffers are included within external memory, so the two values should not be added. |

Current alerts require three consecutive scheduled samples of pressure. Node.js pressure uses an 85% V8 limit threshold, 75% RSS capacity threshold, or less than 10% reported container headroom. Host pressure is tracked separately at 92%. The sampler keeps 12 readings, reports net changes after a five-minute span, and identifies consistently rising RSS or heap use when the increase is at least 16 MiB and at least 75% of five or more sample intervals rose. Trend alone is diagnostic. No Node heap flag or garbage collection behavior was changed.

### Observed measurements

The original warning and the local retest are different processes and loads. The local run used an isolated backend and issued seven batches of three authenticated refreshes over 61 seconds. Each concurrent batch returned one snapshot ID. The runtime was Node 26.13.1 on Windows.

| Measurement | Original warning | Local start | Local end |
| --- | ---: | ---: | ---: |
| Heap used | — | 219.8 MiB | 209.9 MiB |
| Heap allocated | — | 289.8 MiB | 216.6 MiB |
| V8 heap limit | — | 2,144.0 MiB | 2,144.0 MiB |
| Heap used / allocated | 82.51% | 75.83% | 96.92% |
| Heap used / V8 limit | — | 10.25% | 9.79% |
| Process RSS | — | 408.0 MiB | 170.5 MiB |
| RSS / memory capacity | 2.25% of host | 5.44% | 2.27% |
| External memory | — | 98.8 MiB | 99.0 MiB |
| Array buffers | — | 94.2 MiB | 94.4 MiB |
| Host total memory | — | 7,501.7 MiB | 7,501.7 MiB |
| OS-reported free memory | — | 731.5 MiB | 1,108.7 MiB |
| OS-estimated host memory used | 87.58% | 90.25% | 85.22% |

All seven process-memory readings were healthy under the corrected criteria. The highest heap-to-limit reading was 10.25%. There was no container limit reported on this Windows host. The short run and code audit did not establish a leak or identify the historical warning as a host-pressure event.

## Resource audit

| Area | Findings |
| --- | --- |
| Probe allocations and logging | The original request ran broad MongoDB statistics, Redis information and queue key enumeration, made per-probe queue objects and could repeat a memory warning on every request. The dashboard now uses bounded, parallel checks with a five-second snapshot cache and one in-flight collection per process. Neither dashboard refresh nor its HTTP handler starts a timer or a worker. |
| Timers, listeners and hot reload | The backend starts one idempotent sampler after listening and stops it on shutdown. Each run schedules the next after completing. Express app imports leave it stopped. The page cancels its request on unmount and guards simultaneous refreshes. Socket.IO's session-check interval and expiry timeout are cleared on disconnect. |
| MongoDB, Redis and BullMQ | The health check reuses Mongoose and Redis. Lazy BullMQ queue readers share the configured Redis client and close on shutdown. The worker registry and queue shutdown remain responsible for operational workers. Queue defaults retain bounded completed and failed history. Standalone and URL Redis connections have a command timeout. |
| Caches, document hydration and queries | The monitoring path no longer uses database statistics or wide key enumeration and returns only aggregate results. Notification recipients use a projected lean query. The older protected system metrics endpoint still has keyspace enumeration and should not be used for automatic polling. |
| Files, images, PDFs and logging | Upload middleware applies file size limits. Memory uploads and Cloudinary base64 encoding can temporarily increase external memory. Invoice generation streams to a file, and file logs have rotation and retention limits. These paths were reviewed for allocations relevant to the incident. The soak did not exercise upload or invoice load. |
| Notifications and security | Existing persisted recipient/event keys and active Super Admin selection are reused. The audit list has a fixed retention cap. The dashboard verifies the local security audit store and no external delivery confirmation occurs from this check. |

## Changes and API behavior

- Public `/health`, `/api/health` and `/api/v1/health`, along with their liveness and readiness endpoints, now use the approved CORS configuration. Liveness remains HTTP 200 while the process serves requests. Readiness returns HTTP 200 only when MongoDB and any required Redis pass its checks, and HTTP 503 otherwise. Public responses are intentionally shallow. The public Redis-only probe retains its status, latency and provider/TLS classifications with a generic failure message.
- `GET /api/v1/super-admin/monitoring` uses the existing Super Admin authentication and role guard. The response is `{ success, data }` with `Cache-Control: private, no-store`. A completed diagnostic response uses HTTP 200 and carries the individual service and overall status even if a dependency is unavailable. Anonymous requests receive 401 and authenticated users without the Super Admin role receive 403. Login, session validation, CSRF handling and the CORS allowlist continue through the existing middleware.
- Critical service errors can make the platform unavailable. Optional outages and unverifiable checks can make it degraded. Disabled providers are marked Not configured. A provider check held to its deadline returns Unknown. The longest independent diagnostic deadline is 2.5 seconds. Browser timeout is eight seconds including upstream request handling. The diagnostics response excludes credentials, private host names, provider error payloads and stack traces.
- Checks use an actual MongoDB ping, Redis ping and circuit state, BullMQ aggregate counts and local-worker state, scheduler registration and last-run state, Node and host memory, application volume capacity, S3 HeadBucket, Cloudinary ping, and the Redis security audit list. Remote worker execution and external security or error-reporting delivery need their own verification.
- Platform Monitoring shows the last successful snapshot time and last browser attempt, backend uptime, version, environment and collection duration. An unsuccessful refresh keeps the last successful snapshot and labels it stale. An initial failure shows “Monitoring data is currently unavailable.” The dashboard uses manual refresh.
- The sampler publishes through the existing Super Admin notification service after two verified failed observations for a service or after the memory monitor confirms sustained pressure. Two healthy samples close an open incident. Verified, audited IP blocks can generate a security notification with no identifying data. Incident and recovery keys are separate and deduplicated per recipient. The scheduler records job outcomes without changing the jobs' work.

## Files

| Area | Paths relative to the repository |
| --- | --- |
| Dashboard and API client | `Production/ME/src/pages/SuperAdmin/Platform.jsx`, `Production/ME/src/services/superAdminService.js` |
| API, lifecycle and scheduled jobs | `Production/b2b-backend/src/app.js`, `Production/b2b-backend/src/controllers/health.controller.js`, `Production/b2b-backend/src/modules/superAdmin/superAdmin.routes.js`, `Production/b2b-backend/server.js`, `Production/b2b-backend/src/jobs/cron.js` |
| Diagnostics and integrations | `Production/b2b-backend/src/services/platformHealth.service.js`, `memoryHealth.service.js`, `platformIncidents.service.js`, `monitoring.service.js`, `s3.service.js`, `cloudinary.service.js` in the same directory |
| Security and notifications | `Production/b2b-backend/src/middlewares/ipBlock.middleware.js`, `Production/b2b-backend/src/modules/notification/businessNotification.service.js` |
| Tests | `Production/b2b-backend/tests/integration/platformMonitoring.cors.test.js`, `health.endpoint.test.js` in the same directory, `Production/b2b-backend/tests/unit/platformMemory.test.js`, `Production/ME/src/pages/SuperAdmin/Dashboard.hardening.test.jsx`, `Production/ME/tests/e2e/superadmin-phase021.spec.ts` |

## Verification

- The full frontend Vitest run passed 372 tests across 91 files. The focused Super Admin rerun passed all six tests. Frontend lint and the Vite production build passed.
- Chrome passed all 64 scoped Playwright cases covering Super Admin navigation, operations, finalization and Supplier Dashboard. The monitoring fixture verified partial results, refresh, stale data, and layout. A separate Chrome run against the isolated Express API reproduced the original CORS error and read HTTP 200 JSON from the corrected public probe and the authenticated monitoring endpoint.
- The isolated backend passed 47 tests across five suites, including the Super Admin finalization and Supplier Dashboard workflows. The health and memory checks covered public CORS and status codes, authorization, measured service readings, optional providers, bounded failure, concurrent request reuse, accurate denominators, transient and sustained readings, persisted incident deduplication and recovery. Backend lint passed with 30 warnings and no errors.
- The local memory soak used the repository's isolated MongoDB and Redis test setup and exercised 21 requests. It demonstrated request coalescing and reuse of the existing Redis client. It cannot establish long-running behavior under production traffic.

## Staging configuration and follow-up

Use the backend's declared Node 22 runtime for staging verification. Keep the correct frontend HTTPS origin on the API CORS allowlist, the frontend API base ending in `/api/v1`, and the hosting liveness probe on `/health/live`. Verify required Redis settings and the queue, worker and cron flags against each deployment's role. Check existing S3 and Cloudinary configuration when they are in use. The S3 diagnostic principal needs permission for HeadBucket, typically `s3:ListBucket`. Cloudinary ping checks configured credentials and API reachability. Use the existing notification channel and active Super Admin recipients.

A complete MongoDB outage can prevent database-backed authentication and notification writes. Public probes remain available, and pending alerts can be written after MongoDB recovers if the process stays up. Pending alerts and per-process sample history are held in memory and reset on restart. External checks should cover process-down incidents, and dedicated worker health must be verified on deployments with separate workers. Live storage authorization, real Redis/BullMQ transport, sustained production-like memory retention and Node 22 were outside the isolated verification. No production service was changed.

### Manual acceptance checklist

- [ ] In staging, confirm the configured origin can read both health responses and the authenticated monitoring response.
- [ ] Confirm a Super Admin can open Platform Monitoring and refresh. Confirm a logged-out user or an ordinary administrator cannot fetch the detailed API.
- [ ] Confirm readiness and liveness from the deployment environment. Check configured MongoDB, Redis, queue, cron and storage status values.
- [ ] Simulate a dependency failure in staging. Confirm unaffected service checks remain visible and a failed browser refresh preserves the last successful result.
- [ ] Run a sustained non-production traffic sample under Node 22. Check V8 heap, RSS, host and container headroom and the trend after at least five minutes.
- [ ] Verify one incident and one recovery notification for a sustained staged failure, then check a Super Admin workflow and the Supplier Dashboard.

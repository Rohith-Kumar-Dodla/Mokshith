# Infrastructure Test Suite

Optional tests that require **real Redis** (BullMQ Lua scripts), Redis outage simulation, or isolated Mongo disconnect.

These tests are **excluded from `npm test`** to keep the main suite deterministic with ioredis-mock.

## Run

```bash
# Requires local Redis on REDIS_HOST:REDIS_PORT (default localhost:6379).
# Reserve database 15 for the infrastructure tests.
ENABLE_QUEUE=true RUN_INFRA_TESTS=true npm run test:infrastructure
```

## Covered scenarios (moved from integration skips)

- BullMQ queue creation, job enqueueing, worker completion and queue cleanup.

Frontend browser checkout E2E lives in `frontend/web/tests/e2e/` (Playwright).

# DailyDropp backend handover, part 5

## Configuration, scheduled work and change evidence

Environment values are documented by safe defaults, flags and consumer expressions. Values from local or deployed env files, credentials and connection secrets are excluded. Historical attachments are indexed in the frontend handover part 06.

[Master handover](DAILYDROPP_BACKEND_HANDOVER.md)

### Environment variable index

| Name | Current source consumers and default or guard expressions | Example files |
| --- | --- | --- |
| `API_BASE_URL` | [scripts/verifySuperAdmin.js:1](Production/b2b-backend/scripts/verifySuperAdmin.js#L1) `process.env.API_BASE_URL &#124;&#124; 'http://localhost:5000/api/v1'` |  |
| `APP_DATABASE_NAME` | [src/config/environmentResolver.js:13](Production/b2b-backend/src/config/environmentResolver.js#L13), [src/utils/destructiveGuard.js:18](Production/b2b-backend/src/utils/destructiveGuard.js#L18) `process.env.APP_DATABASE_NAME &#124;&#124; (process.env.NODE_ENV && process.env.NODE_ENV !== 'development' ? getAppDatabaseName() : null)`, [tests/env.setup.js:12](Production/b2b-backend/tests/env.setup.js#L12) |  |
| `APP_NAME` | [src/services/twoFactorAuth.service.js:21](Production/b2b-backend/src/services/twoFactorAuth.service.js#L21) `process.env.APP_NAME &#124;&#124; 'B2B Platform'` |  |
| `AUTH_STRICT_MODE` | [scripts/clearAuthRateLimits.js:52](Production/b2b-backend/scripts/clearAuthRateLimits.js#L52) `process.env.AUTH_STRICT_MODE ?? '(unset, defaults to strict)'`, [src/config/authStrictMode.js:10](Production/b2b-backend/src/config/authStrictMode.js#L10), [tests/env.setup.js:11](Production/b2b-backend/tests/env.setup.js#L11), [tests/integration/auth.integration.test.js:719](Production/b2b-backend/tests/integration/auth.integration.test.js#L719) `process.env.AUTH_STRICT_MODE === 'true'`, [tests/integration/auth.integration.test.js:721](Production/b2b-backend/tests/integration/auth.integration.test.js#L721) `process.env.AUTH_STRICT_MODE === 'true'`, [tests/unit/fraudDetection.test.js:8](Production/b2b-backend/tests/unit/fraudDetection.test.js#L8), [tests/unit/passwordPolicy.test.js:6](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L6), [tests/unit/passwordPolicy.test.js:9](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L9), [tests/unit/passwordPolicy.test.js:14](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L14), [tests/unit/passwordPolicy.test.js:16](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L16), [tests/unit/passwordPolicy.test.js:71](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L71) | [.env.example](Production/b2b-backend/.env.example) |
| `BACKEND_URL` | [src/utils/cdn.js:15](Production/b2b-backend/src/utils/cdn.js#L15) `process.env.BACKEND_URL &#124;&#124; ''` |  |
| `BACKUP_DIR` | [scripts/migration/export-development.js:48](Production/b2b-backend/scripts/migration/export-development.js#L48) `process.env.BACKUP_DIR &#124;&#124; path.join(process.cwd(), 'backups')` |  |
| `BASE_URL` | [scripts/load/v1-capacity-probe.mjs:15](Production/b2b-backend/scripts/load/v1-capacity-probe.mjs#L15) `process.env.BASE_URL &#124;&#124; 'http://127.0.0.1:5000'` |  |
| `BOOTSTRAP_SUPER_ADMIN` | [src/bootstrap/superAdminBootstrap.js:31](Production/b2b-backend/src/bootstrap/superAdminBootstrap.js#L31) `process.env.BOOTSTRAP_SUPER_ADMIN !== 'true'` |  |
| `CDN_IMAGE_OPTIMIZATION` | [src/utils/cdn.js:37](Production/b2b-backend/src/utils/cdn.js#L37) `process.env.CDN_IMAGE_OPTIMIZATION === 'true'`, [src/utils/cdn.js:101](Production/b2b-backend/src/utils/cdn.js#L101) `process.env.CDN_IMAGE_OPTIMIZATION === 'true'` |  |
| `CDN_PROVIDER` | [src/utils/cdn.js:131](Production/b2b-backend/src/utils/cdn.js#L131) `process.env.CDN_PROVIDER === 'cloudflare'` |  |
| `CDN_PURGE_ENABLED` | [src/utils/cdn.js:123](Production/b2b-backend/src/utils/cdn.js#L123) |  |
| `CDN_URL` | [src/utils/cdn.js:11](Production/b2b-backend/src/utils/cdn.js#L11) |  |
| `CLOUDFLARE_API_TOKEN` | [src/utils/cdn.js:137](Production/b2b-backend/src/utils/cdn.js#L137) |  |
| `CLOUDFLARE_ZONE_ID` | [src/utils/cdn.js:133](Production/b2b-backend/src/utils/cdn.js#L133) |  |
| `CLOUDINARY_API_KEY` | [src/services/cloudinary.service.js:7](Production/b2b-backend/src/services/cloudinary.service.js#L7) | [.env.example](Production/b2b-backend/.env.example) |
| `CLOUDINARY_API_SECRET` | [src/services/cloudinary.service.js:8](Production/b2b-backend/src/services/cloudinary.service.js#L8) | [.env.example](Production/b2b-backend/.env.example) |
| `CLOUDINARY_CLOUD_NAME` | [src/services/cloudinary.service.js:6](Production/b2b-backend/src/services/cloudinary.service.js#L6) | [.env.example](Production/b2b-backend/.env.example) |
| `CONCURRENCY` | [scripts/load/v1-capacity-probe.mjs:16](Production/b2b-backend/scripts/load/v1-capacity-probe.mjs#L16) `process.env.CONCURRENCY &#124;&#124; 25` |  |
| `DELIVERY_OFFER_EXPIRY_MINUTES` | [src/modules/logistics/logistics.service.js:810](Production/b2b-backend/src/modules/logistics/logistics.service.js#L810) `process.env.DELIVERY_OFFER_EXPIRY_MINUTES &#124;&#124; 30` |  |
| `DESTRUCTIVE_CONFIRM` | [dangerous-dev-tools/resetDatabase.js:156](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js#L156) `process.env.DESTRUCTIVE_CONFIRM !== REQUIRED_DESTRUCTIVE_CONFIRM`, [dangerous-dev-tools/resetDatabase.js:165](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js#L165) `answer !== process.env.DESTRUCTIVE_CONFIRM`, [dangerous-dev-tools/seed.js:131](Production/b2b-backend/dangerous-dev-tools/seed.js#L131) `process.env.DESTRUCTIVE_CONFIRM !== REQUIRED_DESTRUCTIVE_CONFIRM`, [dangerous-dev-tools/seed.js:141](Production/b2b-backend/dangerous-dev-tools/seed.js#L141) `answer !== process.env.DESTRUCTIVE_CONFIRM`, [dangerous-dev-tools/seedCatalog.js:149](Production/b2b-backend/dangerous-dev-tools/seedCatalog.js#L149) `process.env.DESTRUCTIVE_CONFIRM !== REQUIRED_DESTRUCTIVE_CONFIRM`, [dangerous-dev-tools/seedCatalog.js:157](Production/b2b-backend/dangerous-dev-tools/seedCatalog.js#L157) `answer !== process.env.DESTRUCTIVE_CONFIRM`, [dangerous-dev-tools/seedWholesale.js:95](Production/b2b-backend/dangerous-dev-tools/seedWholesale.js#L95) `process.env.DESTRUCTIVE_CONFIRM !== REQUIRED_DESTRUCTIVE_CONFIRM`, [dangerous-dev-tools/seedWholesale.js:103](Production/b2b-backend/dangerous-dev-tools/seedWholesale.js#L103) `answer !== process.env.DESTRUCTIVE_CONFIRM`, [src/utils/destructiveGuard.js:109](Production/b2b-backend/src/utils/destructiveGuard.js#L109) `process.env.DESTRUCTIVE_CONFIRM !== REQUIRED_DESTRUCTIVE_CONFIRM`, [src/utils/destructiveGuard.js:201](Production/b2b-backend/src/utils/destructiveGuard.js#L201) `process.env.DESTRUCTIVE_CONFIRM !== REQUIRED_DESTRUCTIVE_CONFIRM`, [tests/unit/destructiveGuard.test.js:20](Production/b2b-backend/tests/unit/destructiveGuard.test.js#L20), [tests/unit/destructiveGuard.test.js:27](Production/b2b-backend/tests/unit/destructiveGuard.test.js#L27) |  |
| `DURATION_SEC` | [scripts/load/v1-capacity-probe.mjs:17](Production/b2b-backend/scripts/load/v1-capacity-probe.mjs#L17) `process.env.DURATION_SEC &#124;&#124; 15` |  |
| `EMAIL_FROM` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `ENABLE_ANALYTICS` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `ENABLE_AUDIT_LOGS` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `ENABLE_CRON` | [server.js:115](Production/b2b-backend/server.js#L115) `process.env.ENABLE_CRON !== 'false'`, [src/config/loadEnv.js:48](Production/b2b-backend/src/config/loadEnv.js#L48) `process.env.ENABLE_CRON === undefined`, [src/config/loadEnv.js:49](Production/b2b-backend/src/config/loadEnv.js#L49), [src/jobs/cron.js:18](Production/b2b-backend/src/jobs/cron.js#L18) `process.env.ENABLE_CRON === 'false'`, [src/jobs/cron.js:24](Production/b2b-backend/src/jobs/cron.js#L24) `process.env.ENABLE_CRON !== 'true'`, [tests/env.setup.js:8](Production/b2b-backend/tests/env.setup.js#L8) | [.env.example](Production/b2b-backend/.env.example) |
| `ENABLE_FILE_LOGGING` | [src/config/logger.js:38](Production/b2b-backend/src/config/logger.js#L38) `process.env.ENABLE_FILE_LOGGING === 'true'`, [tests/env.setup.js:9](Production/b2b-backend/tests/env.setup.js#L9) | [.env.example](Production/b2b-backend/.env.example) |
| `ENABLE_HTTP_LOGGING` | [src/app.js:244](Production/b2b-backend/src/app.js#L244) `process.env.ENABLE_HTTP_LOGGING !== 'false'` |  |
| `ENABLE_MAINTENANCE_MODE` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `ENABLE_QUEUE` | [server.js:178](Production/b2b-backend/server.js#L178) `process.env.ENABLE_QUEUE !== 'false'`, [src/config/env.js:80](Production/b2b-backend/src/config/env.js#L80), [src/config/loadEnv.js:42](Production/b2b-backend/src/config/loadEnv.js#L42) `process.env.ENABLE_QUEUE === undefined`, [src/config/loadEnv.js:43](Production/b2b-backend/src/config/loadEnv.js#L43), [src/controllers/health.controller.js:284](Production/b2b-backend/src/controllers/health.controller.js#L284) `process.env.ENABLE_QUEUE !== 'true'`, [src/services/queueManager.service.js:10](Production/b2b-backend/src/services/queueManager.service.js#L10) `process.env.ENABLE_QUEUE === 'true'`, [src/workers/index.js:348](Production/b2b-backend/src/workers/index.js#L348) `process.env.ENABLE_QUEUE === 'false'`, [tests/env.setup.js:6](Production/b2b-backend/tests/env.setup.js#L6), [tests/integration/health.endpoint.test.js:235](Production/b2b-backend/tests/integration/health.endpoint.test.js#L235) `process.env.ENABLE_QUEUE !== 'true'`, [tests/integration/infrastructure.test.js:110](Production/b2b-backend/tests/integration/infrastructure.test.js#L110) `process.env.ENABLE_QUEUE !== 'true'`, [tests/integration/infrastructure.test.js:117](Production/b2b-backend/tests/integration/infrastructure.test.js#L117) `process.env.ENABLE_QUEUE !== 'true'`, [tests/integration/infrastructure.test.js:131](Production/b2b-backend/tests/integration/infrastructure.test.js#L131), [tests/integration/infrastructure.test.js:216](Production/b2b-backend/tests/integration/infrastructure.test.js#L216) | [.env.example](Production/b2b-backend/.env.example) |
| `ENABLE_REGISTRATIONS` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `ENABLE_WORKERS` | [server.js:129](Production/b2b-backend/server.js#L129) `process.env.ENABLE_WORKERS === 'true'`, [server.js:179](Production/b2b-backend/server.js#L179) `process.env.ENABLE_WORKERS !== 'false'`, [src/config/env.js:81](Production/b2b-backend/src/config/env.js#L81), [src/config/loadEnv.js:45](Production/b2b-backend/src/config/loadEnv.js#L45) `process.env.ENABLE_WORKERS === undefined`, [src/config/loadEnv.js:46](Production/b2b-backend/src/config/loadEnv.js#L46), [src/workers/index.js:348](Production/b2b-backend/src/workers/index.js#L348) `process.env.ENABLE_WORKERS === 'false'`, [tests/env.setup.js:7](Production/b2b-backend/tests/env.setup.js#L7) | [.env.example](Production/b2b-backend/.env.example) |
| `ENCRYPTION_SECRET` | [src/services/encryption.service.js:10](Production/b2b-backend/src/services/encryption.service.js#L10) `process.env.SECRET &#124;&#124; process.env.ENCRYPTION_SECRET` | [.env.example](Production/b2b-backend/.env.example) |
| `ENFORCE_CSRF_IN_TESTS` | [src/middlewares/csrf.middleware.js:46](Production/b2b-backend/src/middlewares/csrf.middleware.js#L46) `process.env.ENFORCE_CSRF_IN_TESTS !== 'true'`, [tests/integration/user-profile.integration.test.js:84](Production/b2b-backend/tests/integration/user-profile.integration.test.js#L84), [tests/integration/user-profile.integration.test.js:85](Production/b2b-backend/tests/integration/user-profile.integration.test.js#L85), [tests/integration/user-profile.integration.test.js:93](Production/b2b-backend/tests/integration/user-profile.integration.test.js#L93) |  |
| `FRONTEND_URL` | [server.js:48](Production/b2b-backend/server.js#L48) `process.env.FRONTEND_URL &#124;&#124; "https://dailydropp.com"`, [src/config/cors.js:15](Production/b2b-backend/src/config/cors.js#L15), [src/config/env.js:70](Production/b2b-backend/src/config/env.js#L70), [src/modules/auth/auth.service.js:641](Production/b2b-backend/src/modules/auth/auth.service.js#L641) `process.env.FRONTEND_URL &#124;&#124; 'http://localhost:5173'` | [.env.example](Production/b2b-backend/.env.example) |
| `GEOCODING_PROVIDER_URL` | [src/services/geocoding.service.js:49](Production/b2b-backend/src/services/geocoding.service.js#L49) `process.env.GEOCODING_PROVIDER_URL &#124;&#124; DEFAULT_PROVIDER_URL` |  |
| `GEOCODING_TIMEOUT_MS` | [src/services/geocoding.service.js:5](Production/b2b-backend/src/services/geocoding.service.js#L5) `process.env.GEOCODING_TIMEOUT_MS &#124;&#124; 8000` |  |
| `GEOCODING_USER_AGENT` | [src/services/geocoding.service.js:65](Production/b2b-backend/src/services/geocoding.service.js#L65) `process.env.GEOCODING_USER_AGENT &#124;&#124; 'Mokshith-Enterprises-B2B/1.0'` |  |
| `IS_PRODUCTION` | [src/utils/destructiveGuard.js:35](Production/b2b-backend/src/utils/destructiveGuard.js#L35) `process.env.IS_PRODUCTION === 'true'` |  |
| `JEST_WORKER_ID` | [src/utils/destructiveGuard.js:55](Production/b2b-backend/src/utils/destructiveGuard.js#L55) `process.env.JEST_WORKER_ID !== undefined` |  |
| `JWT_EXPIRES_IN` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `JWT_REFRESH_EXPIRES_IN` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `JWT_REFRESH_SECRET` | [src/config/env.js:75](Production/b2b-backend/src/config/env.js#L75), [tests/env.setup.js:25](Production/b2b-backend/tests/env.setup.js#L25), [tests/env.setup.js:26](Production/b2b-backend/tests/env.setup.js#L26) `process.env.JWT_REFRESH_SECRET &#124;&#124; "<fixture text>"`, [tests/integration/infrastructure.test.js:211](Production/b2b-backend/tests/integration/infrastructure.test.js#L211) | [.env.example](Production/b2b-backend/.env.example) |
| `JWT_SECRET` | [server.js:86](Production/b2b-backend/server.js#L86), [src/app.js:45](Production/b2b-backend/src/app.js#L45), [src/config/env.js:74](Production/b2b-backend/src/config/env.js#L74), [src/middlewares/auth.middleware.js:39](Production/b2b-backend/src/middlewares/auth.middleware.js#L39), [src/middlewares/auth.middleware.js:47](Production/b2b-backend/src/middlewares/auth.middleware.js#L47), [src/middlewares/maintenance.middleware.js:41](Production/b2b-backend/src/middlewares/maintenance.middleware.js#L41), [src/middlewares/maintenance.middleware.js:46](Production/b2b-backend/src/middlewares/maintenance.middleware.js#L46), [src/utils/generateToken.js:6](Production/b2b-backend/src/utils/generateToken.js#L6), [src/utils/generateToken.js:14](Production/b2b-backend/src/utils/generateToken.js#L14), [tests/env.setup.js:22](Production/b2b-backend/tests/env.setup.js#L22), [tests/env.setup.js:23](Production/b2b-backend/tests/env.setup.js#L23) `process.env.JWT_SECRET &#124;&#124; "<fixture text>"`, [tests/integration/finance.access.integration.test.js:15](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L15), [tests/integration/finance.access.integration.test.js:15](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L15) `process.env.JWT_SECRET &#124;&#124; "<fixture text>"`, [tests/integration/finance.access.integration.test.js:35](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L35), [tests/integration/finance.access.integration.test.js:55](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L55), [tests/integration/finance.access.integration.test.js:77](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L77), [tests/integration/finance.access.integration.test.js:97](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L97), [tests/integration/infrastructure.test.js:210](Production/b2b-backend/tests/integration/infrastructure.test.js#L210), [tests/integration/payment.integration.stable.test.js:26](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L26), [tests/integration/payment.integration.stable.test.js:26](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L26) `process.env.JWT_SECRET &#124;&#124; "<fixture text>"` | [.env.example](Production/b2b-backend/.env.example) |
| `LOG_LEVEL` | [src/config/logger.js:77](Production/b2b-backend/src/config/logger.js#L77) `process.env.LOG_LEVEL &#124;&#124; 'info'` | [.env.example](Production/b2b-backend/.env.example) |
| `METRICS_TOKEN` | [src/app.js:33](Production/b2b-backend/src/app.js#L33) |  |
| `MIGRATION_DEST_URI` | [scripts/migration/preview.js:18](Production/b2b-backend/scripts/migration/preview.js#L18) `getArg('--dest') &#124;&#124; process.env.MIGRATION_DEST_URI` |  |
| `MIGRATION_SOURCE_URI` | [scripts/migration/preview.js:17](Production/b2b-backend/scripts/migration/preview.js#L17) `getArg('--source') &#124;&#124; process.env.MIGRATION_SOURCE_URI` |  |
| `MONGO_URI` | [dangerous-dev-tools/resetDatabase.js:70](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js#L70), [dangerous-dev-tools/resetDatabase.js:75](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js#L75), [dangerous-dev-tools/seed.js:31](Production/b2b-backend/dangerous-dev-tools/seed.js#L31), [dangerous-dev-tools/seedCatalog.js:16](Production/b2b-backend/dangerous-dev-tools/seedCatalog.js#L16) `process.env.MONGO_URI &#124;&#124; process.env.MONGODB_URI`, [dangerous-dev-tools/seedWholesale.js:16](Production/b2b-backend/dangerous-dev-tools/seedWholesale.js#L16) `process.env.MONGO_URI &#124;&#124; process.env.MONGODB_URI`, [scripts/fixUserPhoneIndex.js:13](Production/b2b-backend/scripts/fixUserPhoneIndex.js#L13), [scripts/fixUserPhoneIndex.js:17](Production/b2b-backend/scripts/fixUserPhoneIndex.js#L17), [scripts/migration/export-development.js:42](Production/b2b-backend/scripts/migration/export-development.js#L42) `process.env.MONGO_URI &#124;&#124; process.env.MONGO_URI_DIRECT`, [scripts/migration/import-production.js:221](Production/b2b-backend/scripts/migration/import-production.js#L221) `process.env.MONGO_URI &#124;&#124; process.env.MONGO_URI_DIRECT`, [scripts/migration/verify-production.js:44](Production/b2b-backend/scripts/migration/verify-production.js#L44) `process.env.MONGO_URI &#124;&#124; process.env.MONGO_URI_DIRECT`, [src/config/env.js:34](Production/b2b-backend/src/config/env.js#L34), [src/config/env.js:71](Production/b2b-backend/src/config/env.js#L71), [tests/env.setup.js:15](Production/b2b-backend/tests/env.setup.js#L15) |  |
| `MONGO_URI_DIRECT` | [scripts/migration/export-development.js:42](Production/b2b-backend/scripts/migration/export-development.js#L42) `process.env.MONGO_URI &#124;&#124; process.env.MONGO_URI_DIRECT`, [scripts/migration/import-production.js:221](Production/b2b-backend/scripts/migration/import-production.js#L221) `process.env.MONGO_URI &#124;&#124; process.env.MONGO_URI_DIRECT`, [scripts/migration/verify-production.js:44](Production/b2b-backend/scripts/migration/verify-production.js#L44) `process.env.MONGO_URI &#124;&#124; process.env.MONGO_URI_DIRECT`, [src/config/env.js:33](Production/b2b-backend/src/config/env.js#L33), [src/config/env.js:72](Production/b2b-backend/src/config/env.js#L72), [tests/env.setup.js:16](Production/b2b-backend/tests/env.setup.js#L16) |  |
| `MONGODB_PROFILING` | [src/utils/queryTimeout.js:134](Production/b2b-backend/src/utils/queryTimeout.js#L134) `process.env.MONGODB_PROFILING === 'true'` |  |
| `MONGODB_URI` | [dangerous-dev-tools/seedCatalog.js:16](Production/b2b-backend/dangerous-dev-tools/seedCatalog.js#L16) `process.env.MONGO_URI &#124;&#124; process.env.MONGODB_URI`, [dangerous-dev-tools/seedWholesale.js:16](Production/b2b-backend/dangerous-dev-tools/seedWholesale.js#L16) `process.env.MONGO_URI &#124;&#124; process.env.MONGODB_URI` |  |
| `MONITORING_ALERT_WEBHOOK` | [src/services/monitoring.service.js:81](Production/b2b-backend/src/services/monitoring.service.js#L81), [tools/send_alert_example.js:6](Production/b2b-backend/tools/send_alert_example.js#L6) | [.env.example](Production/b2b-backend/.env.example) |
| `NODE_ENV` | [scripts/migration/export-development.js:92](Production/b2b-backend/scripts/migration/export-development.js#L92), [server.js:47](Production/b2b-backend/server.js#L47) `process.env.NODE_ENV === 'production'`, [server.js:115](Production/b2b-backend/server.js#L115) `process.env.NODE_ENV !== 'test'`, [server.js:129](Production/b2b-backend/server.js#L129) `process.env.NODE_ENV !== 'test'`, [server.js:177](Production/b2b-backend/server.js#L177) `process.env.NODE_ENV !== 'test'`, [src/app.js:244](Production/b2b-backend/src/app.js#L244) `process.env.NODE_ENV !== 'production'`, [src/bootstrap/superAdminBootstrap.js:30](Production/b2b-backend/src/bootstrap/superAdminBootstrap.js#L30) `process.env.NODE_ENV === 'production'`, [src/config/cors.js:36](Production/b2b-backend/src/config/cors.js#L36) `process.env.NODE_ENV !== 'production'`, [src/config/db.js:37](Production/b2b-backend/src/config/db.js#L37) `process.env.NODE_ENV === 'test'`, [src/config/db.js:59](Production/b2b-backend/src/config/db.js#L59) `process.env.NODE_ENV &#124;&#124; 'development'`, [src/config/db.js:108](Production/b2b-backend/src/config/db.js#L108) `process.env.NODE_ENV === 'production'`, [src/config/db.js:121](Production/b2b-backend/src/config/db.js#L121) `process.env.NODE_ENV === 'production'`, [src/config/db.js:169](Production/b2b-backend/src/config/db.js#L169) `process.env.NODE_ENV !== 'production'`, [src/config/env.js:5](Production/b2b-backend/src/config/env.js#L5) `process.env.NODE_ENV === 'test'`, [src/config/env.js:68](Production/b2b-backend/src/config/env.js#L68) `process.env.NODE_ENV &#124;&#124; 'development'`, [src/config/environmentResolver.js:8](Production/b2b-backend/src/config/environmentResolver.js#L8) `process.env.NODE_ENV &#124;&#124; 'development'`, [src/config/loadEnv.js:17](Production/b2b-backend/src/config/loadEnv.js#L17) `process.env.NODE_ENV && String(process.env.NODE_ENV).trim()`, [src/config/loadEnv.js:17](Production/b2b-backend/src/config/loadEnv.js#L17), [src/config/loadEnv.js:33](Production/b2b-backend/src/config/loadEnv.js#L33) `process.env.NODE_ENV !== 'test'`, [src/config/logger.js:33](Production/b2b-backend/src/config/logger.js#L33) `process.env.NODE_ENV === 'production'`, [src/config/logger.js:38](Production/b2b-backend/src/config/logger.js#L38) `process.env.NODE_ENV === 'production'`, [src/config/logger.js:81](Production/b2b-backend/src/config/logger.js#L81) `process.env.NODE_ENV &#124;&#124; 'development'`, [src/config/rateLimiter.js:62](Production/b2b-backend/src/config/rateLimiter.js#L62) `process.env.NODE_ENV === 'test'`, [src/config/rateLimiter.js:64](Production/b2b-backend/src/config/rateLimiter.js#L64) `process.env.NODE_ENV !== 'production'`, [src/config/rateLimiter.js:90](Production/b2b-backend/src/config/rateLimiter.js#L90) `process.env.NODE_ENV === 'test'`, [src/config/rateLimiter.js:110](Production/b2b-backend/src/config/rateLimiter.js#L110) `process.env.NODE_ENV === 'test'`, [src/config/rateLimiter.js:112](Production/b2b-backend/src/config/rateLimiter.js#L112) `process.env.NODE_ENV !== 'production'`, [src/config/rateLimiter.js:136](Production/b2b-backend/src/config/rateLimiter.js#L136) `process.env.NODE_ENV === 'test'`, [src/config/razorpay.js:19](Production/b2b-backend/src/config/razorpay.js#L19) `process.env.NODE_ENV === 'test'`, [src/config/razorpay.js:37](Production/b2b-backend/src/config/razorpay.js#L37), [src/config/redis.js:8](Production/b2b-backend/src/config/redis.js#L8) `process.env.NODE_ENV === 'test'`, [src/config/security.js:23](Production/b2b-backend/src/config/security.js#L23) `process.env.NODE_ENV === 'production'`, [src/config/sentry.js:15](Production/b2b-backend/src/config/sentry.js#L15) `process.env.NODE_ENV &#124;&#124; 'development'`, [src/config/sentry.js:19](Production/b2b-backend/src/config/sentry.js#L19) `process.env.NODE_ENV === 'production'`, [src/config/sentry.js:20](Production/b2b-backend/src/config/sentry.js#L20) `process.env.NODE_ENV === 'production'`, [src/config/socketAdapter.js:11](Production/b2b-backend/src/config/socketAdapter.js#L11) `process.env.NODE_ENV !== 'production'`, [src/controllers/health.controller.js:18](Production/b2b-backend/src/controllers/health.controller.js#L18), [src/jobs/cron.js:13](Production/b2b-backend/src/jobs/cron.js#L13) `process.env.NODE_ENV === 'test'`, [src/jobs/cron.js:24](Production/b2b-backend/src/jobs/cron.js#L24) `process.env.NODE_ENV !== 'production'`, [src/middlewares/correlation.middleware.js:25](Production/b2b-backend/src/middlewares/correlation.middleware.js#L25) `process.env.NODE_ENV !== 'production'`, [src/middlewares/csrf.middleware.js:29](Production/b2b-backend/src/middlewares/csrf.middleware.js#L29) `process.env.NODE_ENV === 'production'`, [src/middlewares/csrf.middleware.js:30](Production/b2b-backend/src/middlewares/csrf.middleware.js#L30) `process.env.NODE_ENV === 'production'`, [src/middlewares/csrf.middleware.js:46](Production/b2b-backend/src/middlewares/csrf.middleware.js#L46) `process.env.NODE_ENV === 'test'`, [src/middlewares/error.middleware.js:101](Production/b2b-backend/src/middlewares/error.middleware.js#L101) `process.env.NODE_ENV === 'production'`, [src/middlewares/error.middleware.js:158](Production/b2b-backend/src/middlewares/error.middleware.js#L158) `process.env.NODE_ENV === 'development'`, [src/modules/auth/auth.controller.js:295](Production/b2b-backend/src/modules/auth/auth.controller.js#L295) `process.env.NODE_ENV === 'production'`, [src/modules/auth/auth.controller.js:296](Production/b2b-backend/src/modules/auth/auth.controller.js#L296) `process.env.NODE_ENV === 'production'`, [src/modules/auth/auth.service.js:85](Production/b2b-backend/src/modules/auth/auth.service.js#L85) `process.env.NODE_ENV !== 'test'`, [src/modules/auth/auth.service.js:654](Production/b2b-backend/src/modules/auth/auth.service.js#L654) `process.env.NODE_ENV === 'development'`, [src/modules/logistics/logistics.service.js:843](Production/b2b-backend/src/modules/logistics/logistics.service.js#L843) `process.env.NODE_ENV !== 'test'`, [src/modules/user/user.service.js:97](Production/b2b-backend/src/modules/user/user.service.js#L97) `process.env.NODE_ENV !== 'test'`, [src/utils/destructiveGuard.js:13](Production/b2b-backend/src/utils/destructiveGuard.js#L13) `process.env.NODE_ENV === 'production'`, [src/utils/destructiveGuard.js:19](Production/b2b-backend/src/utils/destructiveGuard.js#L19) `process.env.NODE_ENV && process.env.NODE_ENV !== 'development'`, [src/utils/destructiveGuard.js:19](Production/b2b-backend/src/utils/destructiveGuard.js#L19) `process.env.NODE_ENV !== 'development'`, [src/utils/destructiveGuard.js:54](Production/b2b-backend/src/utils/destructiveGuard.js#L54) `process.env.NODE_ENV === 'test'`, [src/utils/destructiveGuard.js:83](Production/b2b-backend/src/utils/destructiveGuard.js#L83) `process.env.NODE_ENV &#124;&#124; 'unset'`, [src/utils/destructiveGuard.js:125](Production/b2b-backend/src/utils/destructiveGuard.js#L125) `process.env.NODE_ENV === 'test'`, [src/workers/index.js:343](Production/b2b-backend/src/workers/index.js#L343) `process.env.NODE_ENV === 'test'`, [tests/env.setup.js:5](Production/b2b-backend/tests/env.setup.js#L5), [tests/integration/infrastructure.test.js:209](Production/b2b-backend/tests/integration/infrastructure.test.js#L209), [tests/unit/destructiveGuard.test.js:19](Production/b2b-backend/tests/unit/destructiveGuard.test.js#L19), [tests/unit/destructiveGuard.test.js:26](Production/b2b-backend/tests/unit/destructiveGuard.test.js#L26) | [.env.example](Production/b2b-backend/.env.example) |
| `PATHS` | [scripts/load/v1-capacity-probe.mjs:18](Production/b2b-backend/scripts/load/v1-capacity-probe.mjs#L18) `process.env.PATHS &#124;&#124; '/health/live,/api/v1/auth/csrf-token'` |  |
| `PAYMENT_DISABLE_REDIS` | [src/modules/payment/payment.service.js:420](Production/b2b-backend/src/modules/payment/payment.service.js#L420) `process.env.PAYMENT_DISABLE_REDIS === 'true'` |  |
| `PAYMENT_REDIS_FIX_VERSION` | [server.js:35](Production/b2b-backend/server.js#L35) `process.env.PAYMENT_REDIS_FIX_VERSION &#124;&#124; 'unset'`, [src/config/redis.js:20](Production/b2b-backend/src/config/redis.js#L20) `process.env.PAYMENT_REDIS_FIX_VERSION === '1'` |  |
| `PORT` | [server.js:22](Production/b2b-backend/server.js#L22) `process.env.PORT &#124;&#124; 5000`, [src/config/env.js:67](Production/b2b-backend/src/config/env.js#L67) `process.env.PORT &#124;&#124; 5000` | [.env.example](Production/b2b-backend/.env.example) |
| `RAZORPAY_KEY_ID` | [src/config/env.js:82](Production/b2b-backend/src/config/env.js#L82), [src/config/razorpay.js:8](Production/b2b-backend/src/config/razorpay.js#L8) `process.env.RAZORPAY_KEY_ID &#124;&#124; env.RAZORPAY_KEY_ID`, [tests/env.setup.js:28](Production/b2b-backend/tests/env.setup.js#L28), [tests/env.setup.js:28](Production/b2b-backend/tests/env.setup.js#L28) `process.env.RAZORPAY_KEY_ID &#124;&#124; "<fixture text>"`, [tests/integration/refund.integration.test.js:14](Production/b2b-backend/tests/integration/refund.integration.test.js#L14), [tests/integration/refund.integration.test.js:14](Production/b2b-backend/tests/integration/refund.integration.test.js#L14) `process.env.RAZORPAY_KEY_ID &#124;&#124; "<fixture text>"` |  |
| `RAZORPAY_KEY_SECRET` | [src/config/env.js:83](Production/b2b-backend/src/config/env.js#L83), [src/config/razorpay.js:9](Production/b2b-backend/src/config/razorpay.js#L9) `process.env.RAZORPAY_KEY_SECRET &#124;&#124; env.RAZORPAY_KEY_SECRET`, [src/modules/payment/payment.gateway.js:107](Production/b2b-backend/src/modules/payment/payment.gateway.js#L107) `process.env.RAZORPAY_KEY_SECRET &#124;&#124; env.razorpay?.keySecret`, [tests/env.setup.js:29](Production/b2b-backend/tests/env.setup.js#L29), [tests/env.setup.js:29](Production/b2b-backend/tests/env.setup.js#L29) `process.env.RAZORPAY_KEY_SECRET &#124;&#124; "<fixture text>"`, [tests/integration/payment.integration.stable.test.js:24](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L24), [tests/integration/payment.integration.stable.test.js:24](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L24) `process.env.RAZORPAY_KEY_SECRET &#124;&#124; "<fixture text>"`, [tests/integration/payment.integration.stable.test.js:48](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L48) `process.env.RAZORPAY_KEY_SECRET &#124;&#124; "<fixture text>"`, [tests/integration/payment.integration.stable.test.js:173](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L173) `process.env.RAZORPAY_WEBHOOK_SECRET &#124;&#124; process.env.RAZORPAY_KEY_SECRET`, [tests/integration/payment.test.js:25](Production/b2b-backend/tests/integration/payment.test.js#L25), [tests/integration/payment.test.js:44](Production/b2b-backend/tests/integration/payment.test.js#L44), [tests/integration/refund.integration.test.js:15](Production/b2b-backend/tests/integration/refund.integration.test.js#L15), [tests/integration/refund.integration.test.js:15](Production/b2b-backend/tests/integration/refund.integration.test.js#L15) `process.env.RAZORPAY_KEY_SECRET &#124;&#124; "<fixture text>"` |  |
| `RAZORPAY_WEBHOOK_SECRET` | [src/config/env.js:84](Production/b2b-backend/src/config/env.js#L84), [src/modules/payment/payment.service.js:713](Production/b2b-backend/src/modules/payment/payment.service.js#L713), [tests/env.setup.js:30](Production/b2b-backend/tests/env.setup.js#L30), [tests/env.setup.js:31](Production/b2b-backend/tests/env.setup.js#L31) `process.env.RAZORPAY_WEBHOOK_SECRET &#124;&#124; "<fixture text>"`, [tests/integration/payment.integration.stable.test.js:25](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L25), [tests/integration/payment.integration.stable.test.js:25](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L25) `process.env.RAZORPAY_WEBHOOK_SECRET &#124;&#124; "<fixture text>"`, [tests/integration/payment.integration.stable.test.js:173](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L173) `process.env.RAZORPAY_WEBHOOK_SECRET &#124;&#124; process.env.RAZORPAY_KEY_SECRET`, [tests/integration/payment.webhook.idempotency.test.js:11](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js#L11), [tests/integration/payment.webhook.idempotency.test.js:71](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js#L71), [tests/integration/refund.integration.test.js:16](Production/b2b-backend/tests/integration/refund.integration.test.js#L16), [tests/integration/refund.integration.test.js:16](Production/b2b-backend/tests/integration/refund.integration.test.js#L16) `process.env.RAZORPAY_WEBHOOK_SECRET &#124;&#124; "<fixture text>"`, [tests/smoke/smoke.js:32](Production/b2b-backend/tests/smoke/smoke.js#L32) |  |
| `REDIS_DB` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `REDIS_HOST` | [src/config/env.js:77](Production/b2b-backend/src/config/env.js#L77) `process.env.REDIS_HOST &#124;&#124; '127.0.0.1'`, [src/config/env.js:176](Production/b2b-backend/src/config/env.js#L176), [src/config/env.js:196](Production/b2b-backend/src/config/env.js#L196), [src/config/loadEnv.js:38](Production/b2b-backend/src/config/loadEnv.js#L38), [src/config/loadEnv.js:38](Production/b2b-backend/src/config/loadEnv.js#L38) `process.env.REDIS_HOST &#124;&#124; '127.0.0.1'`, [tests/env.setup.js:18](Production/b2b-backend/tests/env.setup.js#L18), [tests/infrastructure/bullmq.queue.test.js:6](Production/b2b-backend/tests/infrastructure/bullmq.queue.test.js#L6) `process.env.REDIS_HOST &#124;&#124; 'localhost'`, [tests/integration/infrastructure.test.js:104](Production/b2b-backend/tests/integration/infrastructure.test.js#L104) `process.env.REDIS_HOST &#124;&#124; 'localhost'` | [.env.example](Production/b2b-backend/.env.example) |
| `REDIS_PASSWORD` | [src/config/env.js:79](Production/b2b-backend/src/config/env.js#L79), [src/config/loadEnv.js:40](Production/b2b-backend/src/config/loadEnv.js#L40), [tests/env.setup.js:20](Production/b2b-backend/tests/env.setup.js#L20) | [.env.example](Production/b2b-backend/.env.example) |
| `REDIS_PORT` | [src/config/env.js:78](Production/b2b-backend/src/config/env.js#L78) `process.env.REDIS_PORT &#124;&#124; 6379`, [src/config/loadEnv.js:39](Production/b2b-backend/src/config/loadEnv.js#L39), [src/config/loadEnv.js:39](Production/b2b-backend/src/config/loadEnv.js#L39) `process.env.REDIS_PORT &#124;&#124; '6379'`, [tests/env.setup.js:19](Production/b2b-backend/tests/env.setup.js#L19), [tests/infrastructure/bullmq.queue.test.js:7](Production/b2b-backend/tests/infrastructure/bullmq.queue.test.js#L7), [tests/integration/infrastructure.test.js:105](Production/b2b-backend/tests/integration/infrastructure.test.js#L105) | [.env.example](Production/b2b-backend/.env.example) |
| `REDIS_URL` | [src/config/env.js:76](Production/b2b-backend/src/config/env.js#L76), [src/config/env.js:176](Production/b2b-backend/src/config/env.js#L176), [src/config/env.js:196](Production/b2b-backend/src/config/env.js#L196), [src/config/loadEnv.js:37](Production/b2b-backend/src/config/loadEnv.js#L37), [src/controllers/health.controller.js:480](Production/b2b-backend/src/controllers/health.controller.js#L480) `process.env.REDIS_URL && process.env.REDIS_URL.includes("<fixture text>")`, [src/controllers/health.controller.js:480](Production/b2b-backend/src/controllers/health.controller.js#L480), [src/controllers/health.controller.js:480](Production/b2b-backend/src/controllers/health.controller.js#L480) `process.env.REDIS_URL ? "<fixture text>" : "<fixture text>"`, [src/controllers/health.controller.js:481](Production/b2b-backend/src/controllers/health.controller.js#L481) `process.env.REDIS_URL && String(process.env.REDIS_URL).startsWith("<fixture text>")`, [src/controllers/health.controller.js:481](Production/b2b-backend/src/controllers/health.controller.js#L481), [src/workers/index.js:361](Production/b2b-backend/src/workers/index.js#L361), [src/workers/index.js:362](Production/b2b-backend/src/workers/index.js#L362) `process.env.REDIS_URL ? "<fixture text>" : undefined`, [src/workers/index.js:363](Production/b2b-backend/src/workers/index.js#L363) `process.env.REDIS_URL && String(process.env.REDIS_URL).startsWith("<fixture text>")`, [src/workers/index.js:363](Production/b2b-backend/src/workers/index.js#L363), [tests/env.setup.js:17](Production/b2b-backend/tests/env.setup.js#L17) | [.env.example](Production/b2b-backend/.env.example) |
| `RENDER` | [src/utils/destructiveGuard.js:26](Production/b2b-backend/src/utils/destructiveGuard.js#L26) `process.env.RENDER === 'true'` |  |
| `RENDER_ENVIRONMENT` | [src/utils/destructiveGuard.js:28](Production/b2b-backend/src/utils/destructiveGuard.js#L28) `process.env.RENDER_ENVIRONMENT !== 'dev'`, [src/utils/destructiveGuard.js:29](Production/b2b-backend/src/utils/destructiveGuard.js#L29) `process.env.RENDER_ENVIRONMENT !== 'preview'` |  |
| `RENDER_SERVICE_ID` | [src/utils/destructiveGuard.js:26](Production/b2b-backend/src/utils/destructiveGuard.js#L26) `process.env.RENDER === 'true' &#124;&#124; process.env.RENDER_SERVICE_ID` |  |
| `REQUEST_LOG_SAMPLE_RATE` | [src/middlewares/correlation.middleware.js:18](Production/b2b-backend/src/middlewares/correlation.middleware.js#L18) |  |
| `S3_ACCESS_KEY_ID` | [src/services/s3.service.js:21](Production/b2b-backend/src/services/s3.service.js#L21) | [.env.example](Production/b2b-backend/.env.example) |
| `S3_BUCKET_NAME` | [src/services/s3.service.js:27](Production/b2b-backend/src/services/s3.service.js#L27) | [.env.example](Production/b2b-backend/.env.example) |
| `S3_CDN_URL` | [src/services/s3.service.js:28](Production/b2b-backend/src/services/s3.service.js#L28) |  |
| `S3_ENDPOINT` | [src/services/s3.service.js:19](Production/b2b-backend/src/services/s3.service.js#L19), [src/services/s3.service.js:214](Production/b2b-backend/src/services/s3.service.js#L214), [src/services/s3.service.js:215](Production/b2b-backend/src/services/s3.service.js#L215) |  |
| `S3_FORCE_PATH_STYLE` | [src/services/s3.service.js:24](Production/b2b-backend/src/services/s3.service.js#L24) `process.env.S3_FORCE_PATH_STYLE === 'true'` |  |
| `S3_REGION` | [src/services/s3.service.js:18](Production/b2b-backend/src/services/s3.service.js#L18) `process.env.S3_REGION &#124;&#124; 'us-east-1'`, [src/services/s3.service.js:219](Production/b2b-backend/src/services/s3.service.js#L219) | [.env.example](Production/b2b-backend/.env.example) |
| `S3_SECRET_ACCESS_KEY` | [src/services/s3.service.js:22](Production/b2b-backend/src/services/s3.service.js#L22) | [.env.example](Production/b2b-backend/.env.example) |
| `SECRET` | [src/services/encryption.service.js:10](Production/b2b-backend/src/services/encryption.service.js#L10) `process.env.SECRET &#124;&#124; process.env.ENCRYPTION_SECRET` |  |
| `SENTRY_DSN` | [src/config/sentry.js:7](Production/b2b-backend/src/config/sentry.js#L7), [src/config/sentry.js:14](Production/b2b-backend/src/config/sentry.js#L14), [src/config/sentry.js:88](Production/b2b-backend/src/config/sentry.js#L88), [src/config/sentry.js:97](Production/b2b-backend/src/config/sentry.js#L97) `process.env.SENTRY_DSN && user` | [.env.example](Production/b2b-backend/.env.example) |
| `SMOKE_AMOUNT` | [tests/smoke/smoke.js:40](Production/b2b-backend/tests/smoke/smoke.js#L40) `process.env.SMOKE_AMOUNT &#124;&#124; 100` |  |
| `SMOKE_BASE_URL` | [tests/smoke/smoke.js:7](Production/b2b-backend/tests/smoke/smoke.js#L7) `process.env.SMOKE_BASE_URL &#124;&#124; 'http://localhost:5000'` |  |
| `SMOKE_ORDER_ID` | [tests/smoke/smoke.js:38](Production/b2b-backend/tests/smoke/smoke.js#L38) `process.env.SMOKE_ORDER_ID &#124;&#124; 'smoke_order_1'` |  |
| `SMOKE_PAYMENT_ID` | [tests/smoke/smoke.js:39](Production/b2b-backend/tests/smoke/smoke.js#L39) `process.env.SMOKE_PAYMENT_ID &#124;&#124; 'smoke_pay_1'` |  |
| `SMOKE_WEBHOOK` | [tests/smoke/smoke.js:82](Production/b2b-backend/tests/smoke/smoke.js#L82) `process.env.SMOKE_WEBHOOK === "<fixture text>"` |  |
| `SMTP_HOST` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `SMTP_PASSWORD` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `SMTP_PORT` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `SMTP_USER` | Template declaration only or indirect resolution | [.env.example](Production/b2b-backend/.env.example) |
| `SUPER_ADMIN_EMAIL` | [src/bootstrap/superAdminBootstrap.js:38](Production/b2b-backend/src/bootstrap/superAdminBootstrap.js#L38) |  |
| `SUPER_ADMIN_MOBILE` | [src/bootstrap/superAdminBootstrap.js:39](Production/b2b-backend/src/bootstrap/superAdminBootstrap.js#L39) |  |
| `SUPER_ADMIN_NAME` | [src/bootstrap/superAdminBootstrap.js:37](Production/b2b-backend/src/bootstrap/superAdminBootstrap.js#L37) |  |
| `SUPER_ADMIN_PASSWORD` | [src/bootstrap/superAdminBootstrap.js:40](Production/b2b-backend/src/bootstrap/superAdminBootstrap.js#L40) |  |
| `SUPPRESS_TEST_LOGS` | [tests/setup.js:38](Production/b2b-backend/tests/setup.js#L38) `process.env.SUPPRESS_TEST_LOGS !== 'false'` |  |
| `USE_IN_MEMORY_MONGO` | [src/config/db.js:36](Production/b2b-backend/src/config/db.js#L36) `process.env.USE_IN_MEMORY_MONGO === 'true'`, [src/config/db.js:77](Production/b2b-backend/src/config/db.js#L77) `process.env.USE_IN_MEMORY_MONGO === 'true'`, [src/config/db.js:170](Production/b2b-backend/src/config/db.js#L170) `process.env.USE_IN_MEMORY_MONGO !== 'true'`, [src/config/env.js:29](Production/b2b-backend/src/config/env.js#L29) `process.env.USE_IN_MEMORY_MONGO === 'true'`, [src/config/env.js:73](Production/b2b-backend/src/config/env.js#L73) `process.env.USE_IN_MEMORY_MONGO === 'true'`, [src/config/environmentResolver.js:61](Production/b2b-backend/src/config/environmentResolver.js#L61) `process.env.USE_IN_MEMORY_MONGO === 'true'`, [src/utils/destructiveGuard.js:121](Production/b2b-backend/src/utils/destructiveGuard.js#L121) `process.env.USE_IN_MEMORY_MONGO === 'true'`, [tests/env.setup.js:10](Production/b2b-backend/tests/env.setup.js#L10) |  |
| `USE_S3_STORAGE` | [src/config/env.js:165](Production/b2b-backend/src/config/env.js#L165) `process.env.USE_S3_STORAGE === 'true'`, [src/services/s3.service.js:13](Production/b2b-backend/src/services/s3.service.js#L13) `process.env.USE_S3_STORAGE === 'true'` | [.env.example](Production/b2b-backend/.env.example) |
| `USE_SOCKET_REDIS_ADAPTER` | [src/config/env.js:176](Production/b2b-backend/src/config/env.js#L176) `process.env.USE_SOCKET_REDIS_ADAPTER === 'true'`, [src/config/socketAdapter.js:11](Production/b2b-backend/src/config/socketAdapter.js#L11) `process.env.USE_SOCKET_REDIS_ADAPTER !== 'true'` | [.env.example](Production/b2b-backend/.env.example) |
| `VITEST` | [src/utils/destructiveGuard.js:56](Production/b2b-backend/src/utils/destructiveGuard.js#L56) `process.env.VITEST === 'true'` |  |

### Scheduled work and worker files

#### src/jobs/analytics.job.js

- **Source** [src/jobs/analytics.job.js](Production/b2b-backend/src/jobs/analytics.job.js)

#### src/jobs/cleanup.job.js

- **Source** [src/jobs/cleanup.job.js](Production/b2b-backend/src/jobs/cleanup.job.js)
- **Exports** `cleanupLogs`
- **Entry signatures** `cleanupLogs()` (L1)

#### src/jobs/creditReminder.job.js

- **Source** [src/jobs/creditReminder.job.js](Production/b2b-backend/src/jobs/creditReminder.job.js)

#### src/jobs/cron.js

- **Source** [src/jobs/cron.js](Production/b2b-backend/src/jobs/cron.js)
- **Exports** `startCronJobs`, `stopCronJobs`
- **Entry signatures** `startCronJobs()` (L11), `stopCronJobs()` (L59)
- **Environment and activation** `NODE_ENV · process.env.NODE_ENV === 'test'` (L13), `ENABLE_CRON · process.env.ENABLE_CRON === 'false'` (L18), `ENABLE_CRON · process.env.ENABLE_CRON !== 'true'` (L24), `NODE_ENV · process.env.NODE_ENV !== 'production'` (L24)
- **Branches** `process.env.NODE_ENV === 'test'` (L13), `process.env.ENABLE_CRON === 'false'` (L18), `process.env.ENABLE_CRON !== 'true' && process.env.NODE_ENV !== 'production'` (L24), `result.deleted > 0` (L47)

#### src/jobs/inventorySync.job.js

- **Source** [src/jobs/inventorySync.job.js](Production/b2b-backend/src/jobs/inventorySync.job.js)
- **Exports** `syncInventory`
- **Entry signatures** `syncInventory()` (L1)

#### src/jobs/notification.job.js

- **Source** [src/jobs/notification.job.js](Production/b2b-backend/src/jobs/notification.job.js)
- **Exports** `default notificationWorker`
- **Branches** `email` (L16), `phone` (L24)
- **Test links** [tests/integration/notification.worker.test.js](Production/b2b-backend/tests/integration/notification.worker.test.js)

#### src/jobs/orderCleanup.job.js

- **Source** [src/jobs/orderCleanup.job.js](Production/b2b-backend/src/jobs/orderCleanup.job.js)

#### src/jobs/paymentReconcile.job.js

- **Source** [src/jobs/paymentReconcile.job.js](Production/b2b-backend/src/jobs/paymentReconcile.job.js)
- **Exports** `reconcilePayments`
- **Entry signatures** `reconcilePayments()` (L9)
- **Consumers and registrations** [src/jobs/cron.js](Production/b2b-backend/src/jobs/cron.js)
- **Operations** `Payment.find({ status: { $in: ['PENDING', 'INITIATED'] }, createdAt: { $lt: fifteenMinutesAgo } })` (L17), `payment.save()` (L40), `Order.findById(payment.orderId)` (L43), `order.save()` (L52)
- **Branches** `stuckPayments.length === 0` (L22), `order && order.paymentStatus !== 'PAID'` (L44)

#### src/queues/audit.queue.js

- **Source** [src/queues/audit.queue.js](Production/b2b-backend/src/queues/audit.queue.js)
- **Exports** `auditQueue`
- **Operations** `createQueue('auditQueue')` (L3)

#### src/queues/email.queue.js

- **Source** [src/queues/email.queue.js](Production/b2b-backend/src/queues/email.queue.js)

#### src/queues/inventory.queue.js

- **Source** [src/queues/inventory.queue.js](Production/b2b-backend/src/queues/inventory.queue.js)
- **Exports** `inventoryQueue`
- **Operations** `createQueue('inventoryQueue')` (L3)
- **Test links** [tests/integration/inventory.concurrency.stress.test.js](Production/b2b-backend/tests/integration/inventory.concurrency.stress.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js)

#### src/queues/notification.queue.js

- **Source** [src/queues/notification.queue.js](Production/b2b-backend/src/queues/notification.queue.js)
- **Exports** `notificationQueue`
- **Consumers and registrations** [src/modules/notification/notification.service.js](Production/b2b-backend/src/modules/notification/notification.service.js)
- **Test links** [tests/integration/notification.worker.test.js](Production/b2b-backend/tests/integration/notification.worker.test.js)

#### src/queues/payment.queue.js

- **Source** [src/queues/payment.queue.js](Production/b2b-backend/src/queues/payment.queue.js)
- **Test links** [tests/integration/payment.integration.stable.test.js](Production/b2b-backend/tests/integration/payment.integration.stable.test.js), [tests/integration/payment.test.js](Production/b2b-backend/tests/integration/payment.test.js), [tests/integration/payment.webhook.idempotency.test.js](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js)

#### src/queues/webhook.queue.js

- **Source** [src/queues/webhook.queue.js](Production/b2b-backend/src/queues/webhook.queue.js)
- **Exports** `webhookQueue`
- **Operations** `createQueue('webhookQueue')` (L3)

#### src/workers/index.js

- **Source** [src/workers/index.js](Production/b2b-backend/src/workers/index.js)
- **Exports** `startWorkers`, `shutdownWorkers`, `getWorkers`, `workers`
- **Entry signatures** `getRedisConnection()` (L16), `createWorkers()` (L22), `backoffStrategy(attemptsMade)` (L55), `backoffStrategy(attemptsMade)` (L89), `backoffStrategy(attemptsMade)` (L135), `backoffStrategy(attemptsMade)` (L183), `startWorkers()` (L341), `shutdownWorkers()` (L377), `getWorkers()` (L416)
- **Environment and activation** `NODE_ENV · process.env.NODE_ENV === 'test'` (L343), `ENABLE_QUEUE · process.env.ENABLE_QUEUE === 'false'` (L348), `ENABLE_WORKERS · process.env.ENABLE_WORKERS === 'false'` (L348), `REDIS_URL` (L361), `REDIS_URL · process.env.REDIS_URL ? "<fixture text>" : undefined` (L362), `REDIS_URL · process.env.REDIS_URL && String(process.env.REDIS_URL).startsWith("<fixture text>")` (L363), `REDIS_URL` (L363)
- **Consumers and registrations** [src/controllers/health.controller.js](Production/b2b-backend/src/controllers/health.controller.js)
- **Operations** `global.io.to(userId).emit('notification', { type, title, message, timestamp: new Date() })` (L75)
- **Branches** `workersInitialized` (L23), `global.io && !skipRealtime` (L74), `!response.ok` (L164), `['payment', 'webhook'].includes(worker.name)` (L294), `job.attemptsMade > 1` (L320), `process.env.NODE_ENV === 'test'` (L343), `process.env.ENABLE_QUEUE === 'false' &#124;&#124; process.env.ENABLE_WORKERS === 'false'` (L348), `workersInitialized` (L353), `workers.length === 0` (L378)

#### src/workers/postOrder.worker.js

- **Source** [src/workers/postOrder.worker.js](Production/b2b-backend/src/workers/postOrder.worker.js)
- **Exports** `postOrderWorker`
- **Operations** `Warehouse.find()` (L32), `Order.findById(orderId)` (L34), `Order.findByIdAndUpdate(orderId, { shipmentId: shipment._id })` (L37), `Order.findById(orderId)` (L51)
- **Branches** `warehouses.length > 0` (L33), `order` (L35), `order` (L52)

#### src/workers/postPayment.worker.js

- **Source** [src/workers/postPayment.worker.js](Production/b2b-backend/src/workers/postPayment.worker.js)
- **Exports** `postPaymentWorker`

### Explicit TODO and placeholder markers

- [src/config/payment.config.js:3](Production/b2b-backend/src/config/payment.config.js#L3) · TODO: Later these values should be manageable by Admin via settings.
- [src/modules/pricing/pricing.repository.js:2](Production/b2b-backend/src/modules/pricing/pricing.repository.js#L2) · 🔥 Placeholder (can connect DB later)
- [src/routes/v2.routes.js:15](Production/b2b-backend/src/routes/v2.routes.js#L15) · 🔥 Placeholder for future upgrades
- [src/services/fileValidation.service.js:296](Production/b2b-backend/src/services/fileValidation.service.js#L296) · This is a placeholder - implement with actual ClamAV client in production
- [src/services/fileValidation.service.js:299](Production/b2b-backend/src/services/fileValidation.service.js#L299) · TODO: Implement ClamAV scanning in production
- [src/services/paymentService.js:8](Production/b2b-backend/src/services/paymentService.js#L8) · TODO: Future Razorpay integration will use:
- [src/workers/index.js:41](Production/b2b-backend/src/workers/index.js#L41) · TODO: Implement actual email sending (SendGrid, AWS SES, etc.)
- [src/workers/index.js:222](Production/b2b-backend/src/workers/index.js#L222) · TODO: Implement image processing (resize, compress, format conversion)
- [src/workers/index.js:293](Production/b2b-backend/src/workers/index.js#L293) · TODO: Send alert for critical failed jobs (payment, webhook)

### Backend commit ledger

```text
fc3f48ed 2026-06-11 refactor: separate production and reference codebases
298be518 2026-06-11 chore: production architecture freeze before integration
72933043 2026-06-12 Restructured
1c028c47 2026-06-12 Stop tracking environment files
a930143f 2026-06-12 Add environment files to gitignore
ab017195 2026-06-12 added test cases
3edbd095 2026-06-12 Added test cases and SSO
4c4f3879 2026-06-13 bank transfer method integrated
deca2f06 2026-06-13 Improved backend
6f0cfee3 2026-06-13 Frontend improved
06c5f90a 2026-06-13 Final audit
452fbc37 2026-06-13 final changes before first deployment
850b3b19 2026-06-14 db corrections
92fbe7d9 2026-06-16 fixed ui changes
bb5df485 2026-06-16 test: add high-value integration tests and convert sanitizer manual tests to Jest; remove unused auth backups
5ac29358 2026-06-20 fixed db issues
0b275be7 2026-06-20 feat: enforce production database safety guards
3df24df6 2026-06-20 cleared place order issue
0ad49de5 2026-06-23 eye option introduced and login strictness removed
7afb07d0 2026-06-23 integrated razor pay
bfef1dc6 2026-06-24 modified several ui issues
fef2c058 2026-06-24 fixed razorpay issues
bbb1b5b2 2026-06-25 payment deployment issue cleared
f84b5a50 2026-06-25 worked on razorpay
c633ad1b 2026-06-25 cleared dual redis issues
02c5efa5 2026-06-25 Failed to load Razorpay checkout script issue cleared
c6af080f 2026-06-25 some more fixes
d35edbd3 2026-06-26 worked on backend test cases
99049b37 2026-07-05 Testing groundwork done
a76885f8 2026-07-05 feat(environment): implement enterprise environment safety architecture
f88a3055 2026-07-05 worked on data migration base
fef46d31 2026-07-06 feat(testing): complete enterprise Playwright framework and QA testing foundation
9e8ee4f7 2026-07-07 feat: establish enterprise QA environment and deterministic database seeding
a922b6b7 2026-07-13 worked on testing for auth,cart,products
6f16ec63 2026-07-13 migration of production database done
8ea2bef5 2026-07-26 improvements added
a2c73958 2026-07-27 implemented several changes
da9f5bb7 2026-07-27 implemeted several changes in site
cd705f29 2026-07-30 upto admin module , webiste is completly tested
81ebb00c 2026-08-01 Merge branch 'develop' into feature/secondtesting
f3841019 2026-08-09 v1.1 changes done
0ff6ca4c 2026-08-09 merge v1.1 into develop
de0ce348 2026-08-14 discount and add to cart implemented
a3c33ec8 2026-08-17 supplier dashboard phase 3 completed
451ad5bd 2026-08-17 Merge pull request #54 from Rohith-Kumar-Dodla/feature/supplier
ba412c5d 2026-08-17 supplier feature added succesfully
6774f66e 2026-08-17 Merge pull request #56 from Rohith-Kumar-Dodla/feature/supplier
a8a38271 2026-08-17 supplier page implemented and production ready
d23e80da 2026-08-17 resolve supplier branch merge conflicts
cba9b0b2 2026-09-16 deployment changes
bb2f5bfe 2026-09-25 feat"admin v2 and delivery v2 finished"
567ae29b 2026-09-26 feat" customer and super admin v2 done"
f9caa350 2026-09-26 feat " supplier v2 done with minimal changes required"
ba10c6ec 2026-09-26 feat " supplier v2 done with minimal changes required"
0e359225 2026-09-27 feat "small ui changes fixed"
34a71fae 2026-09-27 feat "small ui changes fixed"
f54e4a25 2026-09-30 feat"final v2 changes before deployment done, some more chnages remaning"
cc8c8828 2026-10-02 feat " some more changes add before v2 launch
```

### Local refs and branch alignment

```text
backup/feature-supplier-before-merge a8a38271 2026-08-17
develop 8b6e115c 2026-08-17
feature/changes 92d2c88b 2026-07-13
feature/discount de0ce348 2026-08-14
feature/improvements 18f24b54 2026-07-27
feature/new-changes bfef1dc6 2026-06-24
feature/playwright a922b6b7 2026-07-13
feature/razorpay fef46d31 2026-07-06
feature/secondtesting 81ebb00c 2026-08-01
feature/supplier d23e80da 2026-08-17
feature/testing bbb1b5b2 2026-06-25
feature/tests ad492d5c 2026-07-06
feature/v1.1changes c9170c90 2026-08-09
main cba9b0b2 2026-09-16
v2-main f890b0a9 2026-09-24
v2/admin bb2f5bfe 2026-09-25
v2/supplier cc8c8828 2026-10-02
v2/vendor 567ae29b 2026-09-26
origin fb707dd2 2026-09-30
origin/backup/feature-supplier-before-merge a8a38271 2026-08-17
origin/develop ab49c60d 2026-09-30
origin/feature/changes 92d2c88b 2026-07-13
origin/feature/corrections 850b3b19 2026-06-14
origin/feature/discount de0ce348 2026-08-14
origin/feature/fixes 3df24df6 2026-06-20
origin/feature/frontend 793bb740 2026-06-13
origin/feature/improvements 18f24b54 2026-07-27
origin/feature/new-changes bfef1dc6 2026-06-24
origin/feature/payment deca2f06 2026-06-13
origin/feature/playwright a922b6b7 2026-07-13
origin/feature/razorpay 01a92fca 2026-07-13
origin/feature/secondtesting 81ebb00c 2026-08-01
origin/feature/supplier d23e80da 2026-08-17
origin/feature/testing bbb1b5b2 2026-06-25
origin/feature/tests ad492d5c 2026-07-06
origin/feature/v1.1changes c9170c90 2026-08-09
origin/main fb707dd2 2026-09-30
origin/restructure 72933043 2026-06-12
origin/v2-main f890b0a9 2026-09-24
origin/v2/admin bb2f5bfe 2026-09-25
origin/v2/supplier cc8c8828 2026-10-02
origin/v2/vendor 567ae29b 2026-09-26
```

### Historical reports and selected references

- [ADMIN_DELIVERY_V2_FINAL_LOCK_CERTIFICATION.md](ADMIN_DELIVERY_V2_FINAL_LOCK_CERTIFICATION.md)
- [BACKEND_DOCUMENTATION.md](BACKEND_DOCUMENTATION.md)
- [Production/AUTH_VALIDATION_RESTORE.md](Production/AUTH_VALIDATION_RESTORE.md)
- [Production/DATABASE_MIGRATION_GUIDE.md](Production/DATABASE_MIGRATION_GUIDE.md)
- [Production/ME/tests/docs/TEST_EXECUTION_GUIDE.md](Production/ME/tests/docs/TEST_EXECUTION_GUIDE.md)
- [Production/TESTING_CERTIFICATION_DOCUMENTATION.md](Production/TESTING_CERTIFICATION_DOCUMENTATION.md)
- [Production/TEST_EXECUTION_SUMMARY.md](Production/TEST_EXECUTION_SUMMARY.md)
- [BACKEND_DOCUMENTATION.md](Production/b2b-backend/BACKEND_DOCUMENTATION.md)
- [TESTING_AUDIT.md](Production/b2b-backend/TESTING_AUDIT.md)
- [code-guide/api-patterns.md](Production/b2b-backend/code-guide/api-patterns.md)
- [code-guide/architecture.md](Production/b2b-backend/code-guide/architecture.md)
- [code-guide/authentication-flow.md](Production/b2b-backend/code-guide/authentication-flow.md)
- [code-guide/backend-flow.md](Production/b2b-backend/code-guide/backend-flow.md)
- [code-guide/concurrency-handling.md](Production/b2b-backend/code-guide/concurrency-handling.md)
- [code-guide/deployment-guide.md](Production/b2b-backend/code-guide/deployment-guide.md)
- [code-guide/error-handling.md](Production/b2b-backend/code-guide/error-handling.md)
- [code-guide/folder-structure.md](Production/b2b-backend/code-guide/folder-structure.md)
- [code-guide/inventory-system.md](Production/b2b-backend/code-guide/inventory-system.md)
- [code-guide/monitoring-healthchecks.md](Production/b2b-backend/code-guide/monitoring-healthchecks.md)
- [code-guide/payment-system.md](Production/b2b-backend/code-guide/payment-system.md)
- [code-guide/payment-testing-examples.md](Production/b2b-backend/code-guide/payment-testing-examples.md)
- [code-guide/queue-workers.md](Production/b2b-backend/code-guide/queue-workers.md)
- [code-guide/redis-caching.md](Production/b2b-backend/code-guide/redis-caching.md)
- [code-guide/security-hardening.md](Production/b2b-backend/code-guide/security-hardening.md)
- [code-guide/testing-guide.md](Production/b2b-backend/code-guide/testing-guide.md)
- [docs/migration/CHECKLIST.md](Production/b2b-backend/docs/migration/CHECKLIST.md)
- [docs/migration/README.md](Production/b2b-backend/docs/migration/README.md)
- [SUPPLIER_PROCUREMENT_WAREHOUSE_DELIVERY_IMPLEMENTATION_REPORT.md](SUPPLIER_PROCUREMENT_WAREHOUSE_DELIVERY_IMPLEMENTATION_REPORT.md)
- [TESTING_CERTIFICATION_DOCUMENTATION.md](TESTING_CERTIFICATION_DOCUMENTATION.md)

### Realtime event references

The table links exact source emission, subscription or room registration expressions. Static extraction retains names and call sites; live actor permissions and deployment fanout require environment evidence.

| File | Source expression |
| --- | --- |
| [server.js:82](Production/b2b-backend/server.js#L82) | `io.use((socket, next) => { try { const token = socket.handshake.auth?.token &#124;&#124; socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, ''); if (!token) return next(new Error('Authentication required')); const decoded = jwt.verify(token, process.env.JWT_SECRET); if (!decoded?.id) return next(new Error('Invalid authentication token')); socket.data.userId = String(decoded.id); socket.join(soc …` |
| [server.js:89](Production/b2b-backend/server.js#L89) | `socket.join(socket.data.userId)` |
| [server.js:96](Production/b2b-backend/server.js#L96) | `io.on('connection', (socket) => { logger.info(ˋNew socket connection: ${socket.id}ˋ); // 🔥 Join personal room for targeted events socket.on('join', (userId) => { if (userId && String(userId) === socket.data.userId) { socket.join(socket.data.userId); logger.info(ˋ👤 User ${userId} joined room ${userId}ˋ); } }); socket.on('disconnect', () => { logger.info(ˋSocket disconnected: ${socket.id}ˋ); }); } …` |
| [server.js:100](Production/b2b-backend/server.js#L100) | `socket.on('join', (userId) => { if (userId && String(userId) === socket.data.userId) { socket.join(socket.data.userId); logger.info(ˋ👤 User ${userId} joined room ${userId}ˋ); } })` |
| [server.js:102](Production/b2b-backend/server.js#L102) | `socket.join(socket.data.userId)` |
| [server.js:107](Production/b2b-backend/server.js#L107) | `socket.on('disconnect', () => { logger.info(ˋSocket disconnected: ${socket.id}ˋ); })` |
| [src/modules/logistics/logistics.controller.js:110](Production/b2b-backend/src/modules/logistics/logistics.controller.js#L110) | `io.emit('locationUpdate', { deliveryId: req.params.id, location: { lat, lng } })` |
| [src/modules/logistics/logistics.service.js:146](Production/b2b-backend/src/modules/logistics/logistics.service.js#L146) | `global.io.emit('delivery:statusUpdated', { shipmentId: shipment._id, orderId: resolveOrderId(shipment.orderId), previousStatus, logisticsStatus: shipment.status, deliveryPartnerId: shipment.deliveryPartnerId?._id &#124;&#124; shipment.deliveryPartnerId &#124;&#124; null, currentOfferId: shipment.currentOfferId?._id &#124;&#124; shipment.currentOfferId &#124;&#124; null, currentOfferVersion: shipment.currentOfferVersion &#124;&#124; 0, })` |
| [src/modules/logistics/logistics.service.js:268](Production/b2b-backend/src/modules/logistics/logistics.service.js#L268) | `global.io.emit('delivery:assigned', { orderId: order._id, deliveryPartnerId: chosenPartner._id, shipmentId: shipment._id, logisticsStatus: DELIVERY_STATUS.ASSIGNED, })` |
| [src/modules/logistics/logistics.service.js:450](Production/b2b-backend/src/modules/logistics/logistics.service.js#L450) | `global.io.emit('order:paymentCollected', { orderId: order._id, shipmentId: shipment._id, paymentStatus: order.paymentStatus, collectionMode: order.collectionMode, paymentCollectedAt: order.paymentCollectedAt, })` |
| [src/modules/logistics/logistics.service.js:457](Production/b2b-backend/src/modules/logistics/logistics.service.js#L457) | `global.io.emit('order:statusUpdated', { orderId: order._id, status: order.status, paymentStatus: order.paymentStatus, collectionMode: order.collectionMode, statusHistory: order.statusHistory, })` |
| [src/modules/logistics/logistics.service.js:609](Production/b2b-backend/src/modules/logistics/logistics.service.js#L609) | `global.io.emit('delivery:assignmentRejected', { shipmentId: populated._id, orderId: resolveOrderId(populated.orderId), logisticsStatus: DELIVERY_STATUS.REJECTED, rejectedBy: userId, })` |
| [src/modules/logistics/logistics.service.js:822](Production/b2b-backend/src/modules/logistics/logistics.service.js#L822) | `global.io.to(ˋuser:${String(userId)}ˋ)` |
| [src/modules/logistics/logistics.service.js:823](Production/b2b-backend/src/modules/logistics/logistics.service.js#L823) | `global.io.emit(event, { userId, ...data })` |
| [src/modules/order/orderStatusSync.js:93](Production/b2b-backend/src/modules/order/orderStatusSync.js#L93) | `global.io.emit('order:statusUpdated', payload)` |
| [src/modules/order/orderStatusSync.js:94](Production/b2b-backend/src/modules/order/orderStatusSync.js#L94) | `global.io.emit('delivery:statusUpdated', { ...payload, shipmentId: meta.shipmentId &#124;&#124; null, orderStatus: order.status, logisticsStatus: meta.logisticsStatus &#124;&#124; null, })` |
| [src/modules/order/orderStatusSync.js:159](Production/b2b-backend/src/modules/order/orderStatusSync.js#L159) | `emitOrderStatusUpdate(order, previousStatus, { logisticsStatus, shipmentId, deliveryPartnerId: actor.id &#124;&#124; actor._id, })` |
| [src/modules/payment-proof/paymentProof.service.js:276](Production/b2b-backend/src/modules/payment-proof/paymentProof.service.js#L276) | `global.io.emit('payment:bank-transfer:approved', { orderId: order._id, userId: order.userId, proofId: proof._id, })` |
| [src/modules/payment-proof/paymentProof.service.js:337](Production/b2b-backend/src/modules/payment-proof/paymentProof.service.js#L337) | `global.io.emit('payment:bank-transfer:rejected', { orderId: order._id, userId: order.userId, proofId: proof._id, reason: reason.trim(), })` |
| [src/modules/payment/payment.service.js:219](Production/b2b-backend/src/modules/payment/payment.service.js#L219) | `global.io.emit('payment:success', { orderId: order._id, userId: order.userId, amount: order.totalAmount, method: 'HYBRID' })` |
| [src/modules/payment/payment.service.js:607](Production/b2b-backend/src/modules/payment/payment.service.js#L607) | `global.io.emit('payment:success', { orderId: orderToUpdate._id, userId: orderToUpdate.userId, amount: orderToUpdate.totalAmount, method: payment.paymentMethod })` |
| [src/modules/payment/payment.service.js:886](Production/b2b-backend/src/modules/payment/payment.service.js#L886) | `global.io.emit('payment:success', { orderId: order._id, userId: order.userId, amount: order.totalAmount, method: 'ONLINE' })` |
| [src/modules/support/support.service.js:20](Production/b2b-backend/src/modules/support/support.service.js#L20) | `global.io.emit(event, payload)` |
| [src/modules/support/support.service.js:22](Production/b2b-backend/src/modules/support/support.service.js#L22) | `global.io.to(String(ticket.userId._id &#124;&#124; ticket.userId))` |
| [src/workers/index.js:75](Production/b2b-backend/src/workers/index.js#L75) | `global.io.to(userId)` |

### Required, optional and dynamically keyed settings

| Group | Requiredness and target use |
| --- | --- |
| Signing | `JWT_SECRET` and `JWT_REFRESH_SECRET` are mandatory. Production validator requires at least 64 characters per secret. |
| MongoDB | `MONGO_URI_DIRECT` or `MONGO_URI` except explicit permitted in-memory mode. Direct URI takes precedence. If both are supplied and parse to different databases, startup validation rejects them. `APP_DATABASE_NAME` informs expected app DB. Environment allowlist and actual connected DB guard are separate checks. |
| Redis | Required by startup validation when `ENABLE_QUEUE` or `ENABLE_WORKERS` is true through `REDIS_URL` or explicit `REDIS_HOST`. Socket.IO Redis adapter has its own opt-in and same host/URL check. |
| Razorpay | Optional group at environment validation. Once any of `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` is configured, group validation expects all three. Active online checkout depends on the intended provider configuration. |
| Cloudinary | Group check for `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. Include them together for that adapter. |
| S3 | Storage opt-in via `USE_S3_STORAGE`. Group uses `S3_REGION`, `S3_BUCKET_NAME`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`. S3 validation happens only when flag is true. |
| Delivery suggestion | `DELIVERY_AMOUNT_BASE_INR` default 40, `DELIVERY_AMOUNT_PER_KM_INR` default 12, and `DELIVERY_AMOUNT_MIN_INR` default 40. Computed key lookup in the suggestion utility. Current offer validates the operator-entered amount independently. |
| Geocoding | `GEOCODING_PROVIDER_URL`, `GEOCODING_TIMEOUT_MS` and `GEOCODING_USER_AGENT` configure HTTP lookup. Source defaults to Nominatim, 8,000 ms per attempt with a 1,000 ms minimum, and a project client identifier. |
| Test runner | `NODE_ENV=test` plus test setup flags. `MONGOMS_SYSTEM_BINARY` selects a local isolated Mongo binary for the audit. `MONGOMS_RUNTIME_DOWNLOAD=false` disables binary downloads. These two options belong to MongoDB Memory Server rather than app config. |

[Startup validation](Production/b2b-backend/src/config/env.js), [delivery amount](Production/b2b-backend/src/modules/logistics/deliveryAmount.service.js), [geocoding](Production/b2b-backend/src/services/geocoding.service.js), [Jest environment](Production/b2b-backend/tests/env.setup.js).



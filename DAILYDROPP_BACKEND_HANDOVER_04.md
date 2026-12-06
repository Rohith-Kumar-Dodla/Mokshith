# DailyDropp backend handover, part 4

## Backend tests, fixtures and observed execution

Case declarations are indexed independently of Jest selection and expansion. Literal fixture inputs in excerpts are masked. Source locators retain exact assertions and setup. Current and historical result rows identify their provenance separately.

[Master handover](DAILYDROPP_BACKEND_HANDOVER.md)

### tests/infrastructure/bullmq.queue.test.js

- **Source** [tests/infrastructure/bullmq.queue.test.js:1](Production/b2b-backend/tests/infrastructure/bullmq.queue.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `bullmq` (`Queue`, `Worker`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`cleanupQueuesAndWorkers`)
- **Suite and modifiers** `BullMQ (requires real Redis) · describe` (L10)
- **Setup, teardown and mocks** `beforeEach` (L14), `afterEach` (L18), `setTimeout` (L52)
- **Current file outcome** No file match in the isolated execution artifact.
- **Historical artifact file outcome** No matching file in historical JSON.

#### should create queue successfully

- **Declaration** [tests/infrastructure/bullmq.queue.test.js:29](Production/b2b-backend/tests/infrastructure/bullmq.queue.test.js#L29) `BullMQ (requires real Redis)`, `it`
- **Current case outcome** No matched title in the current artifact.
- **Expected assertions** `expect(testQueue).toBeDefined()` (L30), `expect(testQueue)` (L30), `expect(testQueue.name).toContain("<fixture text>")` (L31), `expect(testQueue.name)` (L31)

#### should add job to queue

- **Declaration** [tests/infrastructure/bullmq.queue.test.js:34](Production/b2b-backend/tests/infrastructure/bullmq.queue.test.js#L34) `BullMQ (requires real Redis)`, `it`
- **Current case outcome** No matched title in the current artifact.
- **Actions and fixture inputs** `testQueue.add` (L35)
- **Expected assertions** `expect(job.id).toBeDefined()` (L36), `expect(job.id)` (L36), `expect(job.data).toEqual({ data: "<fixture text>" })` (L37), `expect(job.data)` (L37)

#### should process job with worker

- **Declaration** [tests/infrastructure/bullmq.queue.test.js:40](Production/b2b-backend/tests/infrastructure/bullmq.queue.test.js#L40) `BullMQ (requires real Redis)`, `it`
- **Current case outcome** No matched title in the current artifact.
- **Actions and fixture inputs** `testQueue.add` (L51), `setTimeout` (L52)
- **Expected assertions** `expect(processed).toBe(true)` (L53), `expect(processed)` (L53)

### tests/integration/auth.integration.test.js

- **Source** [tests/integration/auth.integration.test.js:1](Production/b2b-backend/tests/integration/auth.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [src/models/RefreshToken.model.js](Production/b2b-backend/src/models/RefreshToken.model.js) (`default as RefreshToken`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `generateTestUser`, `generateTestRegisterPayload`, `mockRequest`, `mockResponse`, `mockNext`, `verifyTokenStructure`, `assertErrorResponse`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`authenticatedHeaders`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedActiveUser`), [src/modules/auth/auth.service.js](Production/b2b-backend/src/modules/auth/auth.service.js) (`* as authService`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/constants/userStatus.js](Production/b2b-backend/src/constants/userStatus.js) (`USER_STATUS`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Authentication Module - Comprehensive Tests · describe` (L26), `POST /api/v1/auth/register - User Registration · describe` (L36), `POST /api/v1/auth/login - User Login · describe` (L269), `POST /api/v1/auth/refresh-token - Token Refresh · describe` (L459), `POST /api/v1/auth/logout - User Logout · describe` (L599), `POST /api/v1/auth/change-password - Password Change · describe` (L642), `Security & Edge Cases · describe` (L779)
- **Setup, teardown and mocks** `beforeEach` (L27), `afterEach` (L32), `beforeEach` (L273), `beforeEach` (L463), `beforeEach` (L603), `beforeEach` (L657)
- **Current file outcome** passed · 50 result cases
- **Historical artifact file outcome** failed · 48 result cases

#### should register a new user with valid data

- **Declaration** [tests/integration/auth.integration.test.js:37](Production/b2b-backend/tests/integration/auth.integration.test.js#L37) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L38), `send` (L43), `request.post · request .post("<fixture text>")` (L43)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(201)` (L43), `expect(response.body.success).toBe(true)` (L48), `expect(response.body.success)` (L48), `expect(response.body.data).toHaveProperty("<fixture text>")` (L49), `expect(response.body.data)` (L49), `expect(response.body.data).toHaveProperty("<fixture text>")` (L50), `expect(response.body.data)` (L50), `expect(response.body.data).not.toHaveProperty("<fixture text>")` (L51), `expect(response.body.data)` (L51), `expect(response.body.data).not.toHaveProperty("<fixture text>")` (L52), `expect(response.body.data)` (L52), `expect(response.body.data.user.email).toBe(userData.email)` (L53), `expect(response.body.data.user.email)` (L53), `expect(response.body.data.user.password).toBeUndefined()` (L54), `expect(response.body.data.user.password)` (L54), `expect(response.body.data.user.status).toBe(USER_STATUS.PENDING)` (L55), `expect(response.body.data.user.status)` (L55)

#### should hash password before storing

- **Declaration** [tests/integration/auth.integration.test.js:58](Production/b2b-backend/tests/integration/auth.integration.test.js#L58) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L59), `send` (L63), `request.post · request.post("<fixture text>")` (L63), `select` (L65), `User.findOne · User.findOne({ email: userData.email })` (L65)
- **Expected assertions** `request.post("<fixture text>").send(userData).expect(201)` (L63), `expect(user.password).not.toBe(userData.password)` (L66), `expect(user.password)` (L66), `expect(user.password).toMatch("<fixture text>")` (L67), `expect(user.password)` (L67)

#### should reject weak passwords

- **Declaration** [tests/integration/auth.integration.test.js:70](Production/b2b-backend/tests/integration/auth.integration.test.js#L70) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L71), `send` (L75), `request.post · request .post("<fixture text>")` (L75)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(400)` (L75), `expect(response.body.success).toBe(false)` (L80), `expect(response.body.success)` (L80), `expect(response.body.message).toMatch("<fixture text>")` (L81), `expect(response.body.message)` (L81)

#### should reject duplicate email

- **Declaration** [tests/integration/auth.integration.test.js:84](Production/b2b-backend/tests/integration/auth.integration.test.js#L84) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L85), `send` (L90), `request.post · request.post("<fixture text>")` (L90), `send` (L93), `request.post · request .post("<fixture text>")` (L93)
- **Expected assertions** `request.post("<fixture text>").send(userData).expect(201)` (L90), `request .post("<fixture text>") .send(userData) .expect(400)` (L93), `expect(response.body.success).toBe(false)` (L98), `expect(response.body.success)` (L98), `expect(response.body.message).toContain("<fixture text>")` (L99), `expect(response.body.message)` (L99)

#### should reject duplicate mobile number

- **Declaration** [tests/integration/auth.integration.test.js:102](Production/b2b-backend/tests/integration/auth.integration.test.js#L102) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L106), `request.post · request .post("<fixture text>")` (L106), `generateTestRegisterPayload` (L108), `send` (L112), `request.post · request .post("<fixture text>")` (L112), `generateTestRegisterPayload` (L114)
- **Expected assertions** `request .post("<fixture text>") .send(generateTestRegisterPayload({ mobile, email: "<fixture text>" })) .expect(201)` (L106), `request .post("<fixture text>") .send(generateTestRegisterPayload({ mobile, email: "<fixture text>" })) .expect(400)` (L112), `expect(response.body.message).toContain("<fixture text>")` (L117), `expect(response.body.message)` (L117)

#### should validate email format

- **Declaration** [tests/integration/auth.integration.test.js:120](Production/b2b-backend/tests/integration/auth.integration.test.js#L120) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L121), `send` (L125), `request.post · request .post("<fixture text>")` (L125)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(400)` (L125), `expect(response.body.message).toContain("<fixture text>")` (L130), `expect(response.body.message)` (L130)

#### should reject invalid mobile format during registration

- **Declaration** [tests/integration/auth.integration.test.js:133](Production/b2b-backend/tests/integration/auth.integration.test.js#L133) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L134), `send` (L138), `request.post · request .post("<fixture text>")` (L138)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(400)` (L138), `expect(response.body.success).toBe(false)` (L143), `expect(response.body.success)` (L143)

#### should reject role injection during public registration

- **Declaration** [tests/integration/auth.integration.test.js:146](Production/b2b-backend/tests/integration/auth.integration.test.js#L146) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L147), `send` (L151), `request.post · request .post("<fixture text>")` (L151)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(400)` (L151), `expect(response.body.success).toBe(false)` (L156), `expect(response.body.success)` (L156)

#### should check password against breach database

- **Declaration** [tests/integration/auth.integration.test.js:159](Production/b2b-backend/tests/integration/auth.integration.test.js#L159) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L160), `send` (L164), `request.post · request.post("<fixture text>")` (L164)
- **Expected assertions** `expect(response.status).toBeLessThan(500)` (L167), `expect(response.status)` (L167)

#### should track password history on registration

- **Declaration** [tests/integration/auth.integration.test.js:170](Production/b2b-backend/tests/integration/auth.integration.test.js#L170) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L171), `send` (L173), `request.post · request.post("<fixture text>")` (L173), `select` (L175), `User.findOne · User.findOne({ email: userData.email })` (L175)
- **Expected assertions** `request.post("<fixture text>").send(userData).expect(201)` (L173), `expect(user.passwordHistory).toBeDefined()` (L176), `expect(user.passwordHistory)` (L176), `expect(user.passwordHistory.length).toBe(1)` (L177), `expect(user.passwordHistory.length)` (L177), `expect(user.lastPasswordChange).toBeDefined()` (L178), `expect(user.lastPasswordChange)` (L178)

#### should always assign VENDOR role for public registration

- **Declaration** [tests/integration/auth.integration.test.js:181](Production/b2b-backend/tests/integration/auth.integration.test.js#L181) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L182), `send` (L184), `request.post · request .post("<fixture text>")` (L184)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(201)` (L184), `expect(response.body.data.user.role).toBe(ROLES.VENDOR)` (L189), `expect(response.body.data.user.role)` (L189)

#### should store vendor address on registration

- **Declaration** [tests/integration/auth.integration.test.js:192](Production/b2b-backend/tests/integration/auth.integration.test.js#L192) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L193), `send` (L195), `request.post · request.post("<fixture text>")` (L195), `User.findOne · User.findOne({ email: userData.email })` (L197)
- **Expected assertions** `request.post("<fixture text>").send(userData).expect(201)` (L195), `expect(user.vendorAddress.line1).toBe(userData.address.line1)` (L198), `expect(user.vendorAddress.line1)` (L198), `expect(user.businessName).toBe(userData.businessName)` (L199), `expect(user.businessName)` (L199)

#### should set initial user status to PENDING

- **Declaration** [tests/integration/auth.integration.test.js:202](Production/b2b-backend/tests/integration/auth.integration.test.js#L202) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L203), `send` (L205), `request.post · request .post("<fixture text>")` (L205)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(201)` (L205), `expect(response.body.data.user.status).toBe(USER_STATUS.PENDING)` (L210), `expect(response.body.data.user.status)` (L210)

#### should return CSRF token on registration

- **Declaration** [tests/integration/auth.integration.test.js:213](Production/b2b-backend/tests/integration/auth.integration.test.js#L213) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L214), `send` (L216), `request.post · request .post("<fixture text>")` (L216)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(201)` (L216), `expect(response.body.data).toHaveProperty("<fixture text>")` (L221), `expect(response.body.data)` (L221), `expect(response.body.data.csrfToken).toBeDefined()` (L222), `expect(response.body.data.csrfToken)` (L222)

#### should reject registration if missing required fields

- **Declaration** [tests/integration/auth.integration.test.js:225](Production/b2b-backend/tests/integration/auth.integration.test.js#L225) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L231), `request.post · request .post("<fixture text>")` (L231)
- **Expected assertions** `request .post("<fixture text>") .send(invalidData) .expect(400)` (L231), `expect(response.body.success).toBe(false)` (L236), `expect(response.body.success)` (L236)

#### should sanitize user input to prevent XSS

- **Declaration** [tests/integration/auth.integration.test.js:239](Production/b2b-backend/tests/integration/auth.integration.test.js#L239) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L240), `send` (L245), `request.post · request .post("<fixture text>")` (L245)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(201)` (L245), `expect(response.body.data.user.name).toBe(userData.name)` (L250), `expect(response.body.data.user.name)` (L250)

#### does not issue session tokens on registration (pending approval)

- **Declaration** [tests/integration/auth.integration.test.js:253](Production/b2b-backend/tests/integration/auth.integration.test.js#L253) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/register - User Registration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L254), `send` (L256), `request.post · request .post("<fixture text>")` (L256), `RefreshToken.countDocuments · RefreshToken.countDocuments({ userId: response.body.data.user._id, })` (L261)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(201)` (L256), `expect(refreshTokenCount).toBe(0)` (L265), `expect(refreshTokenCount)` (L265)

#### should login with valid email and password

- **Declaration** [tests/integration/auth.integration.test.js:286](Production/b2b-backend/tests/integration/auth.integration.test.js#L286) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L287), `request.post · request .post("<fixture text>")` (L287), `verifyTokenStructure` (L299)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: testPassword, }) .expect(200)` (L287), `expect(response.body.success).toBe(true)` (L295), `expect(response.body.success)` (L295), `expect(response.body.data).toHaveProperty("<fixture text>")` (L296), `expect(response.body.data)` (L296), `expect(response.body.data).toHaveProperty("<fixture text>")` (L297), `expect(response.body.data)` (L297), `expect(response.body.data).toHaveProperty("<fixture text>")` (L298), `expect(response.body.data)` (L298)

#### should login with valid mobile and password

- **Declaration** [tests/integration/auth.integration.test.js:302](Production/b2b-backend/tests/integration/auth.integration.test.js#L302) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L303), `request.post · request .post("<fixture text>")` (L303)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.mobile, password: testPassword, }) .expect(200)` (L303), `expect(response.body.success).toBe(true)` (L311), `expect(response.body.success)` (L311), `expect(response.body.data.user.email).toBe(testUser.email)` (L312), `expect(response.body.data.user.email)` (L312)

#### should reject login with invalid password

- **Declaration** [tests/integration/auth.integration.test.js:315](Production/b2b-backend/tests/integration/auth.integration.test.js#L315) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L316), `request.post · request .post("<fixture text>")` (L316)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: "[value omitted]", }) .expect(401)` (L316), `expect(response.body.success).toBe(false)` (L324), `expect(response.body.success)` (L324), `expect(response.body.message).toContain("<fixture text>")` (L325), `expect(response.body.message)` (L325)

#### should reject login for non-existent user

- **Declaration** [tests/integration/auth.integration.test.js:328](Production/b2b-backend/tests/integration/auth.integration.test.js#L328) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L329), `request.post · request .post("<fixture text>")` (L329)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: "<fixture text>", password: testPassword, }) .expect(401)` (L329), `expect(response.body.success).toBe(false)` (L337), `expect(response.body.success)` (L337), `expect(response.body.message).toContain("<fixture text>")` (L338), `expect(response.body.message)` (L338)

#### should reject pending user with wrong password using invalid credentials

- **Declaration** [tests/integration/auth.integration.test.js:341](Production/b2b-backend/tests/integration/auth.integration.test.js#L341) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `testUser.save · testUser.save()` (L343), `send` (L345), `request.post · request .post("<fixture text>")` (L345)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: "[value omitted]", }) .expect(401)` (L345), `expect(response.body.message).toContain("<fixture text>")` (L353), `expect(response.body.message)` (L353)

#### should reject login for inactive user

- **Declaration** [tests/integration/auth.integration.test.js:356](Production/b2b-backend/tests/integration/auth.integration.test.js#L356) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `testUser.save · testUser.save()` (L358), `send` (L360), `request.post · request .post("<fixture text>")` (L360)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: testPassword, }) .expect(403)` (L360), `expect(response.body.message).toContain("<fixture text>")` (L368), `expect(response.body.message)` (L368)

#### should reject login for pending user

- **Declaration** [tests/integration/auth.integration.test.js:371](Production/b2b-backend/tests/integration/auth.integration.test.js#L371) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testUser.save · testUser.save()` (L373), `send` (L375), `request.post · request .post("<fixture text>")` (L375)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: testPassword, }) .expect(403)` (L375), `expect(response.body.message).toMatch("<fixture text>")` (L383), `expect(response.body.message)` (L383)

#### should reset login attempts on successful login

- **Declaration** [tests/integration/auth.integration.test.js:389](Production/b2b-backend/tests/integration/auth.integration.test.js#L389) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L391), `request.post · request .post("<fixture text>")` (L391), `send` (L400), `request.post · request .post("<fixture text>")` (L400), `User.findById · User.findById(testUser._id)` (L408)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: "[value omitted]", }) .expect(401)` (L391), `request .post("<fixture text>") .send({ identifier: testUser.email, password: testPassword, }) .expect(200)` (L400), `expect(user.loginAttempts).toBe(0)` (L409), `expect(user.loginAttempts)` (L409)

#### should return requires2FA flag if 2FA is enabled

- **Declaration** [tests/integration/auth.integration.test.js:412](Production/b2b-backend/tests/integration/auth.integration.test.js#L412) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `testUser.save · testUser.save()` (L414), `send` (L416), `request.post · request .post("<fixture text>")` (L416), `testUser._id.toString` (L425)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: testPassword, }) .expect(200)` (L416), `expect(response.body.data.requires2FA).toBe(true)` (L424), `expect(response.body.data.requires2FA)` (L424), `expect(response.body.data.userId).toBe(testUser._id.toString())` (L425), `expect(response.body.data.userId)` (L425), `expect(response.body.data.accessToken).toBeUndefined()` (L426), `expect(response.body.data.accessToken)` (L426)

#### should track login IP address

- **Declaration** [tests/integration/auth.integration.test.js:429](Production/b2b-backend/tests/integration/auth.integration.test.js#L429) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L430), `send` (L430), `request.post · request .post("<fixture text>")` (L430), `RefreshToken.findOne · RefreshToken.findOne({ userId: testUser._id })` (L439)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: testPassword, }) .set("<fixture text>", "<fixture text>") .expect(200)` (L430), `expect(refreshToken.ipAddress).toBeDefined()` (L440), `expect(refreshToken.ipAddress)` (L440)

#### should not expose sensitive info on invalid password login

- **Declaration** [tests/integration/auth.integration.test.js:445](Production/b2b-backend/tests/integration/auth.integration.test.js#L445) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/login - User Login`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L446), `request.post · request .post("<fixture text>")` (L446)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: testUser.email, password: "[value omitted]", }) .expect(401)` (L446), `expect(response.body.message).toContain("<fixture text>")` (L454), `expect(response.body.message)` (L454), `expect(response.body.data?.user).toBeUndefined()` (L455), `expect(response.body.data?.user)` (L455)

#### should refresh access token with valid refresh token

- **Declaration** [tests/integration/auth.integration.test.js:482](Production/b2b-backend/tests/integration/auth.integration.test.js#L482) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/refresh-token - Token Refresh`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L483), `request.post · request .post("<fixture text>")` (L483), `verifyTokenStructure` (L491)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: validRefreshToken.token }) .expect(200)` (L483), `expect(response.body.data).toHaveProperty("<fixture text>")` (L488), `expect(response.body.data)` (L488), `expect(response.body.data).toHaveProperty("<fixture text>")` (L489), `expect(response.body.data)` (L489), `expect(response.body.data.refreshToken).not.toBe(validRefreshToken.token)` (L490), `expect(response.body.data.refreshToken)` (L490)

#### should rotate refresh token on successful refresh

- **Declaration** [tests/integration/auth.integration.test.js:494](Production/b2b-backend/tests/integration/auth.integration.test.js#L494) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/refresh-token - Token Refresh`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L497), `request.post · request .post("<fixture text>")` (L497), `RefreshToken.findOne · RefreshToken.findOne({ token: oldToken })` (L506)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: oldToken }) .expect(200)` (L497), `expect(newToken).not.toBe(oldToken)` (L503), `expect(newToken)` (L503), `expect(oldTokenDoc.revoked).toBe(true)` (L507), `expect(oldTokenDoc.revoked)` (L507)

#### should reject expired refresh token

- **Declaration** [tests/integration/auth.integration.test.js:510](Production/b2b-backend/tests/integration/auth.integration.test.js#L510) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/refresh-token - Token Refresh`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L511), `validRefreshToken.save · validRefreshToken.save()` (L512), `send` (L514), `request.post · request .post("<fixture text>")` (L514)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: validRefreshToken.token }) .expect(401)` (L514), `expect(response.body.message).toContain("<fixture text>")` (L519), `expect(response.body.message)` (L519)

#### should reject revoked refresh token

- **Declaration** [tests/integration/auth.integration.test.js:522](Production/b2b-backend/tests/integration/auth.integration.test.js#L522) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/refresh-token - Token Refresh`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `validRefreshToken.save · validRefreshToken.save()` (L524), `send` (L526), `request.post · request .post("<fixture text>")` (L526)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: validRefreshToken.token }) .expect(401)` (L526), `expect(response.body.message).toContain("<fixture text>")` (L531), `expect(response.body.message)` (L531)

#### should reject reuse of rotated refresh token

- **Declaration** [tests/integration/auth.integration.test.js:534](Production/b2b-backend/tests/integration/auth.integration.test.js#L534) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/refresh-token - Token Refresh`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L536), `request.post · request .post("<fixture text>")` (L536), `send` (L542), `request.post · request .post("<fixture text>")` (L542), `RefreshToken.findOne · RefreshToken.findOne({ token: validRefreshToken.token })` (L550)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: validRefreshToken.token }) .expect(200)` (L536), `request .post("<fixture text>") .send({ refreshToken: validRefreshToken.token }) .expect(401)` (L542), `expect(response.body.message).toContain("<fixture text>")` (L547), `expect(response.body.message)` (L547), `expect(oldTokenDoc?.isRevoked).toBe(true)` (L551), `expect(oldTokenDoc?.isRevoked)` (L551)

#### should maintain token family across rotations

- **Declaration** [tests/integration/auth.integration.test.js:554](Production/b2b-backend/tests/integration/auth.integration.test.js#L554) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/refresh-token - Token Refresh`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L558), `request.post · request .post("<fixture text>")` (L558), `send` (L564), `request.post · request .post("<fixture text>")` (L564), `RefreshToken.findOne · RefreshToken.findOne({ token: response2.body.data.refreshToken, })` (L569)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: validRefreshToken.token }) .expect(200)` (L558), `request .post("<fixture text>") .send({ refreshToken: response1.body.data.refreshToken }) .expect(200)` (L564), `expect(newToken.family).toBe(originalFamily)` (L572), `expect(newToken.family)` (L572)

#### should reject invalid refresh token format

- **Declaration** [tests/integration/auth.integration.test.js:575](Production/b2b-backend/tests/integration/auth.integration.test.js#L575) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/refresh-token - Token Refresh`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L576), `request.post · request .post("<fixture text>")` (L576)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: "[value omitted]" }) .expect(401)` (L576), `expect(response.body.success).toBe(false)` (L581), `expect(response.body.success)` (L581)

#### should update lastUsedAt timestamp on refresh

- **Declaration** [tests/integration/auth.integration.test.js:584](Production/b2b-backend/tests/integration/auth.integration.test.js#L584) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/refresh-token - Token Refresh`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L587), `request.post · request .post("<fixture text>")` (L587), `RefreshToken.findById · RefreshToken.findById(validRefreshToken._id)` (L592), `updatedToken.lastUsedAt.getTime` (L593), `originalLastUsed.getTime` (L594)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: validRefreshToken.token }) .expect(200)` (L587), `expect(updatedToken.lastUsedAt.getTime()).toBeGreaterThan( originalLastUsed ? originalLastUsed.getTime() : 0 )` (L593), `expect(updatedToken.lastUsedAt.getTime())` (L593)

#### should revoke refresh token on logout

- **Declaration** [tests/integration/auth.integration.test.js:621](Production/b2b-backend/tests/integration/auth.integration.test.js#L621) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/logout - User Logout`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L622), `request.post · request .post("<fixture text>")` (L622), `RefreshToken.findById · RefreshToken.findById(refreshToken._id)` (L629)
- **Expected assertions** `request .post("<fixture text>") .send({ refreshToken: refreshToken.token }) .expect(200)` (L622), `expect(response.body.success).toBe(true)` (L627), `expect(response.body.success)` (L627), `expect(revokedToken.revoked).toBe(true)` (L630), `expect(revokedToken.revoked)` (L630)

#### should handle logout without refresh token gracefully

- **Declaration** [tests/integration/auth.integration.test.js:633](Production/b2b-backend/tests/integration/auth.integration.test.js#L633) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/logout - User Logout`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L634), `request.post · request.post("<fixture text>")` (L634)
- **Expected assertions** `request.post("<fixture text>").send({}).expect(200)` (L634), `expect(response.body.success).toBe(true)` (L636), `expect(response.body.success)` (L636)

#### should change password with valid old password

- **Declaration** [tests/integration/auth.integration.test.js:668](Production/b2b-backend/tests/integration/auth.integration.test.js#L668) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/change-password - Password Change`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `changePassword` (L669)
- **Expected assertions** `changePassword(accessToken, csrfToken, { oldPassword, newPassword, }).expect(200)` (L669), `expect(response.body.success).toBe(true)` (L674), `expect(response.body.success)` (L674), `expect(response.body.message).toContain("<fixture text>")` (L675), `expect(response.body.message)` (L675)

#### should reject change with incorrect old password

- **Declaration** [tests/integration/auth.integration.test.js:678](Production/b2b-backend/tests/integration/auth.integration.test.js#L678) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/change-password - Password Change`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `changePassword` (L679)
- **Expected assertions** `changePassword(accessToken, csrfToken, { oldPassword: "[value omitted]", newPassword, }).expect(401)` (L679), `expect(response.body.message).toContain("<fixture text>")` (L684), `expect(response.body.message)` (L684)

#### should reject weak new password

- **Declaration** [tests/integration/auth.integration.test.js:687](Production/b2b-backend/tests/integration/auth.integration.test.js#L687) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/change-password - Password Change`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `changePassword` (L688)
- **Expected assertions** `changePassword(accessToken, csrfToken, { oldPassword, newPassword: "[value omitted]", }).expect(400)` (L688), `expect(response.body.message).toMatch("<fixture text>")` (L693), `expect(response.body.message)` (L693)

#### should prevent password reuse from history

- **Declaration** [tests/integration/auth.integration.test.js:696](Production/b2b-backend/tests/integration/auth.integration.test.js#L696) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/change-password - Password Change`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `changePassword` (L698), `send` (L704), `request.post · request .post("<fixture text>")` (L704), `changePassword` (L716)
- **Expected assertions** `changePassword(accessToken, csrfToken, { oldPassword, newPassword, }).expect(200)` (L698), `changePassword(newAccessToken, newCsrf, { oldPassword: newPassword, newPassword: oldPassword, }).expect(process.env.AUTH_STRICT_MODE === "<fixture text>" ? 400 : 200)` (L716), `expect(response.body.message).toContain("<fixture text>")` (L722), `expect(response.body.message)` (L722)

#### should invalidate all sessions on password change

- **Declaration** [tests/integration/auth.integration.test.js:726](Production/b2b-backend/tests/integration/auth.integration.test.js#L726) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/change-password - Password Change`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `changePassword` (L727), `RefreshToken.find · RefreshToken.find({ userId: testUser._id, isRevoked: false, })` (L732)
- **Expected assertions** `changePassword(accessToken, csrfToken, { oldPassword, newPassword, }).expect(200)` (L727), `expect(refreshTokens.length).toBe(0)` (L737), `expect(refreshTokens.length)` (L737)

#### should update lastPasswordChange timestamp

- **Declaration** [tests/integration/auth.integration.test.js:740](Production/b2b-backend/tests/integration/auth.integration.test.js#L740) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/change-password - Password Change`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `changePassword` (L743), `User.findById · User.findById(testUser._id)` (L748), `updatedUser.lastPasswordChange.getTime` (L749), `beforeChange.getTime` (L750)
- **Expected assertions** `changePassword(accessToken, csrfToken, { oldPassword, newPassword, }).expect(200)` (L743), `expect(updatedUser.lastPasswordChange.getTime()).toBeGreaterThan( beforeChange ? beforeChange.getTime() : 0 )` (L749), `expect(updatedUser.lastPasswordChange.getTime())` (L749)

#### should add new password to history

- **Declaration** [tests/integration/auth.integration.test.js:754](Production/b2b-backend/tests/integration/auth.integration.test.js#L754) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/change-password - Password Change`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `changePassword` (L755), `User.findById · User.findById(testUser._id)` (L760)
- **Expected assertions** `changePassword(accessToken, csrfToken, { oldPassword, newPassword, }).expect(200)` (L755), `expect(updatedUser.passwordHistory.length).toBeGreaterThan(0)` (L761), `expect(updatedUser.passwordHistory.length)` (L761)

#### should require authentication

- **Declaration** [tests/integration/auth.integration.test.js:764](Production/b2b-backend/tests/integration/auth.integration.test.js#L764) `Authentication Module - Comprehensive Tests`, `POST /api/v1/auth/change-password - Password Change`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L765), `set` (L765), `set` (L765), `request.post · request .post("<fixture text>")` (L765)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", csrfToken) .set("<fixture text>", "<fixture text>") .send({ oldPassword, newPassword, }) .expect(401)` (L765), `expect(response.body.message).toContain("<fixture text>")` (L775), `expect(response.body.message)` (L775)

#### should reject malformed login identifiers (injection-safe)

- **Declaration** [tests/integration/auth.integration.test.js:780](Production/b2b-backend/tests/integration/auth.integration.test.js#L780) `Authentication Module - Comprehensive Tests`, `Security & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L781), `request.post · request .post("<fixture text>")` (L781)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: "<fixture text>", password: "[value omitted]", }) .expect(400)` (L781), `expect(response.body.success).toBe(false)` (L789), `expect(response.body.success)` (L789)

#### should handle Unicode characters in names

- **Declaration** [tests/integration/auth.integration.test.js:794](Production/b2b-backend/tests/integration/auth.integration.test.js#L794) `Authentication Module - Comprehensive Tests`, `Security & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestRegisterPayload` (L795), `send` (L800), `request.post · request .post("<fixture text>")` (L800)
- **Expected assertions** `request .post("<fixture text>") .send(userData) .expect(201)` (L800), `expect(response.body.data.user.name).toBe(userData.name)` (L805), `expect(response.body.data.user.name)` (L805)

#### should handle empty request body

- **Declaration** [tests/integration/auth.integration.test.js:808](Production/b2b-backend/tests/integration/auth.integration.test.js#L808) `Authentication Module - Comprehensive Tests`, `Security & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L809), `request.post · request.post("<fixture text>")` (L809)
- **Expected assertions** `request.post("<fixture text>").send({}).expect(400)` (L809), `expect(response.body.success).toBe(false)` (L811), `expect(response.body.success)` (L811)

#### should handle malformed JSON

- **Declaration** [tests/integration/auth.integration.test.js:814](Production/b2b-backend/tests/integration/auth.integration.test.js#L814) `Authentication Module - Comprehensive Tests`, `Security & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L815), `set` (L815), `request.post · request .post("<fixture text>")` (L815)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send("<fixture text>") .expect(400)` (L815), `expect(response.status).toBeLessThan(500)` (L821), `expect(response.status)` (L821)

### tests/integration/auth.rateLimit.test.js

- **Source** [tests/integration/auth.rateLimit.test.js:1](Production/b2b-backend/tests/integration/auth.rateLimit.test.js#L1)
- **Subject, fixtures and helpers** `supertest` (`default as request`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`)
- **Suite and modifiers** `Auth rate limiter · describe` (L5)
- **Setup, teardown and mocks** `beforeEach` (L6)
- **Current file outcome** passed · 1 result cases
- **Historical artifact file outcome** failed · 0 result cases

#### returns 429 after many failed login attempts

- **Declaration** [tests/integration/auth.rateLimit.test.js:10](Production/b2b-backend/tests/integration/auth.rateLimit.test.js#L10) `Auth rate limiter`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `request` (L11), `send` (L14), `agent.post · agent .post("<fixture text>")` (L14)
- **Expected assertions** `expect([429, 401, 404]).toContain(lastRes.status)` (L19), `expect([429, 401, 404])` (L19)

### tests/integration/auth.refresh_logout.test.js

- **Source** [tests/integration/auth.refresh_logout.test.js:1](Production/b2b-backend/tests/integration/auth.refresh_logout.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`jest`), `mongoose` (`default as mongoose`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [src/models/RefreshToken.model.js](Production/b2b-backend/src/models/RefreshToken.model.js) (`default as RefreshToken`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/modules/auth/auth.service.js](Production/b2b-backend/src/modules/auth/auth.service.js) (`* as authService`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`)
- **Suite and modifiers** `Auth refresh token rotation and logout-all · describe` (L9)
- **Setup, teardown and mocks** `beforeEach` (L10)
- **Current file outcome** passed · 2 result cases
- **Historical artifact file outcome** failed · 2 result cases

#### rotates refresh token and rejects reused token

- **Declaration** [tests/integration/auth.refresh_logout.test.js:15](Production/b2b-backend/tests/integration/auth.refresh_logout.test.js#L15) `Auth refresh token rotation and logout-all`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `hashPassword` (L17), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, role: "<fixture text>", status: "<fixture text>", })` (L18), `RefreshToken.create · RefreshToken.create({ userId: user._id, token: tokenValue, family, expiresAt: new Date(Date.now() + 1000 * 60 * 60), ipAddress: "<fixture text>", })` (L29), `Date.now` (L33), `authService.refreshAuthToken` (L37), `RefreshToken.findOne · RefreshToken.findOne({ token: tokenValue })` (L41), `authService.refreshAuthToken` (L44)
- **Expected assertions** `expect(result.accessToken).toBeDefined()` (L38), `expect(result.accessToken)` (L38), `expect(result.refreshToken).toBeDefined()` (L39), `expect(result.refreshToken)` (L39), `expect(old.isRevoked).toBe(true)` (L42), `expect(old.isRevoked)` (L42), `expect(authService.refreshAuthToken(tokenValue, { ip: "<fixture text>" })).rejects.toThrow( "<fixture text>" )` (L44), `expect(authService.refreshAuthToken(tokenValue, { ip: "<fixture text>" }))` (L44)

#### logoutAll revokes all user tokens

- **Declaration** [tests/integration/auth.refresh_logout.test.js:49](Production/b2b-backend/tests/integration/auth.refresh_logout.test.js#L49) `Auth refresh token rotation and logout-all`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `hashPassword` (L50), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, role: "<fixture text>", status: "<fixture text>", })` (L51), `RefreshToken.create · RefreshToken.create({ userId: user._id, token: "<fixture text>", family: "<fixture text>", expiresAt: new Date(Date.now() + 1000 * 60 * 60), ipAddress: "<fixture text>", })` (L60), `Date.now` (L64), `RefreshToken.create · RefreshToken.create({ userId: user._id, token: "<fixture text>", family: "<fixture text>", expiresAt: new Date(Date.now() + 1000 * 60 * 60), ipAddress: "<fixture text>", })` (L67), `Date.now` (L71), `authService.logoutAll` (L75), `RefreshToken.find · RefreshToken.find({ userId: user._id })` (L78), `tokens.forEach` (L80)
- **Expected assertions** `expect(res.success).toBe(true)` (L76), `expect(res.success)` (L76), `expect(tokens.length).toBeGreaterThan(0)` (L79), `expect(tokens.length)` (L79), `expect(t.isRevoked).toBe(true)` (L80), `expect(t.isRevoked)` (L80)

### tests/integration/auth.session.integration.test.js

- **Source** [tests/integration/auth.session.integration.test.js:1](Production/b2b-backend/tests/integration/auth.session.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeAll`, `afterAll`, `beforeEach`), `supertest` (`default as supertest`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `setupRedis`, `teardownRedis`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`)
- **Suite and modifiers** `Single Active Session - integration · describe` (L15)
- **Setup, teardown and mocks** `beforeAll` (L19), `afterAll` (L26), `beforeEach` (L30)
- **Current file outcome** passed · 4 result cases
- **Historical artifact file outcome** failed · 0 result cases

#### LOGIN CREATES ACTIVE SESSION and protected route accessible

- **Declaration** [tests/integration/auth.session.integration.test.js:34](Production/b2b-backend/tests/integration/auth.session.integration.test.js#L34) `Single Active Session - integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L36), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, status: "<fixture text>" })` (L37), `send` (L39), `request.post · request.post("<fixture text>")` (L39), `lean` (L43), `User.findById · User.findById(user._id)` (L43), `set` (L46), `request.get · request.get("<fixture text>")` (L46)
- **Expected assertions** `request.post("<fixture text>").send({ identifier: user.email, password: pwd }).expect(200)` (L39), `expect(accessToken).toBeDefined()` (L41), `expect(accessToken)` (L41), `expect(dbUser.activeSessionId).toBeDefined()` (L44), `expect(dbUser.activeSessionId)` (L44), `request.get("<fixture text>").set("<fixture text>", "<fixture text>").expect(200)` (L46), `expect(meRes.body.success).toBe(true)` (L47), `expect(meRes.body.success)` (L47)

#### NEW LOGIN INVALIDATES OLD SESSION

- **Declaration** [tests/integration/auth.session.integration.test.js:50](Production/b2b-backend/tests/integration/auth.session.integration.test.js#L50) `Single Active Session - integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L52), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, status: "<fixture text>" })` (L53), `send` (L55), `request.post · request.post("<fixture text>")` (L55), `send` (L58), `request.post · request.post("<fixture text>")` (L58), `set` (L62), `request.get · request.get("<fixture text>")` (L62), `set` (L66), `request.get · request.get("<fixture text>")` (L66)
- **Expected assertions** `request.post("<fixture text>").send({ identifier: user.email, password: pwd }).expect(200)` (L55), `request.post("<fixture text>").send({ identifier: user.email, password: pwd }).expect(200)` (L58), `request.get("<fixture text>").set("<fixture text>", "<fixture text>").expect(401)` (L62), `expect(resA.body.error?.code).toBe("<fixture text>")` (L63), `expect(resA.body.error?.code)` (L63), `request.get("<fixture text>").set("<fixture text>", "<fixture text>").expect(200)` (L66)

#### LOGOUT INVALIDATES SESSION

- **Declaration** [tests/integration/auth.session.integration.test.js:69](Production/b2b-backend/tests/integration/auth.session.integration.test.js#L69) `Single Active Session - integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L71), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, status: "<fixture text>" })` (L72), `send` (L74), `request.post · request.post("<fixture text>")` (L74), `set` (L80), `request.get · request.get("<fixture text>")` (L80), `send` (L83), `set` (L83), `set` (L83), `set` (L83), `request.post · request.post("<fixture text>")` (L83), `set` (L91), `request.get · request.get("<fixture text>")` (L91)
- **Expected assertions** `request.post("<fixture text>").send({ identifier: user.email, password: pwd }).expect(200)` (L74), `request.get("<fixture text>").set("<fixture text>", "<fixture text>").expect(200)` (L80), `request.post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", csrfToken) .send({ refreshToken }) .expect(200)` (L83), `request.get("<fixture text>").set("<fixture text>", "<fixture text>").expect(401)` (L91), `expect(after.body.error?.code).toBe("<fixture text>")` (L92), `expect(after.body.error?.code)` (L92)

#### REFRESH TOKEN PRESERVES SESSION

- **Declaration** [tests/integration/auth.session.integration.test.js:95](Production/b2b-backend/tests/integration/auth.session.integration.test.js#L95) `Single Active Session - integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L97), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, status: "<fixture text>" })` (L98), `send` (L100), `request.post · request.post("<fixture text>")` (L100), `send` (L104), `request.post · request.post("<fixture text>")` (L104), `set` (L109), `request.get · request.get("<fixture text>")` (L109)
- **Expected assertions** `request.post("<fixture text>").send({ identifier: user.email, password: pwd }).expect(200)` (L100), `request.post("<fixture text>").send({ refreshToken }).expect(200)` (L104), `expect(newAccess).toBeDefined()` (L106), `expect(newAccess)` (L106), `request.get("<fixture text>").set("<fixture text>", "<fixture text>").expect(200)` (L109)

### tests/integration/bulkPricing.integration.test.js

- **Source** [tests/integration/bulkPricing.integration.test.js:1](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedCheckoutFixture`), [src/utils/bulkPricing.utils.js](Production/b2b-backend/src/utils/bulkPricing.utils.js) (`calculateLinePricing`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Bulk Pricing - Order Integration · describe` (L17)
- **Setup, teardown and mocks** `beforeEach` (L23), `afterEach` (L37)
- **Current file outcome** passed · 5 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### should apply product bulk pricing at order creation (qty 7)

- **Declaration** [tests/integration/bulkPricing.integration.test.js:65](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js#L65) `Bulk Pricing - Order Integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createBulkProduct` (L66), `send` (L68), `set` (L68), `request.post · request .post("<fixture text>")` (L68), `product._id.toString` (L74), `calculateLinePricing` (L78), `product.toObject` (L78)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [{ productId: product._id.toString(), quantity: 7 }], }) .expect(200)` (L68), `expect(response.body.data.items[0].finalPrice).toBe(90)` (L80), `expect(response.body.data.items[0].finalPrice)` (L80), `expect(response.body.data.items[0].discountAmount).toBe(70)` (L81), `expect(response.body.data.items[0].discountAmount)` (L81), `expect(response.body.data.totalAmount).toBeCloseTo(expected.itemTotal * 1.18, 2)` (L82), `expect(response.body.data.totalAmount)` (L82)

#### should use highest applicable tier (qty 15)

- **Declaration** [tests/integration/bulkPricing.integration.test.js:85](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js#L85) `Bulk Pricing - Order Integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createBulkProduct` (L86), `send` (L88), `set` (L88), `request.post · request .post("<fixture text>")` (L88), `product._id.toString` (L94)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [{ productId: product._id.toString(), quantity: 15 }], }) .expect(200)` (L88), `expect(response.body.data.items[0].finalPrice).toBe(80)` (L98), `expect(response.body.data.items[0].finalPrice)` (L98)

#### should not allow client price manipulation with bulk pricing

- **Declaration** [tests/integration/bulkPricing.integration.test.js:101](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js#L101) `Bulk Pricing - Order Integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createBulkProduct` (L102), `send` (L104), `set` (L104), `request.post · request .post("<fixture text>")` (L104), `product._id.toString` (L112)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [ { productId: product._id.toString(), quantity: 10, price: 1, }, ], }) .expect(200)` (L104), `expect(response.body.data.items[0].price).toBe(100)` (L120), `expect(response.body.data.items[0].price)` (L120), `expect(response.body.data.items[0].finalPrice).toBe(80)` (L121), `expect(response.body.data.items[0].finalPrice)` (L121)

#### should charge full price when quantity below bulk threshold

- **Declaration** [tests/integration/bulkPricing.integration.test.js:124](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js#L124) `Bulk Pricing - Order Integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createBulkProduct` (L125), `send` (L127), `set` (L127), `request.post · request .post("<fixture text>")` (L127), `product._id.toString` (L133)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [{ productId: product._id.toString(), quantity: 3 }], }) .expect(200)` (L127), `expect(response.body.data.items[0].finalPrice).toBe(100)` (L137), `expect(response.body.data.items[0].finalPrice)` (L137), `expect(response.body.data.items[0].discountAmount).toBe(0)` (L138), `expect(response.body.data.items[0].discountAmount)` (L138)

#### should use legacy pricing for products without bulk tiers

- **Declaration** [tests/integration/bulkPricing.integration.test.js:141](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js#L141) `Bulk Pricing - Order Integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Product.create · Product.create({ name: "<fixture text>", price: 1000, stock: 100, moq: 1, categoryId: testCategory._id, })` (L142), `Inventory.create · Inventory.create({ productId: product._id, warehouseId: testWarehouse._id, stock: 100, })` (L150), `send` (L156), `set` (L156), `request.post · request .post("<fixture text>")` (L156), `product._id.toString` (L162)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [{ productId: product._id.toString(), quantity: 10 }], }) .expect(200)` (L156), `expect(response.body.data.items[0].discountPercent).toBe(10)` (L166), `expect(response.body.data.items[0].discountPercent)` (L166), `expect(response.body.data.totalAmount).toBe(10620)` (L167), `expect(response.body.data.totalAmount)` (L167)

### tests/integration/cart.integration.test.js

- **Source** [tests/integration/cart.integration.test.js:1](Production/b2b-backend/tests/integration/cart.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), `mongoose` (`default as mongoose`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/cart/cart.model.js](Production/b2b-backend/src/modules/cart/cart.model.js) (`default as Cart`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/category/category.model.js](Production/b2b-backend/src/modules/category/category.model.js) (`default as Category`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `generateTestUser`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedActiveUser`, `seedCategory`, `seedProduct`, `seedWarehouse`, `seedInventory`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/constants/userStatus.js](Production/b2b-backend/src/constants/userStatus.js) (`USER_STATUS`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Cart Module - Integration Tests · describe` (L27), `POST /api/v1/cart - Add to Cart · describe` (L87), `GET /api/v1/cart - Get Cart · describe` (L277), `DELETE /api/v1/cart/:productId - Remove from Cart · describe` (L343), `Cart Persistence & Consistency · describe` (L406), `Cart Size & Limits · describe` (L497)
- **Setup, teardown and mocks** `beforeEach` (L37), `afterEach` (L83), `beforeEach` (L278), `beforeEach` (L344)
- **Current file outcome** passed · 25 result cases
- **Historical artifact file outcome** failed · 32 result cases

#### should create cart and add product with valid data

- **Declaration** [tests/integration/cart.integration.test.js:88](Production/b2b-backend/tests/integration/cart.integration.test.js#L88) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L89), `set` (L89), `request.post · request .post("<fixture text>")` (L89), `testProduct1._id.toString` (L93), `response.body.data.items.productId._id.toString` (L100), `testProduct1._id.toString` (L100), `Cart.findOne · Cart.findOne({ userId: testUser._id })` (L104)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 10, }) .expect(200)` (L89), `expect(response.body.success).toBe(true)` (L98), `expect(response.body.success)` (L98), `expect(response.body.data.items).toHaveLength(1)` (L99), `expect(response.body.data.items)` (L99), `expect(response.body.data.items[0].productId._id.toString()).toBe(testProduct1._id.toString())` (L100), `expect(response.body.data.items[0].productId._id.toString())` (L100), `expect(response.body.data.items[0].quantity).toBe(10)` (L101), `expect(response.body.data.items[0].quantity)` (L101), `expect(cart).toBeDefined()` (L105), `expect(cart)` (L105), `expect(cart.items).toHaveLength(1)` (L106), `expect(cart.items)` (L106)

#### should add multiple products to cart

- **Declaration** [tests/integration/cart.integration.test.js:109](Production/b2b-backend/tests/integration/cart.integration.test.js#L109) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L111), `set` (L111), `request.post · request .post("<fixture text>")` (L111), `testProduct1._id.toString` (L115), `send` (L120), `set` (L120), `request.post · request .post("<fixture text>")` (L120), `testProduct2._id.toString` (L124)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct2._id.toString(), quantity: 5, }) .expect(200)` (L120), `expect(response.body.data.items).toHaveLength(2)` (L129), `expect(response.body.data.items)` (L129)

#### should increment quantity when adding existing product

- **Declaration** [tests/integration/cart.integration.test.js:132](Production/b2b-backend/tests/integration/cart.integration.test.js#L132) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L134), `set` (L134), `request.post · request .post("<fixture text>")` (L134), `testProduct1._id.toString` (L138), `send` (L143), `set` (L143), `request.post · request .post("<fixture text>")` (L143), `testProduct1._id.toString` (L147)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 10, }) .expect(200)` (L143), `expect(response.body.data.items).toHaveLength(1)` (L152), `expect(response.body.data.items)` (L152), `expect(response.body.data.items[0].quantity).toBe(20)` (L153), `expect(response.body.data.items[0].quantity)` (L153)

#### should reject adding product below MOQ

- **Declaration** [tests/integration/cart.integration.test.js:156](Production/b2b-backend/tests/integration/cart.integration.test.js#L156) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L157), `set` (L157), `request.post · request .post("<fixture text>")` (L157), `testProduct1._id.toString` (L161)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 5, // MOQ is 10 }) .expect(400)` (L157), `expect(response.body.success).toBe(false)` (L166), `expect(response.body.success)` (L166), `expect(response.body.message).toMatch("<fixture text>")` (L167), `expect(response.body.message)` (L167)

#### should reject adding inactive product

- **Declaration** [tests/integration/cart.integration.test.js:170](Production/b2b-backend/tests/integration/cart.integration.test.js#L170) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L171), `set` (L171), `request.post · request .post("<fixture text>")` (L171), `inactiveProduct._id.toString` (L175)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: inactiveProduct._id.toString(), quantity: 10, }) .expect(400)` (L171), `expect(response.body.success).toBe(false)` (L180), `expect(response.body.success)` (L180), `expect(response.body.message).toMatch("<fixture text>")` (L181), `expect(response.body.message)` (L181)

#### should reject adding product with insufficient stock

- **Declaration** [tests/integration/cart.integration.test.js:184](Production/b2b-backend/tests/integration/cart.integration.test.js#L184) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L185), `set` (L185), `request.post · request .post("<fixture text>")` (L185), `testProduct2._id.toString` (L189)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct2._id.toString(), quantity: 100, // Stock is only 50 }) .expect(400)` (L185), `expect(response.body.success).toBe(false)` (L194), `expect(response.body.success)` (L194), `expect(response.body.message).toMatch("<fixture text>")` (L195), `expect(response.body.message)` (L195)

#### should reject adding non-existent product

- **Declaration** [tests/integration/cart.integration.test.js:198](Production/b2b-backend/tests/integration/cart.integration.test.js#L198) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L200), `set` (L200), `request.post · request .post("<fixture text>")` (L200), `fakeId.toString` (L204)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: fakeId.toString(), quantity: 10, }) .expect(404)` (L200), `expect(response.body.success).toBe(false)` (L209), `expect(response.body.success)` (L209), `expect(response.body.message).toMatch("<fixture text>")` (L210), `expect(response.body.message)` (L210)

#### should reject invalid product ID

- **Declaration** [tests/integration/cart.integration.test.js:213](Production/b2b-backend/tests/integration/cart.integration.test.js#L213) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L214), `set` (L214), `request.post · request .post("<fixture text>")` (L214)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: "<fixture text>", quantity: 10, }) .expect(400)` (L214), `expect(response.body.success).toBe(false)` (L223), `expect(response.body.success)` (L223)

#### should reject negative quantity

- **Declaration** [tests/integration/cart.integration.test.js:226](Production/b2b-backend/tests/integration/cart.integration.test.js#L226) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`, `failed`
- **Actions and fixture inputs** `send` (L227), `set` (L227), `request.post · request .post("<fixture text>")` (L227), `testProduct1._id.toString` (L231)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: -5, }) .expect(400)` (L227), `expect(response.body.success).toBe(false)` (L236), `expect(response.body.success)` (L236)

#### should reject zero quantity

- **Declaration** [tests/integration/cart.integration.test.js:239](Production/b2b-backend/tests/integration/cart.integration.test.js#L239) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L240), `set` (L240), `request.post · request .post("<fixture text>")` (L240), `testProduct1._id.toString` (L244)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 0, }) .expect(400)` (L240), `expect(response.body.success).toBe(false)` (L249), `expect(response.body.success)` (L249)

#### should reject missing quantity

- **Declaration** [tests/integration/cart.integration.test.js:252](Production/b2b-backend/tests/integration/cart.integration.test.js#L252) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L253), `set` (L253), `request.post · request .post("<fixture text>")` (L253), `testProduct1._id.toString` (L257)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), }) .expect(400)` (L253), `expect(response.body.success).toBe(false)` (L261), `expect(response.body.success)` (L261)

#### should reject unauthenticated request

- **Declaration** [tests/integration/cart.integration.test.js:264](Production/b2b-backend/tests/integration/cart.integration.test.js#L264) `Cart Module - Integration Tests`, `POST /api/v1/cart - Add to Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L265), `request.post · request .post("<fixture text>")` (L265), `testProduct1._id.toString` (L268)
- **Expected assertions** `request .post("<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 10, }) .expect(401)` (L265), `expect(response.body.success).toBe(false)` (L273), `expect(response.body.success)` (L273)

#### should fetch cart with populated products

- **Declaration** [tests/integration/cart.integration.test.js:297](Production/b2b-backend/tests/integration/cart.integration.test.js#L297) `Cart Module - Integration Tests`, `GET /api/v1/cart - Get Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L298), `request.get · request .get("<fixture text>")` (L298)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L298), `expect(response.body.success).toBe(true)` (L303), `expect(response.body.success)` (L303), `expect(response.body.data.items).toHaveLength(2)` (L304), `expect(response.body.data.items)` (L304), `expect(response.body.data.items[0].productId).toHaveProperty("<fixture text>")` (L305), `expect(response.body.data.items[0].productId)` (L305), `expect(response.body.data.items[0].productId).toHaveProperty("<fixture text>")` (L306), `expect(response.body.data.items[0].productId)` (L306)

#### should return empty cart for new user

- **Declaration** [tests/integration/cart.integration.test.js:309](Production/b2b-backend/tests/integration/cart.integration.test.js#L309) `Cart Module - Integration Tests`, `GET /api/v1/cart - Get Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `User.create · User.create({ ...generateTestUser({ email: "<fixture text>", mobile: "<fixture text>", }), password: await hashPassword("<fixture text>"), role: ROLES.B2B_CUSTOMER, status: USER_STATUS. …` (L311), `generateTestUser` (L312), `hashPassword` (L316), `send` (L321), `request.post · request .post("<fixture text>")` (L321), `set` (L325), `request.get · request .get("<fixture text>")` (L325)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L325), `expect(response.body.success).toBe(true)` (L330), `expect(response.body.success)` (L330), `expect(response.body.data).toBeNull()` (L331), `expect(response.body.data)` (L331)

#### should reject unauthenticated request

- **Declaration** [tests/integration/cart.integration.test.js:334](Production/b2b-backend/tests/integration/cart.integration.test.js#L334) `Cart Module - Integration Tests`, `GET /api/v1/cart - Get Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L335)
- **Expected assertions** `request .get("<fixture text>") .expect(401)` (L335), `expect(response.body.success).toBe(false)` (L339), `expect(response.body.success)` (L339)

#### should remove product from cart

- **Declaration** [tests/integration/cart.integration.test.js:362](Production/b2b-backend/tests/integration/cart.integration.test.js#L362) `Cart Module - Integration Tests`, `DELETE /api/v1/cart/:productId - Remove from Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L363), `request.delete · request .delete("<fixture text>")` (L363), `response.body.data.items.productId._id.toString` (L370), `testProduct2._id.toString` (L370)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L363), `expect(response.body.success).toBe(true)` (L368), `expect(response.body.success)` (L368), `expect(response.body.data.items).toHaveLength(1)` (L369), `expect(response.body.data.items)` (L369), `expect(response.body.data.items[0].productId._id.toString()).toBe(testProduct2._id.toString())` (L370), `expect(response.body.data.items[0].productId._id.toString())` (L370)

#### should handle removing non-existent product gracefully

- **Declaration** [tests/integration/cart.integration.test.js:373](Production/b2b-backend/tests/integration/cart.integration.test.js#L373) `Cart Module - Integration Tests`, `DELETE /api/v1/cart/:productId - Remove from Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L375), `request.delete · request .delete("<fixture text>")` (L375)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L375), `expect(response.body.success).toBe(true)` (L380), `expect(response.body.success)` (L380), `expect(response.body.data.items).toHaveLength(2)` (L381), `expect(response.body.data.items)` (L381)

#### should reject invalid product ID

- **Declaration** [tests/integration/cart.integration.test.js:384](Production/b2b-backend/tests/integration/cart.integration.test.js#L384) `Cart Module - Integration Tests`, `DELETE /api/v1/cart/:productId - Remove from Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L385), `request.delete · request .delete("<fixture text>")` (L385)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(400)` (L385), `expect(response.body.success).toBe(false)` (L390), `expect(response.body.success)` (L390)

#### should reject when cart does not exist

- **Declaration** [tests/integration/cart.integration.test.js:393](Production/b2b-backend/tests/integration/cart.integration.test.js#L393) `Cart Module - Integration Tests`, `DELETE /api/v1/cart/:productId - Remove from Cart`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Cart.deleteMany · Cart.deleteMany({ userId: testUser._id })` (L395), `set` (L397), `request.delete · request .delete("<fixture text>")` (L397)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(404)` (L397), `expect(response.body.success).toBe(false)` (L402), `expect(response.body.success)` (L402)

#### should maintain cart across sessions

- **Declaration** [tests/integration/cart.integration.test.js:407](Production/b2b-backend/tests/integration/cart.integration.test.js#L407) `Cart Module - Integration Tests`, `Cart Persistence & Consistency`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L409), `set` (L409), `request.post · request .post("<fixture text>")` (L409), `testProduct1._id.toString` (L413), `send` (L418), `request.post · request .post("<fixture text>")` (L418), `set` (L424), `request.get · request .get("<fixture text>")` (L424), `response.body.data.items.productId._id.toString` (L430), `testProduct1._id.toString` (L430)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L424), `expect(response.body.data.items).toHaveLength(1)` (L429), `expect(response.body.data.items)` (L429), `expect(response.body.data.items[0].productId._id.toString()).toBe(testProduct1._id.toString())` (L430), `expect(response.body.data.items[0].productId._id.toString())` (L430)

#### should handle stale product references (deleted product)

- **Declaration** [tests/integration/cart.integration.test.js:433](Production/b2b-backend/tests/integration/cart.integration.test.js#L433) `Cart Module - Integration Tests`, `Cart Persistence & Consistency`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L435), `set` (L435), `request.post · request .post("<fixture text>")` (L435), `testProduct1._id.toString` (L439), `Product.findByIdAndDelete · Product.findByIdAndDelete(testProduct1._id)` (L444), `set` (L447), `request.get · request .get("<fixture text>")` (L447)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L447), `expect(response.body.success).toBe(true)` (L453), `expect(response.body.success)` (L453)

#### should enforce unique cart per user

- **Declaration** [tests/integration/cart.integration.test.js:456](Production/b2b-backend/tests/integration/cart.integration.test.js#L456) `Cart Module - Integration Tests`, `Cart Persistence & Consistency`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Cart.create · Cart.create({ userId: testUser._id, items: [{ productId: testProduct1._id, quantity: 10 }], })` (L458), `Cart.create · Cart.create({ userId: testUser._id, items: [{ productId: testProduct2._id, quantity: 5 }], })` (L464)
- **Expected assertions** `expect( Cart.create({ userId: testUser._id, items: [{ productId: testProduct2._id, quantity: 5 }], }) ).rejects.toThrow()` (L463), `expect( Cart.create({ userId: testUser._id, items: [{ productId: testProduct2._id, quantity: 5 }], }) )` (L463)

#### should validate stock availability when fetching cart

- **Declaration** [tests/integration/cart.integration.test.js:471](Production/b2b-backend/tests/integration/cart.integration.test.js#L471) `Cart Module - Integration Tests`, `Cart Persistence & Consistency`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L473), `set` (L473), `request.post · request .post("<fixture text>")` (L473), `testProduct2._id.toString` (L477), `testProduct2.save · testProduct2.save()` (L483), `set` (L486), `request.get · request .get("<fixture text>")` (L486)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L486), `expect(response.body.success).toBe(true)` (L492), `expect(response.body.success)` (L492)

#### should handle large cart (many items)

- **Declaration** [tests/integration/cart.integration.test.js:498](Production/b2b-backend/tests/integration/cart.integration.test.js#L498) `Cart Module - Integration Tests`, `Cart Size & Limits`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `seedProduct` (L500), `seedInventory` (L508), `send` (L514), `set` (L514), `request.post · request .post("<fixture text>")` (L514), `product._id.toString` (L518), `set` (L524), `request.get · request .get("<fixture text>")` (L524)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: product._id.toString(), quantity: 5, }) .expect(200)` (L514), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L524), `expect(response.body.data.items).toHaveLength(20)` (L529), `expect(response.body.data.items)` (L529)

#### should handle very large quantity in cart

- **Declaration** [tests/integration/cart.integration.test.js:532](Production/b2b-backend/tests/integration/cart.integration.test.js#L532) `Cart Module - Integration Tests`, `Cart Size & Limits`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Inventory.findOneAndUpdate · Inventory.findOneAndUpdate( { productId: testProduct1._id, warehouseId: testWarehouse._id }, { stock: 10000 } )` (L533), `send` (L538), `set` (L538), `request.post · request .post("<fixture text>")` (L538), `testProduct1._id.toString` (L542)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 5000, }) .expect(200)` (L538), `expect(response.body.data.items[0].quantity).toBe(5000)` (L547), `expect(response.body.data.items[0].quantity)` (L547)

### tests/integration/category.integration.test.js

- **Source** [tests/integration/category.integration.test.js:1](Production/b2b-backend/tests/integration/category.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), `mongoose` (`default as mongoose`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/category/category.model.js](Production/b2b-backend/src/modules/category/category.model.js) (`default as Category`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `generateTestUser`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/constants/userStatus.js](Production/b2b-backend/src/constants/userStatus.js) (`USER_STATUS`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Category Module - Integration Tests · describe` (L24), `POST /api/v1/categories - Create Category · describe` (L89), `GET /api/v1/categories - Get Categories · describe` (L230), `GET /api/v1/categories/:id - Get Category By ID · describe` (L261), `PUT /api/v1/categories/:id - Update Category · describe` (L300), `DELETE /api/v1/categories/:id - Delete Category · describe` (L383), `Category Hierarchy Tests · describe` (L474), `Category Slug Generation · describe` (L527)
- **Setup, teardown and mocks** `beforeEach` (L31), `afterEach` (L85), `beforeEach` (L231), `beforeEach` (L264), `beforeEach` (L303), `beforeEach` (L386), `beforeEach` (L479)
- **Current file outcome** passed · 24 result cases
- **Historical artifact file outcome** failed · 23 result cases

#### should create a category with valid data (admin)

- **Declaration** [tests/integration/category.integration.test.js:90](Production/b2b-backend/tests/integration/category.integration.test.js#L90) `Category Module - Integration Tests`, `POST /api/v1/categories - Create Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L95), `set` (L95), `set` (L95), `set` (L95), `request.post · request .post("<fixture text>")` (L95), `Category.findById · Category.findById(response.body.data._id)` (L109)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(categoryData) .expect(200)` (L95), `expect(response.body.success).toBe(true)` (L103), `expect(response.body.success)` (L103), `expect(response.body.data).toHaveProperty("<fixture text>")` (L104), `expect(response.body.data)` (L104), `expect(response.body.data.name).toBe(categoryData.name)` (L105), `expect(response.body.data.name)` (L105), `expect(response.body.data.isActive).toBe(true)` (L106), `expect(response.body.data.isActive)` (L106), `expect(saved).toBeDefined()` (L110), `expect(saved)` (L110), `expect(saved.name).toBe(categoryData.name)` (L111), `expect(saved.name)` (L111)

#### should create nested category with valid parent

- **Declaration** [tests/integration/category.integration.test.js:114](Production/b2b-backend/tests/integration/category.integration.test.js#L114) `Category Module - Integration Tests`, `POST /api/v1/categories - Create Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Category.create · Category.create({ name: "<fixture text>", slug: "<fixture text>", })` (L116), `parent._id.toString` (L123), `send` (L126), `set` (L126), `set` (L126), `set` (L126), `request.post · request .post("<fixture text>")` (L126), `parent._id.toString` (L136)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(subcategoryData) .expect(200)` (L126), `expect(response.body.success).toBe(true)` (L134), `expect(response.body.success)` (L134), `expect(response.body.data.name).toBe(subcategoryData.name)` (L135), `expect(response.body.data.name)` (L135), `expect(response.body.data.parentId).toBe(parent._id.toString())` (L136), `expect(response.body.data.parentId)` (L136)

#### should reject category creation with missing name

- **Declaration** [tests/integration/category.integration.test.js:139](Production/b2b-backend/tests/integration/category.integration.test.js#L139) `Category Module - Integration Tests`, `POST /api/v1/categories - Create Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L142), `set` (L142), `set` (L142), `set` (L142), `request.post · request .post("<fixture text>")` (L142)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L142), `expect(response.body.success).toBe(false)` (L150), `expect(response.body.success)` (L150), `expect(response.body.message).toMatch("<fixture text>")` (L151), `expect(response.body.message)` (L151)

#### should reject duplicate category name at same level

- **Declaration** [tests/integration/category.integration.test.js:154](Production/b2b-backend/tests/integration/category.integration.test.js#L154) `Category Module - Integration Tests`, `POST /api/v1/categories - Create Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Category.create · Category.create({ name: "<fixture text>", slug: "<fixture text>", parentId: null, })` (L156), `send` (L167), `set` (L167), `set` (L167), `set` (L167), `request.post · request .post("<fixture text>")` (L167)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(duplicateData) .expect(400)` (L167), `expect(response.body.success).toBe(false)` (L175), `expect(response.body.success)` (L175), `expect(response.body.message).toMatch("<fixture text>")` (L176), `expect(response.body.message)` (L176)

#### should create category with non-existent parentId (production does not validate parent existence)

- **Declaration** [tests/integration/category.integration.test.js:179](Production/b2b-backend/tests/integration/category.integration.test.js#L179) `Category Module - Integration Tests`, `POST /api/v1/categories - Create Category`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `toString` (L182), `send` (L185), `set` (L185), `set` (L185), `set` (L185), `request.post · request .post("<fixture text>")` (L185)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(200)` (L185), `expect(response.body.success).toBe(true)` (L193), `expect(response.body.success)` (L193), `expect(response.body.data.parentId).toBe(invalidData.parentId)` (L194), `expect(response.body.data.parentId)` (L194)

#### should reject category creation by non-admin

- **Declaration** [tests/integration/category.integration.test.js:197](Production/b2b-backend/tests/integration/category.integration.test.js#L197) `Category Module - Integration Tests`, `POST /api/v1/categories - Create Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L202), `set` (L202), `set` (L202), `set` (L202), `request.post · request .post("<fixture text>")` (L202)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", customerToken.csrf) .set("<fixture text>", "<fixture text>") .send(categoryData) .expect(403)` (L202), `expect(response.body.success).toBe(false)` (L210), `expect(response.body.success)` (L210)

#### should trim whitespace from category name

- **Declaration** [tests/integration/category.integration.test.js:213](Production/b2b-backend/tests/integration/category.integration.test.js#L213) `Category Module - Integration Tests`, `POST /api/v1/categories - Create Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L218), `set` (L218), `set` (L218), `set` (L218), `request.post · request .post("<fixture text>")` (L218)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(categoryData) .expect(200)` (L218), `expect(response.body.data.name).toBe("<fixture text>")` (L226), `expect(response.body.data.name)` (L226)

#### should fetch all categories

- **Declaration** [tests/integration/category.integration.test.js:240](Production/b2b-backend/tests/integration/category.integration.test.js#L240) `Category Module - Integration Tests`, `GET /api/v1/categories - Get Categories`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L241), `Array.isArray` (L246)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L241), `expect(response.body.success).toBe(true)` (L245), `expect(response.body.success)` (L245), `expect(Array.isArray(response.body.data)).toBe(true)` (L246), `expect(Array.isArray(response.body.data))` (L246), `expect(response.body.data.length).toBeGreaterThan(0)` (L247), `expect(response.body.data.length)` (L247)

#### should include inactive categories in results

- **Declaration** [tests/integration/category.integration.test.js:250](Production/b2b-backend/tests/integration/category.integration.test.js#L250) `Category Module - Integration Tests`, `GET /api/v1/categories - Get Categories`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L251), `categories.find · categories.find(c => c.name === "<fixture text>")` (L256)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L251), `expect(inactiveCategory).toBeDefined()` (L257), `expect(inactiveCategory)` (L257)

#### should fetch category by valid ID

- **Declaration** [tests/integration/category.integration.test.js:271](Production/b2b-backend/tests/integration/category.integration.test.js#L271) `Category Module - Integration Tests`, `GET /api/v1/categories/:id - Get Category By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L272), `testCategory._id.toString` (L277)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L272), `expect(response.body.success).toBe(true)` (L276), `expect(response.body.success)` (L276), `expect(response.body.data._id).toBe(testCategory._id.toString())` (L277), `expect(response.body.data._id)` (L277), `expect(response.body.data.name).toBe(testCategory.name)` (L278), `expect(response.body.data.name)` (L278)

#### should return 404 for non-existent category

- **Declaration** [tests/integration/category.integration.test.js:281](Production/b2b-backend/tests/integration/category.integration.test.js#L281) `Category Module - Integration Tests`, `GET /api/v1/categories/:id - Get Category By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L283)
- **Expected assertions** `request .get("<fixture text>") .expect(404)` (L283), `expect(response.body.success).toBe(false)` (L287), `expect(response.body.success)` (L287), `expect(response.body.message).toMatch("<fixture text>")` (L288), `expect(response.body.message)` (L288)

#### should return 400 for invalid ObjectId

- **Declaration** [tests/integration/category.integration.test.js:291](Production/b2b-backend/tests/integration/category.integration.test.js#L291) `Category Module - Integration Tests`, `GET /api/v1/categories/:id - Get Category By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L292)
- **Expected assertions** `request .get("<fixture text>") .expect(400)` (L292), `expect(response.body.success).toBe(false)` (L296), `expect(response.body.success)` (L296)

#### should update category with valid data (admin)

- **Declaration** [tests/integration/category.integration.test.js:310](Production/b2b-backend/tests/integration/category.integration.test.js#L310) `Category Module - Integration Tests`, `PUT /api/v1/categories/:id - Update Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L315), `set` (L315), `set` (L315), `set` (L315), `request.put · request .put("<fixture text>")` (L315), `Category.findById · Category.findById(testCategory._id)` (L327)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(updateData) .expect(200)` (L315), `expect(response.body.success).toBe(true)` (L323), `expect(response.body.success)` (L323), `expect(response.body.data.name).toBe(updateData.name)` (L324), `expect(response.body.data.name)` (L324), `expect(updated.name).toBe(updateData.name)` (L328), `expect(updated.name)` (L328)

#### should allow partial updates

- **Declaration** [tests/integration/category.integration.test.js:331](Production/b2b-backend/tests/integration/category.integration.test.js#L331) `Category Module - Integration Tests`, `PUT /api/v1/categories/:id - Update Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L336), `set` (L336), `set` (L336), `set` (L336), `request.put · request .put("<fixture text>")` (L336)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(updateData) .expect(200)` (L336), `expect(response.body.success).toBe(true)` (L344), `expect(response.body.success)` (L344), `expect(response.body.data.isActive).toBe(false)` (L345), `expect(response.body.data.isActive)` (L345), `expect(response.body.data.name).toBe(testCategory.name)` (L346), `expect(response.body.data.name)` (L346)

#### should reject update for non-existent category

- **Declaration** [tests/integration/category.integration.test.js:349](Production/b2b-backend/tests/integration/category.integration.test.js#L349) `Category Module - Integration Tests`, `PUT /api/v1/categories/:id - Update Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L355), `set` (L355), `set` (L355), `set` (L355), `request.put · request .put("<fixture text>")` (L355)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(updateData) .expect(404)` (L355), `expect(response.body.success).toBe(false)` (L363), `expect(response.body.success)` (L363)

#### should prevent unauthorized update

- **Declaration** [tests/integration/category.integration.test.js:366](Production/b2b-backend/tests/integration/category.integration.test.js#L366) `Category Module - Integration Tests`, `PUT /api/v1/categories/:id - Update Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L371), `set` (L371), `set` (L371), `set` (L371), `request.put · request .put("<fixture text>")` (L371)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", customerToken.csrf) .set("<fixture text>", "<fixture text>") .send(updateData) .expect(403)` (L371), `expect(response.body.success).toBe(false)` (L379), `expect(response.body.success)` (L379)

#### should delete an unreferenced category by super admin

- **Declaration** [tests/integration/category.integration.test.js:393](Production/b2b-backend/tests/integration/category.integration.test.js#L393) `Category Module - Integration Tests`, `DELETE /api/v1/categories/:id - Delete Category`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L394), `set` (L394), `set` (L394), `request.delete · request .delete("<fixture text>")` (L394), `Category.findById · Category.findById(testCategory._id)` (L404)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", superAdminToken.csrf) .set("<fixture text>", "<fixture text>") .expect(200)` (L394), `expect(response.body.success).toBe(true)` (L401), `expect(response.body.success)` (L401), `expect(deleted).toBeNull()` (L405), `expect(deleted)` (L405)

#### should preserve a category when products are linked

- **Declaration** [tests/integration/category.integration.test.js:408](Production/b2b-backend/tests/integration/category.integration.test.js#L408) `Category Module - Integration Tests`, `DELETE /api/v1/categories/:id - Delete Category`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Product.create · Product.create({ name: "<fixture text>", price: 1000, categoryId: testCategory._id, })` (L409), `set` (L415), `set` (L415), `set` (L415), `request.delete · request .delete("<fixture text>")` (L415), `Category.findById · Category.findById(testCategory._id)` (L424)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", superAdminToken.csrf) .set("<fixture text>", "<fixture text>") .expect(409)` (L415), `expect(response.body.success).toBe(false)` (L422), `expect(response.body.success)` (L422), `expect(deleted).not.toBeNull()` (L425), `expect(deleted)` (L425)

#### should reject deletion for non-existent category

- **Declaration** [tests/integration/category.integration.test.js:428](Production/b2b-backend/tests/integration/category.integration.test.js#L428) `Category Module - Integration Tests`, `DELETE /api/v1/categories/:id - Delete Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L430), `set` (L430), `set` (L430), `request.delete · request .delete("<fixture text>")` (L430)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", superAdminToken.csrf) .set("<fixture text>", "<fixture text>") .expect(404)` (L430), `expect(response.body.success).toBe(false)` (L437), `expect(response.body.success)` (L437)

#### should prevent unauthorized deletion

- **Declaration** [tests/integration/category.integration.test.js:440](Production/b2b-backend/tests/integration/category.integration.test.js#L440) `Category Module - Integration Tests`, `DELETE /api/v1/categories/:id - Delete Category`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L441), `set` (L441), `set` (L441), `request.delete · request .delete("<fixture text>")` (L441), `Category.findById · Category.findById(testCategory._id)` (L451)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", customerToken.csrf) .set("<fixture text>", "<fixture text>") .expect(403)` (L441), `expect(response.body.success).toBe(false)` (L448), `expect(response.body.success)` (L448), `expect(stillExists).toBeDefined()` (L452), `expect(stillExists)` (L452)

#### should return 403 for admin while preserving edit access

- **Declaration** [tests/integration/category.integration.test.js:455](Production/b2b-backend/tests/integration/category.integration.test.js#L455) `Category Module - Integration Tests`, `DELETE /api/v1/categories/:id - Delete Category`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L456), `set` (L456), `set` (L456), `set` (L456), `request.delete · request .delete("<fixture text>")` (L456), `send` (L464), `set` (L464), `set` (L464), `set` (L464), `request.put · request .put("<fixture text>")` (L464)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send({ role: ROLES.SUPER_ADMIN }) .expect(403)` (L456), `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send({ name: "<fixture text>" }) .expect(200)` (L464)

#### should expose child categories in flat GET /categories list

- **Declaration** [tests/integration/category.integration.test.js:500](Production/b2b-backend/tests/integration/category.integration.test.js#L500) `Category Module - Integration Tests`, `Category Hierarchy Tests`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L501), `response.body.data.filter` (L506), `String` (L507), `parentCategory._id.toString` (L507), `children.some` (L509), `c._id.toString` (L509), `childCategory._id.toString` (L509)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L501), `expect(response.body.success).toBe(true)` (L505), `expect(response.body.success)` (L505), `expect(children.some((c) => c._id.toString() === childCategory._id.toString())).toBe(true)` (L509), `expect(children.some((c) => c._id.toString() === childCategory._id.toString()))` (L509)

#### should preserve a category that has child categories

- **Declaration** [tests/integration/category.integration.test.js:512](Production/b2b-backend/tests/integration/category.integration.test.js#L512) `Category Module - Integration Tests`, `Category Hierarchy Tests`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L513), `set` (L513), `set` (L513), `request.delete · request .delete("<fixture text>")` (L513), `Category.findById · Category.findById(childCategory._id)` (L520), `Category.findById · Category.findById(grandchildCategory._id)` (L521), `String` (L523), `childCategory._id.toString` (L523)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", superAdminToken.csrf) .set("<fixture text>", "<fixture text>") .expect(409)` (L513), `expect(await Category.findById(childCategory._id)).not.toBeNull()` (L520), `expect(await Category.findById(childCategory._id))` (L520), `expect(grandchild).toBeDefined()` (L522), `expect(grandchild)` (L522), `expect(String(grandchild.parentId)).toBe(childCategory._id.toString())` (L523), `expect(String(grandchild.parentId))` (L523)

#### should auto-generate slug from name

- **Declaration** [tests/integration/category.integration.test.js:528](Production/b2b-backend/tests/integration/category.integration.test.js#L528) `Category Module - Integration Tests`, `Category Slug Generation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L533), `set` (L533), `set` (L533), `set` (L533), `request.post · request .post("<fixture text>")` (L533)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", adminToken.csrf) .set("<fixture text>", "<fixture text>") .send(categoryData) .expect(200)` (L533), `expect(response.body.data.slug).toBeDefined()` (L541), `expect(response.body.data.slug)` (L541), `expect(response.body.data.slug).toMatch("<fixture text>")` (L542), `expect(response.body.data.slug)` (L542)

### tests/integration/checkout.integration.test.js

- **Source** [tests/integration/checkout.integration.test.js:1](Production/b2b-backend/tests/integration/checkout.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), `mongoose` (`default as mongoose`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/cart/cart.model.js](Production/b2b-backend/src/modules/cart/cart.model.js) (`default as Cart`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedCheckoutFixture`, `seedProduct`, `seedInventory`, `seedActiveUser`, `computeExpectedOrderTotal`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`withCsrf`, `bearerHeaders`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/paymentStatus.js](Production/b2b-backend/src/constants/paymentStatus.js) (`PAYMENT_STATUS`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Checkout Workflow - End-to-End Tests · describe` (L31), `Complete Checkout Flow - COD · describe` (L75), `Complete Checkout Flow - ONLINE Payment · describe` (L241), `Concurrent Checkout Scenarios · describe` (L326), `Checkout Validation & Edge Cases · describe` (L443), `Checkout Failure Recovery · describe` (L615), `Checkout Order Lifecycle · describe` (L715)
- **Setup, teardown and mocks** `beforeEach` (L41), `afterEach` (L71)
- **Current file outcome** passed · 16 result cases
- **Historical artifact file outcome** failed · 16 result cases

#### should complete full checkout: add to cart → checkout → order created → inventory updated

- **Declaration** [tests/integration/checkout.integration.test.js:76](Production/b2b-backend/tests/integration/checkout.integration.test.js#L76) `Checkout Workflow - End-to-End Tests`, `Complete Checkout Flow - COD`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L78), `set` (L78), `request.post · request .post("<fixture text>")` (L78), `testProduct1._id.toString` (L82), `send` (L87), `set` (L87), `request.post · request .post("<fixture text>")` (L87), `testProduct2._id.toString` (L91), `set` (L97), `request.get · request .get("<fixture text>")` (L97), `send` (L105), `set` (L105), `set` (L105), `set` (L105), `request.post · request .post("<fixture text>")` (L105), `set` (L120), `request.get · request .get("<fixture text>")` (L120), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id })` (L128), `Inventory.findOne · Inventory.findOne({ productId: testProduct2._id })` (L129), `set` (L135), `request.get · request .get("<fixture text>")` (L135)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 10, }) .expect(200)` (L78), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct2._id.toString(), quantity: 5, }) .expect(200)` (L87), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L97), `expect(cartResponse.body.data.items).toHaveLength(2)` (L102), `expect(cartResponse.body.data.items)` (L102), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", customerSession.csrfToken) .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L105), `expect(orderResponse.body.data.status).toBe(ORDER_STATUS.CONFIRMED)` (L117), `expect(orderResponse.body.data.status)` (L117), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L120), `expect(clearedCartResponse.body.data.items).toHaveLength(0)` (L125), `expect(clearedCartResponse.body.data.items)` (L125), `expect(inventory1.stock).toBe(90)` (L131), `expect(inventory1.stock)` (L131), `expect(inventory2.stock).toBe(45)` (L132), `expect(inventory2.stock)` (L132), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L135), `expect(fetchedOrderResponse.body.data._id).toBe(orderId)` (L140), `expect(fetchedOrderResponse.body.data._id)` (L140)

#### should handle checkout with partial stock availability

- **Declaration** [tests/integration/checkout.integration.test.js:143](Production/b2b-backend/tests/integration/checkout.integration.test.js#L143) `Checkout Workflow - End-to-End Tests`, `Complete Checkout Flow - COD`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L145), `set` (L145), `request.post · request .post("<fixture text>")` (L145), `lowStockProduct._id.toString` (L149), `send` (L155), `set` (L155), `set` (L155), `set` (L155), `request.post · request .post("<fixture text>")` (L155), `Inventory.findOne · Inventory.findOne({ productId: lowStockProduct._id, warehouseId: testWarehouse._id, })` (L169), `send` (L176), `set` (L176), `request.post · request .post("<fixture text>")` (L176), `lowStockProduct._id.toString` (L180)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: lowStockProduct._id.toString(), quantity: 5, // Exactly available stock }) .expect(200)` (L145), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", customerSession.csrfToken) .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L155), `expect(response1.body.success).toBe(true)` (L166), `expect(response1.body.success)` (L166), `expect(inventoryUpdated.stock).toBe(0)` (L173), `expect(inventoryUpdated.stock)` (L173), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: lowStockProduct._id.toString(), quantity: 5, }) .expect(400)` (L176), `expect(addToCartResponse.body.message).toMatch("<fixture text>")` (L185), `expect(addToCartResponse.body.message)` (L185)

#### should rollback inventory on order creation failure

- **Declaration** [tests/integration/checkout.integration.test.js:188](Production/b2b-backend/tests/integration/checkout.integration.test.js#L188) `Checkout Workflow - End-to-End Tests`, `Complete Checkout Flow - COD`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L192), `set` (L192), `request.post · request .post("<fixture text>")` (L192), `testProduct1._id.toString` (L196), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id, warehouseId: testWarehouse._id, })` (L200), `send` (L207), `set` (L207), `set` (L207), `set` (L207), `request.post · request .post("<fixture text>")` (L207), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id, warehouseId: testWarehouse._id, })` (L221), `set` (L228), `request.get · request .get("<fixture text>")` (L228), `Order.countDocuments · Order.countDocuments({ userId: testUser._id })` (L236)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", customerSession.csrfToken) .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: {}, // Invalid address }) .expect(400)` (L207), `expect(response.body.success).toBe(false)` (L218), `expect(response.body.success)` (L218), `expect(inventoryAfterFailure.stock).toBe(initialStock)` (L225), `expect(inventoryAfterFailure.stock)` (L225), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L228), `expect(cartAfterFailure.body.data.items).toHaveLength(1)` (L233), `expect(cartAfterFailure.body.data.items)` (L233), `expect(orderCount).toBe(0)` (L237), `expect(orderCount)` (L237)

#### should complete checkout with payment pending: cart → order → inventory reserved

- **Declaration** [tests/integration/checkout.integration.test.js:242](Production/b2b-backend/tests/integration/checkout.integration.test.js#L242) `Checkout Workflow - End-to-End Tests`, `Complete Checkout Flow - ONLINE Payment`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L244), `set` (L244), `request.post · request .post("<fixture text>")` (L244), `testProduct1._id.toString` (L248), `send` (L253), `set` (L253), `set` (L253), `set` (L253), `request.post · request .post("<fixture text>")` (L253), `set` (L268), `request.get · request .get("<fixture text>")` (L268), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id, warehouseId: testWarehouse._id, })` (L276), `redisClient.get · redisClient.get(reservationKey)` (L284)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", customerSession.csrfToken) .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L253), `expect(orderResponse.body.data.status).toBe(ORDER_STATUS.PENDING_PAYMENT)` (L264), `expect(orderResponse.body.data.status)` (L264), `expect(orderResponse.body.data.paymentStatus).toBe(PAYMENT_STATUS.PENDING)` (L265), `expect(orderResponse.body.data.paymentStatus)` (L265), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L268), `expect(cartResponse.body.data.items.length).toBeGreaterThan(0)` (L273), `expect(cartResponse.body.data.items.length)` (L273), `expect(inventoryAfterCheckout.stock).toBe(100)` (L280), `expect(inventoryAfterCheckout.stock)` (L280), `expect(reservation).toBeTruthy()` (L285), `expect(reservation)` (L285)

#### should expire reservation after timeout

- **Declaration** [tests/integration/checkout.integration.test.js:288](Production/b2b-backend/tests/integration/checkout.integration.test.js#L288) `Checkout Workflow - End-to-End Tests`, `Complete Checkout Flow - ONLINE Payment`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L289), `set` (L289), `request.post · request .post("<fixture text>")` (L289), `testProduct1._id.toString` (L293), `send` (L297), `set` (L297), `request.post · request .post("<fixture text>")` (L297), `redisClient.del` (L310), `send` (L313), `set` (L313), `request.post · request .post("<fixture text>")` (L313), `testProduct1._id.toString` (L317)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L297), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 10, }) .expect(200)` (L313), `expect(addToCartResponse.body.success).toBe(true)` (L322), `expect(addToCartResponse.body.success)` (L322)

#### should handle concurrent checkouts for same product safely

- **Declaration** [tests/integration/checkout.integration.test.js:327](Production/b2b-backend/tests/integration/checkout.integration.test.js#L327) `Checkout Workflow - End-to-End Tests`, `Concurrent Checkout Scenarios`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Inventory.findOneAndUpdate · Inventory.findOneAndUpdate( { productId: testProduct1._id, warehouseId: testWarehouse._id }, { stock: 15 } )` (L328), `seedActiveUser` (L333), `send` (L340), `set` (L340), `request.post · request .post("<fixture text>")` (L340), `testProduct1._id.toString` (L344), `send` (L348), `set` (L348), `request.post · request .post("<fixture text>")` (L348), `testProduct1._id.toString` (L352), `send` (L357), `set` (L357), `request.post · request .post("<fixture text>")` (L357), `send` (L365), `set` (L365), `request.post · request .post("<fixture text>")` (L365), `Promise.allSettled` (L373), `results.filter` (L375), `results.filter` (L378), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id, warehouseId: testWarehouse._id, })` (L385)
- **Expected assertions** `expect(successes.length).toBe(1)` (L382), `expect(successes.length)` (L382), `expect(failures.length).toBe(1)` (L383), `expect(failures.length)` (L383), `expect(finalInventory.stock).toBe(5)` (L389), `expect(finalInventory.stock)` (L389)

#### should prevent overselling during concurrent checkouts

- **Declaration** [tests/integration/checkout.integration.test.js:392](Production/b2b-backend/tests/integration/checkout.integration.test.js#L392) `Checkout Workflow - End-to-End Tests`, `Concurrent Checkout Scenarios`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Inventory.findOneAndUpdate · Inventory.findOneAndUpdate( { productId: testProduct1._id, warehouseId: testWarehouse._id }, { stock: 12 } )` (L393), `seedActiveUser` (L400), `tokens.push` (L405), `send` (L407), `set` (L407), `request.post · request .post("<fixture text>")` (L407), `testProduct1._id.toString` (L411), `tokens.map` (L417), `send` (L418), `set` (L418), `request.post · request .post("<fixture text>")` (L418), `Promise.allSettled` (L427), `results.filter` (L429), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id, warehouseId: testWarehouse._id, })` (L434)
- **Expected assertions** `expect(successes.length).toBe(1)` (L432), `expect(successes.length)` (L432), `expect(finalInventory.stock).toBeGreaterThanOrEqual(0)` (L438), `expect(finalInventory.stock)` (L438), `expect(finalInventory.stock).toBe(2)` (L439), `expect(finalInventory.stock)` (L439)

#### should prevent checkout with inactive product in cart

- **Declaration** [tests/integration/checkout.integration.test.js:444](Production/b2b-backend/tests/integration/checkout.integration.test.js#L444) `Checkout Workflow - End-to-End Tests`, `Checkout Validation & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L446), `set` (L446), `request.post · request .post("<fixture text>")` (L446), `testProduct1._id.toString` (L450), `testProduct1.save · testProduct1.save()` (L456), `send` (L459), `set` (L459), `request.post · request .post("<fixture text>")` (L459)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(400)` (L459), `expect(response.body.success).toBe(false)` (L468), `expect(response.body.success)` (L468), `expect(response.body.message).toMatch("<fixture text>")` (L469), `expect(response.body.message)` (L469)

#### should prevent checkout when product is deleted

- **Declaration** [tests/integration/checkout.integration.test.js:472](Production/b2b-backend/tests/integration/checkout.integration.test.js#L472) `Checkout Workflow - End-to-End Tests`, `Checkout Validation & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L473), `set` (L473), `request.post · request .post("<fixture text>")` (L473), `testProduct1._id.toString` (L477), `Product.findByIdAndDelete · Product.findByIdAndDelete(testProduct1._id)` (L482), `send` (L485), `set` (L485), `request.post · request .post("<fixture text>")` (L485)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(404)` (L485), `expect(response.body.success).toBe(false)` (L494), `expect(response.body.success)` (L494)

#### should prevent checkout when cart quantity exceeds available stock

- **Declaration** [tests/integration/checkout.integration.test.js:497](Production/b2b-backend/tests/integration/checkout.integration.test.js#L497) `Checkout Workflow - End-to-End Tests`, `Checkout Validation & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L498), `set` (L498), `request.post · request .post("<fixture text>")` (L498), `testProduct1._id.toString` (L502), `Inventory.findOneAndUpdate · Inventory.findOneAndUpdate( { productId: testProduct1._id, warehouseId: testWarehouse._id }, { stock: 5 } )` (L506), `send` (L512), `set` (L512), `request.post · request .post("<fixture text>")` (L512)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(400)` (L512), `expect(response.body.success).toBe(false)` (L521), `expect(response.body.success)` (L521), `expect(response.body.message).toMatch("<fixture text>")` (L522), `expect(response.body.message)` (L522)

#### should handle price changes between cart and checkout

- **Declaration** [tests/integration/checkout.integration.test.js:525](Production/b2b-backend/tests/integration/checkout.integration.test.js#L525) `Checkout Workflow - End-to-End Tests`, `Checkout Validation & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L526), `set` (L526), `request.post · request .post("<fixture text>")` (L526), `testProduct1._id.toString` (L530), `testProduct1.save · testProduct1.save()` (L536), `send` (L539), `set` (L539), `request.post · request .post("<fixture text>")` (L539), `computeExpectedOrderTotal` (L549)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L539), `expect(response.body.data.totalAmount).toBe(computeExpectedOrderTotal(1500, 10))` (L549), `expect(response.body.data.totalAmount)` (L549)

#### should prevent checkout without authentication

- **Declaration** [tests/integration/checkout.integration.test.js:552](Production/b2b-backend/tests/integration/checkout.integration.test.js#L552) `Checkout Workflow - End-to-End Tests`, `Checkout Validation & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L553), `request.post · request .post("<fixture text>")` (L553)
- **Expected assertions** `request .post("<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(401)` (L553), `expect(response.body.success).toBe(false)` (L561), `expect(response.body.success)` (L561)

#### should handle very large cart (stress test)

- **Declaration** [tests/integration/checkout.integration.test.js:564](Production/b2b-backend/tests/integration/checkout.integration.test.js#L564) `Checkout Workflow - End-to-End Tests`, `Checkout Validation & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `seedProduct` (L568), `products.push` (L575), `seedInventory` (L577), `send` (L583), `set` (L583), `request.post · request .post("<fixture text>")` (L583), `product._id.toString` (L587), `send` (L593), `set` (L593), `request.post · request .post("<fixture text>")` (L593), `Inventory.findOne · Inventory.findOne({ productId: product._id, warehouseId: testWarehouse._id, })` (L606)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L593), `expect(response.body.data.items).toHaveLength(10)` (L602), `expect(response.body.data.items)` (L602), `expect(updated.stock).toBe(95)` (L610), `expect(updated.stock)` (L610)

#### should maintain cart state on checkout failure

- **Declaration** [tests/integration/checkout.integration.test.js:616](Production/b2b-backend/tests/integration/checkout.integration.test.js#L616) `Checkout Workflow - End-to-End Tests`, `Checkout Failure Recovery`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L617), `set` (L617), `request.post · request .post("<fixture text>")` (L617), `testProduct1._id.toString` (L621), `send` (L625), `set` (L625), `request.post · request .post("<fixture text>")` (L625), `testProduct2._id.toString` (L629), `send` (L634), `set` (L634), `request.post · request .post("<fixture text>")` (L634), `set` (L646), `request.get · request .get("<fixture text>")` (L646), `send` (L654), `set` (L654), `request.post · request .post("<fixture text>")` (L654)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", // Missing shipping address }) .expect(400)` (L634), `expect(response.body.success).toBe(false)` (L643), `expect(response.body.success)` (L643), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L646), `expect(cartAfterFailure.body.data.items).toHaveLength(2)` (L651), `expect(cartAfterFailure.body.data.items)` (L651), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L654), `expect(retryResponse.body.success).toBe(true)` (L663), `expect(retryResponse.body.success)` (L663)

#### should handle database transaction failure gracefully

- **Declaration** [tests/integration/checkout.integration.test.js:666](Production/b2b-backend/tests/integration/checkout.integration.test.js#L666) `Checkout Workflow - End-to-End Tests`, `Checkout Failure Recovery`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L667), `set` (L667), `request.post · request .post("<fixture text>")` (L667), `testProduct1._id.toString` (L671), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id, warehouseId: testWarehouse._id, })` (L676), `Cart.findOne · Cart.findOne({ userId: testUser._id })` (L681), `Order.countDocuments · Order.countDocuments({ userId: testUser._id })` (L682), `Inventory.findOneAndUpdate · Inventory.findOneAndUpdate( { productId: testProduct1._id, warehouseId: testWarehouse._id }, { stock: 5 } )` (L684), `send` (L689), `set` (L689), `request.post · request .post("<fixture text>")` (L689), `Order.countDocuments · Order.countDocuments({ userId: testUser._id })` (L701), `Cart.findOne · Cart.findOne({ userId: testUser._id })` (L704), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id, warehouseId: testWarehouse._id, })` (L707)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(400)` (L689), `expect(response.body.success).toBe(false)` (L698), `expect(response.body.success)` (L698), `expect(finalOrderCount).toBe(initialOrderCount)` (L702), `expect(finalOrderCount)` (L702), `expect(finalCart.items.length).toBe(initialCartCount)` (L705), `expect(finalCart.items.length)` (L705), `expect(finalInventory.stock).toBe(5)` (L711), `expect(finalInventory.stock)` (L711)

#### should transition through complete order lifecycle

- **Declaration** [tests/integration/checkout.integration.test.js:716](Production/b2b-backend/tests/integration/checkout.integration.test.js#L716) `Checkout Workflow - End-to-End Tests`, `Checkout Order Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L718), `set` (L718), `request.post · request .post("<fixture text>")` (L718), `testProduct1._id.toString` (L722), `send` (L727), `set` (L727), `request.post · request .post("<fixture text>")` (L727), `set` (L742), `request.get · request .get("<fixture text>")` (L742), `Array.isArray` (L747), `set` (L752), `request.get · request .get("<fixture text>")` (L752)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L727), `expect(orderResponse.body.data.status).toBe(ORDER_STATUS.CONFIRMED)` (L739), `expect(orderResponse.body.data.status)` (L739), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L742), `expect(Array.isArray(ordersListResponse.body.data)).toBe(true)` (L747), `expect(Array.isArray(ordersListResponse.body.data))` (L747), `expect(ordersListResponse.body.data).toHaveLength(1)` (L748), `expect(ordersListResponse.body.data)` (L748), `expect(ordersListResponse.body.data[0]._id).toBe(orderId)` (L749), `expect(ordersListResponse.body.data[0]._id)` (L749), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L752), `expect(singleOrderResponse.body.data._id).toBe(orderId)` (L757), `expect(singleOrderResponse.body.data._id)` (L757), `expect(singleOrderResponse.body.data.status).toBe(ORDER_STATUS.CONFIRMED)` (L758), `expect(singleOrderResponse.body.data.status)` (L758)

### tests/integration/circuit.breaker.test.js

- **Source** [tests/integration/circuit.breaker.test.js:1](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`, `afterEach`, `beforeAll`, `afterAll`), `mongoose` (`default as mongoose`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`)
- **Suite and modifiers** `Redis Circuit Breaker Tests · describe` (L11), `Circuit Breaker State Transitions · describe` (L52), `Redis Operations During Circuit States · describe` (L138), `Database Fallback for Locks · describe` (L179), `Concurrent Operations with Circuit Breaker · describe` (L239), `Circuit Breaker Recovery Scenarios · describe` (L274), `Graceful Degradation · describe` (L330), `Edge Cases · describe` (L379)
- **Setup, teardown and mocks** `beforeAll` (L13), `afterAll` (L24), `beforeEach` (L41), `jest.spyOn` (L353)
- **Current file outcome** passed · 22 result cases
- **Historical artifact file outcome** failed · 22 result cases

#### should start in CLOSED state

- **Declaration** [tests/integration/circuit.breaker.test.js:53](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L53) `Redis Circuit Breaker Tests`, `Circuit Breaker State Transitions`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L54), `expect(redisClient.circuitBreaker.state)` (L54), `expect(redisClient.circuitBreaker.failureCount).toBe(0)` (L55), `expect(redisClient.circuitBreaker.failureCount)` (L55)

#### should transition to OPEN after 5 consecutive failures

- **Declaration** [tests/integration/circuit.breaker.test.js:58](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L58) `Redis Circuit Breaker Tests`, `Circuit Breaker State Transitions`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L61)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L64), `expect(redisClient.circuitBreaker.state)` (L64), `expect(redisClient.circuitBreaker.failureCount).toBe(5)` (L65), `expect(redisClient.circuitBreaker.failureCount)` (L65), `expect(redisClient.circuitBreaker.nextAttempt).toBeDefined()` (L66), `expect(redisClient.circuitBreaker.nextAttempt)` (L66)

#### should block operations when OPEN

- **Declaration** [tests/integration/circuit.breaker.test.js:69](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L69) `Redis Circuit Breaker Tests`, `Circuit Breaker State Transitions`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L72), `redisClient.circuitBreaker.canAttempt` (L78)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L75), `expect(redisClient.circuitBreaker.state)` (L75), `expect(canAttempt).toBe(false)` (L79), `expect(canAttempt)` (L79)

#### should transition to HALF_OPEN after timeout

- **Declaration** [tests/integration/circuit.breaker.test.js:82](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L82) `Redis Circuit Breaker Tests`, `Circuit Breaker State Transitions`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L85), `Date.now` (L91), `redisClient.circuitBreaker.canAttempt` (L93)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L88), `expect(redisClient.circuitBreaker.state)` (L88), `expect(canAttempt).toBe(true)` (L94), `expect(canAttempt)` (L94), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L95), `expect(redisClient.circuitBreaker.state)` (L95)

#### should transition from HALF_OPEN to CLOSED after 2 successes

- **Declaration** [tests/integration/circuit.breaker.test.js:98](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L98) `Redis Circuit Breaker Tests`, `Circuit Breaker State Transitions`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordSuccess` (L104), `redisClient.circuitBreaker.recordSuccess` (L108)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L105), `expect(redisClient.circuitBreaker.state)` (L105), `expect(redisClient.circuitBreaker.successCount).toBe(1)` (L106), `expect(redisClient.circuitBreaker.successCount)` (L106), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L109), `expect(redisClient.circuitBreaker.state)` (L109), `expect(redisClient.circuitBreaker.successCount).toBe(0)` (L110), `expect(redisClient.circuitBreaker.successCount)` (L110), `expect(redisClient.circuitBreaker.failureCount).toBe(0)` (L111), `expect(redisClient.circuitBreaker.failureCount)` (L111)

#### should transition from HALF_OPEN back to OPEN on failure

- **Declaration** [tests/integration/circuit.breaker.test.js:114](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L114) `Redis Circuit Breaker Tests`, `Circuit Breaker State Transitions`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L120)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L121), `expect(redisClient.circuitBreaker.state)` (L121), `expect(redisClient.circuitBreaker.nextAttempt).toBeDefined()` (L122), `expect(redisClient.circuitBreaker.nextAttempt)` (L122)

#### should reset failure count on success in CLOSED state

- **Declaration** [tests/integration/circuit.breaker.test.js:125](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L125) `Redis Circuit Breaker Tests`, `Circuit Breaker State Transitions`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L127), `redisClient.circuitBreaker.recordFailure` (L128), `redisClient.circuitBreaker.recordSuccess` (L132)
- **Expected assertions** `expect(redisClient.circuitBreaker.failureCount).toBe(2)` (L129), `expect(redisClient.circuitBreaker.failureCount)` (L129), `expect(redisClient.circuitBreaker.failureCount).toBe(2)` (L133), `expect(redisClient.circuitBreaker.failureCount)` (L133), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L134), `expect(redisClient.circuitBreaker.state)` (L134)

#### should execute Redis operations when circuit is CLOSED

- **Declaration** [tests/integration/circuit.breaker.test.js:139](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L139) `Redis Circuit Breaker Tests`, `Redis Operations During Circuit States`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.set · redisClient.set("<fixture text>", "<fixture text>", "<fixture text>", 60)` (L142), `redisClient.get · redisClient.get("<fixture text>")` (L145)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L140), `expect(redisClient.circuitBreaker.state)` (L140), `expect(result).toBe("<fixture text>")` (L143), `expect(result)` (L143), `expect(value).toBe("<fixture text>")` (L146), `expect(value)` (L146)

#### should skip Redis operations when circuit is OPEN

- **Declaration** [tests/integration/circuit.breaker.test.js:149](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L149) `Redis Circuit Breaker Tests`, `Redis Operations During Circuit States`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L152), `redisClient.set · redisClient.set("<fixture text>", "<fixture text>")` (L158)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L155), `expect(redisClient.circuitBreaker.state)` (L155), `expect(result).toBeNull()` (L159), `expect(result)` (L159)

#### should attempt Redis operations in HALF_OPEN state

- **Declaration** [tests/integration/circuit.breaker.test.js:162](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L162) `Redis Circuit Breaker Tests`, `Redis Operations During Circuit States`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.canAttempt` (L168), `redisClient.set · redisClient.set("<fixture text>", "<fixture text>", "<fixture text>", 60)` (L172)
- **Expected assertions** `expect(canAttempt).toBe(true)` (L169), `expect(canAttempt)` (L169), `expect(redisClient.circuitBreaker.successCount).toBeGreaterThanOrEqual(0)` (L175), `expect(redisClient.circuitBreaker.successCount)` (L175)

#### should use database fallback when Redis is unavailable

- **Declaration** [tests/integration/circuit.breaker.test.js:180](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L180) `Redis Circuit Breaker Tests`, `Database Fallback for Locks`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L183), `Date.now` (L190), `redisClient.acquireLock` (L191), `Lock.findOne · Lock.findOne({ key: lockKey })` (L199), `redisClient.releaseLock` (L204)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L186), `expect(redisClient.circuitBreaker.state)` (L186), `expect(acquired).toBe(true)` (L194), `expect(acquired)` (L194), `expect(Lock).toBeDefined()` (L198), `expect(Lock)` (L198), `expect(lock).toBeDefined()` (L200), `expect(lock)` (L200), `expect(lock.value).toBe(lockValue)` (L201), `expect(lock.value)` (L201), `expect(released).toBe(true)` (L205), `expect(released)` (L205)

#### should return to Redis after circuit closes

- **Declaration** [tests/integration/circuit.breaker.test.js:208](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L208) `Redis Circuit Breaker Tests`, `Database Fallback for Locks`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L211), `Date.now` (L215), `redisClient.circuitBreaker.canAttempt` (L216), `redisClient.circuitBreaker.recordSuccess` (L219), `redisClient.circuitBreaker.recordSuccess` (L220), `Date.now` (L226), `redisClient.acquireLock` (L227), `redisClient.ttl` (L232), `redisClient.releaseLock` (L235)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L222), `expect(redisClient.circuitBreaker.state)` (L222), `expect(acquired).toBe(true)` (L229), `expect(acquired)` (L229), `expect(ttl).toBeGreaterThan(0)` (L233), `expect(ttl)` (L233)

#### should open circuit after threshold failures during concurrent operations

- **Declaration** [tests/integration/circuit.breaker.test.js:240](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L240) `Redis Circuit Breaker Tests`, `Concurrent Operations with Circuit Breaker`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L244), `redisClient.set · redisClient.set("<fixture text>", "<fixture text>", "<fixture text>", 60)` (L249)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L241), `expect(redisClient.circuitBreaker.state)` (L241), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L247), `expect(redisClient.circuitBreaker.state)` (L247), `expect(result === null &#124;&#124; result === "<fixture text>").toBe(true)` (L250), `expect(result === null &#124;&#124; result === "<fixture text>")` (L250)

#### should serialize circuit state updates safely

- **Declaration** [tests/integration/circuit.breaker.test.js:253](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L253) `Redis Circuit Breaker Tests`, `Concurrent Operations with Circuit Breaker`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `promises.push` (L258), `redisClient.circuitBreaker.recordFailure` (L260), `resolve` (L261), `Promise.all` (L266)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L269), `expect(redisClient.circuitBreaker.state)` (L269), `expect(redisClient.circuitBreaker.failureCount).toBeGreaterThanOrEqual(5)` (L270), `expect(redisClient.circuitBreaker.failureCount)` (L270)

#### should recover from temporary Redis outage

- **Declaration** [tests/integration/circuit.breaker.test.js:275](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L275) `Redis Circuit Breaker Tests`, `Circuit Breaker Recovery Scenarios`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L278), `Date.now` (L284), `redisClient.circuitBreaker.canAttempt` (L287), `redisClient.set · redisClient.set("<fixture text>", "<fixture text>", "<fixture text>", 60)` (L291), `redisClient.circuitBreaker.recordSuccess` (L292), `redisClient.set · redisClient.set("<fixture text>", "<fixture text>", "<fixture text>", 60)` (L294), `redisClient.circuitBreaker.recordSuccess` (L295), `redisClient.get · redisClient.get("<fixture text>")` (L301)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L281), `expect(redisClient.circuitBreaker.state)` (L281), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L288), `expect(redisClient.circuitBreaker.state)` (L288), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L298), `expect(redisClient.circuitBreaker.state)` (L298), `expect(value).toBe("<fixture text>")` (L302), `expect(value)` (L302)

#### should handle flapping Redis connection

- **Declaration** [tests/integration/circuit.breaker.test.js:305](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L305) `Redis Circuit Breaker Tests`, `Circuit Breaker Recovery Scenarios`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L312), `Date.now` (L318), `redisClient.circuitBreaker.canAttempt` (L319), `redisClient.circuitBreaker.recordSuccess` (L320), `redisClient.circuitBreaker.recordSuccess` (L321)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L314), `expect(redisClient.circuitBreaker.state)` (L314), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L322), `expect(redisClient.circuitBreaker.state)` (L322), `expect(cycleCount).toBe(3)` (L325), `expect(cycleCount)` (L325), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L326), `expect(redisClient.circuitBreaker.state)` (L326)

#### should continue critical operations during Redis outage

- **Declaration** [tests/integration/circuit.breaker.test.js:331](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L331) `Redis Circuit Breaker Tests`, `Graceful Degradation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L334), `Date.now` (L339), `redisClient.acquireLock` (L340), `Lock.findOne · Lock.findOne({ key: lockKey })` (L346), `redisClient.releaseLock` (L349)
- **Expected assertions** `expect(acquired).toBe(true)` (L342), `expect(acquired)` (L342), `expect(lock).toBeDefined()` (L347), `expect(lock)` (L347)

#### should log circuit state changes

- **Declaration** [tests/integration/circuit.breaker.test.js:352](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L352) `Redis Circuit Breaker Tests`, `Graceful Degradation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L357)
- **Mocks** `mockImplementation` (L353), `jest.spyOn · console` (L353), `logSpy.mockRestore` (L363)

#### should provide circuit status for health checks

- **Declaration** [tests/integration/circuit.breaker.test.js:366](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L366) `Redis Circuit Breaker Tests`, `Graceful Degradation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(status.state).toBeDefined()` (L373), `expect(status.state)` (L373), `expect(typeof status.failureCount).toBe("<fixture text>")` (L374), `expect(typeof status.failureCount)` (L374), `expect(typeof status.successCount).toBe("<fixture text>")` (L375), `expect(typeof status.successCount)` (L375)

#### should handle rapid successive failures correctly

- **Declaration** [tests/integration/circuit.breaker.test.js:380](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L380) `Redis Circuit Breaker Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L383)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L387), `expect(redisClient.circuitBreaker.state)` (L387), `expect(redisClient.circuitBreaker.failureCount).toBeGreaterThanOrEqual(5)` (L388), `expect(redisClient.circuitBreaker.failureCount)` (L388)

#### should handle success after partial failure count

- **Declaration** [tests/integration/circuit.breaker.test.js:391](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L391) `Redis Circuit Breaker Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L393), `redisClient.circuitBreaker.recordFailure` (L394), `redisClient.circuitBreaker.recordFailure` (L395), `redisClient.circuitBreaker.recordSuccess` (L401)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L397), `expect(redisClient.circuitBreaker.state)` (L397), `expect(redisClient.circuitBreaker.failureCount).toBe(3)` (L398), `expect(redisClient.circuitBreaker.failureCount)` (L398), `expect(redisClient.circuitBreaker.failureCount).toBe(3)` (L402), `expect(redisClient.circuitBreaker.failureCount)` (L402), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L403), `expect(redisClient.circuitBreaker.state)` (L403)

#### should handle timeout expiry precisely

- **Declaration** [tests/integration/circuit.breaker.test.js:406](Production/b2b-backend/tests/integration/circuit.breaker.test.js#L406) `Redis Circuit Breaker Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L409), `Date.now` (L412), `redisClient.circuitBreaker.canAttempt` (L416), `Date.now` (L421), `redisClient.circuitBreaker.canAttempt` (L424)
- **Expected assertions** `expect(canAttempt).toBe(false)` (L417), `expect(canAttempt)` (L417), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L418), `expect(redisClient.circuitBreaker.state)` (L418), `expect(canAttempt).toBe(true)` (L425), `expect(canAttempt)` (L425), `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L426), `expect(redisClient.circuitBreaker.state)` (L426)

### tests/integration/delivery.assignment.isolation.test.js

- **Source** [tests/integration/delivery.assignment.isolation.test.js:1](Production/b2b-backend/tests/integration/delivery.assignment.isolation.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`), `mongoose` (`default as mongoose`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/modules/logistics/logistics.model.js](Production/b2b-backend/src/modules/logistics/logistics.model.js) (`default as Logistics`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [src/modules/logistics/logistics.service.js](Production/b2b-backend/src/modules/logistics/logistics.service.js) (`updateLocation`)
- **Suite and modifiers** `Logistics assignment isolation · describe` (L8)
- **Setup, teardown and mocks** `beforeEach` (L9)
- **Current file outcome** passed · 2 result cases
- **Historical artifact file outcome** failed · 0 result cases

#### ensures delivery partner cannot access assignments of another partner

- **Declaration** [tests/integration/delivery.assignment.isolation.test.js:13](Production/b2b-backend/tests/integration/delivery.assignment.isolation.test.js#L13) `Logistics assignment isolation`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Logistics.create · Logistics.create({ orderId, deliveryPartnerId: partnerA, status: "<fixture text>", address: "<fixture text>", })` (L18), `Logistics.findOne · Logistics.findOne({ orderId, deliveryPartnerId: partnerB })` (L25), `Logistics.findOne · Logistics.findOne({ orderId, deliveryPartnerId: partnerA })` (L28)
- **Expected assertions** `expect(foundForB).toBeNull()` (L26), `expect(foundForB)` (L26), `expect(foundForA).not.toBeNull()` (L29), `expect(foundForA)` (L29)

#### rejects location updates from a different delivery partner

- **Declaration** [tests/integration/delivery.assignment.isolation.test.js:32](Production/b2b-backend/tests/integration/delivery.assignment.isolation.test.js#L32) `Logistics assignment isolation`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Logistics.create · Logistics.create({ orderId: new mongoose.Types.ObjectId(), deliveryPartnerId: partnerA, status: "<fixture text>", address: "<fixture text>", })` (L35), `updateLocation` (L42)
- **Expected assertions** `expect(updateLocation(shipment._id, { lat: 17.385, lng: 78.4867 }, partnerB)).rejects.toMatchObject({ statusCode: 403, })` (L42), `expect(updateLocation(shipment._id, { lat: 17.385, lng: 78.4867 }, partnerB))` (L42)

### tests/integration/delivery.orderStatusSync.test.js

- **Source** [tests/integration/delivery.orderStatusSync.test.js:1](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/logistics/logistics.model.js](Production/b2b-backend/src/modules/logistics/logistics.model.js) (`default as Logistics`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedAdminUser`, `seedDeliveryPartner`, `seedCheckoutFixture`, `seedConfirmedOrder`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/deliveryStatus.js](Production/b2b-backend/src/constants/deliveryStatus.js) (`DELIVERY_STATUS`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Delivery order status synchronization · describe` (L19)
- **Setup, teardown and mocks** `beforeEach` (L26)
- **Current file outcome** passed · 4 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### syncs delivery partner accept action to canonical order status

- **Declaration** [tests/integration/delivery.orderStatusSync.test.js:77](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js#L77) `Delivery order status synchronization`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L78), `request.post · request .post("<fixture text>")` (L78), `Order.findById · Order.findById(order._id)` (L85), `updatedOrder.statusHistory.some` (L87)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L78), `expect(response.body.data.status).toBe(DELIVERY_STATUS.ACCEPTED)` (L83), `expect(response.body.data.status)` (L83), `expect(updatedOrder.status).toBe(ORDER_STATUS.ACCEPTED)` (L86), `expect(updatedOrder.status)` (L86), `expect(updatedOrder.statusHistory.some((entry) => entry.status === ORDER_STATUS.ACCEPTED)).toBe( true )` (L87), `expect(updatedOrder.statusHistory.some((entry) => entry.status === ORDER_STATUS.ACCEPTED))` (L87)

#### progresses order status through delivery lifecycle

- **Declaration** [tests/integration/delivery.orderStatusSync.test.js:92](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js#L92) `Delivery order status synchronization`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L93), `request.post · request .post("<fixture text>")` (L93), `set` (L98), `request.post · request .post("<fixture text>")` (L98), `set` (L103), `request.post · request .post("<fixture text>")` (L103), `set` (L108), `request.post · request .post("<fixture text>")` (L108), `Order.findById · Order.findById(order._id)` (L113), `updatedOrder.statusHistory.map` (L116)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L93), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L98), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L103), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L108), `expect(updatedOrder.status).toBe(ORDER_STATUS.DELIVERED)` (L114), `expect(updatedOrder.status)` (L114), `expect(historyStatuses).toEqual( expect.arrayContaining([ ORDER_STATUS.ASSIGNED, ORDER_STATUS.ACCEPTED, ORDER_STATUS.PICKED_UP, ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERED, ]) )` (L117), `expect(historyStatuses)` (L117), `expect.arrayContaining([ ORDER_STATUS.ASSIGNED, ORDER_STATUS.ACCEPTED, ORDER_STATUS.PICKED_UP, ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERED, ])` (L118)

#### prevents unassigned delivery partner from updating status

- **Declaration** [tests/integration/delivery.orderStatusSync.test.js:128](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js#L128) `Delivery order status synchronization`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L129), `request.post · request .post("<fixture text>")` (L129), `Order.findById · Order.findById(order._id)` (L134)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(403)` (L129), `expect(unchangedOrder.status).toBe(ORDER_STATUS.ASSIGNED)` (L135), `expect(unchangedOrder.status)` (L135)

#### exposes synchronized status on admin orders API

- **Declaration** [tests/integration/delivery.orderStatusSync.test.js:138](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js#L138) `Delivery order status synchronization`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L139), `request.post · request .post("<fixture text>")` (L139), `set` (L144), `request.post · request .post("<fixture text>")` (L144), `set` (L149), `request.post · request .post("<fixture text>")` (L149), `set` (L154), `request.post · request .post("<fixture text>")` (L154), `set` (L159), `request.get · request .get("<fixture text>")` (L159), `orders.find · orders.find((item) => String(item._id) === String(order._id))` (L165), `String` (L165), `String` (L165)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L139), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(400)` (L144), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L149), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L154), `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L159), `expect(found?.status).toBe(ORDER_STATUS.OUT_FOR_DELIVERY)` (L166), `expect(found?.status)` (L166)

### tests/integration/finance.access.integration.test.js

- **Source** [tests/integration/finance.access.integration.test.js:1](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), `jsonwebtoken` (`default as jwt`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/constants/userStatus.js](Production/b2b-backend/src/constants/userStatus.js) (`USER_STATUS`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`)
- **Suite and modifiers** `Finance endpoints role-based access · describe` (L13)
- **Setup, teardown and mocks** `beforeEach` (L14), `afterEach` (L19)
- **Current file outcome** passed · 4 result cases
- **Historical artifact file outcome** failed · 0 result cases

#### should forbid ADMIN from accessing analytics dashboard (finance)

- **Declaration** [tests/integration/finance.access.integration.test.js:23](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L23) `Finance endpoints role-based access`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L25), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, role: ROLES.ADMIN, status: USER_STATUS.ACTIVE, })` (L26), `jwt.sign` (L35), `admin._id.toString` (L35), `set` (L37), `request.get · request .get("<fixture text>")` (L37)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(403)` (L37)

#### should allow SUPER_ADMIN to access analytics dashboard

- **Declaration** [tests/integration/finance.access.integration.test.js:43](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L43) `Finance endpoints role-based access`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L45), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, role: ROLES.SUPER_ADMIN, status: USER_STATUS.ACTIVE, })` (L46), `jwt.sign` (L55), `superAdmin._id.toString` (L55), `set` (L57), `request.get · request .get("<fixture text>")` (L57)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L57), `expect(res.body.success).toBe(true)` (L62), `expect(res.body.success)` (L62)

#### should forbid ADMIN from viewing pending bank transfers

- **Declaration** [tests/integration/finance.access.integration.test.js:65](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L65) `Finance endpoints role-based access`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L67), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, role: ROLES.ADMIN, status: USER_STATUS.ACTIVE, })` (L68), `jwt.sign` (L77), `admin._id.toString` (L77), `set` (L79), `request.get · request .get("<fixture text>")` (L79)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(403)` (L79)

#### should allow SUPER_ADMIN to view pending bank transfers

- **Declaration** [tests/integration/finance.access.integration.test.js:85](Production/b2b-backend/tests/integration/finance.access.integration.test.js#L85) `Finance endpoints role-based access`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L87), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, role: ROLES.SUPER_ADMIN, status: USER_STATUS.ACTIVE, })` (L88), `jwt.sign` (L97), `superAdmin._id.toString` (L97), `set` (L99), `request.get · request .get("<fixture text>")` (L99)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L99), `expect(res.body.success).toBe(true)` (L104), `expect(res.body.success)` (L104)

### tests/integration/health.endpoint.test.js

- **Source** [tests/integration/health.endpoint.test.js:1](Production/b2b-backend/tests/integration/health.endpoint.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeAll`, `beforeEach`, `afterEach`), `supertest` (`default as request`), `mongoose` (`default as mongoose`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `cleanupQueuesAndWorkers`, `ensureTestDbConnected`)
- **Suite and modifiers** `Health Check Endpoint Tests · describe` (L13), `GET /api/v1/health - Basic Health · describe` (L40), `Database Latency Thresholds · describe` (L90), `Redis Latency Thresholds · describe` (L138), `Circuit Breaker Status Reporting · describe` (L183), `Queue Health Validation · describe` (L218), `Overall Health Status · describe` (L292), `Health Check Response Time · describe` (L333), `Health Check Details · describe` (L360), `Health Check Error Handling · describe` (L393), `Load Testing Health Endpoint · describe` (L436)
- **Setup, teardown and mocks** `beforeAll` (L22), `beforeEach` (L30), `afterEach` (L35), `jest.spyOn` (L104), `setTimeout` (L105), `jest.spyOn` (L121), `setTimeout` (L122), `jest.spyOn` (L152), `setTimeout` (L153), `jest.spyOn` (L168), `setTimeout` (L169), `jest.spyOn` (L205), `jest.spyOn` (L303), `jest.spyOn` (L316), `setTimeout` (L317), `jest.spyOn` (L411), `setTimeout` (L412)
- **Current file outcome** passed · 29 result cases
- **Historical artifact file outcome** failed · 29 result cases

#### should return 200 when all services healthy

- **Declaration** [tests/integration/health.endpoint.test.js:41](Production/b2b-backend/tests/integration/health.endpoint.test.js#L41) `Health Check Endpoint Tests`, `GET /api/v1/health - Basic Health`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L42), `request` (L42)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L42), `expect(res.body).toHaveProperty("<fixture text>")` (L46), `expect(res.body)` (L46), `expect(res.body.status).toMatch("<fixture text>")` (L47), `expect(res.body.status)` (L47), `expect(res.body).toHaveProperty("<fixture text>")` (L48), `expect(res.body)` (L48), `expect(res.body).toHaveProperty("<fixture text>")` (L49), `expect(res.body)` (L49)

#### should include database health check

- **Declaration** [tests/integration/health.endpoint.test.js:52](Production/b2b-backend/tests/integration/health.endpoint.test.js#L52) `Health Check Endpoint Tests`, `GET /api/v1/health - Basic Health`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L53), `request` (L53)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L53), `expect(res.body.checks).toHaveProperty("<fixture text>")` (L57), `expect(res.body.checks)` (L57), `expect(res.body.checks.database).toHaveProperty("<fixture text>")` (L58), `expect(res.body.checks.database)` (L58), `expect(res.body.checks.database).toHaveProperty("<fixture text>")` (L59), `expect(res.body.checks.database)` (L59), `expect(res.body.checks.database.status).toMatch("<fixture text>")` (L60), `expect(res.body.checks.database.status)` (L60)

#### should include Redis health check

- **Declaration** [tests/integration/health.endpoint.test.js:63](Production/b2b-backend/tests/integration/health.endpoint.test.js#L63) `Health Check Endpoint Tests`, `GET /api/v1/health - Basic Health`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L64), `request` (L64)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L64), `expect(res.body.checks).toHaveProperty("<fixture text>")` (L68), `expect(res.body.checks)` (L68), `expect(res.body.checks.redis).toHaveProperty("<fixture text>")` (L69), `expect(res.body.checks.redis)` (L69), `expect(res.body.checks.redis).toHaveProperty("<fixture text>")` (L70), `expect(res.body.checks.redis)` (L70), `expect(res.body.checks.redis).toHaveProperty("<fixture text>")` (L71), `expect(res.body.checks.redis)` (L71)

#### should include queue health checks

- **Declaration** [tests/integration/health.endpoint.test.js:74](Production/b2b-backend/tests/integration/health.endpoint.test.js#L74) `Health Check Endpoint Tests`, `GET /api/v1/health - Basic Health`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L75), `request` (L75)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L75), `expect(res.body.checks).toHaveProperty("<fixture text>")` (L79), `expect(res.body.checks)` (L79), `expect(res.body.checks.queues).toHaveProperty("<fixture text>")` (L80), `expect(res.body.checks.queues)` (L80), `expect(res.body.checks.queues.details).toHaveProperty("<fixture text>")` (L83), `expect(res.body.checks.queues.details)` (L83), `expect(res.body.checks.queues.details).toHaveProperty("<fixture text>")` (L84), `expect(res.body.checks.queues.details)` (L84), `expect(res.body.checks.queues.details).toHaveProperty("<fixture text>")` (L85), `expect(res.body.checks.queues.details)` (L85)

#### should report healthy when latency < 100ms

- **Declaration** [tests/integration/health.endpoint.test.js:91](Production/b2b-backend/tests/integration/health.endpoint.test.js#L91) `Health Check Endpoint Tests`, `Database Latency Thresholds`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L92), `request` (L92)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L92), `expect(res.body.checks.database.status).toBe("<fixture text>")` (L97), `expect(res.body.checks.database.status)` (L97)

#### should report degraded when latency 100-1500ms

- **Declaration** [tests/integration/health.endpoint.test.js:101](Production/b2b-backend/tests/integration/health.endpoint.test.js#L101) `Health Check Endpoint Tests`, `Database Latency Thresholds`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `setTimeout` (L105), `originalExec.call` (L106), `get` (L109), `request` (L109)
- **Mocks** `mockImplementation · async function() { await new Promise(resolve => setTimeout(resolve, 200)); // 200ms delay return originalExec. …` (L104), `jest.spyOn · mongoose.Query.prototype` (L104), `jest.restoreAllMocks` (L116)
- **Expected assertions** `expect(res.body.checks.database.status).toBe("<fixture text>")` (L112), `expect(res.body.checks.database.status)` (L112), `expect(res.body.status).toMatch("<fixture text>")` (L113), `expect(res.body.status)` (L113)

#### should report unhealthy when latency >= 1500ms

- **Declaration** [tests/integration/health.endpoint.test.js:119](Production/b2b-backend/tests/integration/health.endpoint.test.js#L119) `Health Check Endpoint Tests`, `Database Latency Thresholds`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `ping.bind` (L120), `mongoose.connection.db.admin` (L120), `mongoose.connection.db.admin` (L120), `mongoose.connection.db.admin` (L121), `setTimeout` (L122), `originalPing` (L123), `get` (L126), `request` (L126)
- **Mocks** `mockImplementation · async () => { await new Promise((resolve) => setTimeout(resolve, 1600)); return originalPing(); }` (L121), `jest.spyOn · mongoose.connection.db.admin()` (L121), `jest.restoreAllMocks` (L134)
- **Expected assertions** `expect(res.body.checks.database.status).toBe("<fixture text>")` (L129), `expect(res.body.checks.database.status)` (L129), `expect(res.body.status).toBe("<fixture text>")` (L130), `expect(res.body.status)` (L130), `expect(res.status).toBe(503)` (L131), `expect(res.status)` (L131)

#### should report healthy when Redis latency < 50ms

- **Declaration** [tests/integration/health.endpoint.test.js:139](Production/b2b-backend/tests/integration/health.endpoint.test.js#L139) `Health Check Endpoint Tests`, `Redis Latency Thresholds`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L140), `request` (L140)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L140), `expect(res.body.checks.redis.status).toBe("<fixture text>")` (L145), `expect(res.body.checks.redis.status)` (L145)

#### should report degraded when Redis latency 50-200ms

- **Declaration** [tests/integration/health.endpoint.test.js:149](Production/b2b-backend/tests/integration/health.endpoint.test.js#L149) `Health Check Endpoint Tests`, `Redis Latency Thresholds`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `setTimeout` (L153), `originalGet.apply` (L154), `get` (L157), `request` (L157)
- **Mocks** `mockImplementation · async function(...args) { await new Promise(resolve => setTimeout(resolve, 100)); // 100ms delay return origin …` (L152), `jest.spyOn · redisClient` (L152), `jest.restoreAllMocks` (L163)
- **Expected assertions** `expect(res.body.checks.redis.status).toBe("<fixture text>")` (L160), `expect(res.body.checks.redis.status)` (L160)

#### should report unhealthy when Redis latency >= 200ms

- **Declaration** [tests/integration/health.endpoint.test.js:166](Production/b2b-backend/tests/integration/health.endpoint.test.js#L166) `Health Check Endpoint Tests`, `Redis Latency Thresholds`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `redisClient.ping.bind` (L167), `setTimeout` (L169), `originalPing` (L170), `get` (L173), `request` (L173)
- **Mocks** `mockImplementation · async () => { await new Promise((resolve) => setTimeout(resolve, 250)); return originalPing(); }` (L168), `jest.spyOn · redisClient` (L168), `jest.restoreAllMocks` (L179)
- **Expected assertions** `expect(["<fixture text>", "<fixture text>"]).toContain(res.body.checks.redis.status)` (L176), `expect(["<fixture text>", "<fixture text>"])` (L176)

#### should report circuit breaker in CLOSED state when healthy

- **Declaration** [tests/integration/health.endpoint.test.js:184](Production/b2b-backend/tests/integration/health.endpoint.test.js#L184) `Health Check Endpoint Tests`, `Circuit Breaker Status Reporting`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L185), `request` (L185)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L185), `expect(res.body.checks.redis.circuitBreakerState).toBe("<fixture text>")` (L189), `expect(res.body.checks.redis.circuitBreakerState)` (L189)

#### should report circuit breaker in OPEN state when degraded

- **Declaration** [tests/integration/health.endpoint.test.js:192](Production/b2b-backend/tests/integration/health.endpoint.test.js#L192) `Health Check Endpoint Tests`, `Circuit Breaker Status Reporting`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L194), `get` (L197), `request` (L197)
- **Expected assertions** `request(app).get("<fixture text>").expect(200)` (L197), `expect(res.body.checks.redis.circuitBreakerState).toBe("<fixture text>")` (L199), `expect(res.body.checks.redis.circuitBreakerState)` (L199), `expect(res.body.checks.redis.status).toBe("<fixture text>")` (L200), `expect(res.body.checks.redis.status)` (L200), `expect(res.body.status).toMatch("<fixture text>")` (L201), `expect(res.body.status)` (L201)

#### should report circuit breaker in HALF_OPEN state during recovery

- **Declaration** [tests/integration/health.endpoint.test.js:204](Production/b2b-backend/tests/integration/health.endpoint.test.js#L204) `Health Check Endpoint Tests`, `Circuit Breaker Status Reporting`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `get` (L211), `request` (L211)
- **Mocks** `mockReturnValue · { state: "<fixture text>", isHealthy: false, failureCount: 3, }` (L205), `jest.spyOn · redisClient` (L205), `statusSpy.mockRestore` (L214)
- **Expected assertions** `expect(res.body.checks.redis.circuitBreakerState).toBe("<fixture text>")` (L213), `expect(res.body.checks.redis.circuitBreakerState)` (L213)

#### should report healthy queues with normal depth

- **Declaration** [tests/integration/health.endpoint.test.js:219](Production/b2b-backend/tests/integration/health.endpoint.test.js#L219) `Health Check Endpoint Tests`, `Queue Health Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L220), `request` (L220)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L220), `expect(res.body.checks.queues.status).toMatch("<fixture text>")` (L224), `expect(res.body.checks.queues.status)` (L224), `expect(res.body.checks.queues.details.waiting).toBeDefined()` (L227), `expect(res.body.checks.queues.details.waiting)` (L227), `expect(res.body.checks.queues.details.active).toBeDefined()` (L228), `expect(res.body.checks.queues.details.active)` (L228)

#### should detect high queue depth

- **Declaration** [tests/integration/health.endpoint.test.js:232](Production/b2b-backend/tests/integration/health.endpoint.test.js#L232) `Health Check Endpoint Tests`, `Queue Health Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L236), `request` (L236), `getBullConnection` (L245), `promises.push` (L251), `testQueue.add` (L251), `Promise.all` (L253), `get` (L255), `request` (L255), `cleanupQueuesAndWorkers` (L261), `filter` (L262)
- **Expected assertions** `request(app).get("<fixture text>").expect(200)` (L236), `expect(res.body.checks.queues.enabled).toBe(false)` (L237), `expect(res.body.checks.queues.enabled)` (L237), `expect(res.body.checks.queues.details.waiting).toBe(0)` (L238), `expect(res.body.checks.queues.details.waiting)` (L238), `expect(res.body.checks.queues.status).toMatch("<fixture text>")` (L258), `expect(res.body.checks.queues.status)` (L258)

#### should detect failed job accumulation

- **Declaration** [tests/integration/health.endpoint.test.js:269](Production/b2b-backend/tests/integration/health.endpoint.test.js#L269) `Health Check Endpoint Tests`, `Queue Health Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L270), `request` (L270)
- **Expected assertions** `expect(res.body.checks.queues.status).toMatch("<fixture text>")` (L273), `expect(res.body.checks.queues.status)` (L273)

#### should aggregate queue metrics across all workers

- **Declaration** [tests/integration/health.endpoint.test.js:277](Production/b2b-backend/tests/integration/health.endpoint.test.js#L277) `Health Check Endpoint Tests`, `Queue Health Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L278), `request` (L278)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L278), `expect(res.body.checks.queues).toHaveProperty("<fixture text>")` (L282), `expect(res.body.checks.queues)` (L282), `expect(typeof res.body.checks.queues.details.waiting).toBe("<fixture text>")` (L285), `expect(typeof res.body.checks.queues.details.waiting)` (L285), `expect(typeof res.body.checks.queues.details.active).toBe("<fixture text>")` (L286), `expect(typeof res.body.checks.queues.details.active)` (L286), `expect(typeof res.body.checks.queues.details.failed).toBe("<fixture text>")` (L287), `expect(typeof res.body.checks.queues.details.failed)` (L287)

#### should return 200 when all checks healthy

- **Declaration** [tests/integration/health.endpoint.test.js:293](Production/b2b-backend/tests/integration/health.endpoint.test.js#L293) `Health Check Endpoint Tests`, `Overall Health Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L294), `request` (L294)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L294), `expect(res.body.status).toMatch("<fixture text>")` (L298), `expect(res.body.status)` (L298)

#### should return 503 when any check unhealthy

- **Declaration** [tests/integration/health.endpoint.test.js:301](Production/b2b-backend/tests/integration/health.endpoint.test.js#L301) `Health Check Endpoint Tests`, `Overall Health Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `mongoose.connection.db.admin` (L302), `get` (L307), `request` (L307)
- **Mocks** `mockReturnValue · { ping: jest.fn().mockRejectedValue(new Error("<fixture text>")), }` (L303), `jest.spyOn · mongoose.connection.db` (L303), `mockRejectedValue · new Error("<fixture text>")` (L304), `jest.restoreAllMocks` (L310)
- **Expected assertions** `request(app).get("<fixture text>").expect(503)` (L307), `expect(res.body.status).toBe("<fixture text>")` (L309), `expect(res.body.status)` (L309)

#### should return 200 for degraded services

- **Declaration** [tests/integration/health.endpoint.test.js:313](Production/b2b-backend/tests/integration/health.endpoint.test.js#L313) `Health Check Endpoint Tests`, `Overall Health Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `setTimeout` (L317), `get` (L321), `request` (L321)
- **Mocks** `mockImplementation · async function() { await new Promise(resolve => setTimeout(resolve, 100)); // 100ms delay return null; }` (L316), `jest.spyOn · redisClient` (L316), `jest.restoreAllMocks` (L329)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L321), `expect(res.body.status).toMatch("<fixture text>")` (L326), `expect(res.body.status)` (L326)

#### should respond within 2 seconds

- **Declaration** [tests/integration/health.endpoint.test.js:334](Production/b2b-backend/tests/integration/health.endpoint.test.js#L334) `Health Check Endpoint Tests`, `Health Check Response Time`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Date.now` (L335), `get` (L337), `request` (L337), `Date.now` (L341)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L337), `expect(duration).toBeLessThan(2000)` (L342), `expect(duration)` (L342)

#### should handle concurrent health checks

- **Declaration** [tests/integration/health.endpoint.test.js:345](Production/b2b-backend/tests/integration/health.endpoint.test.js#L345) `Health Check Endpoint Tests`, `Health Check Response Time`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `promises.push` (L349), `get` (L349), `request` (L349), `Promise.all` (L352), `results.forEach` (L354)
- **Expected assertions** `expect([200, 503]).toContain(res.status)` (L355), `expect([200, 503])` (L355)

#### should include timestamp

- **Declaration** [tests/integration/health.endpoint.test.js:361](Production/b2b-backend/tests/integration/health.endpoint.test.js#L361) `Health Check Endpoint Tests`, `Health Check Details`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L362), `request` (L362), `getTime` (L367)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L362), `expect(res.body.timestamp).toBeDefined()` (L366), `expect(res.body.timestamp)` (L366), `expect(new Date(res.body.timestamp).getTime()).toBeGreaterThan(0)` (L367), `expect(new Date(res.body.timestamp).getTime())` (L367)

#### should include version information

- **Declaration** [tests/integration/health.endpoint.test.js:370](Production/b2b-backend/tests/integration/health.endpoint.test.js#L370) `Health Check Endpoint Tests`, `Health Check Details`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L371), `request` (L371)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L371), `expect(typeof res.body.version).toBe("<fixture text>")` (L377), `expect(typeof res.body.version)` (L377)

#### should include uptime

- **Declaration** [tests/integration/health.endpoint.test.js:381](Production/b2b-backend/tests/integration/health.endpoint.test.js#L381) `Health Check Endpoint Tests`, `Health Check Details`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L382), `request` (L382)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(200)` (L382), `expect(typeof res.body.uptime).toBe("<fixture text>")` (L387), `expect(typeof res.body.uptime)` (L387), `expect(res.body.uptime).toBeGreaterThan(0)` (L388), `expect(res.body.uptime)` (L388)

#### should handle database connection errors

- **Declaration** [tests/integration/health.endpoint.test.js:394](Production/b2b-backend/tests/integration/health.endpoint.test.js#L394) `Health Check Endpoint Tests`, `Health Check Error Handling`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoose.connection.close` (L395), `get` (L398), `request` (L398), `ensureTestDbConnected` (L404)
- **Expected assertions** `request(app) .get("<fixture text>") .expect(503)` (L398), `expect(res.body.checks.database.status).toBe("<fixture text>")` (L402), `expect(res.body.checks.database.status)` (L402)

#### should gracefully handle check timeouts

- **Declaration** [tests/integration/health.endpoint.test.js:408](Production/b2b-backend/tests/integration/health.endpoint.test.js#L408) `Health Check Endpoint Tests`, `Health Check Error Handling`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `setTimeout` (L412), `originalExec.call` (L413), `timeout` (L416), `get` (L416), `request` (L416)
- **Mocks** `mockImplementation · async function() { await new Promise(resolve => setTimeout(resolve, 5000)); // 5s delay return originalExec.ca …` (L411), `jest.spyOn · mongoose.Query.prototype` (L411), `jest.restoreAllMocks` (L423)
- **Expected assertions** `expect([200, 503]).toContain(res.status)` (L421), `expect([200, 503])` (L421)

#### should not crash on malformed check responses

- **Declaration** [tests/integration/health.endpoint.test.js:426](Production/b2b-backend/tests/integration/health.endpoint.test.js#L426) `Health Check Endpoint Tests`, `Health Check Error Handling`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `get` (L427), `request` (L427)
- **Expected assertions** `expect(res.body).toHaveProperty("<fixture text>")` (L430), `expect(res.body)` (L430), `expect(res.body).toHaveProperty("<fixture text>")` (L431), `expect(res.body)` (L431), `expect(typeof res.body.checks).toBe("<fixture text>")` (L432), `expect(typeof res.body.checks)` (L432)

#### should handle 100 concurrent health checks

- **Declaration** [tests/integration/health.endpoint.test.js:437](Production/b2b-backend/tests/integration/health.endpoint.test.js#L437) `Health Check Endpoint Tests`, `Load Testing Health Endpoint`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `promises.push` (L441), `timeout` (L442), `get` (L442), `request` (L442), `Promise.all` (L448), `results.filter` (L451), `results.reduce` (L455)
- **Expected assertions** `expect(successful).toBe(100)` (L452), `expect(successful)` (L452), `expect(avgResponseTime).toBeLessThan(500)` (L456), `expect(avgResponseTime)` (L456)

### tests/integration/infrastructure.test.js

- **Source** [tests/integration/infrastructure.test.js:1](Production/b2b-backend/tests/integration/infrastructure.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `mongoose` (`default as mongoose`), `bullmq` (`Queue`, `Worker`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`setupTestDB`, `teardownTestDB`, `clearDatabase`, `cleanupQueuesAndWorkers`, `setupRedis`, `teardownRedis`)
- **Suite and modifiers** `Infrastructure Lifecycle Tests · describe` (L26), `MongoDB Lifecycle · describe` (L28), `Redis Lifecycle · describe` (L60), `BullMQ Queue Lifecycle · describe` (L99), `Test Isolation · describe` (L135), `Async Operations · describe` (L163), `Environment Validation · describe` (L207)
- **Setup, teardown and mocks** `beforeEach` (L63), `afterEach` (L67), `beforeEach` (L108), `afterEach` (L116), `setTimeout` (L170), `setTimeout` (L195), `setTimeout` (L199)
- **Current file outcome** passed · 17 result cases
- **Historical artifact file outcome** focused · 22 result cases

#### should connect to MongoDB successfully

- **Declaration** [tests/integration/infrastructure.test.js:29](Production/b2b-backend/tests/integration/infrastructure.test.js#L29) `Infrastructure Lifecycle Tests`, `MongoDB Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(mongoose.connection.readyState).toBe(1)` (L30), `expect(mongoose.connection.readyState)` (L30)

#### should handle clearDatabase when connected

- **Declaration** [tests/integration/infrastructure.test.js:33](Production/b2b-backend/tests/integration/infrastructure.test.js#L33) `Infrastructure Lifecycle Tests`, `MongoDB Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoose.model` (L35), `TestModel.create · TestModel.create({ name: "<fixture text>" })` (L36), `clearDatabase` (L39), `TestModel.countDocuments · TestModel.countDocuments()` (L42), `mongoose.deleteModel` (L46)
- **Expected assertions** `expect(clearDatabase()).resolves.not.toThrow()` (L39), `expect(clearDatabase())` (L39), `expect(count).toBe(0)` (L43), `expect(count)` (L43)

#### should not throw when clearing database with no collections

- **Declaration** [tests/integration/infrastructure.test.js:49](Production/b2b-backend/tests/integration/infrastructure.test.js#L49) `Infrastructure Lifecycle Tests`, `MongoDB Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `clearDatabase` (L50)
- **Expected assertions** `expect(clearDatabase()).resolves.not.toThrow()` (L50), `expect(clearDatabase())` (L50)

#### should validate connection state before operations

- **Declaration** [tests/integration/infrastructure.test.js:53](Production/b2b-backend/tests/integration/infrastructure.test.js#L53) `Infrastructure Lifecycle Tests`, `MongoDB Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(state).toBe(1)` (L55), `expect(state)` (L55), `expect([0, 1, 2, 3]).toContain(state)` (L56), `expect([0, 1, 2, 3])` (L56)

#### should create Redis mock client

- **Declaration** [tests/integration/infrastructure.test.js:71](Production/b2b-backend/tests/integration/infrastructure.test.js#L71) `Infrastructure Lifecycle Tests`, `Redis Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(redis).toBeDefined()` (L72), `expect(redis)` (L72), `expect(typeof redis.get).toBe("<fixture text>")` (L73), `expect(typeof redis.get)` (L73), `expect(typeof redis.set).toBe("<fixture text>")` (L74), `expect(typeof redis.set)` (L74)

#### should set and get values

- **Declaration** [tests/integration/infrastructure.test.js:77](Production/b2b-backend/tests/integration/infrastructure.test.js#L77) `Infrastructure Lifecycle Tests`, `Redis Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redis.set · redis.set("<fixture text>", "<fixture text>")` (L78), `redis.get · redis.get("<fixture text>")` (L79)
- **Expected assertions** `expect(value).toBe("<fixture text>")` (L80), `expect(value)` (L80)

#### should flush all keys

- **Declaration** [tests/integration/infrastructure.test.js:83](Production/b2b-backend/tests/integration/infrastructure.test.js#L83) `Infrastructure Lifecycle Tests`, `Redis Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redis.set · redis.set("<fixture text>", "<fixture text>")` (L84), `redis.set · redis.set("<fixture text>", "<fixture text>")` (L85), `redis.flushall` (L86), `redis.get · redis.get("<fixture text>")` (L88), `redis.get · redis.get("<fixture text>")` (L89)
- **Expected assertions** `expect(value1).toBeNull()` (L90), `expect(value1)` (L90), `expect(value2).toBeNull()` (L91), `expect(value2)` (L91)

#### should disconnect cleanly

- **Declaration** [tests/integration/infrastructure.test.js:94](Production/b2b-backend/tests/integration/infrastructure.test.js#L94) `Infrastructure Lifecycle Tests`, `Redis Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `teardownRedis` (L95)
- **Expected assertions** `expect(teardownRedis()).resolves.not.toThrow()` (L95), `expect(teardownRedis())` (L95)

#### should validate BullMQ is disabled in test environment

- **Declaration** [tests/integration/infrastructure.test.js:129](Production/b2b-backend/tests/integration/infrastructure.test.js#L129) `Infrastructure Lifecycle Tests`, `BullMQ Queue Lifecycle`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(process.env.ENABLE_QUEUE).toBe("<fixture text>")` (L131), `expect(process.env.ENABLE_QUEUE)` (L131)

#### should have clean database state

- **Declaration** [tests/integration/infrastructure.test.js:136](Production/b2b-backend/tests/integration/infrastructure.test.js#L136) `Infrastructure Lifecycle Tests`, `Test Isolation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `collections.key.countDocuments · collections[key].countDocuments()` (L141)
- **Expected assertions** `expect(count).toBeGreaterThanOrEqual(0)` (L143), `expect(count)` (L143)

#### should not leak state between tests

- **Declaration** [tests/integration/infrastructure.test.js:147](Production/b2b-backend/tests/integration/infrastructure.test.js#L147) `Infrastructure Lifecycle Tests`, `Test Isolation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoose.model` (L149), `TestModel.countDocuments · TestModel.countDocuments()` (L152), `TestModel.create · TestModel.create({ value: 1 })` (L156), `mongoose.deleteModel` (L159)
- **Expected assertions** `expect(initialCount).toBe(0)` (L153), `expect(initialCount)` (L153)

#### should handle async cleanup properly

- **Declaration** [tests/integration/infrastructure.test.js:164](Production/b2b-backend/tests/integration/infrastructure.test.js#L164) `Infrastructure Lifecycle Tests`, `Async Operations`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `promises.push` (L169), `setTimeout` (L170), `resolve` (L170), `Promise.all` (L175)
- **Expected assertions** `expect(results).toEqual([0, 1, 2, 3, 4])` (L176), `expect(results)` (L176)

#### should use Promise.allSettled for cleanup operations

- **Declaration** [tests/integration/infrastructure.test.js:179](Production/b2b-backend/tests/integration/infrastructure.test.js#L179) `Infrastructure Lifecycle Tests`, `Async Operations`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Promise.resolve` (L181), `Promise.reject` (L182), `Promise.resolve` (L183), `Promise.allSettled` (L186)
- **Expected assertions** `expect(results[0].status).toBe("<fixture text>")` (L188), `expect(results[0].status)` (L188), `expect(results[1].status).toBe("<fixture text>")` (L189), `expect(results[1].status)` (L189), `expect(results[2].status).toBe("<fixture text>")` (L190), `expect(results[2].status)` (L190)

#### should handle timeout protection

- **Declaration** [tests/integration/infrastructure.test.js:193](Production/b2b-backend/tests/integration/infrastructure.test.js#L193) `Infrastructure Lifecycle Tests`, `Async Operations`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `setTimeout` (L195), `reject` (L195), `setTimeout` (L199), `resolve` (L199), `Promise.race` (L202)
- **Expected assertions** `expect(result).toBe("<fixture text>")` (L203), `expect(result)` (L203)

#### should have required environment variables

- **Declaration** [tests/integration/infrastructure.test.js:208](Production/b2b-backend/tests/integration/infrastructure.test.js#L208) `Infrastructure Lifecycle Tests`, `Environment Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(process.env.NODE_ENV).toBe("<fixture text>")` (L209), `expect(process.env.NODE_ENV)` (L209), `expect(process.env.JWT_SECRET).toBeDefined()` (L210), `expect(process.env.JWT_SECRET)` (L210), `expect(process.env.JWT_REFRESH_SECRET).toBeDefined()` (L211), `expect(process.env.JWT_REFRESH_SECRET)` (L211)

#### should have test-specific configuration

- **Declaration** [tests/integration/infrastructure.test.js:214](Production/b2b-backend/tests/integration/infrastructure.test.js#L214) `Infrastructure Lifecycle Tests`, `Environment Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(process.env.ENABLE_QUEUE).toBe("<fixture text>")` (L216), `expect(process.env.ENABLE_QUEUE)` (L216)

#### should have valid MongoDB connection

- **Declaration** [tests/integration/infrastructure.test.js:219](Production/b2b-backend/tests/integration/infrastructure.test.js#L219) `Infrastructure Lifecycle Tests`, `Environment Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(mongoose.connection.readyState).toBe(1)` (L220), `expect(mongoose.connection.readyState)` (L220), `expect(mongoose.connection.name).toBeTruthy()` (L221), `expect(mongoose.connection.name)` (L221)

### tests/integration/inventory.concurrency.stress.test.js

- **Source** [tests/integration/inventory.concurrency.stress.test.js:1](Production/b2b-backend/tests/integration/inventory.concurrency.stress.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`jest`), `mongoose` (`default as mongoose`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/inventory/inventory.service.js](Production/b2b-backend/src/modules/inventory/inventory.service.js) (`reduceStock`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`)
- **Suite and modifiers** `Inventory concurrency stress (small scale) · describe` (L7)
- **Setup, teardown and mocks** `beforeEach` (L8)
- **Current file outcome** passed · 1 result cases
- **Historical artifact file outcome** passed · 1 result cases

#### prevents oversell under concurrent reduceStock calls

- **Declaration** [tests/integration/inventory.concurrency.stress.test.js:13](Production/b2b-backend/tests/integration/inventory.concurrency.stress.test.js#L13) `Inventory concurrency stress (small scale)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Inventory.create · Inventory.create({ productId, warehouseId, stock: 10, reservedStock: 0, version: 1 })` (L16), `Array.from` (L19), `reduceStock` (L19), `Promise.allSettled` (L20), `results.filter` (L21)
- **Expected assertions** `expect(successes).toBeLessThanOrEqual(3)` (L23), `expect(successes)` (L23)

### tests/integration/inventory.integration.test.js

- **Source** [tests/integration/inventory.integration.test.js:1](Production/b2b-backend/tests/integration/inventory.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), `mongoose` (`default as mongoose`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/warehouse/warehouse.model.js](Production/b2b-backend/src/modules/warehouse/warehouse.model.js) (`default as Warehouse`), [src/modules/category/category.model.js](Production/b2b-backend/src/modules/category/category.model.js) (`default as Category`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedInventoryAdminFixture`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`withAuth`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Inventory Module - Integration Tests · describe` (L24), `POST /api/v1/inventory - Add Stock · describe` (L45), `GET /api/v1/inventory - Get Inventory · describe` (L153), `PATCH /api/v1/inventory/update - Update Inventory (aligned with routes) · describe` (L194), `Inventory Concurrency Tests · describe` (L295), `Inventory Consistency Tests · describe` (L350), `Inventory Validation Edge Cases · describe` (L396)
- **Setup, teardown and mocks** `beforeEach` (L30), `afterEach` (L41), `beforeEach` (L197), `beforeEach` (L298)
- **Current file outcome** passed · 19 result cases
- **Historical artifact file outcome** failed · 20 result cases

#### should add stock to inventory with valid data

- **Declaration** [tests/integration/inventory.integration.test.js:46](Production/b2b-backend/tests/integration/inventory.integration.test.js#L46) `Inventory Module - Integration Tests`, `POST /api/v1/inventory - Add Stock`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testProduct._id.toString` (L48), `testWarehouse._id.toString` (L49), `send` (L53), `set` (L53), `request.post · request .post("<fixture text>")` (L53), `Inventory.findById · Inventory.findById(response.body.data._id)` (L65)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(inventoryData) .expect(200)` (L53), `expect(response.body.success).toBe(true)` (L59), `expect(response.body.success)` (L59), `expect(response.body.data).toHaveProperty("<fixture text>")` (L60), `expect(response.body.data)` (L60), `expect(response.body.data.stock).toBe(200)` (L61), `expect(response.body.data.stock)` (L61), `expect(response.body.data.version).toBe(0)` (L62), `expect(response.body.data.version)` (L62), `expect(saved).toBeDefined()` (L66), `expect(saved)` (L66), `expect(saved.stock).toBe(200)` (L67), `expect(saved.stock)` (L67)

#### should reject negative stock

- **Declaration** [tests/integration/inventory.integration.test.js:70](Production/b2b-backend/tests/integration/inventory.integration.test.js#L70) `Inventory Module - Integration Tests`, `POST /api/v1/inventory - Add Stock`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `testProduct._id.toString` (L72), `testWarehouse._id.toString` (L73), `send` (L77), `set` (L77), `request.post · request .post("<fixture text>")` (L77)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L77), `expect(response.body.success).toBe(false)` (L83), `expect(response.body.success)` (L83), `expect(response.body.message).toMatch("<fixture text>")` (L84), `expect(response.body.message)` (L84)

#### should reject missing required fields

- **Declaration** [tests/integration/inventory.integration.test.js:87](Production/b2b-backend/tests/integration/inventory.integration.test.js#L87) `Inventory Module - Integration Tests`, `POST /api/v1/inventory - Add Stock`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L92), `set` (L92), `request.post · request .post("<fixture text>")` (L92)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L92), `expect(response.body.success).toBe(false)` (L98), `expect(response.body.success)` (L98)

#### should reject invalid product ID

- **Declaration** [tests/integration/inventory.integration.test.js:101](Production/b2b-backend/tests/integration/inventory.integration.test.js#L101) `Inventory Module - Integration Tests`, `POST /api/v1/inventory - Add Stock`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `toString` (L103), `testWarehouse._id.toString` (L104), `send` (L108), `set` (L108), `request.post · request .post("<fixture text>")` (L108)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(404)` (L108), `expect(response.body.success).toBe(false)` (L114), `expect(response.body.success)` (L114), `expect(response.body.message).toMatch("<fixture text>")` (L115), `expect(response.body.message)` (L115)

#### should reject invalid warehouse ID

- **Declaration** [tests/integration/inventory.integration.test.js:118](Production/b2b-backend/tests/integration/inventory.integration.test.js#L118) `Inventory Module - Integration Tests`, `POST /api/v1/inventory - Add Stock`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testProduct._id.toString` (L120), `toString` (L121), `send` (L125), `set` (L125), `request.post · request .post("<fixture text>")` (L125)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(404)` (L125), `expect(response.body.success).toBe(false)` (L131), `expect(response.body.success)` (L131), `expect(response.body.message).toMatch("<fixture text>")` (L132), `expect(response.body.message)` (L132)

#### should merge stock when inventory already exists for product-warehouse

- **Declaration** [tests/integration/inventory.integration.test.js:135](Production/b2b-backend/tests/integration/inventory.integration.test.js#L135) `Inventory Module - Integration Tests`, `POST /api/v1/inventory - Add Stock`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `testProduct._id.toString` (L137), `testWarehouse._id.toString` (L138), `send` (L142), `set` (L142), `request.post · request .post("<fixture text>")` (L142)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(duplicateData) .expect(200)` (L142), `expect(response.body.success).toBe(true)` (L148), `expect(response.body.success)` (L148), `expect(response.body.data.stock).toBe(150)` (L149), `expect(response.body.data.stock)` (L149)

#### should fetch all inventory records

- **Declaration** [tests/integration/inventory.integration.test.js:154](Production/b2b-backend/tests/integration/inventory.integration.test.js#L154) `Inventory Module - Integration Tests`, `GET /api/v1/inventory - Get Inventory`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L155), `request.get · request .get("<fixture text>")` (L155), `Array.isArray` (L161)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L155), `expect(response.body.success).toBe(true)` (L160), `expect(response.body.success)` (L160), `expect(Array.isArray(response.body.data)).toBe(true)` (L161), `expect(Array.isArray(response.body.data))` (L161), `expect(response.body.data.length).toBeGreaterThan(0)` (L162), `expect(response.body.data.length)` (L162)

#### should filter inventory by product

- **Declaration** [tests/integration/inventory.integration.test.js:165](Production/b2b-backend/tests/integration/inventory.integration.test.js#L165) `Inventory Module - Integration Tests`, `GET /api/v1/inventory - Get Inventory`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `set` (L166), `request.get · request .get("<fixture text>")` (L166), `response.body.data.map` (L172), `productRef.toString` (L174), `testProduct._id.toString` (L176)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L166), `expect(response.body.success).toBe(true)` (L171), `expect(response.body.success)` (L171), `expect(productIds).toContain(testProduct._id.toString())` (L176), `expect(productIds)` (L176)

#### should filter inventory by warehouse

- **Declaration** [tests/integration/inventory.integration.test.js:179](Production/b2b-backend/tests/integration/inventory.integration.test.js#L179) `Inventory Module - Integration Tests`, `GET /api/v1/inventory - Get Inventory`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `set` (L180), `request.get · request .get("<fixture text>")` (L180), `response.body.data.map` (L186), `warehouseRef.toString` (L188), `testWarehouse._id.toString` (L190)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L180), `expect(response.body.success).toBe(true)` (L185), `expect(response.body.success)` (L185), `expect(warehouseIds).toContain(testWarehouse._id.toString())` (L190), `expect(warehouseIds)` (L190)

#### should update inventory stock with valid data (SET type)

- **Declaration** [tests/integration/inventory.integration.test.js:204](Production/b2b-backend/tests/integration/inventory.integration.test.js#L204) `Inventory Module - Integration Tests`, `PATCH /api/v1/inventory/update - Update Inventory (aligned with routes)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `testProduct._id.toString` (L206), `testWarehouse._id.toString` (L207), `send` (L212), `set` (L212), `request.patch · request .patch("<fixture text>")` (L212), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id, warehouseId: testWarehouse._id })` (L222), `Inventory.find · Inventory.find({ productId: testProduct._id })` (L224), `Product.findById · Product.findById(testProduct._id)` (L225), `inventoryRows.reduce` (L226)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send(updateData) .expect(200)` (L212), `expect(response.body.success).toBe(true)` (L218), `expect(response.body.success)` (L218), `expect(response.body.data.stock).toBe(updateData.stock)` (L219), `expect(response.body.data.stock)` (L219), `expect(updated.stock).toBe(updateData.stock)` (L223), `expect(updated.stock)` (L223), `expect(projectedProduct.stock).toBe(inventoryRows.reduce((sum, row) => sum + row.stock, 0))` (L226), `expect(projectedProduct.stock)` (L226)

#### should reject negative stock updates

- **Declaration** [tests/integration/inventory.integration.test.js:229](Production/b2b-backend/tests/integration/inventory.integration.test.js#L229) `Inventory Module - Integration Tests`, `PATCH /api/v1/inventory/update - Update Inventory (aligned with routes)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `testProduct._id.toString` (L231), `testWarehouse._id.toString` (L232), `send` (L237), `set` (L237), `request.patch · request .patch("<fixture text>")` (L237)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L237), `expect(response.body.success).toBe(false)` (L243), `expect(response.body.success)` (L243)

#### should handle optimistic locking conflict by returning 409 when service enforces it

- **Declaration** [tests/integration/inventory.integration.test.js:246](Production/b2b-backend/tests/integration/inventory.integration.test.js#L246) `Inventory Module - Integration Tests`, `PATCH /api/v1/inventory/update - Update Inventory (aligned with routes)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Inventory.findByIdAndUpdate · Inventory.findByIdAndUpdate(testInventory._id, { stock: 200, version: 1, })` (L248), `testProduct._id.toString` (L254), `testWarehouse._id.toString` (L255), `send` (L262), `set` (L262), `request.patch · request .patch("<fixture text>")` (L262)
- **Expected assertions** `expect(resp.body.success).toBe(false)` (L268), `expect(resp.body.success)` (L268), `expect(resp.body.message).toMatch("<fixture text>")` (L269), `expect(resp.body.message)` (L269), `expect(resp.status).toBe(200)` (L272), `expect(resp.status)` (L272)

#### should return 404 for non-existent inventory via update when appropriate

- **Declaration** [tests/integration/inventory.integration.test.js:276](Production/b2b-backend/tests/integration/inventory.integration.test.js#L276) `Inventory Module - Integration Tests`, `PATCH /api/v1/inventory/update - Update Inventory (aligned with routes)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `toString` (L277), `testProduct._id.toString` (L279), `send` (L285), `set` (L285), `request.patch · request .patch("<fixture text>")` (L285)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send(updateData) .expect(404)` (L285), `expect(response.body.success).toBe(false)` (L291), `expect(response.body.success)` (L291)

#### should handle concurrent stock updates safely

- **Declaration** [tests/integration/inventory.integration.test.js:305](Production/b2b-backend/tests/integration/inventory.integration.test.js#L305) `Inventory Module - Integration Tests`, `Inventory Concurrency Tests`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Inventory.findByIdAndUpdate · Inventory.findByIdAndUpdate( testInventory._id, { $inc: { stock: 10, version: 1 } }, { new: true } )` (L307), `Inventory.findByIdAndUpdate · Inventory.findByIdAndUpdate( testInventory._id, { $inc: { stock: 20, version: 1 } }, { new: true } )` (L313), `Promise.all` (L319), `Inventory.findById · Inventory.findById(testInventory._id)` (L322)
- **Expected assertions** `expect(final.stock).toBe(130)` (L323), `expect(final.stock)` (L323), `expect(final.version).toBeGreaterThan(0)` (L324), `expect(final.version)` (L324)

#### should prevent stock from going negative via update

- **Declaration** [tests/integration/inventory.integration.test.js:327](Production/b2b-backend/tests/integration/inventory.integration.test.js#L327) `Inventory Module - Integration Tests`, `Inventory Concurrency Tests`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `testInventory.save · testInventory.save()` (L329), `send` (L331), `set` (L331), `request.patch · request .patch("<fixture text>")` (L331), `testProduct._id.toString` (L335), `testWarehouse._id.toString` (L336), `Inventory.findById · Inventory.findById(testInventory._id)` (L345)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct._id.toString(), warehouseId: testWarehouse._id.toString(), stock: 60, type: "<fixture text>", }) .expect(400)` (L331), `expect(response.body.success).toBe(false)` (L342), `expect(response.body.success)` (L342), `expect(response.body.message).toMatch("<fixture text>")` (L343), `expect(response.body.message)` (L343), `expect(unchanged.stock).toBe(50)` (L346), `expect(unchanged.stock)` (L346)

#### should maintain inventory-product relationship integrity

- **Declaration** [tests/integration/inventory.integration.test.js:351](Production/b2b-backend/tests/integration/inventory.integration.test.js#L351) `Inventory Module - Integration Tests`, `Inventory Consistency Tests`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Inventory.findOne · Inventory.findOne({ productId: testProduct._id, warehouseId: testWarehouse._id, })` (L352), `Product.findByIdAndDelete · Product.findByIdAndDelete(testProduct._id)` (L358), `Inventory.findById · Inventory.findById(inventory._id)` (L361), `Product.findById · Product.findById(orphaned.productId)` (L364)
- **Expected assertions** `expect(product).toBeNull()` (L365), `expect(product)` (L365)

#### should aggregate total stock across warehouses

- **Declaration** [tests/integration/inventory.integration.test.js:369](Production/b2b-backend/tests/integration/inventory.integration.test.js#L369) `Inventory Module - Integration Tests`, `Inventory Consistency Tests`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Warehouse.create · Warehouse.create({ name: "<fixture text>", location: { city: "<fixture text>", }, })` (L371), `Inventory.create · Inventory.create({ productId: testProduct._id, warehouseId: warehouse2._id, stock: 50, })` (L379), `set` (L386), `request.get · request .get("<fixture text>")` (L386)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L386), `expect(response.body.success).toBe(true)` (L391), `expect(response.body.success)` (L391), `expect(response.body.data.totalStock).toBeDefined()` (L392), `expect(response.body.data.totalStock)` (L392)

#### should reject zero stock additions

- **Declaration** [tests/integration/inventory.integration.test.js:397](Production/b2b-backend/tests/integration/inventory.integration.test.js#L397) `Inventory Module - Integration Tests`, `Inventory Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `testProduct._id.toString` (L399), `testWarehouse._id.toString` (L400), `send` (L404), `set` (L404), `request.post · request .post("<fixture text>")` (L404)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(inventoryData) .expect(400)` (L404), `expect(response.body.success).toBe(false)` (L410), `expect(response.body.success)` (L410), `expect(response.body.message).toMatch("<fixture text>")` (L411), `expect(response.body.message)` (L411)

#### should handle very large stock quantities

- **Declaration** [tests/integration/inventory.integration.test.js:414](Production/b2b-backend/tests/integration/inventory.integration.test.js#L414) `Inventory Module - Integration Tests`, `Inventory Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testProduct._id.toString` (L416), `testWarehouse._id.toString` (L417), `send` (L421), `set` (L421), `request.post · request .post("<fixture text>")` (L421)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(inventoryData) .expect(200)` (L421), `expect(response.body.success).toBe(true)` (L427), `expect(response.body.success)` (L427), `expect(response.body.data.stock).toBe(1000099)` (L428), `expect(response.body.data.stock)` (L428)

### tests/integration/inventory.reservation.test.js

- **Source** [tests/integration/inventory.reservation.test.js:1](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`, `afterEach`), `mongoose` (`default as mongoose`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/inventory/inventory.service.js](Production/b2b-backend/src/modules/inventory/inventory.service.js) (`reserveInventory`, `finalizeReservation`, `releaseReservation`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedCustomerCatalogFixture`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Inventory Reservation Tests · describe` (L20), `Reserve Inventory · describe` (L41), `Finalize Reservation · describe` (L128), `Release Reservation · describe` (L209), `Reservation TTL Expiry · describe` (L251), `Concurrent Reservation Scenarios · describe` (L310), `Error Handling & Edge Cases · describe` (L378), `Reservation Monitoring · describe` (L414)
- **Setup, teardown and mocks** `beforeEach` (L25), `afterEach` (L37), `setTimeout` (L265), `setTimeout` (L280), `setTimeout` (L300), `setTimeout` (L441)
- **Current file outcome** passed · 23 result cases
- **Historical artifact file outcome** failed · 26 result cases

#### should create TTL-based reservation in Redis

- **Declaration** [tests/integration/inventory.reservation.test.js:42](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L42) `Inventory Reservation Tests`, `Reserve Inventory`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L48), `redisClient.get · redisClient.get(reservationKey)` (L54), `JSON.parse` (L57), `testProduct._id.toString` (L59), `redisClient.ttl` (L63)
- **Expected assertions** `expect(reserved).toBe(true)` (L50), `expect(reserved)` (L50), `expect(reservation).toBeDefined()` (L55), `expect(reservation)` (L55), `expect(reservationData.items).toHaveLength(1)` (L58), `expect(reservationData.items)` (L58), `expect(reservationData.items[0].productId).toBe(testProduct._id.toString())` (L59), `expect(reservationData.items[0].productId)` (L59), `expect(reservationData.items[0].quantity).toBe(10)` (L60), `expect(reservationData.items[0].quantity)` (L60), `expect(ttl).toBeGreaterThan(0)` (L64), `expect(ttl)` (L64), `expect(ttl).toBeLessThanOrEqual(900)` (L65), `expect(ttl)` (L65)

#### should handle multiple items in single reservation

- **Declaration** [tests/integration/inventory.reservation.test.js:68](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L68) `Inventory Reservation Tests`, `Reserve Inventory`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Product.create · Product.create({ name: "<fixture text>", categoryId: new mongoose.Types.ObjectId(), price: 500, stock: 50, status: "<fixture text>", })` (L69), `Inventory.create · Inventory.create({ productId: product2._id, warehouseId, stock: 50, })` (L77), `reserveInventory` (L89), `redisClient.get · redisClient.get(reservationKey)` (L93), `JSON.parse` (L94)
- **Expected assertions** `expect(reserved).toBe(true)` (L90), `expect(reserved)` (L90), `expect(reservationData.items).toHaveLength(2)` (L96), `expect(reservationData.items)` (L96)

#### should overwrite reservation for same order (idempotent upsert)

- **Declaration** [tests/integration/inventory.reservation.test.js:99](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L99) `Inventory Reservation Tests`, `Reserve Inventory`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L103), `reserveInventory` (L106), `redisClient.ttl` (L110)
- **Expected assertions** `expect(reserved1).toBe(true)` (L104), `expect(reserved1)` (L104), `expect(reserved2).toBe(true)` (L107), `expect(reserved2)` (L107), `expect(ttl).toBeGreaterThan(0)` (L111), `expect(ttl)` (L111)

#### should handle reservation with custom TTL

- **Declaration** [tests/integration/inventory.reservation.test.js:114](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L114) `Inventory Reservation Tests`, `Reserve Inventory`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L119), `redisClient.ttl` (L123)
- **Expected assertions** `expect(reserved).toBe(true)` (L120), `expect(reserved)` (L120), `expect(ttl).toBeLessThanOrEqual(30)` (L124), `expect(ttl)` (L124)

#### should deduct stock and delete reservation on finalization

- **Declaration** [tests/integration/inventory.reservation.test.js:129](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L129) `Inventory Reservation Tests`, `Finalize Reservation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L134), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L137), `finalizeReservation` (L141), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L144), `redisClient.get · redisClient.get(reservationKey)` (L149)
- **Expected assertions** `expect(inventory.stock).toBe(100)` (L138), `expect(inventory.stock)` (L138), `expect(inventory.stock).toBe(90)` (L145), `expect(inventory.stock)` (L145), `expect(reservation).toBeNull()` (L150), `expect(reservation)` (L150)

#### should reject second finalization after reservation is consumed

- **Declaration** [tests/integration/inventory.reservation.test.js:153](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L153) `Inventory Reservation Tests`, `Finalize Reservation`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L157), `finalizeReservation` (L158), `finalizeReservation` (L160), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L164)
- **Expected assertions** `expect(finalizeReservation(orderId)).rejects.toThrow( "<fixture text>" )` (L160), `expect(finalizeReservation(orderId))` (L160), `expect(inventory.stock).toBe(95)` (L165), `expect(inventory.stock)` (L165)

#### should throw error if reservation not found

- **Declaration** [tests/integration/inventory.reservation.test.js:168](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L168) `Inventory Reservation Tests`, `Finalize Reservation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `finalizeReservation` (L171)
- **Expected assertions** `expect(finalizeReservation(nonExistentOrderId)).rejects.toThrow( "<fixture text>" )` (L171), `expect(finalizeReservation(nonExistentOrderId))` (L171)

#### should handle multi-item finalization atomically

- **Declaration** [tests/integration/inventory.reservation.test.js:176](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L176) `Inventory Reservation Tests`, `Finalize Reservation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Product.create · Product.create({ name: "<fixture text>", categoryId: new mongoose.Types.ObjectId(), price: 500, stock: 50, status: "<fixture text>", })` (L177), `Inventory.create · Inventory.create({ productId: product2._id, warehouseId, stock: 50, })` (L185), `reserveInventory` (L197), `finalizeReservation` (L198), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L201), `Inventory.findOne · Inventory.findOne({ productId: product2._id })` (L202)
- **Expected assertions** `expect(inv1.stock).toBe(95)` (L204), `expect(inv1.stock)` (L204), `expect(inv2.stock).toBe(47)` (L205), `expect(inv2.stock)` (L205)

#### should delete reservation on release

- **Declaration** [tests/integration/inventory.reservation.test.js:210](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L210) `Inventory Reservation Tests`, `Release Reservation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L214), `redisClient.get · redisClient.get(reservationKey)` (L218), `releaseReservation` (L222), `redisClient.get · redisClient.get(reservationKey)` (L225)
- **Expected assertions** `expect(reservation).toBeDefined()` (L219), `expect(reservation)` (L219), `expect(reservation).toBeNull()` (L226), `expect(reservation)` (L226)

#### should handle release of non-existent reservation gracefully

- **Declaration** [tests/integration/inventory.reservation.test.js:229](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L229) `Inventory Reservation Tests`, `Release Reservation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `releaseReservation` (L233)
- **Expected assertions** `expect(releaseReservation(nonExistentOrderId)).resolves.not.toThrow()` (L233), `expect(releaseReservation(nonExistentOrderId))` (L233)

#### should not affect stock on release

- **Declaration** [tests/integration/inventory.reservation.test.js:236](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L236) `Inventory Reservation Tests`, `Release Reservation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L240), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L242), `releaseReservation` (L244), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L246)
- **Expected assertions** `expect(finalStock).toBe(initialStock)` (L247), `expect(finalStock)` (L247)

#### should auto-expire reservation after TTL

- **Declaration** [tests/integration/inventory.reservation.test.js:252](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L252) `Inventory Reservation Tests`, `Reservation TTL Expiry`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L257), `redisClient.get · redisClient.get(reservationKey)` (L261), `setTimeout` (L265), `redisClient.get · redisClient.get(reservationKey)` (L268)
- **Expected assertions** `expect(reservation).toBeDefined()` (L262), `expect(reservation)` (L262), `expect(reservation).toBeNull()` (L269), `expect(reservation)` (L269)

#### should prevent finalization of expired reservation

- **Declaration** [tests/integration/inventory.reservation.test.js:272](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L272) `Inventory Reservation Tests`, `Reservation TTL Expiry`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L277), `setTimeout` (L280), `finalizeReservation` (L283), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L288)
- **Expected assertions** `expect(finalizeReservation(orderId)).rejects.toThrow( "<fixture text>" )` (L283), `expect(finalizeReservation(orderId))` (L283), `expect(inventory.stock).toBe(100)` (L289), `expect(inventory.stock)` (L289)

#### should handle reservation close to TTL expiry

- **Declaration** [tests/integration/inventory.reservation.test.js:292](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L292) `Inventory Reservation Tests`, `Reservation TTL Expiry`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L297), `setTimeout` (L300), `finalizeReservation` (L303), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L305)
- **Expected assertions** `expect(inventory.stock).toBe(90)` (L306), `expect(inventory.stock)` (L306)

#### should handle concurrent reservations for different orders

- **Declaration** [tests/integration/inventory.reservation.test.js:311](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L311) `Inventory Reservation Tests`, `Concurrent Reservation Scenarios`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `promises.push` (L318), `reserveInventory` (L318), `Promise.all` (L321), `results.every` (L324)
- **Expected assertions** `expect(results.every(r => r === true)).toBe(true)` (L324), `expect(results.every(r => r === true))` (L324)

#### should prevent overselling via finalization

- **Declaration** [tests/integration/inventory.reservation.test.js:327](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L327) `Inventory Reservation Tests`, `Concurrent Reservation Scenarios`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L333), `orders.push` (L334), `orders.map` (L338), `finalizeReservation` (L338), `Promise.allSettled` (L339), `results.filter` (L341), `results.filter` (L342), `Inventory.findOne · Inventory.findOne({ productId: testProduct._id })` (L349)
- **Expected assertions** `expect(successes).toBe(10)` (L345), `expect(successes)` (L345), `expect(failures).toBe(10)` (L346), `expect(failures)` (L346), `expect(inventory.stock).toBe(0)` (L350), `expect(inventory.stock)` (L350)

#### should handle race between finalize and release

- **Declaration** [tests/integration/inventory.reservation.test.js:353](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L353) `Inventory Reservation Tests`, `Concurrent Reservation Scenarios`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L357), `finalizeReservation` (L361), `releaseReservation` (L362), `Promise.allSettled` (L365), `results.filter` (L368), `redisClient.get · redisClient.get(reservationKey)` (L373)
- **Expected assertions** `expect(successes).toBeGreaterThanOrEqual(1)` (L369), `expect(successes)` (L369), `expect(reservation).toBeNull()` (L374), `expect(reservation)` (L374)

#### should handle missing inventory record

- **Declaration** [tests/integration/inventory.reservation.test.js:379](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L379) `Inventory Reservation Tests`, `Error Handling & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `reserveInventory` (L384)
- **Expected assertions** `expect(reserveInventory(orderId, items, 900)).rejects.toThrow( "<fixture text>" )` (L384), `expect(reserveInventory(orderId, items, 900))` (L384)

#### should handle zero quantity reservation

- **Declaration** [tests/integration/inventory.reservation.test.js:389](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L389) `Inventory Reservation Tests`, `Error Handling & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `reserveInventory` (L393)
- **Expected assertions** `expect(reserveInventory(orderId, items, 900)).rejects.toThrow( "<fixture text>" )` (L393), `expect(reserveInventory(orderId, items, 900))` (L393)

#### should handle negative quantity gracefully

- **Declaration** [tests/integration/inventory.reservation.test.js:398](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L398) `Inventory Reservation Tests`, `Error Handling & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `reserveInventory` (L402)
- **Expected assertions** `expect(reserveInventory(orderId, items, 900)).rejects.toThrow( "<fixture text>" )` (L402), `expect(reserveInventory(orderId, items, 900))` (L402)

#### should accept empty items array as no-op reservation (production upserts empty)

- **Declaration** [tests/integration/inventory.reservation.test.js:407](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L407) `Inventory Reservation Tests`, `Error Handling & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `reserveInventory` (L409)
- **Expected assertions** `expect(reserved).toBe(true)` (L410), `expect(reserved)` (L410)

#### should track reservation count

- **Declaration** [tests/integration/inventory.reservation.test.js:415](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L415) `Inventory Reservation Tests`, `Reservation Monitoring`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `reserveInventory` (L422), `orders.push` (L423), `redisClient.keys` (L427)
- **Expected assertions** `expect(keys.length).toBeGreaterThanOrEqual(1)` (L428), `expect(keys.length)` (L428)

#### should track reservation age via TTL

- **Declaration** [tests/integration/inventory.reservation.test.js:431](Production/b2b-backend/tests/integration/inventory.reservation.test.js#L431) `Inventory Reservation Tests`, `Reservation Monitoring`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `reserveInventory` (L435), `redisClient.ttl` (L438), `setTimeout` (L441), `redisClient.ttl` (L443)
- **Expected assertions** `expect(laterTTL).toBeLessThanOrEqual(initialTTL)` (L446), `expect(laterTTL)` (L446), `expect(initialTTL - laterTTL).toBeGreaterThanOrEqual(1)` (L447), `expect(initialTTL - laterTTL)` (L447)

### tests/integration/lock.cleanup.test.js

- **Source** [tests/integration/lock.cleanup.test.js:1](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`, `afterEach`), `mongoose` (`default as mongoose`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`)
- **Suite and modifiers** `Lock Cleanup & Management Tests · describe` (L11), `Lock Acquisition & Release · describe` (L35), `Stale Lock Detection · describe` (L107), `Lock Extension · describe` (L174), `Lock Timeout & Expiry · describe` (L228), `Database Fallback for Locks · describe` (L265), `Concurrent Lock Operations · describe` (L362), `Lock Cleanup Automation · describe` (L431), `Edge Cases & Error Handling · describe` (L496)
- **Setup, teardown and mocks** `beforeEach` (L12), `afterEach` (L27), `setTimeout` (L216), `setTimeout` (L240), `setTimeout` (L255), `setTimeout` (L421)
- **Current file outcome** passed · 24 result cases
- **Historical artifact file outcome** failed · 27 result cases

#### should acquire lock successfully

- **Declaration** [tests/integration/lock.cleanup.test.js:36](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L36) `Lock Cleanup & Management Tests`, `Lock Acquisition & Release`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L38), `redisClient.acquireLock` (L40), `redisClient.get · redisClient.get(lockKey)` (L44), `redisClient.ttl` (L48), `redisClient.releaseLock` (L53)
- **Expected assertions** `expect(acquired).toBe(true)` (L41), `expect(acquired)` (L41), `expect(storedValue).toBe(lockValue)` (L45), `expect(storedValue)` (L45), `expect(ttl).toBeGreaterThan(0)` (L49), `expect(ttl)` (L49), `expect(ttl).toBeLessThanOrEqual(10)` (L50), `expect(ttl)` (L50)

#### should release lock successfully

- **Declaration** [tests/integration/lock.cleanup.test.js:56](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L56) `Lock Cleanup & Management Tests`, `Lock Acquisition & Release`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L58), `redisClient.acquireLock` (L60), `redisClient.releaseLock` (L62), `redisClient.get · redisClient.get(lockKey)` (L66)
- **Expected assertions** `expect(released).toBe(true)` (L63), `expect(released)` (L63), `expect(storedValue).toBeNull()` (L67), `expect(storedValue)` (L67)

#### should prevent releasing lock with wrong value

- **Declaration** [tests/integration/lock.cleanup.test.js:70](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L70) `Lock Cleanup & Management Tests`, `Lock Acquisition & Release`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L72), `redisClient.acquireLock` (L75), `redisClient.releaseLock` (L78), `redisClient.get · redisClient.get(lockKey)` (L82), `redisClient.releaseLock` (L86)
- **Expected assertions** `expect(released).toBe(false)` (L79), `expect(released)` (L79), `expect(storedValue).toBe(lockValue)` (L83), `expect(storedValue)` (L83)

#### should prevent acquiring already-held lock

- **Declaration** [tests/integration/lock.cleanup.test.js:89](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L89) `Lock Cleanup & Management Tests`, `Lock Acquisition & Release`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L91), `Date.now` (L92), `redisClient.acquireLock` (L95), `redisClient.acquireLock` (L99), `redisClient.releaseLock` (L103)
- **Expected assertions** `expect(acquired1).toBe(true)` (L96), `expect(acquired1)` (L96), `expect(acquired2).toBe(false)` (L100), `expect(acquired2)` (L100)

#### should detect stale locks with no TTL

- **Declaration** [tests/integration/lock.cleanup.test.js:108](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L108) `Lock Cleanup & Management Tests`, `Stale Lock Detection`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L110), `redisClient.set · redisClient.set(lockKey, lockValue)` (L113), `redisClient.persist` (L117), `redisClient.detectStaleLock` (L121), `redisClient.get · redisClient.get(lockKey)` (L125)
- **Expected assertions** `expect(isStale).toBe(true)` (L122), `expect(isStale)` (L122), `expect(exists).toBeNull()` (L126), `expect(exists)` (L126)

#### should not detect valid locks as stale

- **Declaration** [tests/integration/lock.cleanup.test.js:129](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L129) `Lock Cleanup & Management Tests`, `Stale Lock Detection`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L131), `redisClient.acquireLock` (L133), `redisClient.detectStaleLock` (L135), `redisClient.get · redisClient.get(lockKey)` (L139), `redisClient.releaseLock` (L142)
- **Expected assertions** `expect(isStale).toBe(false)` (L136), `expect(isStale)` (L136), `expect(exists).toBe(lockValue)` (L140), `expect(exists)` (L140)

#### should handle detection of non-existent locks

- **Declaration** [tests/integration/lock.cleanup.test.js:145](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L145) `Lock Cleanup & Management Tests`, `Stale Lock Detection`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `redisClient.detectStaleLock` (L148)
- **Expected assertions** `expect(isStale).toBe(false)` (L149), `expect(isStale)` (L149)

#### should auto-detect and remove stale locks before acquisition

- **Declaration** [tests/integration/lock.cleanup.test.js:152](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L152) `Lock Cleanup & Management Tests`, `Stale Lock Detection`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L154), `Date.now` (L155), `redisClient.set · redisClient.set(lockKey, lockValue1)` (L158), `redisClient.persist` (L160), `redisClient.detectStaleLock` (L164), `redisClient.acquireLock` (L167), `redisClient.releaseLock` (L170)
- **Expected assertions** `expect(acquired).toBe(true)` (L168), `expect(acquired)` (L168)

#### should extend lock TTL

- **Declaration** [tests/integration/lock.cleanup.test.js:175](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L175) `Lock Cleanup & Management Tests`, `Lock Extension`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L177), `redisClient.acquireLock` (L179), `redisClient.ttl` (L181), `redisClient.extendLock` (L185), `redisClient.ttl` (L188), `redisClient.releaseLock` (L192)
- **Expected assertions** `expect(initialTTL).toBeLessThanOrEqual(5)` (L182), `expect(initialTTL)` (L182), `expect(extended).toBe(true)` (L186), `expect(extended)` (L186), `expect(newTTL).toBeGreaterThan(initialTTL)` (L189), `expect(newTTL)` (L189), `expect(newTTL).toBeLessThanOrEqual(10)` (L190), `expect(newTTL)` (L190)

#### should prevent extending lock with wrong value

- **Declaration** [tests/integration/lock.cleanup.test.js:195](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L195) `Lock Cleanup & Management Tests`, `Lock Extension`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L197), `redisClient.acquireLock` (L200), `redisClient.extendLock` (L202), `redisClient.releaseLock` (L205)
- **Expected assertions** `expect(extended).toBe(false)` (L203), `expect(extended)` (L203)

#### should support long-running operations via extension

- **Declaration** [tests/integration/lock.cleanup.test.js:208](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L208) `Lock Cleanup & Management Tests`, `Lock Extension`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L210), `redisClient.acquireLock` (L212), `setTimeout` (L216), `redisClient.extendLock` (L217), `redisClient.get · redisClient.get(lockKey)` (L221), `redisClient.releaseLock` (L224)
- **Expected assertions** `expect(exists).toBe(lockValue)` (L222), `expect(exists)` (L222)

#### should auto-expire lock after TTL

- **Declaration** [tests/integration/lock.cleanup.test.js:229](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L229) `Lock Cleanup & Management Tests`, `Lock Timeout & Expiry`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L231), `redisClient.acquireLock` (L233), `redisClient.get · redisClient.get(lockKey)` (L236), `setTimeout` (L240), `redisClient.get · redisClient.get(lockKey)` (L243)
- **Expected assertions** `expect(exists).toBe(lockValue)` (L237), `expect(exists)` (L237), `expect(exists).toBeNull()` (L244), `expect(exists)` (L244)

#### should allow re-acquisition after expiry

- **Declaration** [tests/integration/lock.cleanup.test.js:247](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L247) `Lock Cleanup & Management Tests`, `Lock Timeout & Expiry`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L249), `Date.now` (L250), `redisClient.acquireLock` (L252), `setTimeout` (L255), `redisClient.acquireLock` (L258), `redisClient.releaseLock` (L261)
- **Expected assertions** `expect(acquired).toBe(true)` (L259), `expect(acquired)` (L259)

#### should use database fallback when Redis circuit is open

- **Declaration** [tests/integration/lock.cleanup.test.js:266](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L266) `Lock Cleanup & Management Tests`, `Database Fallback for Locks`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.circuitBreaker.recordFailure` (L269), `Date.now` (L275), `redisClient.acquireLock` (L278), `Lock.findOne · Lock.findOne({ key: lockKey })` (L283), `redisClient.releaseLock` (L288), `Lock.findOne · Lock.findOne({ key: lockKey })` (L292)
- **Expected assertions** `expect(redisClient.circuitBreaker.state).toBe("<fixture text>")` (L272), `expect(redisClient.circuitBreaker.state)` (L272), `expect(acquired).toBe(true)` (L279), `expect(acquired)` (L279), `expect(lock).toBeDefined()` (L284), `expect(lock)` (L284), `expect(lock.value).toBe(lockValue)` (L285), `expect(lock.value)` (L285), `expect(released).toBe(true)` (L289), `expect(released)` (L289), `expect(lockAfter).toBeNull()` (L293), `expect(lockAfter)` (L293)

#### should prevent duplicate database locks

- **Declaration** [tests/integration/lock.cleanup.test.js:296](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L296) `Lock Cleanup & Management Tests`, `Database Fallback for Locks`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `redisClient.flushdb` (L297), `mongoose.models.Lock.deleteMany · mongoose.models.Lock.deleteMany({})` (L299), `Date.now` (L304), `Date.now` (L307), `Date.now` (L308), `redisClient.acquireLock` (L311), `redisClient.acquireLock` (L315), `redisClient.releaseLock` (L319)
- **Expected assertions** `expect(acquired1).toBe(true)` (L312), `expect(acquired1)` (L312), `expect(acquired2).toBe(false)` (L316), `expect(acquired2)` (L316)

#### should cleanup expired database locks

- **Declaration** [tests/integration/lock.cleanup.test.js:322](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L322) `Lock Cleanup & Management Tests`, `Database Fallback for Locks`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Lock.create · Lock.create({ key: "<fixture text>", value: "<fixture text>", expiresAt: new Date(Date.now() - 10000), // 10 seconds ago })` (L326), `Date.now` (L329), `redisClient.cleanupExpiredLocks` (L333), `Lock.findById · Lock.findById(expiredLock._id)` (L336)
- **Expected assertions** `expect(lock).toBeNull()` (L337), `expect(lock)` (L337)

#### should preserve valid database locks during cleanup

- **Declaration** [tests/integration/lock.cleanup.test.js:340](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L340) `Lock Cleanup & Management Tests`, `Database Fallback for Locks`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Lock.create · Lock.create({ key: "<fixture text>", value: "<fixture text>", expiresAt: new Date(Date.now() + 10000), // 10 seconds from now })` (L344), `Date.now` (L347), `redisClient.cleanupExpiredLocks` (L351), `Lock.findById · Lock.findById(validLock._id)` (L354), `Lock.deleteOne · Lock.deleteOne({ _id: validLock._id })` (L358)
- **Expected assertions** `expect(lock).toBeDefined()` (L355), `expect(lock)` (L355)

#### should handle concurrent lock acquisitions

- **Declaration** [tests/integration/lock.cleanup.test.js:363](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L363) `Lock Cleanup & Management Tests`, `Concurrent Lock Operations`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Date.now` (L369), `promises.push` (L370), `redisClient.acquireLock` (L370), `Promise.all` (L373), `results.filter` (L376), `redisClient.get · redisClient.get(lockKey)` (L380), `redisClient.releaseLock` (L382)
- **Expected assertions** `expect(successes).toBe(1)` (L377), `expect(successes)` (L377)

#### should handle concurrent releases safely

- **Declaration** [tests/integration/lock.cleanup.test.js:386](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L386) `Lock Cleanup & Management Tests`, `Concurrent Lock Operations`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Date.now` (L388), `redisClient.acquireLock` (L390), `map` (L393), `fill` (L393), `Array` (L393), `redisClient.releaseLock` (L394), `Promise.all` (L397), `results.filter` (L400), `redisClient.get · redisClient.get(lockKey)` (L404)
- **Expected assertions** `expect(successes).toBe(1)` (L401), `expect(successes)` (L401), `expect(exists).toBeNull()` (L405), `expect(exists)` (L405)

#### should handle lock contention with retries

- **Declaration** [tests/integration/lock.cleanup.test.js:408](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L408) `Lock Cleanup & Management Tests`, `Concurrent Lock Operations`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Date.now` (L410), `Date.now` (L411), `redisClient.acquireLock` (L414), `redisClient.acquireLock` (L419), `setTimeout` (L421), `redisClient.releaseLock` (L427)
- **Expected assertions** `expect(acquired).toBe(true)` (L425), `expect(acquired)` (L425)

#### should run periodic cleanup for expired database locks

- **Declaration** [tests/integration/lock.cleanup.test.js:432](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L432) `Lock Cleanup & Management Tests`, `Lock Cleanup Automation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Lock.create · Lock.create([ { key: "<fixture text>", value: "<fixture text>", expiresAt: new Date(Date.now() - 5000), }, { key: "<fixture text>", value: "<fixture text>", expiresAt: new Date(Date.now …` (L436), `Date.now` (L440), `Date.now` (L445), `Date.now` (L450), `redisClient.cleanupExpiredLocks` (L455), `Lock.find · Lock.find({})` (L458), `Lock.deleteMany · Lock.deleteMany({})` (L463)
- **Expected assertions** `expect(locks.length).toBe(1)` (L459), `expect(locks.length)` (L459), `expect(locks[0].key).toBe("<fixture text>")` (L460), `expect(locks[0].key)` (L460)

#### should handle cleanup with no expired locks

- **Declaration** [tests/integration/lock.cleanup.test.js:466](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L466) `Lock Cleanup & Management Tests`, `Lock Cleanup Automation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Lock.create · Lock.create([ { key: "<fixture text>", value: "<fixture text>", expiresAt: new Date(Date.now() + 10000), }, { key: "<fixture text>", value: "<fixture text>", expiresAt: new Date(Date.no …` (L470), `Date.now` (L474), `Date.now` (L479), `Lock.countDocuments · Lock.countDocuments()` (L483), `redisClient.cleanupExpiredLocks` (L486), `Lock.countDocuments · Lock.countDocuments()` (L489), `Lock.deleteMany · Lock.deleteMany({})` (L492)
- **Expected assertions** `expect(finalCount).toBe(initialCount)` (L490), `expect(finalCount)` (L490)

#### should handle releasing non-existent lock

- **Declaration** [tests/integration/lock.cleanup.test.js:497](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L497) `Lock Cleanup & Management Tests`, `Edge Cases & Error Handling`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Date.now` (L499), `redisClient.releaseLock` (L501)
- **Expected assertions** `expect(released).toBe(false)` (L502), `expect(released)` (L502)

#### should handle extending non-existent lock

- **Declaration** [tests/integration/lock.cleanup.test.js:505](Production/b2b-backend/tests/integration/lock.cleanup.test.js#L505) `Lock Cleanup & Management Tests`, `Edge Cases & Error Handling`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Date.now` (L507), `redisClient.extendLock` (L509)
- **Expected assertions** `expect(extended).toBe(false)` (L510), `expect(extended)` (L510)

### tests/integration/logistics.rejectAssignment.test.js

- **Source** [tests/integration/logistics.rejectAssignment.test.js:1](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`), `supertest` (`default as request`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedAdminUser`, `seedDeliveryPartner`, `seedActiveUser`, `seedCategory`, `seedProduct`, `DEFAULT_SHIPPING_ADDRESS`), [src/modules/logistics/logistics.model.js](Production/b2b-backend/src/modules/logistics/logistics.model.js) (`default as Logistics`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/warehouse/warehouse.model.js](Production/b2b-backend/src/modules/warehouse/warehouse.model.js) (`default as Warehouse`), [src/constants/deliveryStatus.js](Production/b2b-backend/src/constants/deliveryStatus.js) (`DELIVERY_STATUS`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/paymentStatus.js](Production/b2b-backend/src/constants/paymentStatus.js) (`PAYMENT_STATUS`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`)
- **Suite and modifiers** `Logistics assignment rejection · describe` (L22)
- **Setup, teardown and mocks** `beforeEach` (L33)
- **Current file outcome** passed · 4 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### allows DP to reject ASSIGNED assignment and clears active partner

- **Declaration** [tests/integration/logistics.rejectAssignment.test.js:130](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js#L130) `Logistics assignment rejection`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createAssignedShipment` (L132), `send` (L134), `set` (L134), `post` (L134), `request` (L134), `lean` (L143), `Logistics.findById · Logistics.findById(shipment._id)` (L143), `String` (L146), `String` (L146), `lean` (L149), `Order.findById · Order.findById(order._id)` (L149), `lean` (L153), `Inventory.findById · Inventory.findById(inventory._id)` (L153), `set` (L156), `get` (L156), `request` (L156), `map` (L160), `String` (L160), `String` (L161)
- **Expected assertions** `expect(rejectRes.status).toBe(200)` (L139), `expect(rejectRes.status)` (L139), `expect(rejectRes.body.data.status).toBe(DELIVERY_STATUS.REJECTED)` (L140), `expect(rejectRes.body.data.status)` (L140), `expect(rejectRes.body.data.deliveryPartnerId).toBeFalsy()` (L141), `expect(rejectRes.body.data.deliveryPartnerId)` (L141), `expect(refreshed.status).toBe(DELIVERY_STATUS.REJECTED)` (L144), `expect(refreshed.status)` (L144), `expect(refreshed.deliveryPartnerId).toBeUndefined()` (L145), `expect(refreshed.deliveryPartnerId)` (L145), `expect(String(refreshed.lastRejectedPartnerId)).toBe(String(partnerA._id))` (L146), `expect(String(refreshed.lastRejectedPartnerId))` (L146), `expect(refreshed.rejectionReason).toBe("<fixture text>")` (L147), `expect(refreshed.rejectionReason)` (L147), `expect(orderAfter.status).toBe(ORDER_STATUS.CONFIRMED)` (L150), `expect(orderAfter.status)` (L150), `expect(orderAfter.paymentStatus).toBe(PAYMENT_STATUS.PENDING)` (L151), `expect(orderAfter.paymentStatus)` (L151), `expect(invAfter.stock).toBe(stockBefore)` (L154), `expect(invAfter.stock)` (L154), `expect(myAssignments.status).toBe(200)` (L159), `expect(myAssignments.status)` (L159), `expect(ids).not.toContain(String(shipment._id))` (L161), `expect(ids)` (L161)

#### denies reject after accept, other partner, and vendor role

- **Declaration** [tests/integration/logistics.rejectAssignment.test.js:164](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js#L164) `Logistics assignment rejection`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createAssignedShipment` (L165), `set` (L167), `post` (L167), `request` (L167), `send` (L172), `set` (L172), `post` (L172), `request` (L172), `createAssignedShipment` (L178), `send` (L179), `set` (L179), `post` (L179), `request` (L179), `send` (L185), `set` (L185), `post` (L185), `request` (L185)
- **Expected assertions** `request(app) .post("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L167), `expect(afterAccept.status).toBe(409)` (L176), `expect(afterAccept.status)` (L176), `expect(foreignReject.status).toBe(403)` (L183), `expect(foreignReject.status)` (L183), `expect(vendorReject.status).toBe(403)` (L189), `expect(vendorReject.status)` (L189)

#### admin can reassign rejected shipment to another partner

- **Declaration** [tests/integration/logistics.rejectAssignment.test.js:192](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js#L192) `Logistics assignment rejection`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createAssignedShipment` (L193), `send` (L195), `set` (L195), `post` (L195), `request` (L195), `send` (L201), `set` (L201), `patch` (L201), `request` (L201), `String` (L204), `String` (L208), `String` (L209), `set` (L212), `get` (L212), `request` (L212), `set` (L215), `get` (L215), `request` (L215), `map` (L219), `String` (L219), `map` (L220), `String` (L220), `String` (L221), `String` (L222)
- **Expected assertions** `request(app) .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({}) .expect(200)` (L195), `expect(reassign.status).toBe(200)` (L206), `expect(reassign.status)` (L206), `expect(reassign.body.data.status).toBe(DELIVERY_STATUS.ASSIGNED)` (L207), `expect(reassign.body.data.status)` (L207), `expect(String(reassign.body.data.deliveryPartnerId._id &#124;&#124; reassign.body.data.deliveryPartnerId)).toBe( String(partnerB._id) )` (L208), `expect(String(reassign.body.data.deliveryPartnerId._id &#124;&#124; reassign.body.data.deliveryPartnerId))` (L208), `expect(idsA).not.toContain(String(shipment._id))` (L221), `expect(idsA)` (L221), `expect(idsB).toContain(String(shipment._id))` (L222), `expect(idsB)` (L222)

#### only one concurrent reject succeeds

- **Declaration** [tests/integration/logistics.rejectAssignment.test.js:225](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js#L225) `Logistics assignment rejection`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createAssignedShipment` (L226), `Promise.all` (L228), `send` (L229), `set` (L229), `post` (L229), `request` (L229), `send` (L233), `set` (L233), `post` (L233), `request` (L233), `sort` (L239), `Logistics.countDocuments · Logistics.countDocuments({ _id: shipment._id, status: DELIVERY_STATUS.REJECTED, })` (L242)
- **Expected assertions** `expect(statuses).toEqual([200, 409])` (L240), `expect(statuses)` (L240), `expect(count).toBe(1)` (L246), `expect(count)` (L246)

### tests/integration/maintenance.mode.test.js

- **Source** [tests/integration/maintenance.mode.test.js:1](Production/b2b-backend/tests/integration/maintenance.mode.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedAdminUser`, `seedCheckoutFixture`), [src/modules/platformSettings/platformSettings.service.js](Production/b2b-backend/src/modules/platformSettings/platformSettings.service.js) (`updatePlatformSettings`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Maintenance mode middleware · describe` (L14)
- **Setup, teardown and mocks** `beforeEach` (L17)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### allows read-only GET requests while maintenance mode is enabled

- **Declaration** [tests/integration/maintenance.mode.test.js:27](Production/b2b-backend/tests/integration/maintenance.mode.test.js#L27) `Maintenance mode middleware`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `request.get · request.get("<fixture text>")` (L28)
- **Expected assertions** `request.get("<fixture text>").expect(200)` (L28), `expect(response.body.success).toBe(true)` (L29), `expect(response.body.success)` (L29)

#### blocks POST write requests with HTTP 503

- **Declaration** [tests/integration/maintenance.mode.test.js:32](Production/b2b-backend/tests/integration/maintenance.mode.test.js#L32) `Maintenance mode middleware`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L33), `set` (L33), `request.post · request .post("<fixture text>")` (L33)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: "<fixture text>", quantity: 1 }) .expect(503)` (L33), `expect(response.body.success).toBe(false)` (L39), `expect(response.body.success)` (L39), `expect(response.body.message).toMatch("<fixture text>")` (L40), `expect(response.body.message)` (L40), `expect(response.body.error.code).toBe("<fixture text>")` (L41), `expect(response.body.error.code)` (L41)

#### allows login POST during maintenance mode

- **Declaration** [tests/integration/maintenance.mode.test.js:44](Production/b2b-backend/tests/integration/maintenance.mode.test.js#L44) `Maintenance mode middleware`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L45), `request.post · request .post("<fixture text>")` (L45)
- **Expected assertions** `request .post("<fixture text>") .send({ identifier: "<fixture text>", password: "[value omitted]", }) .expect(401)` (L45), `expect(response.body.message).toContain("<fixture text>")` (L53), `expect(response.body.message)` (L53)

### tests/integration/notification.worker.test.js

- **Source** [tests/integration/notification.worker.test.js:1](Production/b2b-backend/tests/integration/notification.worker.test.js#L1)
- **Subject, fixtures and helpers** `mongoose` (`default as mongoose`), `@jest/globals` (`beforeEach`, `describe`, `expect`, `it`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/modules/notification/notification.model.js](Production/b2b-backend/src/modules/notification/notification.model.js) (`default as Notification`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedActiveUser`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`), [src/modules/notification/businessNotification.service.js](Production/b2b-backend/src/modules/notification/businessNotification.service.js) (`publishSuperAdminEvent`)
- **Suite and modifiers** `Notification persistence (queue disabled in test env) · describe` (L9)
- **Setup, teardown and mocks** `beforeEach` (L10)
- **Current file outcome** passed · 2 result cases
- **Historical artifact file outcome** failed · 1 result cases

#### persists notification records for downstream worker processing

- **Declaration** [tests/integration/notification.worker.test.js:14](Production/b2b-backend/tests/integration/notification.worker.test.js#L14) `Notification persistence (queue disabled in test env)`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedActiveUser` (L15), `Notification.create · Notification.create({ userId: user._id, title: "<fixture text>", message: "<fixture text>", type: "<fixture text>", isRead: false, })` (L17), `Notification.findOne · Notification.findOne({ userId: user._id })` (L25)
- **Expected assertions** `expect(stored).toBeDefined()` (L26), `expect(stored)` (L26), `expect(stored.title).toBe("<fixture text>")` (L27), `expect(stored.title)` (L27), `expect(stored.message).toBe("<fixture text>")` (L28), `expect(stored.message)` (L28), `expect(stored.isRead).toBe(false)` (L29), `expect(stored.isRead)` (L29)

#### resolves every active Super Admin, excludes other roles and deduplicates retries

- **Declaration** [tests/integration/notification.worker.test.js:32](Production/b2b-backend/tests/integration/notification.worker.test.js#L32) `Notification persistence (queue disabled in test env)`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedSuperAdminUser` (L33), `seedSuperAdminUser` (L34), `seedActiveUser` (L35), `publishSuperAdminEvent` (L39), `publishSuperAdminEvent` (L40), `Notification.countDocuments · Notification.countDocuments({ userId: first.user._id, eventType: "<fixture text>" })` (L42), `Notification.countDocuments · Notification.countDocuments({ userId: second.user._id, eventType: "<fixture text>" })` (L43), `Notification.countDocuments · Notification.countDocuments({ userId: customer.user._id })` (L44), `Notification.findOne · Notification.findOne({ userId: first.user._id })` (L45), `stored.entityId.toString` (L46), `entityId.toString` (L46)
- **Expected assertions** `expect(await Notification.countDocuments({ userId: first.user._id, eventType: "<fixture text>" })).toBe(1)` (L42), `expect(await Notification.countDocuments({ userId: first.user._id, eventType: "<fixture text>" }))` (L42), `expect(await Notification.countDocuments({ userId: second.user._id, eventType: "<fixture text>" })).toBe(1)` (L43), `expect(await Notification.countDocuments({ userId: second.user._id, eventType: "<fixture text>" }))` (L43), `expect(await Notification.countDocuments({ userId: customer.user._id })).toBe(0)` (L44), `expect(await Notification.countDocuments({ userId: customer.user._id }))` (L44), `expect(stored.entityId.toString()).toBe(entityId.toString())` (L46), `expect(stored.entityId.toString())` (L46), `expect(stored.actionUrl).toBe("<fixture text>")` (L47), `expect(stored.actionUrl)` (L47)

### tests/integration/order.integration.test.js

- **Source** [tests/integration/order.integration.test.js:1](Production/b2b-backend/tests/integration/order.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), `mongoose` (`default as mongoose`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/cart/cart.model.js](Production/b2b-backend/src/modules/cart/cart.model.js) (`default as Cart`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/category/category.model.js](Production/b2b-backend/src/modules/category/category.model.js) (`default as Category`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/warehouse/warehouse.model.js](Production/b2b-backend/src/modules/warehouse/warehouse.model.js) (`default as Warehouse`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `generateTestUser`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedCheckoutFixture`, `seedAdminUser`, `computeExpectedOrderTotalForItems`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/constants/userStatus.js](Production/b2b-backend/src/constants/userStatus.js) (`USER_STATUS`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/paymentStatus.js](Production/b2b-backend/src/constants/paymentStatus.js) (`PAYMENT_STATUS`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Order Module - Integration Tests · describe` (L35), `POST /api/v1/orders - Create Order from Cart (COD) · describe` (L73), `POST /api/v1/orders - Create Order with Direct Items · describe` (L280), `POST /api/v1/orders - Create Order with ONLINE Payment · describe` (L366), `Order Idempotency · describe` (L401), `GET /api/v1/orders - Get User Orders · describe` (L484), `GET /api/v1/orders/:id - Get Order By ID · describe` (L671), `PATCH /api/v1/orders/:id/status - Update Order Status · describe` (L760), `Order Transaction Safety · describe` (L859), `Order Pricing Consistency · describe` (L931), `Order Authorization & RBAC · describe` (L978)
- **Setup, teardown and mocks** `beforeEach` (L45), `afterEach` (L69), `beforeEach` (L74), `beforeEach` (L367), `beforeEach` (L402), `beforeEach` (L488), `beforeEach` (L674), `beforeEach` (L763), `beforeEach` (L860), `beforeEach` (L981)
- **Current file outcome** passed · 36 result cases
- **Historical artifact file outcome** failed · 36 result cases

#### should create order from cart with COD payment

- **Declaration** [tests/integration/order.integration.test.js:93](Production/b2b-backend/tests/integration/order.integration.test.js#L93) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order from Cart (COD)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L94), `set` (L94), `request.post · request .post("<fixture text>")` (L94), `Order.findById · Order.findById(response.body.data._id)` (L111), `order.userId.toString` (L113), `testUser._id.toString` (L113), `Cart.findOne · Cart.findOne({ userId: testUser._id })` (L116), `Inventory.findOne · Inventory.findOne({ productId: testProduct1._id, warehouseId: testWarehouse._id, })` (L120)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L94), `expect(response.body.success).toBe(true)` (L103), `expect(response.body.success)` (L103), `expect(response.body.data).toHaveProperty("<fixture text>")` (L104), `expect(response.body.data)` (L104), `expect(response.body.data.status).toBe(ORDER_STATUS.CONFIRMED)` (L105), `expect(response.body.data.status)` (L105), `expect(response.body.data.paymentStatus).toBe(PAYMENT_STATUS.PENDING)` (L106), `expect(response.body.data.paymentStatus)` (L106), `expect(response.body.data.items).toHaveLength(2)` (L107), `expect(response.body.data.items)` (L107), `expect(response.body.data.paymentMethod).toBe("<fixture text>")` (L108), `expect(response.body.data.paymentMethod)` (L108), `expect(order).toBeDefined()` (L112), `expect(order)` (L112), `expect(order.userId.toString()).toBe(testUser._id.toString())` (L113), `expect(order.userId.toString())` (L113), `expect(cart.items).toHaveLength(0)` (L117), `expect(cart.items)` (L117), `expect(inventory1.stock).toBe(90)` (L124), `expect(inventory1.stock)` (L124)

#### should calculate total amount correctly (with 18% GST)

- **Declaration** [tests/integration/order.integration.test.js:127](Production/b2b-backend/tests/integration/order.integration.test.js#L127) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order from Cart (COD)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L128), `set` (L128), `request.post · request .post("<fixture text>")` (L128), `computeExpectedOrderTotalForItems` (L138)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L128), `expect(response.body.data.totalAmount).toBe( computeExpectedOrderTotalForItems([ { unitPrice: 1000, quantity: 10 }, { unitPrice: 2000, quantity: 5 }, ]) )` (L137), `expect(response.body.data.totalAmount)` (L137)

#### calculates and snapshots mixed per-product GST while ignoring client tax fields

- **Declaration** [tests/integration/order.integration.test.js:145](Production/b2b-backend/tests/integration/order.integration.test.js#L145) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order from Cart (COD)`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Product.updateOne · Product.updateOne({ _id: testProduct1._id }, { $set: { gst: 5, bulkPricing: [] } })` (L146), `Product.updateOne · Product.updateOne({ _id: testProduct2._id }, { $set: { gst: 18, bulkPricing: [] } })` (L147), `send` (L149), `set` (L149), `request.post · request .post("<fixture text>")` (L149), `Order.findById · Order.findById(response.body.data._id)` (L155), `Math.round` (L157), `Math.round` (L159), `Product.updateOne · Product.updateOne({ _id: testProduct1._id }, { $set: { gst: 12 } })` (L163), `Order.findById · Order.findById(order._id)` (L164)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, gst: 99, taxAmount: 1 }) .expect(200)` (L149), `expect(order.items[0].gstRate).toBe(5)` (L156), `expect(order.items[0].gstRate)` (L156), `expect(order.items[0].gstAmount).toBe(Math.round(order.items[0].finalPrice * order.items[0].quantity * 0.05 * 100) / 100)` (L157), `expect(order.items[0].gstAmount)` (L157), `expect(order.items[1].gstRate).toBe(18)` (L158), `expect(order.items[1].gstRate)` (L158), `expect(order.items[1].gstAmount).toBe(Math.round(order.items[1].finalPrice * order.items[1].quantity * 0.18 * 100) / 100)` (L159), `expect(order.items[1].gstAmount)` (L159), `expect(order.taxAmount).toBe(order.items[0].gstAmount + order.items[1].gstAmount)` (L160), `expect(order.taxAmount)` (L160), `expect(order.totalAmount).toBe(order.subtotal + order.taxAmount)` (L161), `expect(order.totalAmount)` (L161), `expect(historical.items[0].gstRate).toBe(5)` (L165), `expect(historical.items[0].gstRate)` (L165), `expect(historical.items[0].gstAmount).toBe(order.items[0].gstAmount)` (L166), `expect(historical.items[0].gstAmount)` (L166)

#### should allow single-line-item orders when MOQ is met

- **Declaration** [tests/integration/order.integration.test.js:169](Production/b2b-backend/tests/integration/order.integration.test.js#L169) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order from Cart (COD)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Cart.deleteMany · Cart.deleteMany({ userId: testUser._id })` (L170), `send` (L171), `set` (L171), `request.post · request .post("<fixture text>")` (L171), `testProduct1._id.toString` (L175), `send` (L180), `set` (L180), `request.post · request .post("<fixture text>")` (L180)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ productId: testProduct1._id.toString(), quantity: 10, }) .expect(200)` (L171), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L180), `expect(response.body.success).toBe(true)` (L189), `expect(response.body.success)` (L189), `expect(response.body.data.items).toHaveLength(1)` (L190), `expect(response.body.data.items)` (L190)

#### should reject order from empty cart

- **Declaration** [tests/integration/order.integration.test.js:193](Production/b2b-backend/tests/integration/order.integration.test.js#L193) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order from Cart (COD)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Cart.deleteMany · Cart.deleteMany({ userId: testUser._id })` (L195), `send` (L197), `set` (L197), `request.post · request .post("<fixture text>")` (L197)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(400)` (L197), `expect(response.body.success).toBe(false)` (L206), `expect(response.body.success)` (L206), `expect(response.body.message).toMatch("<fixture text>")` (L207), `expect(response.body.message)` (L207)

#### should reject order with missing shipping address

- **Declaration** [tests/integration/order.integration.test.js:210](Production/b2b-backend/tests/integration/order.integration.test.js#L210) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order from Cart (COD)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L211), `set` (L211), `request.post · request .post("<fixture text>")` (L211)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", }) .expect(400)` (L211), `expect(response.body.success).toBe(false)` (L219), `expect(response.body.success)` (L219), `expect(response.body.message).toMatch("<fixture text>")` (L220), `expect(response.body.message)` (L220)

#### should reject order with invalid shipping address

- **Declaration** [tests/integration/order.integration.test.js:223](Production/b2b-backend/tests/integration/order.integration.test.js#L223) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order from Cart (COD)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L224), `set` (L224), `request.post · request .post("<fixture text>")` (L224)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: { name: "<fixture text>", // Missing required fields }, }) .expect(400)` (L224), `expect(response.body.success).toBe(false)` (L236), `expect(response.body.success)` (L236)

#### should detect heavy vehicle requirement

- **Declaration** [tests/integration/order.integration.test.js:239](Production/b2b-backend/tests/integration/order.integration.test.js#L239) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order from Cart (COD)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Product.create · Product.create({ name: "<fixture text>", price: 5000, stock: 100, weight: 150, // > 100kg threshold categoryId: testCategory._id, isActive: true, moq: 1, minOrderQty: 1, })` (L241), `Inventory.create · Inventory.create({ productId: heavyProduct._id, warehouseId: testWarehouse._id, stock: 100, })` (L252), `Cart.deleteMany · Cart.deleteMany({ userId: testUser._id })` (L258), `send` (L259), `set` (L259), `request.post · request .post("<fixture text>")` (L259), `heavyProduct._id.toString` (L263), `send` (L267), `set` (L267), `request.post · request .post("<fixture text>")` (L267)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L267), `expect(response.body.data.requiresHeavyVehicle).toBe(true)` (L276), `expect(response.body.data.requiresHeavyVehicle)` (L276)

#### should create order with direct items (bypass cart)

- **Declaration** [tests/integration/order.integration.test.js:281](Production/b2b-backend/tests/integration/order.integration.test.js#L281) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order with Direct Items`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L282), `set` (L282), `request.post · request .post("<fixture text>")` (L282), `testProduct1._id.toString` (L290), `testProduct2._id.toString` (L294)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [ { productId: testProduct1._id.toString(), quantity: 10, }, { productId: testProduct2._id.toString(), quantit …` (L282), `expect(response.body.success).toBe(true)` (L301), `expect(response.body.success)` (L301), `expect(response.body.data.items).toHaveLength(2)` (L302), `expect(response.body.data.items)` (L302)

#### should reject direct items with insufficient stock

- **Declaration** [tests/integration/order.integration.test.js:305](Production/b2b-backend/tests/integration/order.integration.test.js#L305) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order with Direct Items`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L306), `set` (L306), `request.post · request .post("<fixture text>")` (L306), `testProduct2._id.toString` (L314)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [ { productId: testProduct2._id.toString(), quantity: 100, // Stock is only 50 }, ], }) .expect(400)` (L306), `expect(response.body.success).toBe(false)` (L321), `expect(response.body.success)` (L321), `expect(response.body.message).toMatch("<fixture text>")` (L322), `expect(response.body.message)` (L322)

#### should reject direct items below MOQ

- **Declaration** [tests/integration/order.integration.test.js:325](Production/b2b-backend/tests/integration/order.integration.test.js#L325) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order with Direct Items`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L326), `set` (L326), `request.post · request .post("<fixture text>")` (L326), `testProduct1._id.toString` (L334)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [ { productId: testProduct1._id.toString(), quantity: 5, // MOQ is 10 }, ], }) .expect(400)` (L326), `expect(response.body.success).toBe(false)` (L341), `expect(response.body.success)` (L341), `expect(response.body.message).toMatch("<fixture text>")` (L342), `expect(response.body.message)` (L342)

#### should reject direct items with non-existent product

- **Declaration** [tests/integration/order.integration.test.js:345](Production/b2b-backend/tests/integration/order.integration.test.js#L345) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order with Direct Items`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L347), `set` (L347), `request.post · request .post("<fixture text>")` (L347), `fakeId.toString` (L355)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [ { productId: fakeId.toString(), quantity: 10, }, ], }) .expect(404)` (L347), `expect(response.body.success).toBe(false)` (L362), `expect(response.body.success)` (L362)

#### should create order with ONLINE payment and reserve inventory

- **Declaration** [tests/integration/order.integration.test.js:377](Production/b2b-backend/tests/integration/order.integration.test.js#L377) `Order Module - Integration Tests`, `POST /api/v1/orders - Create Order with ONLINE Payment`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L378), `set` (L378), `request.post · request .post("<fixture text>")` (L378), `Cart.findOne · Cart.findOne({ userId: testUser._id })` (L392), `Product.findById · Product.findById(testProduct1._id)` (L396)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(200)` (L378), `expect(response.body.success).toBe(true)` (L387), `expect(response.body.success)` (L387), `expect(response.body.data.status).toBe(ORDER_STATUS.PENDING_PAYMENT)` (L388), `expect(response.body.data.status)` (L388), `expect(response.body.data.paymentStatus).toBe(PAYMENT_STATUS.PENDING)` (L389), `expect(response.body.data.paymentStatus)` (L389), `expect(cart.items.length).toBeGreaterThan(0)` (L393), `expect(cart.items.length)` (L393), `expect(product1.stock).toBe(100)` (L397), `expect(product1.stock)` (L397)

#### should prevent duplicate orders with same idempotency key

- **Declaration** [tests/integration/order.integration.test.js:412](Production/b2b-backend/tests/integration/order.integration.test.js#L412) `Order Module - Integration Tests`, `Order Idempotency`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L413), `send` (L416), `set` (L416), `request.post · request .post("<fixture text>")` (L416), `send` (L429), `set` (L429), `request.post · request .post("<fixture text>")` (L429), `Order.countDocuments · Order.countDocuments({ idempotencyKey })` (L443)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, idempotencyKey, }) .expect(200)` (L416), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, idempotencyKey, }) .expect(200)` (L429), `expect(response2.body.data._id).toBe(orderId1)` (L440), `expect(response2.body.data._id)` (L440), `expect(orderCount).toBe(1)` (L444), `expect(orderCount)` (L444)

#### should allow different orders with different idempotency keys

- **Declaration** [tests/integration/order.integration.test.js:447](Production/b2b-backend/tests/integration/order.integration.test.js#L447) `Order Module - Integration Tests`, `Order Idempotency`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Date.now` (L448), `Date.now` (L449), `send` (L451), `set` (L451), `request.post · request .post("<fixture text>")` (L451), `send` (L462), `set` (L462), `request.post · request .post("<fixture text>")` (L462), `testProduct1._id.toString` (L466), `send` (L470), `set` (L470), `request.post · request .post("<fixture text>")` (L470)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, idempotencyKey: key1, }) .expect(200)` (L451), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, idempotencyKey: key2, }) .expect(200)` (L470), `expect(response1.body.data._id).not.toBe(response2.body.data._id)` (L480), `expect(response1.body.data._id)` (L480)

#### should fetch user orders (customer receives array, excludes pending payment)

- **Declaration** [tests/integration/order.integration.test.js:524](Production/b2b-backend/tests/integration/order.integration.test.js#L524) `Order Module - Integration Tests`, `GET /api/v1/orders - Get User Orders`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L525), `request.get · request .get("<fixture text>")` (L525), `Array.isArray` (L531)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L525), `expect(response.body.success).toBe(true)` (L530), `expect(response.body.success)` (L530), `expect(Array.isArray(response.body.data)).toBe(true)` (L531), `expect(Array.isArray(response.body.data))` (L531), `expect(response.body.data.length).toBe(1)` (L533), `expect(response.body.data.length)` (L533), `expect(response.body.data[0].status).toBe(ORDER_STATUS.CONFIRMED)` (L534), `expect(response.body.data[0].status)` (L534)

#### should fetch paginated orders for admin

- **Declaration** [tests/integration/order.integration.test.js:537](Production/b2b-backend/tests/integration/order.integration.test.js#L537) `Order Module - Integration Tests`, `GET /api/v1/orders - Get User Orders`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L538), `request.get · request .get("<fixture text>")` (L538)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L538), `expect(response.body.success).toBe(true)` (L543), `expect(response.body.success)` (L543), `expect(response.body.data).toHaveProperty("<fixture text>")` (L544), `expect(response.body.data)` (L544), `expect(response.body.data).toHaveProperty("<fixture text>")` (L545), `expect(response.body.data)` (L545), `expect(response.body.data.orders.length).toBeGreaterThanOrEqual(2)` (L546), `expect(response.body.data.orders.length)` (L546)

#### should filter orders by status

- **Declaration** [tests/integration/order.integration.test.js:549](Production/b2b-backend/tests/integration/order.integration.test.js#L549) `Order Module - Integration Tests`, `GET /api/v1/orders - Get User Orders`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `set` (L550), `request.get · request .get("<fixture text>")` (L550), `Array.isArray` (L555)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L550), `expect(orders.length).toBe(1)` (L556), `expect(orders.length)` (L556), `expect(orders[0].status).toBe(ORDER_STATUS.CONFIRMED)` (L557), `expect(orders[0].status)` (L557)

#### should filter admin orders by paymentMethod COD

- **Declaration** [tests/integration/order.integration.test.js:560](Production/b2b-backend/tests/integration/order.integration.test.js#L560) `Order Module - Integration Tests`, `GET /api/v1/orders - Get User Orders`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L561), `request.get · request .get("<fixture text>")` (L561), `orders.every` (L569)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L561), `expect(response.body.success).toBe(true)` (L566), `expect(response.body.success)` (L566), `expect(orders.length).toBeGreaterThanOrEqual(1)` (L568), `expect(orders.length)` (L568), `expect(orders.every((o) => o.paymentMethod === "<fixture text>")).toBe(true)` (L569), `expect(orders.every((o) => o.paymentMethod === "<fixture text>"))` (L569)

#### should filter paymentCompleted including paid online and delivered COD

- **Declaration** [tests/integration/order.integration.test.js:572](Production/b2b-backend/tests/integration/order.integration.test.js#L572) `Order Module - Integration Tests`, `GET /api/v1/orders - Get User Orders`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Order.create · Order.create({ userId: testUser._id, items: [ { productId: testProduct1._id, name: testProduct1.name, price: testProduct1.price, quantity: 1, }, ], totalAmount: 1180, paymentMethod: "<f …` (L573), `Order.create · Order.create({ userId: testUser._id, items: [ { productId: testProduct1._id, name: testProduct1.name, price: testProduct1.price, quantity: 1, }, ], totalAmount: 1180, paymentMethod: "<f …` (L590), `set` (L607), `request.get · request .get("<fixture text>")` (L607), `orders.every` (L615), `includes` (L619), `orders.some` (L622), `orders.some` (L623), `orders.every` (L625)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L607), `expect(orders.length).toBeGreaterThanOrEqual(2)` (L613), `expect(orders.length)` (L613), `expect( orders.every( (o) => o.paymentStatus === PAYMENT_STATUS.PAID &#124;&#124; (o.paymentMethod === "<fixture text>" && [ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED].includes(o.status)) ) ).toBe(true)` (L614), `expect( orders.every( (o) => o.paymentStatus === PAYMENT_STATUS.PAID &#124;&#124; (o.paymentMethod === "<fixture text>" && [ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED].includes(o.status)) ) )` (L614), `expect(orders.some((o) => o.paymentMethod === "<fixture text>" && o.paymentStatus === PAYMENT_STATUS.PAID)).toBe(true)` (L622), `expect(orders.some((o) => o.paymentMethod === "<fixture text>" && o.paymentStatus === PAYMENT_STATUS.PAID))` (L622), `expect(orders.some((o) => o.paymentMethod === "<fixture text>" && o.status === ORDER_STATUS.DELIVERED)).toBe(true)` (L623), `expect(orders.some((o) => o.paymentMethod === "<fixture text>" && o.status === ORDER_STATUS.DELIVERED))` (L623), `expect( orders.every( (o) => !(o.paymentMethod === "<fixture text>" && o.paymentStatus === PAYMENT_STATUS.PENDING) ) ).toBe(true)` (L624), `expect( orders.every( (o) => !(o.paymentMethod === "<fixture text>" && o.paymentStatus === PAYMENT_STATUS.PENDING) ) )` (L624)

#### should not show other users orders

- **Declaration** [tests/integration/order.integration.test.js:632](Production/b2b-backend/tests/integration/order.integration.test.js#L632) `Order Module - Integration Tests`, `GET /api/v1/orders - Get User Orders`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `User.create · User.create({ ...generateTestUser({ email: "<fixture text>", mobile: "<fixture text>", }), password: await hashPassword("<fixture text>"), role: ROLES.B2B_CUSTOMER, status: USER_STATUS. …` (L634), `generateTestUser` (L635), `hashPassword` (L639), `Order.create · Order.create({ userId: otherUser._id, items: [ { productId: testProduct1._id, name: testProduct1.name, price: testProduct1.price, quantity: 10, }, ], totalAmount: 11800, paymentMethod:  …` (L644), `set` (L661), `request.get · request .get("<fixture text>")` (L661), `Array.isArray` (L666)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L661), `expect(orders.length).toBe(1)` (L667), `expect(orders.length)` (L667)

#### should fetch order by valid ID

- **Declaration** [tests/integration/order.integration.test.js:693](Production/b2b-backend/tests/integration/order.integration.test.js#L693) `Order Module - Integration Tests`, `GET /api/v1/orders/:id - Get Order By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `set` (L694), `request.get · request .get("<fixture text>")` (L694), `testOrder._id.toString` (L700)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L694), `expect(response.body.success).toBe(true)` (L699), `expect(response.body.success)` (L699), `expect(response.body.data._id).toBe(testOrder._id.toString())` (L700), `expect(response.body.data._id)` (L700)

#### should return 404 for non-existent order

- **Declaration** [tests/integration/order.integration.test.js:703](Production/b2b-backend/tests/integration/order.integration.test.js#L703) `Order Module - Integration Tests`, `GET /api/v1/orders/:id - Get Order By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L705), `request.get · request .get("<fixture text>")` (L705)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(404)` (L705), `expect(response.body.success).toBe(false)` (L710), `expect(response.body.success)` (L710)

#### should prevent accessing other users orders

- **Declaration** [tests/integration/order.integration.test.js:713](Production/b2b-backend/tests/integration/order.integration.test.js#L713) `Order Module - Integration Tests`, `GET /api/v1/orders/:id - Get Order By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `User.create · User.create({ ...generateTestUser({ email: "<fixture text>", mobile: "<fixture text>", }), password: await hashPassword("<fixture text>"), role: ROLES.B2B_CUSTOMER, status: USER_STATUS. …` (L715), `generateTestUser` (L716), `hashPassword` (L720), `Order.create · Order.create({ userId: otherUser._id, items: [ { productId: testProduct1._id, name: testProduct1.name, price: testProduct1.price, quantity: 10, }, ], totalAmount: 11800, paymentMethod:  …` (L725), `set` (L742), `request.get · request .get("<fixture text>")` (L742)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(403)` (L742), `expect(response.body.success).toBe(false)` (L747), `expect(response.body.success)` (L747)

#### should allow admin to access any order

- **Declaration** [tests/integration/order.integration.test.js:750](Production/b2b-backend/tests/integration/order.integration.test.js#L750) `Order Module - Integration Tests`, `GET /api/v1/orders/:id - Get Order By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L751), `request.get · request .get("<fixture text>")` (L751)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L751), `expect(response.body.success).toBe(true)` (L756), `expect(response.body.success)` (L756)

#### should allow admin to update order status

- **Declaration** [tests/integration/order.integration.test.js:782](Production/b2b-backend/tests/integration/order.integration.test.js#L782) `Order Module - Integration Tests`, `PATCH /api/v1/orders/:id/status - Update Order Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L783), `set` (L783), `request.patch · request .patch("<fixture text>")` (L783)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.PROCESSING }) .expect(200)` (L783), `expect(response.body.success).toBe(true)` (L789), `expect(response.body.success)` (L789), `expect(response.body.data.status).toBe(ORDER_STATUS.PROCESSING)` (L790), `expect(response.body.data.status)` (L790)

#### should prevent customer from updating order status

- **Declaration** [tests/integration/order.integration.test.js:793](Production/b2b-backend/tests/integration/order.integration.test.js#L793) `Order Module - Integration Tests`, `PATCH /api/v1/orders/:id/status - Update Order Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L794), `set` (L794), `request.patch · request .patch("<fixture text>")` (L794)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.PROCESSING }) .expect(403)` (L794), `expect(response.body.success).toBe(false)` (L800), `expect(response.body.success)` (L800)

#### should reject invalid status transitions

- **Declaration** [tests/integration/order.integration.test.js:803](Production/b2b-backend/tests/integration/order.integration.test.js#L803) `Order Module - Integration Tests`, `PATCH /api/v1/orders/:id/status - Update Order Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L804), `set` (L804), `request.patch · request .patch("<fixture text>")` (L804)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.DELIVERED }) // Cannot jump from CONFIRMED to DELIVERED .expect(400)` (L804), `expect(response.body.success).toBe(false)` (L810), `expect(response.body.success)` (L810), `expect(response.body.message).toMatch("<fixture text>")` (L811), `expect(response.body.message)` (L811)

#### should allow valid status progression

- **Declaration** [tests/integration/order.integration.test.js:814](Production/b2b-backend/tests/integration/order.integration.test.js#L814) `Order Module - Integration Tests`, `PATCH /api/v1/orders/:id/status - Update Order Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L816), `set` (L816), `request.patch · request .patch("<fixture text>")` (L816), `send` (L823), `set` (L823), `request.patch · request .patch("<fixture text>")` (L823), `send` (L830), `set` (L830), `request.patch · request .patch("<fixture text>")` (L830), `send` (L836), `set` (L836), `request.patch · request .patch("<fixture text>")` (L836), `send` (L842), `set` (L842), `request.patch · request .patch("<fixture text>")` (L842), `send` (L849), `set` (L849), `request.patch · request .patch("<fixture text>")` (L849)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.PROCESSING }) .expect(200)` (L816), `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.PACKED }) .expect(200)` (L823), `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.READY_TO_DISPATCH }) .expect(200)` (L830), `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.SHIPPED }) .expect(200)` (L836), `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.OUT_FOR_DELIVERY }) .expect(200)` (L842), `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ status: ORDER_STATUS.DELIVERED }) .expect(200)` (L849), `expect(response.body.data.status).toBe(ORDER_STATUS.DELIVERED)` (L855), `expect(response.body.data.status)` (L855)

#### should rollback order creation on stock deduction failure

- **Declaration** [tests/integration/order.integration.test.js:870](Production/b2b-backend/tests/integration/order.integration.test.js#L870) `Order Module - Integration Tests`, `Order Transaction Safety`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Inventory.updateMany · Inventory.updateMany( { productId: testProduct1._id }, { $set: { stock: 0 } } )` (L872), `send` (L877), `set` (L877), `request.post · request .post("<fixture text>")` (L877), `Order.countDocuments · Order.countDocuments({ userId: testUser._id })` (L889), `Cart.findOne · Cart.findOne({ userId: testUser._id })` (L893)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, }) .expect(400)` (L877), `expect(response.body.success).toBe(false)` (L886), `expect(response.body.success)` (L886), `expect(orderCount).toBe(0)` (L890), `expect(orderCount)` (L890), `expect(cart.items.length).toBeGreaterThan(0)` (L894), `expect(cart.items.length)` (L894)

#### should handle concurrent order creation safely

- **Declaration** [tests/integration/order.integration.test.js:897](Production/b2b-backend/tests/integration/order.integration.test.js#L897) `Order Module - Integration Tests`, `Order Transaction Safety`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Inventory.updateMany · Inventory.updateMany( { productId: testProduct1._id }, { $set: { stock: 15 } } )` (L898), `send` (L904), `set` (L904), `request.post · request .post("<fixture text>")` (L904), `send` (L912), `set` (L912), `request.post · request .post("<fixture text>")` (L912), `Promise.allSettled` (L920), `results.filter` (L923), `results.filter` (L924)
- **Expected assertions** `expect(successes.length).toBeLessThanOrEqual(1)` (L926), `expect(successes.length)` (L926), `expect(failures.length).toBeGreaterThanOrEqual(1)` (L927), `expect(failures.length)` (L927)

#### should use server-side pricing, not client-provided

- **Declaration** [tests/integration/order.integration.test.js:932](Production/b2b-backend/tests/integration/order.integration.test.js#L932) `Order Module - Integration Tests`, `Order Pricing Consistency`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L933), `set` (L933), `request.post · request .post("<fixture text>")` (L933), `testProduct1._id.toString` (L941)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, items: [ { productId: testProduct1._id.toString(), quantity: 10, price: 1, // Client trying to manipulate price }, ], …` (L933), `expect(response.body.data.items[0].price).toBe(1000)` (L950), `expect(response.body.data.items[0].price)` (L950), `expect(response.body.data.totalAmount).toBe(10620)` (L951), `expect(response.body.data.totalAmount)` (L951)

#### should recalculate total even if client provides wrong total

- **Declaration** [tests/integration/order.integration.test.js:954](Production/b2b-backend/tests/integration/order.integration.test.js#L954) `Order Module - Integration Tests`, `Order Pricing Consistency`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L955), `set` (L955), `request.post · request .post("<fixture text>")` (L955), `testProduct1._id.toString` (L959), `send` (L963), `set` (L963), `request.post · request .post("<fixture text>")` (L963)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ paymentMethod: "<fixture text>", shippingAddress: validShippingAddress, totalAmount: 100, // Client trying to manipulate total }) .expect(200)` (L963), `expect(response.body.data.totalAmount).toBe(10620)` (L974), `expect(response.body.data.totalAmount)` (L974)

#### should allow admin to view all orders

- **Declaration** [tests/integration/order.integration.test.js:1000](Production/b2b-backend/tests/integration/order.integration.test.js#L1000) `Order Module - Integration Tests`, `Order Authorization & RBAC`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `set` (L1001), `request.get · request .get("<fixture text>")` (L1001)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L1001), `expect(response.body.success).toBe(true)` (L1006), `expect(response.body.success)` (L1006)

#### should prevent customer from accessing admin user management

- **Declaration** [tests/integration/order.integration.test.js:1009](Production/b2b-backend/tests/integration/order.integration.test.js#L1009) `Order Module - Integration Tests`, `Order Authorization & RBAC`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L1010), `request.get · request .get("<fixture text>")` (L1010)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(403)` (L1010), `expect(response.body.success).toBe(false)` (L1015), `expect(response.body.success)` (L1015)

#### should enforce ownership on order access

- **Declaration** [tests/integration/order.integration.test.js:1018](Production/b2b-backend/tests/integration/order.integration.test.js#L1018) `Order Module - Integration Tests`, `Order Authorization & RBAC`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `User.create · User.create({ ...generateTestUser({ email: "<fixture text>", mobile: "<fixture text>", }), password: await hashPassword("<fixture text>"), role: ROLES.B2B_CUSTOMER, status: USER_STATUS. …` (L1020), `generateTestUser` (L1021), `hashPassword` (L1025), `send` (L1030), `request.post · request .post("<fixture text>")` (L1030), `set` (L1036), `request.get · request .get("<fixture text>")` (L1036)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(403)` (L1036), `expect(response.body.success).toBe(false)` (L1041), `expect(response.body.success)` (L1041)

### tests/integration/order.test.js

- **Source** [tests/integration/order.test.js:1](Production/b2b-backend/tests/integration/order.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`)
- **Suite and modifiers** `Order lifecycle constants · describe` (L3)
- **Current file outcome** passed · 1 result cases
- **Historical artifact file outcome** passed · 3 result cases

#### documents valid order status transitions used by order.workflow

- **Declaration** [tests/integration/order.test.js:4](Production/b2b-backend/tests/integration/order.test.js#L4) `Order lifecycle constants`, `it`
- **Current case outcome** `passed`
- **Expected assertions** `expect(validTransitions.CREATED).toContain("<fixture text>")` (L13), `expect(validTransitions.CREATED)` (L13), `expect(validTransitions.PAID).toContain("<fixture text>")` (L14), `expect(validTransitions.PAID)` (L14), `expect(validTransitions.CONFIRMED).toContain("<fixture text>")` (L15), `expect(validTransitions.CONFIRMED)` (L15)

### tests/integration/payment.integration.stable.test.js

- **Source** [tests/integration/payment.integration.stable.test.js:1](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeAll`, `afterAll`, `beforeEach`), `supertest` (`default as supertest`), `crypto` (`default as crypto`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `setupRedis`, `teardownRedis`, `generateTestUser`, `generateTestOrder`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/payment/payment.model.js](Production/b2b-backend/src/modules/payment/payment.model.js) (`default as Payment`), [src/modules/auth/auth.token.js](Production/b2b-backend/src/modules/auth/auth.token.js) (`generateAccessToken`), [src/middlewares/csrf.middleware.js](Production/b2b-backend/src/middlewares/csrf.middleware.js) (`generateCsrfToken`), [tests/helpers/razorpayMock.js](Production/b2b-backend/tests/helpers/razorpayMock.js) (`ensureRazorpayMock`)
- **Suite and modifiers** `Payment module - stable integration tests · describe` (L28)
- **Setup, teardown and mocks** `beforeAll` (L29), `afterAll` (L37), `beforeEach` (L41)
- **Current file outcome** passed · 4 result cases
- **Historical artifact file outcome** failed · 0 result cases

#### creates a Razorpay order and payment record

- **Declaration** [tests/integration/payment.integration.stable.test.js:52](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L52) `Payment module - stable integration tests`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L54), `User.create · User.create({ ...generateTestUser({ email: "<fixture text>" }), password: hashed, status: "<fixture text>" })` (L55), `generateTestUser` (L55), `generateAccessToken` (L57), `generateCsrfToken` (L59), `generateTestOrder` (L61), `Order.create · Order.create({ ...orderData, userId: user._id, status: "<fixture text>" })` (L62), `send` (L64), `set` (L64), `set` (L64), `set` (L64), `request.post · request .post("<fixture text>")` (L64), `order._id.toString` (L69), `Payment.findOne · Payment.findOne({ transactionId: res.body.data.razorpayOrderId })` (L75)
- **Expected assertions** `expect(accessToken).toBeDefined()` (L58), `expect(accessToken)` (L58), `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", csrfToken) .send({ orderId: order._id.toString(), amount: 1500, currency: "<fixture text>" }) .expect(200)` (L64), `expect(res.body.success).toBe(true)` (L72), `expect(res.body.success)` (L72), `expect(res.body.data).toHaveProperty("<fixture text>")` (L73), `expect(res.body.data)` (L73), `expect(payment).toBeDefined()` (L76), `expect(payment)` (L76), `expect(payment.amount).toBe(1500)` (L77), `expect(payment.amount)` (L77)

#### verifies payment and updates order/payment status

- **Declaration** [tests/integration/payment.integration.stable.test.js:80](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L80) `Payment module - stable integration tests`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L82), `User.create · User.create({ ...generateTestUser({ email: "<fixture text>" }), password: hashed, status: "<fixture text>" })` (L83), `generateTestUser` (L83), `generateAccessToken` (L85), `generateCsrfToken` (L86), `Order.create · Order.create({ ...generateTestOrder({ userId: user._id, totalAmount: 2000 }), userId: user._id, status: "<fixture text>" })` (L88), `generateTestOrder` (L88), `Payment.create · Payment.create({ orderId: order._id, userId: user._id, amount: 2000, status: "<fixture text>", transactionId: "<fixture text>", })` (L89), `computeSignature` (L98), `send` (L100), `set` (L100), `set` (L100), `set` (L100), `request.post · request .post("<fixture text>")` (L100), `order._id.toString` (L106), `Payment.findById · Payment.findById(payment._id)` (L114), `Order.findById · Order.findById(order._id)` (L116)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", csrfToken) .send({ orderId: order._id.toString(), razorpay_order_id: "<fixture text>", razorpay_payment_id: "<fixture text>", razorpa …` (L100), `expect(verifyRes.body.success).toBe(true)` (L113), `expect(verifyRes.body.success)` (L113), `expect(updatedPayment.status).toBe("<fixture text>")` (L115), `expect(updatedPayment.status)` (L115), `expect(["<fixture text>", "<fixture text>"]).toContain(updatedOrder.paymentStatus)` (L117), `expect(["<fixture text>", "<fixture text>"])` (L117)

#### rejects verify with invalid signature

- **Declaration** [tests/integration/payment.integration.stable.test.js:120](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L120) `Payment module - stable integration tests`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L122), `User.create · User.create({ ...generateTestUser({ email: "<fixture text>" }), password: hashed, status: "<fixture text>" })` (L123), `generateTestUser` (L123), `generateAccessToken` (L125), `generateCsrfToken` (L126), `Order.create · Order.create({ ...generateTestOrder({ userId: user._id, totalAmount: 2000 }), userId: user._id, status: "<fixture text>" })` (L128), `generateTestOrder` (L128), `Payment.create · Payment.create({ orderId: order._id, userId: user._id, amount: 2000, status: "<fixture text>", transactionId: "<fixture text>", })` (L129), `send` (L137), `set` (L137), `set` (L137), `set` (L137), `request.post · request .post("<fixture text>")` (L137), `order._id.toString` (L143)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", csrfToken) .send({ orderId: order._id.toString(), razorpay_order_id: "<fixture text>", razorpay_payment_id: "<fixture text>", razorpa …` (L137)

#### handles webhook payment.captured and idempotently updates payment

- **Declaration** [tests/integration/payment.integration.stable.test.js:151](Production/b2b-backend/tests/integration/payment.integration.stable.test.js#L151) `Payment module - stable integration tests`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L153), `User.create · User.create({ ...generateTestUser({ email: "<fixture text>" }), password: hashed, status: "<fixture text>" })` (L154), `generateTestUser` (L154), `Order.create · Order.create({ ...generateTestOrder({ userId: user._id, totalAmount: 1200 }), userId: user._id, status: "<fixture text>" })` (L156), `generateTestOrder` (L156), `Payment.create · Payment.create({ orderId: order._id, userId: user._id, amount: 1200, transactionId: "<fixture text>", razorpayPaymentId: "<fixture text>", status: "<fixture text>", })` (L157), `JSON.stringify` (L172), `digest` (L173), `update` (L173), `crypto.createHmac` (L173), `send` (L175), `set` (L175), `request.post · request.post("<fixture text>")` (L175), `Payment.findById · Payment.findById(payment._id)` (L178)
- **Expected assertions** `request.post("<fixture text>").set("<fixture text>", signature).send(payload).expect(200)` (L175), `expect(res.body.success).toBe(true)` (L176), `expect(res.body.success)` (L176), `expect(updatedPayment.status).toBe("<fixture text>")` (L179), `expect(updatedPayment.status)` (L179)

### tests/integration/payment.test.js

- **Source** [tests/integration/payment.test.js:1](Production/b2b-backend/tests/integration/payment.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`), [src/modules/payment/payment.gateway.js](Production/b2b-backend/src/modules/payment/payment.gateway.js) (`* as gateway`), `crypto` (`default as crypto`)
- **Suite and modifiers** `Payment Gateway - Critical Security Tests · describe` (L5), `verifyPayment() - Signature Validation · describe` (L10), `verifyWebhookSignature() - Webhook Security · describe` (L77), `createPaymentOrder() - Amount Validation · describe` (L128)
- **Setup, teardown and mocks** `beforeEach` (L6)
- **Current file outcome** passed · 11 result cases
- **Historical artifact file outcome** passed · 15 result cases

#### should verify valid Razorpay payment signature

- **Declaration** [tests/integration/payment.test.js:11](Production/b2b-backend/tests/integration/payment.test.js#L11) `Payment Gateway - Critical Security Tests`, `verifyPayment() - Signature Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `digest` (L19), `update` (L19), `crypto.createHmac` (L19), `gateway.verifyPayment` (L28)
- **Expected assertions** `expect(isValid).toBe(true)` (L35), `expect(isValid)` (L35)

#### should reject invalid payment signature

- **Declaration** [tests/integration/payment.test.js:38](Production/b2b-backend/tests/integration/payment.test.js#L38) `Payment Gateway - Critical Security Tests`, `verifyPayment() - Signature Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `gateway.verifyPayment` (L47)
- **Expected assertions** `expect(isValid).toBe(false)` (L54), `expect(isValid)` (L54)

#### should reject payment with missing fields

- **Declaration** [tests/integration/payment.test.js:57](Production/b2b-backend/tests/integration/payment.test.js#L57) `Payment Gateway - Critical Security Tests`, `verifyPayment() - Signature Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `gateway.verifyPayment` (L59), `gateway.verifyPayment` (L65)
- **Expected assertions** `expect(isValid1).toBe(false)` (L72), `expect(isValid1)` (L72), `expect(isValid2).toBe(false)` (L73), `expect(isValid2)` (L73)

#### should verify valid webhook signature

- **Declaration** [tests/integration/payment.test.js:78](Production/b2b-backend/tests/integration/payment.test.js#L78) `Payment Gateway - Critical Security Tests`, `verifyWebhookSignature() - Webhook Security`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `JSON.stringify` (L80), `digest` (L83), `update` (L83), `crypto.createHmac` (L83), `gateway.verifyWebhookSignature` (L89)
- **Expected assertions** `expect(isValid).toBe(true)` (L92), `expect(isValid)` (L92)

#### should reject invalid webhook signature

- **Declaration** [tests/integration/payment.test.js:95](Production/b2b-backend/tests/integration/payment.test.js#L95) `Payment Gateway - Critical Security Tests`, `verifyWebhookSignature() - Webhook Security`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `JSON.stringify` (L97), `gateway.verifyWebhookSignature` (L102)
- **Expected assertions** `expect(isValid).toBe(false)` (L105), `expect(isValid)` (L105)

#### should reject tampered webhook payload

- **Declaration** [tests/integration/payment.test.js:108](Production/b2b-backend/tests/integration/payment.test.js#L108) `Payment Gateway - Critical Security Tests`, `verifyWebhookSignature() - Webhook Security`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `JSON.stringify` (L110), `JSON.stringify` (L111), `digest` (L115), `update` (L115), `crypto.createHmac` (L115), `gateway.verifyWebhookSignature` (L121)
- **Expected assertions** `expect(isValid).toBe(false)` (L124), `expect(isValid)` (L124)

#### should reject negative amount

- **Declaration** [tests/integration/payment.test.js:129](Production/b2b-backend/tests/integration/payment.test.js#L129) `Payment Gateway - Critical Security Tests`, `createPaymentOrder() - Amount Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `gateway.createPaymentOrder` (L131)
- **Expected assertions** `expect(gateway.createPaymentOrder({ amount: -100 })) .rejects .toThrow("<fixture text>")` (L131), `expect(gateway.createPaymentOrder({ amount: -100 }))` (L131)

#### should reject zero amount

- **Declaration** [tests/integration/payment.test.js:136](Production/b2b-backend/tests/integration/payment.test.js#L136) `Payment Gateway - Critical Security Tests`, `createPaymentOrder() - Amount Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `gateway.createPaymentOrder` (L138)
- **Expected assertions** `expect(gateway.createPaymentOrder({ amount: 0 })) .rejects .toThrow("<fixture text>")` (L138), `expect(gateway.createPaymentOrder({ amount: 0 }))` (L138)

#### should reject amount less than ₹1

- **Declaration** [tests/integration/payment.test.js:143](Production/b2b-backend/tests/integration/payment.test.js#L143) `Payment Gateway - Critical Security Tests`, `createPaymentOrder() - Amount Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `gateway.createPaymentOrder` (L145)
- **Expected assertions** `expect(gateway.createPaymentOrder({ amount: 0.5 })) .rejects .toThrow("<fixture text>")` (L145), `expect(gateway.createPaymentOrder({ amount: 0.5 }))` (L145)

#### should accept valid amount

- **Declaration** [tests/integration/payment.test.js:150](Production/b2b-backend/tests/integration/payment.test.js#L150) `Payment Gateway - Critical Security Tests`, `createPaymentOrder() - Amount Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(amount).toBeGreaterThanOrEqual(1)` (L154), `expect(amount)` (L154)

#### should convert INR to paise correctly

- **Declaration** [tests/integration/payment.test.js:157](Production/b2b-backend/tests/integration/payment.test.js#L157) `Payment Gateway - Critical Security Tests`, `createPaymentOrder() - Amount Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Math.round` (L160)
- **Expected assertions** `expect(amountPaise).toBe(10000)` (L161), `expect(amountPaise)` (L161)

### tests/integration/payment.webhook.idempotency.test.js

- **Source** [tests/integration/payment.webhook.idempotency.test.js:1](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js#L1)
- **Subject, fixtures and helpers** `mongoose` (`default as mongoose`), [src/modules/payment/payment.repository.js](Production/b2b-backend/src/modules/payment/payment.repository.js) (`* as paymentRepo`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), `crypto` (`default as crypto`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `setupRedis`, `teardownRedis`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Payment Webhook — idempotency and signature handling · describe` (L9)
- **Setup, teardown and mocks** `beforeAll` (L10), `afterAll` (L16), `beforeEach` (L20)
- **Current file outcome** passed · 1 result cases
- **Historical artifact file outcome** failed · 1 result cases

#### processes webhook once and ignores replay (idempotent)

- **Declaration** [tests/integration/payment.webhook.idempotency.test.js:24](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js#L24) `Payment Webhook — idempotency and signature handling`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Order.create · Order.create({ userId, items: [{ productId: new mongoose.Types.ObjectId(), name: "<fixture text>", price: 100, quantity: 1 }], totalAmount: 100, paymentMethod: "<fixture text>", payment …` (L27), `paymentRepo.createPayment` (L45), `JSON.stringify` (L69), `digest` (L70), `update` (L70), `crypto.createHmac` (L70), `paymentService.handleWebhook` (L76), `paymentRepo.findByTransactionId` (L81), `Order.findById · Order.findById(order._id)` (L85), `redisClient.get · redisClient.get(redisKey)` (L90), `paymentService.handleWebhook` (L94), `second.message.toLowerCase` (L99)
- **Expected assertions** `expect(first).toBeDefined()` (L77), `expect(first)` (L77), `expect(first.status).toBe("<fixture text>")` (L78), `expect(first.status)` (L78), `expect(processedPayment).toBeDefined()` (L82), `expect(processedPayment)` (L82), `expect(processedPayment.status).toBe("<fixture text>")` (L83), `expect(processedPayment.status)` (L83), `expect(updatedOrder.paymentStatus).toBe("<fixture text>")` (L86), `expect(updatedOrder.paymentStatus)` (L86), `expect(redisVal).toBeDefined()` (L91), `expect(redisVal)` (L91), `expect(second).toBeDefined()` (L95), `expect(second)` (L95), `expect(second.status).toBe("<fixture text>")` (L97), `expect(second.status)` (L97), `expect(second.message.toLowerCase()).toContain("<fixture text>")` (L99), `expect(second.message.toLowerCase())` (L99)

### tests/integration/procurementDemand.superAdmin.integration.test.js

- **Source** [tests/integration/procurementDemand.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedActiveUser`, `seedCategory`, `seedProduct`, `seedPaidOrder`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/paymentStatus.js](Production/b2b-backend/src/constants/paymentStatus.js) (`PAYMENT_STATUS`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/modules/procurement/procurementDemand.service.js](Production/b2b-backend/src/modules/procurement/procurementDemand.service.js) (`getBusinessDayRange`)
- **Suite and modifiers** `Super Admin procurement demand - Phase 3.1 · describe` (L25)
- **Setup, teardown and mocks** `beforeEach` (L41), `afterEach` (L55)
- **Current file outcome** passed · 8 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### aggregates qualifying order quantities by product ID for the selected day

- **Declaration** [tests/integration/procurementDemand.superAdmin.integration.test.js:85](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L85) `Super Admin procurement demand - Phase 3.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createDemandOrder` (L86), `item` (L86), `item` (L86), `createDemandOrder` (L87), `item` (L87), `item` (L87), `createDemandOrder` (L88), `item` (L88), `item` (L88), `getDemand` (L90), `data.products.map` (L96), `Object.fromEntries` (L98), `data.products.map` (L98), `data.products.every` (L106), `data.products.every` (L107)
- **Expected assertions** `getDemand().expect(200)` (L90), `expect(data.date).toBe(demandDate)` (L93), `expect(data.date)` (L93), `expect(data.orderCount).toBe(3)` (L94), `expect(data.orderCount)` (L94), `expect(data.productCount).toBe(3)` (L95), `expect(data.productCount)` (L95), `expect(data.products.map((row) => row.productName)).toEqual(["<fixture text>", "<fixture text>", "<fixture text>"])` (L96), `expect(data.products.map((row) => row.productName))` (L96), `expect(byName["<fixture text>"].requiredQuantity).toBe(100)` (L99), `expect(byName["<fixture text>"].requiredQuantity)` (L99), `expect(byName["<fixture text>"].orderCount).toBe(3)` (L100), `expect(byName["<fixture text>"].orderCount)` (L100), `expect(byName.Rice.requiredQuantity).toBe(150)` (L101), `expect(byName.Rice.requiredQuantity)` (L101), `expect(byName.Rice.orderCount).toBe(2)` (L102), `expect(byName.Rice.orderCount)` (L102), `expect(byName.Sugar.requiredQuantity).toBe(20)` (L103), `expect(byName.Sugar.requiredQuantity)` (L103), `expect(byName.Sugar.orderCount).toBe(1)` (L104), `expect(byName.Sugar.orderCount)` (L104), `expect(data.products.every((row) => row.currentSupplierPrice === undefined)).toBe(true)` (L106), `expect(data.products.every((row) => row.currentSupplierPrice === undefined))` (L106), `expect(data.products.every((row) => row.estimatedCost === undefined)).toBe(true)` (L107), `expect(data.products.every((row) => row.estimatedCost === undefined))` (L107), `expect(data).not.toHaveProperty("<fixture text>")` (L108), `expect(data)` (L108)

#### sums duplicate product lines in the same order

- **Declaration** [tests/integration/procurementDemand.superAdmin.integration.test.js:111](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L111) `Super Admin procurement demand - Phase 3.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createDemandOrder` (L112), `item` (L112), `item` (L112), `getDemand` (L113)
- **Expected assertions** `getDemand().expect(200)` (L113), `expect(data.orderCount).toBe(1)` (L114), `expect(data.orderCount)` (L114), `expect(data.products).toHaveLength(1)` (L115), `expect(data.products)` (L115), `expect(data.products[0].requiredQuantity).toBe(25)` (L116), `expect(data.products[0].requiredQuantity)` (L116), `expect(data.products[0].orderCount).toBe(1)` (L117), `expect(data.products[0].orderCount)` (L117)

#### excludes cancelled, rejected, unpaid, and failed orders

- **Declaration** [tests/integration/procurementDemand.superAdmin.integration.test.js:120](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L120) `Super Admin procurement demand - Phase 3.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createDemandOrder` (L121), `item` (L121), `createDemandOrder` (L122), `item` (L122), `createDemandOrder` (L123), `item` (L123), `createDemandOrder` (L124), `item` (L124), `createDemandOrder` (L125), `item` (L126), `createDemandOrder` (L130), `item` (L130), `createDemandOrder` (L131), `item` (L131), `createDemandOrder` (L132), `item` (L132), `getDemand` (L134)
- **Expected assertions** `getDemand().expect(200)` (L134), `expect(data.orderCount).toBe(1)` (L135), `expect(data.orderCount)` (L135), `expect(data.products[0].requiredQuantity).toBe(10)` (L136), `expect(data.products[0].requiredQuantity)` (L136)

#### does not include orders outside the selected business day

- **Declaration** [tests/integration/procurementDemand.superAdmin.integration.test.js:139](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L139) `Super Admin procurement demand - Phase 3.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createDemandOrder` (L140), `item` (L140), `createDemandOrder` (L141), `item` (L141), `createDemandOrder` (L142), `item` (L142), `getDemand` (L144)
- **Expected assertions** `getDemand().expect(200)` (L144), `expect(data.orderCount).toBe(1)` (L145), `expect(data.orderCount)` (L145), `expect(data.products[0].requiredQuantity).toBe(10)` (L146), `expect(data.products[0].requiredQuantity)` (L146)

#### returns an empty demand payload when there are no qualifying orders

- **Declaration** [tests/integration/procurementDemand.superAdmin.integration.test.js:149](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L149) `Super Admin procurement demand - Phase 3.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `getDemand` (L150)
- **Expected assertions** `getDemand().expect(200)` (L150), `expect(data.orderCount).toBe(0)` (L151), `expect(data.orderCount)` (L151), `expect(data.productCount).toBe(0)` (L152), `expect(data.productCount)` (L152), `expect(data.products).toEqual([])` (L153), `expect(data.products)` (L153)

#### does not mutate existing orders while aggregating

- **Declaration** [tests/integration/procurementDemand.superAdmin.integration.test.js:156](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L156) `Super Admin procurement demand - Phase 3.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createDemandOrder` (L157), `item` (L157), `lean` (L158), `Order.findById · Order.findById(order._id)` (L158), `getDemand` (L159), `lean` (L160), `Order.findById · Order.findById(order._id)` (L160), `after.updatedAt.toISOString` (L164), `before.updatedAt.toISOString` (L164)
- **Expected assertions** `getDemand().expect(200)` (L159), `expect(after.status).toBe(before.status)` (L161), `expect(after.status)` (L161), `expect(after.items[0].quantity).toBe(before.items[0].quantity)` (L162), `expect(after.items[0].quantity)` (L162), `expect(after.totalAmount).toBe(before.totalAmount)` (L163), `expect(after.totalAmount)` (L163), `expect(after.updatedAt.toISOString()).toBe(before.updatedAt.toISOString())` (L164), `expect(after.updatedAt.toISOString())` (L164)

#### rejects an invalid date

- **Declaration** [tests/integration/procurementDemand.superAdmin.integration.test.js:167](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L167) `Super Admin procurement demand - Phase 3.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `getDemand` (L168)
- **Expected assertions** `getDemand("<fixture text>").expect(400)` (L168), `expect(response.body.success).toBe(false)` (L169), `expect(response.body.success)` (L169)

#### denies Admin, Vendor, Delivery Partner, Supplier role, and unauthenticated access

- **Declaration** [tests/integration/procurementDemand.superAdmin.integration.test.js:172](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js#L172) `Super Admin procurement demand - Phase 3.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedActiveUser` (L174), `set` (L179), `query` (L179), `request.get · request.get(path)` (L179), `sessionHeaders` (L179), `set` (L180), `query` (L180), `request.get · request.get(path)` (L180), `sessionHeaders` (L180), `set` (L181), `query` (L181), `request.get · request.get(path)` (L181), `sessionHeaders` (L181), `set` (L182), `query` (L182), `request.get · request.get(path)` (L182), `sessionHeaders` (L182), `query` (L183), `request.get · request.get(path)` (L183)
- **Expected assertions** `request.get(path).query({ date: demandDate }).set(sessionHeaders(admin)).expect(403)` (L179), `request.get(path).query({ date: demandDate }).set(sessionHeaders(vendor)).expect(403)` (L180), `request.get(path).query({ date: demandDate }).set(sessionHeaders(delivery)).expect(403)` (L181), `request.get(path).query({ date: demandDate }).set(sessionHeaders(supplierUser)).expect(403)` (L182), `request.get(path).query({ date: demandDate }).expect(401)` (L183)

### tests/integration/procurementPlan.superAdmin.integration.test.js

- **Source** [tests/integration/procurementPlan.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [src/modules/supplier/supplierProductPriceHistory.model.js](Production/b2b-backend/src/modules/supplier/supplierProductPriceHistory.model.js) (`default as SupplierProductPriceHistory`), [src/modules/audit/audit.model.js](Production/b2b-backend/src/modules/audit/audit.model.js) (`default as Audit`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedActiveUser`, `seedCategory`, `seedProduct`, `seedPaidOrder`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/paymentStatus.js](Production/b2b-backend/src/constants/paymentStatus.js) (`PAYMENT_STATUS`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/supplierProductStatus.js](Production/b2b-backend/src/constants/supplierProductStatus.js) (`SUPPLIER_PRODUCT_STATUS`), [src/constants/procurementPlanStatus.js](Production/b2b-backend/src/constants/procurementPlanStatus.js) (`PROCUREMENT_PLAN_STATUS`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/modules/procurement/procurementDemand.service.js](Production/b2b-backend/src/modules/procurement/procurementDemand.service.js) (`getBusinessDayRange`)
- **Suite and modifiers** `Super Admin procurement plans - Phase 3.2 · describe` (L42)
- **Setup, teardown and mocks** `beforeEach` (L55), `afterEach` (L68)
- **Current file outcome** passed · 5 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### creates a draft from Phase 3.1 demand and prevents a second active plan for the same date

- **Declaration** [tests/integration/procurementPlan.superAdmin.integration.test.js:127](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js#L127) `Super Admin procurement plans - Phase 3.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createOrder` (L128), `item` (L128), `createActiveSupplier` (L129), `mapAndPrice` (L130), `createDraft` (L132), `send` (L139), `asSuperAdmin` (L139), `request.post · request.post("<fixture text>")` (L139), `Audit.findOne · Audit.findOne({ action: "<fixture text>", entityId: first.plan._id })` (L144), `send` (L147), `asSuperAdmin` (L147), `request.patch · request.patch("<fixture text>")` (L147), `oil._id.toString` (L150), `String` (L158), `String` (L158), `String` (L159), `String` (L159)
- **Expected assertions** `expect(first.plan.status).toBe(PROCUREMENT_PLAN_STATUS.DRAFT)` (L133), `expect(first.plan.status)` (L133), `expect(first.plan.procurementDate).toBe(demandDate)` (L134), `expect(first.plan.procurementDate)` (L134), `expect(first.plan.items[0].requiredQuantity).toBe(100)` (L135), `expect(first.plan.items[0].requiredQuantity)` (L135), `expect(first.plan.items[0].supplierId).toBeNull()` (L136), `expect(first.plan.items[0].supplierId)` (L136), `expect(first.readiness.canConfirm).toBe(false)` (L137), `expect(first.readiness.canConfirm)` (L137), `asSuperAdmin(request.post("<fixture text>")) .send({ date: demandDate }) .expect(201)` (L139), `expect(second.body.data.plan._id).toBe(first.plan._id)` (L142), `expect(second.body.data.plan._id)` (L142), `expect(audit).toBeTruthy()` (L145), `expect(audit)` (L145), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), supplierId: abc, supplierProductId: mapping._id, }], }) .expect(200)` (L147), `expect(String(oilItem.supplierId)).toBe(String(abc))` (L158), `expect(String(oilItem.supplierId))` (L158), `expect(String(oilItem.supplierProductId)).toBe(String(mapping._id))` (L159), `expect(String(oilItem.supplierProductId))` (L159), `expect(oilItem.supplierPriceSnapshot).toBe(100)` (L160), `expect(oilItem.supplierPriceSnapshot)` (L160), `expect(oilItem.supplierMoqSnapshot).toBe(50)` (L161), `expect(oilItem.supplierMoqSnapshot)` (L161), `expect(oilItem.plannedQuantity).toBe(100)` (L162), `expect(oilItem.plannedQuantity)` (L162), `expect(oilItem.estimatedCost).toBe(10000)` (L163), `expect(oilItem.estimatedCost)` (L163), `expect(selected.body.data.plan.totalEstimatedCost).toBe(10000)` (L164), `expect(selected.body.data.plan.totalEstimatedCost)` (L164), `expect(selected.body.data.readiness.canConfirm).toBe(true)` (L165), `expect(selected.body.data.readiness.canConfirm)` (L165)

#### rejects ineligible suppliers and invalid quantities

- **Declaration** [tests/integration/procurementPlan.superAdmin.integration.test.js:168](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js#L168) `Super Admin procurement plans - Phase 3.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createOrder` (L169), `item` (L169), `createActiveSupplier` (L170), `createActiveSupplier` (L171), `mapAndPrice` (L178), `mapAndPrice` (L179), `createDraft` (L180), `send` (L182), `asSuperAdmin` (L182), `request.patch · request.patch("<fixture text>")` (L182), `oil._id.toString` (L185), `send` (L191), `asSuperAdmin` (L191), `request.patch · request.patch("<fixture text>")` (L191), `send` (L194), `asSuperAdmin` (L194), `request.patch · request.patch("<fixture text>")` (L194), `oil._id.toString` (L197), `send` (L206), `asSuperAdmin` (L206), `request.patch · request.patch("<fixture text>")` (L206), `oil._id.toString` (L209), `send` (L217), `asSuperAdmin` (L217), `request.patch · request.patch("<fixture text>")` (L217), `oil._id.toString` (L220), `send` (L227) · 7 additional source occurrences
- **Expected assertions** `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), supplierId: xyz, supplierProductId: otherMapping._id, }], }) .expect(200)` (L182), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.INACTIVE }) .expect(200)` (L191), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), supplierId: xyz, supplierProductId: otherMapping._id, }], }) .expect(400)` (L194), `expect(inactiveRes.body.message).toMatch("<fixture text>")` (L203), `expect(inactiveRes.body.message)` (L203), `expect(inactiveSupplier.body.data.plan.status).toBe(PROCUREMENT_PLAN_STATUS.DRAFT)` (L204), `expect(inactiveSupplier.body.data.plan.status)` (L204), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), supplierId: abc, supplierProductId: otherMapping._id, }], }) .expect(400)` (L206), `expect(mismatch.body.message).toMatch("<fixture text>")` (L215), `expect(mismatch.body.message)` (L215), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), supplierId: abc, supplierProductId: mapping._id, }], }) .expect(200)` (L217), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), plannedQuantity: 80 }] }) .expect(400)` (L227), `expect(belowRequired.body.message).toMatch("<fixture text>")` (L230), `expect(belowRequired.body.message)` (L230), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), plannedQuantity: 100.5 }] }) .expect(400)` (L232), `expect(decimal.body.success).toBe(false)` (L235), `expect(decimal.body.success)` (L235)

#### requires planned quantity to meet supplier MOQ and allows explicit over-purchase

- **Declaration** [tests/integration/procurementPlan.superAdmin.integration.test.js:238](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js#L238) `Super Admin procurement plans - Phase 3.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createOrder` (L239), `item` (L239), `createActiveSupplier` (L240), `mapAndPrice` (L241), `createDraft` (L242), `send` (L244), `asSuperAdmin` (L244), `request.patch · request.patch("<fixture text>")` (L244), `oil._id.toString` (L247), `send` (L254), `asSuperAdmin` (L254), `request.patch · request.patch("<fixture text>")` (L254), `oil._id.toString` (L255), `send` (L259), `asSuperAdmin` (L259), `request.patch · request.patch("<fixture text>")` (L259), `oil._id.toString` (L260)
- **Expected assertions** `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), supplierId: abc, supplierProductId: mapping._id, }], }) .expect(200)` (L244), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), plannedQuantity: 40 }] }) .expect(400)` (L254), `expect(belowMoq.body.message).toMatch("<fixture text>")` (L257), `expect(belowMoq.body.message)` (L257), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), plannedQuantity: 150 }] }) .expect(200)` (L259), `expect(over.body.data.plan.items[0].plannedQuantity).toBe(150)` (L262), `expect(over.body.data.plan.items[0].plannedQuantity)` (L262), `expect(over.body.data.plan.items[0].additionalQuantity).toBe(110)` (L263), `expect(over.body.data.plan.items[0].additionalQuantity)` (L263), `expect(over.body.data.plan.items[0].estimatedCost).toBe(15000)` (L264), `expect(over.body.data.plan.items[0].estimatedCost)` (L264)

#### blocks confirmation on stale price or increased demand, then confirms after review

- **Declaration** [tests/integration/procurementPlan.superAdmin.integration.test.js:267](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js#L267) `Super Admin procurement plans - Phase 3.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createOrder` (L268), `item` (L268), `createActiveSupplier` (L269), `mapAndPrice` (L270), `createDraft` (L271), `send` (L272), `asSuperAdmin` (L272), `request.patch · request.patch("<fixture text>")` (L272), `oil._id.toString` (L275), `send` (L282), `asSuperAdmin` (L282), `request.patch · request.patch("<fixture text>")` (L283), `asSuperAdmin` (L288), `request.post · request.post("<fixture text>")` (L288), `send` (L292), `asSuperAdmin` (L292), `request.patch · request.patch("<fixture text>")` (L292), `oil._id.toString` (L293), `createOrder` (L296), `item` (L296), `asSuperAdmin` (L297), `request.post · request.post("<fixture text>")` (L297), `send` (L301), `asSuperAdmin` (L301), `request.patch · request.patch("<fixture text>")` (L301), `oil._id.toString` (L304), `SupplierProductPriceHistory.countDocuments · SupplierProductPriceHistory.countDocuments({ supplierProductId: mapping._id })` (L308) · 22 additional source occurrences
- **Expected assertions** `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), supplierId: abc, supplierProductId: mapping._id, }], }) .expect(200)` (L272), `asSuperAdmin( request.patch("<fixture text>") ) .send({ price: 110 }) .expect(200)` (L282), `asSuperAdmin(request.post("<fixture text>")) .expect(400)` (L288), `expect(stalePrice.body.message).toMatch("<fixture text>")` (L290), `expect(stalePrice.body.message)` (L290), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), refreshPrice: true }] }) .expect(200)` (L292), `asSuperAdmin(request.post("<fixture text>")) .expect(400)` (L297), `expect(staleDemand.body.message).toMatch("<fixture text>")` (L299), `expect(staleDemand.body.message)` (L299), `asSuperAdmin(request.patch("<fixture text>")) .send({ syncDemand: true, items: [{ productId: oil._id.toString(), plannedQuantity: 120 }], }) .expect(200)` (L301), `asSuperAdmin(request.post("<fixture text>")) .expect(200)` (L313), `expect(confirmed.body.data.plan.status).toBe(PROCUREMENT_PLAN_STATUS.CONFIRMED)` (L315), `expect(confirmed.body.data.plan.status)` (L315), `expect(confirmed.body.data.plan.confirmedBy).toBeTruthy()` (L316), `expect(confirmed.body.data.plan.confirmedBy)` (L316), `expect(confirmed.body.data.plan.confirmedAt).toBeTruthy()` (L317), `expect(confirmed.body.data.plan.confirmedAt)` (L317), `expect(confirmed.body.data.plan.items[0].supplierPriceSnapshot).toBe(110)` (L318), `expect(confirmed.body.data.plan.items[0].supplierPriceSnapshot)` (L318), `expect(confirmed.body.message).not.toMatch("<fixture text>")` (L319), `expect(confirmed.body.message)` (L319), `asSuperAdmin(request.patch("<fixture text>")) .send({ items: [{ productId: oil._id.toString(), plannedQuantity: 200 }] }) .expect(400)` (L321), `expect(editConfirmed.body.message).toMatch("<fixture text>")` (L324), `expect(editConfirmed.body.message)` (L324), `expect(historyAfter).toBe(historyBefore)` (L327), `expect(historyAfter)` (L327), `expect(productAfter.price).toBe(productBefore.price)` (L329), `expect(productAfter.price)` (L329), `expect(productAfter.moq).toBe(productBefore.moq)` (L330), `expect(productAfter.moq)` (L330), `expect(mappingAfter.currentSupplierPrice).toBe(mappingBefore.currentSupplierPrice)` (L332), `expect(mappingAfter.currentSupplierPrice)` (L332) · 4 additional source occurrences

#### cancels a draft, keeps history, and denies non Super Admin access

- **Declaration** [tests/integration/procurementPlan.superAdmin.integration.test.js:340](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js#L340) `Super Admin procurement plans - Phase 3.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createOrder` (L341), `item` (L341), `item` (L341), `createDraft` (L342), `asSuperAdmin` (L345), `request.post · request.post("<fixture text>")` (L345), `Audit.findOne · Audit.findOne({ action: "<fixture text>", entityId: draft.plan._id })` (L348), `seedActiveUser` (L352), `send` (L353), `set` (L353), `request.post · request.post(path)` (L353), `sessionHeaders` (L353), `send` (L354), `set` (L354), `request.post · request.post(path)` (L354), `sessionHeaders` (L354), `send` (L355), `set` (L355), `request.post · request.post(path)` (L355), `sessionHeaders` (L355), `send` (L356), `set` (L356), `request.post · request.post(path)` (L356), `sessionHeaders` (L356), `send` (L357), `request.post · request.post(path)` (L357)
- **Expected assertions** `expect(draft.plan.items).toHaveLength(2)` (L343), `expect(draft.plan.items)` (L343), `asSuperAdmin(request.post("<fixture text>")) .expect(200)` (L345), `expect(cancelled.body.data.plan.status).toBe(PROCUREMENT_PLAN_STATUS.CANCELLED)` (L347), `expect(cancelled.body.data.plan.status)` (L347), `expect(cancelAudit).toBeTruthy()` (L349), `expect(cancelAudit)` (L349), `request.post(path).set(sessionHeaders(admin)).send({ date: demandDate }).expect(403)` (L353), `request.post(path).set(sessionHeaders(vendor)).send({ date: demandDate }).expect(403)` (L354), `request.post(path).set(sessionHeaders(delivery)).send({ date: demandDate }).expect(403)` (L355), `request.post(path).set(sessionHeaders(supplierUser)).send({ date: demandDate }).expect(403)` (L356), `request.post(path).send({ date: demandDate }).expect(401)` (L357)

### tests/integration/product.integration.test.js

- **Source** [tests/integration/product.integration.test.js:1](Production/b2b-backend/tests/integration/product.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), `mongoose` (`default as mongoose`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/category/category.model.js](Production/b2b-backend/src/modules/category/category.model.js) (`default as Category`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `generateTestProduct`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedRoleSessions`, `seedActiveUser`, `seedCategory`, `resolveCategoryId`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`withAuth`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [src/modules/cart/cart.model.js](Production/b2b-backend/src/modules/cart/cart.model.js) (`default as Cart`), [src/modules/wishlist/wishlist.model.js](Production/b2b-backend/src/modules/wishlist/wishlist.model.js) (`default as Wishlist`)
- **Suite and modifiers** `Product Module - Integration Tests · describe` (L33), `POST /api/v1/products - Create Product · describe` (L56), `GET /api/v1/products - Get Products · describe` (L200), `GET /api/v1/products/:id - Get Product By ID · describe` (L284), `PUT /api/v1/products/:id - Update Product · describe` (L325), `DELETE /api/v1/products/:id - Delete Product · describe` (L420), `Product Validation Edge Cases · describe` (L536), `Product Stock Management · describe` (L689), `Product Status Management · describe` (L723)
- **Setup, teardown and mocks** `beforeEach` (L40), `afterEach` (L52), `beforeEach` (L201), `beforeEach` (L287), `beforeEach` (L328), `beforeEach` (L423), `beforeEach` (L692), `beforeEach` (L726)
- **Current file outcome** passed · 45 result cases
- **Historical artifact file outcome** failed · 31 result cases

#### should create a product with valid data (admin)

- **Declaration** [tests/integration/product.integration.test.js:57](Production/b2b-backend/tests/integration/product.integration.test.js#L57) `Product Module - Integration Tests`, `POST /api/v1/products - Create Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testCategory._id.toString` (L63), `send` (L67), `set` (L67), `request.post · request .post("<fixture text>")` (L67), `Product.findById · Product.findById(response.body.data._id)` (L80)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(200)` (L67), `expect(response.body.success).toBe(true)` (L73), `expect(response.body.success)` (L73), `expect(response.body.data).toHaveProperty("<fixture text>")` (L74), `expect(response.body.data)` (L74), `expect(response.body.data.name).toBe(productData.name)` (L75), `expect(response.body.data.name)` (L75), `expect(response.body.data.price).toBe(productData.price)` (L76), `expect(response.body.data.price)` (L76), `expect(response.body.data.stock).toBe(productData.stock)` (L77), `expect(response.body.data.stock)` (L77), `expect(savedProduct).toBeDefined()` (L81), `expect(savedProduct)` (L81), `expect(savedProduct.name).toBe(productData.name)` (L82), `expect(savedProduct.name)` (L82)

#### should reject product creation with missing required fields

- **Declaration** [tests/integration/product.integration.test.js:85](Production/b2b-backend/tests/integration/product.integration.test.js#L85) `Product Module - Integration Tests`, `POST /api/v1/products - Create Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L90), `set` (L90), `request.post · request .post("<fixture text>")` (L90)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L90), `expect(response.body.success).toBe(false)` (L96), `expect(response.body.success)` (L96), `expect(response.body.message).toMatch("<fixture text>")` (L97), `expect(response.body.message)` (L97)

#### should reject product with invalid price (zero)

- **Declaration** [tests/integration/product.integration.test.js:100](Production/b2b-backend/tests/integration/product.integration.test.js#L100) `Product Module - Integration Tests`, `POST /api/v1/products - Create Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testCategory._id.toString` (L104), `send` (L107), `set` (L107), `request.post · request .post("<fixture text>")` (L107)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L107), `expect(response.body.success).toBe(false)` (L113), `expect(response.body.success)` (L113)

#### should reject product with negative price

- **Declaration** [tests/integration/product.integration.test.js:116](Production/b2b-backend/tests/integration/product.integration.test.js#L116) `Product Module - Integration Tests`, `POST /api/v1/products - Create Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testCategory._id.toString` (L120), `send` (L123), `set` (L123), `request.post · request .post("<fixture text>")` (L123)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L123), `expect(response.body.success).toBe(false)` (L129), `expect(response.body.success)` (L129)

#### should reject product with negative stock

- **Declaration** [tests/integration/product.integration.test.js:132](Production/b2b-backend/tests/integration/product.integration.test.js#L132) `Product Module - Integration Tests`, `POST /api/v1/products - Create Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testCategory._id.toString` (L137), `send` (L140), `set` (L140), `request.post · request .post("<fixture text>")` (L140)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L140), `expect(response.body.success).toBe(false)` (L146), `expect(response.body.success)` (L146)

#### should reject product with invalid category ID

- **Declaration** [tests/integration/product.integration.test.js:149](Production/b2b-backend/tests/integration/product.integration.test.js#L149) `Product Module - Integration Tests`, `POST /api/v1/products - Create Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L156), `set` (L156), `request.post · request .post("<fixture text>")` (L156)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(invalidData) .expect(400)` (L156), `expect(response.body.success).toBe(false)` (L162), `expect(response.body.success)` (L162)

#### should reject product creation by non-admin user

- **Declaration** [tests/integration/product.integration.test.js:165](Production/b2b-backend/tests/integration/product.integration.test.js#L165) `Product Module - Integration Tests`, `POST /api/v1/products - Create Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `testCategory._id.toString` (L169), `send` (L172), `set` (L172), `request.post · request .post("<fixture text>")` (L172)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(403)` (L172), `expect(response.body.success).toBe(false)` (L178), `expect(response.body.success)` (L178)

#### should set default values for optional fields

- **Declaration** [tests/integration/product.integration.test.js:181](Production/b2b-backend/tests/integration/product.integration.test.js#L181) `Product Module - Integration Tests`, `POST /api/v1/products - Create Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testCategory._id.toString` (L185), `send` (L188), `set` (L188), `request.post · request .post("<fixture text>")` (L188)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(200)` (L188), `expect(response.body.data.stock).toBe(0)` (L194), `expect(response.body.data.stock)` (L194), `expect(response.body.data.isActive).toBe(true)` (L195), `expect(response.body.data.isActive)` (L195), `expect(response.body.data.minOrderQty).toBe(1)` (L196), `expect(response.body.data.minOrderQty)` (L196)

#### should fetch all products with pagination

- **Declaration** [tests/integration/product.integration.test.js:228](Production/b2b-backend/tests/integration/product.integration.test.js#L228) `Product Module - Integration Tests`, `GET /api/v1/products - Get Products`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L229), `Array.isArray` (L236)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L229), `expect(response.body.success).toBe(true)` (L233), `expect(response.body.success)` (L233), `expect(response.body.data).toHaveProperty("<fixture text>")` (L234), `expect(response.body.data)` (L234), `expect(response.body.data).toHaveProperty("<fixture text>")` (L235), `expect(response.body.data)` (L235), `expect(Array.isArray(response.body.data.products)).toBe(true)` (L236), `expect(Array.isArray(response.body.data.products))` (L236), `expect(response.body.data.products.length).toBeGreaterThan(0)` (L237), `expect(response.body.data.products.length)` (L237)

#### should filter products by category

- **Declaration** [tests/integration/product.integration.test.js:240](Production/b2b-backend/tests/integration/product.integration.test.js#L240) `Product Module - Integration Tests`, `GET /api/v1/products - Get Products`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L241), `response.body.data.products.forEach` (L247), `resolveCategoryId` (L248), `testCategory._id.toString` (L248)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L241), `expect(response.body.success).toBe(true)` (L245), `expect(response.body.success)` (L245), `expect(response.body.data.products.length).toBeGreaterThan(0)` (L246), `expect(response.body.data.products.length)` (L246), `expect(resolveCategoryId(product.categoryId)).toBe(testCategory._id.toString())` (L248), `expect(resolveCategoryId(product.categoryId))` (L248)

#### should search products by name

- **Declaration** [tests/integration/product.integration.test.js:252](Production/b2b-backend/tests/integration/product.integration.test.js#L252) `Product Module - Integration Tests`, `GET /api/v1/products - Get Products`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L253)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L253), `expect(response.body.success).toBe(true)` (L257), `expect(response.body.success)` (L257), `expect(response.body.data.products.length).toBeGreaterThan(0)` (L258), `expect(response.body.data.products.length)` (L258), `expect(response.body.data.products[0].name).toMatch("<fixture text>")` (L259), `expect(response.body.data.products[0].name)` (L259)

#### should handle pagination with page and limit

- **Declaration** [tests/integration/product.integration.test.js:262](Production/b2b-backend/tests/integration/product.integration.test.js#L262) `Product Module - Integration Tests`, `GET /api/v1/products - Get Products`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L263)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L263), `expect(response.body.success).toBe(true)` (L267), `expect(response.body.success)` (L267), `expect(response.body.data.products.length).toBeLessThanOrEqual(2)` (L268), `expect(response.body.data.products.length)` (L268), `expect(response.body.data.pagination?.page ?? 1).toBe(1)` (L269), `expect(response.body.data.pagination?.page ?? 1)` (L269), `expect(response.body.data.pagination?.limit ?? 2).toBe(2)` (L270), `expect(response.body.data.pagination?.limit ?? 2)` (L270)

#### should return empty array for non-existent category

- **Declaration** [tests/integration/product.integration.test.js:273](Production/b2b-backend/tests/integration/product.integration.test.js#L273) `Product Module - Integration Tests`, `GET /api/v1/products - Get Products`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L275)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L275), `expect(response.body.success).toBe(true)` (L279), `expect(response.body.success)` (L279), `expect(response.body.data.products).toEqual([])` (L280), `expect(response.body.data.products)` (L280)

#### should fetch a product by valid ID

- **Declaration** [tests/integration/product.integration.test.js:296](Production/b2b-backend/tests/integration/product.integration.test.js#L296) `Product Module - Integration Tests`, `GET /api/v1/products/:id - Get Product By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L297), `testProduct._id.toString` (L302)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L297), `expect(response.body.success).toBe(true)` (L301), `expect(response.body.success)` (L301), `expect(response.body.data._id).toBe(testProduct._id.toString())` (L302), `expect(response.body.data._id)` (L302), `expect(response.body.data.name).toBe(testProduct.name)` (L303), `expect(response.body.data.name)` (L303)

#### should return 404 for non-existent product

- **Declaration** [tests/integration/product.integration.test.js:306](Production/b2b-backend/tests/integration/product.integration.test.js#L306) `Product Module - Integration Tests`, `GET /api/v1/products/:id - Get Product By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L308)
- **Expected assertions** `request .get("<fixture text>") .expect(404)` (L308), `expect(response.body.success).toBe(false)` (L312), `expect(response.body.success)` (L312), `expect(response.body.message).toMatch("<fixture text>")` (L313), `expect(response.body.message)` (L313)

#### should return 400 for invalid ObjectId

- **Declaration** [tests/integration/product.integration.test.js:316](Production/b2b-backend/tests/integration/product.integration.test.js#L316) `Product Module - Integration Tests`, `GET /api/v1/products/:id - Get Product By ID`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request .get("<fixture text>")` (L317)
- **Expected assertions** `request .get("<fixture text>") .expect(400)` (L317), `expect(response.body.success).toBe(false)` (L321), `expect(response.body.success)` (L321)

#### should update product with valid data (admin)

- **Declaration** [tests/integration/product.integration.test.js:338](Production/b2b-backend/tests/integration/product.integration.test.js#L338) `Product Module - Integration Tests`, `PUT /api/v1/products/:id - Update Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L344), `set` (L344), `request.put · request .put("<fixture text>")` (L344), `Product.findById · Product.findById(testProduct._id)` (L355)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .send(updateData) .expect(200)` (L344), `expect(response.body.success).toBe(true)` (L350), `expect(response.body.success)` (L350), `expect(response.body.data.name).toBe(updateData.name)` (L351), `expect(response.body.data.name)` (L351), `expect(response.body.data.price).toBe(updateData.price)` (L352), `expect(response.body.data.price)` (L352), `expect(updated.name).toBe(updateData.name)` (L356), `expect(updated.name)` (L356), `expect(updated.price).toBe(updateData.price)` (L357), `expect(updated.price)` (L357)

#### should allow partial updates

- **Declaration** [tests/integration/product.integration.test.js:360](Production/b2b-backend/tests/integration/product.integration.test.js#L360) `Product Module - Integration Tests`, `PUT /api/v1/products/:id - Update Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L365), `set` (L365), `request.put · request .put("<fixture text>")` (L365)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .send(updateData) .expect(200)` (L365), `expect(response.body.success).toBe(true)` (L371), `expect(response.body.success)` (L371), `expect(response.body.data.price).toBe(2000)` (L372), `expect(response.body.data.price)` (L372), `expect(response.body.data.name).toBe(testProduct.name)` (L373), `expect(response.body.data.name)` (L373)

#### should reject update with invalid price

- **Declaration** [tests/integration/product.integration.test.js:376](Production/b2b-backend/tests/integration/product.integration.test.js#L376) `Product Module - Integration Tests`, `PUT /api/v1/products/:id - Update Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L381), `set` (L381), `request.put · request .put("<fixture text>")` (L381)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .send(updateData) .expect(400)` (L381), `expect(response.body.success).toBe(false)` (L387), `expect(response.body.success)` (L387)

#### should reject update for non-existent product

- **Declaration** [tests/integration/product.integration.test.js:390](Production/b2b-backend/tests/integration/product.integration.test.js#L390) `Product Module - Integration Tests`, `PUT /api/v1/products/:id - Update Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L396), `set` (L396), `request.put · request .put("<fixture text>")` (L396)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .send(updateData) .expect(404)` (L396), `expect(response.body.success).toBe(false)` (L402), `expect(response.body.success)` (L402)

#### should prevent unauthorized user from updating

- **Declaration** [tests/integration/product.integration.test.js:405](Production/b2b-backend/tests/integration/product.integration.test.js#L405) `Product Module - Integration Tests`, `PUT /api/v1/products/:id - Update Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L410), `set` (L410), `request.put · request .put("<fixture text>")` (L410)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .send(updateData) .expect(403)` (L410), `expect(response.body.success).toBe(false)` (L416), `expect(response.body.success)` (L416)

#### should safely deactivate product by super admin

- **Declaration** [tests/integration/product.integration.test.js:432](Production/b2b-backend/tests/integration/product.integration.test.js#L432) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L433), `request.delete · request .delete("<fixture text>")` (L433), `Product.findById · Product.findById(testProduct._id)` (L440)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L433), `expect(response.body.success).toBe(true)` (L438), `expect(response.body.success)` (L438), `expect(archived).not.toBeNull()` (L441), `expect(archived)` (L441), `expect(archived.isActive).toBe(false)` (L442), `expect(archived.isActive)` (L442), `expect(response.body.data.archived).toBe(true)` (L443), `expect(response.body.data.archived)` (L443)

#### stores product GST and rejects invalid GST values

- **Declaration** [tests/integration/product.integration.test.js:446](Production/b2b-backend/tests/integration/product.integration.test.js#L446) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `testCategory._id.toString` (L447), `send` (L448), `set` (L448), `request.post · request.post("<fixture text>")` (L448), `send` (L450), `set` (L450), `request.post · request.post("<fixture text>")` (L450), `send` (L451), `set` (L451), `request.post · request.post("<fixture text>")` (L451)
- **Expected assertions** `request.post("<fixture text>").set("<fixture text>", "<fixture text>").send(payload).expect(200)` (L448), `expect(created.body.data.gst).toBe(5)` (L449), `expect(created.body.data.gst)` (L449), `request.post("<fixture text>").set("<fixture text>", "<fixture text>").send({ ...payload, name: "<fixture text>", gst: -1 }).expect(400)` (L450), `request.post("<fixture text>").set("<fixture text>", "<fixture text>").send({ ...payload, name: "<fixture text>", gst: 101 }).expect(400)` (L451)

#### preserves inventory, supplier mappings, cart and wishlist references

- **Declaration** [tests/integration/product.integration.test.js:454](Production/b2b-backend/tests/integration/product.integration.test.js#L454) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Inventory.create · Inventory.create({ productId: testProduct._id, warehouseId, stock: 50 })` (L457), `SupplierProduct.create · SupplierProduct.create({ productId: testProduct._id, supplierId, minimumOrderQuantity: 1, quantity: 50 })` (L458), `Cart.create · Cart.create({ userId: customerSession.user._id, items: [{ productId: testProduct._id, quantity: 2 }] })` (L459), `Wishlist.create · Wishlist.create({ userId: vendorSession.user._id, items: [{ productId: testProduct._id }] })` (L460), `set` (L462), `request.delete · request .delete("<fixture text>")` (L462), `Product.exists` (L467), `Inventory.exists` (L468), `SupplierProduct.exists` (L469), `Cart.exists` (L470), `Wishlist.exists` (L471)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L462), `expect(await Product.exists({ _id: testProduct._id, isActive: false })).toBeTruthy()` (L467), `expect(await Product.exists({ _id: testProduct._id, isActive: false }))` (L467), `expect(await Inventory.exists({ productId: testProduct._id })).toBeTruthy()` (L468), `expect(await Inventory.exists({ productId: testProduct._id }))` (L468), `expect(await SupplierProduct.exists({ productId: testProduct._id })).toBeTruthy()` (L469), `expect(await SupplierProduct.exists({ productId: testProduct._id }))` (L469), `expect(await Cart.exists({ "<fixture text>": testProduct._id })).toBeTruthy()` (L470), `expect(await Cart.exists({ "<fixture text>": testProduct._id }))` (L470), `expect(await Wishlist.exists({ "<fixture text>": testProduct._id })).toBeTruthy()` (L471), `expect(await Wishlist.exists({ "<fixture text>": testProduct._id }))` (L471)

#### returns 403 for admin even when role values are forged

- **Declaration** [tests/integration/product.integration.test.js:474](Production/b2b-backend/tests/integration/product.integration.test.js#L474) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L475), `set` (L475), `set` (L475), `request.delete · request .delete("<fixture text>")` (L475), `Product.findById · Product.findById(testProduct._id)` (L481)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", "<fixture text>") .send({ role: "<fixture text>" }) .expect(403)` (L475), `expect((await Product.findById(testProduct._id)).isActive).toBe(true)` (L481), `expect((await Product.findById(testProduct._id)).isActive)` (L481)

#### returns 403 for %s

- **Declaration** [tests/integration/product.integration.test.js:484](Production/b2b-backend/tests/integration/product.integration.test.js#L484) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it.each`
- **Current case outcome** No matched title in the current artifact.
- **Actions and fixture inputs** `seedActiveUser` (L491), `set` (L492), `request.delete · request .delete("<fixture text>")` (L492), `Product.findById · Product.findById(testProduct._id)` (L496)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(403)` (L492), `expect((await Product.findById(testProduct._id)).isActive).toBe(true)` (L496), `expect((await Product.findById(testProduct._id)).isActive)` (L496)

#### returns 401 when unauthenticated

- **Declaration** [tests/integration/product.integration.test.js:499](Production/b2b-backend/tests/integration/product.integration.test.js#L499) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `request.delete · request.delete("<fixture text>")` (L500), `Product.findById · Product.findById(testProduct._id)` (L501)
- **Expected assertions** `request.delete("<fixture text>").expect(401)` (L500), `expect((await Product.findById(testProduct._id)).isActive).toBe(true)` (L501), `expect((await Product.findById(testProduct._id)).isActive)` (L501)

#### returns 409 when an already deactivated product is deleted again

- **Declaration** [tests/integration/product.integration.test.js:504](Production/b2b-backend/tests/integration/product.integration.test.js#L504) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Product.updateOne · Product.updateOne({ _id: testProduct._id }, { isActive: false })` (L505), `set` (L506), `request.delete · request .delete("<fixture text>")` (L506)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(409)` (L506)

#### should reject deletion for non-existent product

- **Declaration** [tests/integration/product.integration.test.js:512](Production/b2b-backend/tests/integration/product.integration.test.js#L512) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `set` (L514), `request.delete · request .delete("<fixture text>")` (L514)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(404)` (L514), `expect(response.body.success).toBe(false)` (L519), `expect(response.body.success)` (L519)

#### should prevent unauthorized user from deleting

- **Declaration** [tests/integration/product.integration.test.js:522](Production/b2b-backend/tests/integration/product.integration.test.js#L522) `Product Module - Integration Tests`, `DELETE /api/v1/products/:id - Delete Product`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L523), `request.delete · request .delete("<fixture text>")` (L523), `Product.findById · Product.findById(testProduct._id)` (L531)
- **Expected assertions** `request .delete("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(403)` (L523), `expect(response.body.success).toBe(false)` (L528), `expect(response.body.success)` (L528), `expect(stillExists).toBeDefined()` (L532), `expect(stillExists)` (L532)

#### should sanitize product name (trim whitespace)

- **Declaration** [tests/integration/product.integration.test.js:537](Production/b2b-backend/tests/integration/product.integration.test.js#L537) `Product Module - Integration Tests`, `Product Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testCategory._id.toString` (L541), `send` (L544), `set` (L544), `request.post · request .post("<fixture text>")` (L544)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(200)` (L544), `expect(response.body.data.name).toBe("<fixture text>")` (L550), `expect(response.body.data.name)` (L550)

#### should handle very long product descriptions

- **Declaration** [tests/integration/product.integration.test.js:553](Production/b2b-backend/tests/integration/product.integration.test.js#L553) `Product Module - Integration Tests`, `Product Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `A.repeat` (L554), `testCategory._id.toString` (L559), `send` (L562), `set` (L562), `request.post · request .post("<fixture text>")` (L562)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(200)` (L562), `expect(response.body.data.description).toBe(longDescription)` (L568), `expect(response.body.data.description)` (L568)

#### should handle bulk pricing arrays

- **Declaration** [tests/integration/product.integration.test.js:571](Production/b2b-backend/tests/integration/product.integration.test.js#L571) `Product Module - Integration Tests`, `Product Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testCategory._id.toString` (L575), `send` (L583), `set` (L583), `request.post · request .post("<fixture text>")` (L583)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(200)` (L583), `expect(response.body.data.bulkPricing).toHaveLength(3)` (L589), `expect(response.body.data.bulkPricing)` (L589), `expect(response.body.data.bulkPricing[0].minQuantity).toBe(10)` (L590), `expect(response.body.data.bulkPricing[0].minQuantity)` (L590)

#### should reject duplicate bulk pricing quantities

- **Declaration** [tests/integration/product.integration.test.js:593](Production/b2b-backend/tests/integration/product.integration.test.js#L593) `Product Module - Integration Tests`, `Product Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `testCategory._id.toString` (L597), `send` (L604), `set` (L604), `request.post · request .post("<fixture text>")` (L604)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(400)` (L604), `expect(response.body.success).toBe(false)` (L610), `expect(response.body.success)` (L610), `expect(response.body.message).toMatch("<fixture text>")` (L611), `expect(response.body.message)` (L611)

#### should reject bulk tier price equal to base price

- **Declaration** [tests/integration/product.integration.test.js:614](Production/b2b-backend/tests/integration/product.integration.test.js#L614) `Product Module - Integration Tests`, `Product Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `testCategory._id.toString` (L618), `send` (L622), `set` (L622), `request.post · request .post("<fixture text>")` (L622)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(400)` (L622), `expect(response.body.success).toBe(false)` (L628), `expect(response.body.success)` (L628)

#### should allow creating product without bulk pricing

- **Declaration** [tests/integration/product.integration.test.js:631](Production/b2b-backend/tests/integration/product.integration.test.js#L631) `Product Module - Integration Tests`, `Product Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `testCategory._id.toString` (L635), `send` (L638), `set` (L638), `request.post · request .post("<fixture text>")` (L638)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(200)` (L638), `expect(response.body.data.bulkPricing ?? []).toEqual([])` (L644), `expect(response.body.data.bulkPricing ?? [])` (L644)

#### should allow clearing bulk pricing on update

- **Declaration** [tests/integration/product.integration.test.js:647](Production/b2b-backend/tests/integration/product.integration.test.js#L647) `Product Module - Integration Tests`, `Product Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L648), `set` (L648), `request.post · request .post("<fixture text>")` (L648), `testCategory._id.toString` (L654), `send` (L659), `set` (L659), `request.put · request .put("<fixture text>")` (L659)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ name: "<fixture text>", price: 100, categoryId: testCategory._id.toString(), bulkPricing: [{ minQuantity: 5, price: 90 }], }) .expect(200)` (L648), `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ bulkPricing: [] }) .expect(200)` (L659), `expect(response.body.data.bulkPricing).toEqual([])` (L665), `expect(response.body.data.bulkPricing)` (L665)

#### should handle product variants

- **Declaration** [tests/integration/product.integration.test.js:668](Production/b2b-backend/tests/integration/product.integration.test.js#L668) `Product Module - Integration Tests`, `Product Validation Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `testCategory._id.toString` (L672), `send` (L679), `set` (L679), `request.post · request .post("<fixture text>")` (L679)
- **Expected assertions** `request .post("<fixture text>") .set("<fixture text>", "<fixture text>") .send(productData) .expect(200)` (L679), `expect(response.body.data.variants).toHaveLength(2)` (L685), `expect(response.body.data.variants)` (L685)

#### should update stock via dedicated endpoint

- **Declaration** [tests/integration/product.integration.test.js:701](Production/b2b-backend/tests/integration/product.integration.test.js#L701) `Product Module - Integration Tests`, `Product Stock Management`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L702), `set` (L702), `request.patch · request .patch("<fixture text>")` (L702)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ stock: 150 }) .expect(200)` (L702), `expect(response.body.success).toBe(true)` (L708), `expect(response.body.success)` (L708), `expect(response.body.data.stock).toBe(150)` (L709), `expect(response.body.data.stock)` (L709)

#### should reject negative stock updates

- **Declaration** [tests/integration/product.integration.test.js:712](Production/b2b-backend/tests/integration/product.integration.test.js#L712) `Product Module - Integration Tests`, `Product Stock Management`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `send` (L713), `set` (L713), `request.patch · request .patch("<fixture text>")` (L713)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ stock: -10 }) .expect(400)` (L713), `expect(response.body.success).toBe(false)` (L719), `expect(response.body.success)` (L719)

#### should toggle product active status

- **Declaration** [tests/integration/product.integration.test.js:736](Production/b2b-backend/tests/integration/product.integration.test.js#L736) `Product Module - Integration Tests`, `Product Status Management`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L737), `set` (L737), `request.patch · request .patch("<fixture text>")` (L737)
- **Expected assertions** `request .patch("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ isActive: false }) .expect(200)` (L737), `expect(response.body.success).toBe(true)` (L743), `expect(response.body.success)` (L743), `expect(response.body.data.isActive).toBe(false)` (L744), `expect(response.body.data.isActive)` (L744)

### tests/integration/productCatalogVisibility.integration.test.js

- **Source** [tests/integration/productCatalogVisibility.integration.test.js:1](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedCategory`, `seedProduct`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/catalogScope.js](Production/b2b-backend/src/constants/catalogScope.js) (`CATALOG_SCOPE`)
- **Suite and modifiers** `Product catalog visibility isolation - pre-lock fix · describe` (L31)
- **Setup, teardown and mocks** `beforeEach` (L72), `afterEach` (L97)
- **Current file outcome** passed · 15 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### creates admin products as CUSTOMER catalog scope

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:101](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L101) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L102), `asAdmin` (L102), `request.post · request.post("<fixture text>")` (L102), `category._id.toString` (L107)
- **Expected assertions** `asAdmin(request.post("<fixture text>")) .send({ name: "<fixture text>", price: 500, stock: 10, categoryId: category._id.toString(), moq: 1, }) .expect(200)` (L102), `expect(response.body.data.catalogScope &#124;&#124; CATALOG_SCOPE.CUSTOMER).toBe(CATALOG_SCOPE.CUSTOMER)` (L112), `expect(response.body.data.catalogScope &#124;&#124; CATALOG_SCOPE.CUSTOMER)` (L112)

#### treats legacy products without catalogScope as CUSTOMER

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:115](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L115) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Product.create · Product.create({ name: "<fixture text>", price: 400, stock: 5, categoryId: category._id, moq: 1, isActive: true, })` (L116), `Product.updateOne · Product.updateOne({ _id: legacy._id }, { $unset: { catalogScope: 1 } })` (L124), `request.get · request.get("<fixture text>")` (L126), `map` (L127), `String` (L127), `String` (L128)
- **Expected assertions** `request.get("<fixture text>").expect(200)` (L126), `expect(ids).toContain(String(legacy._id))` (L128), `expect(ids)` (L128)

#### marks Phase 4.3 new supplier products as SUPPLIER_ONLY

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:131](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L131) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L132)
- **Expected assertions** `expect(product.catalogScope).toBe(CATALOG_SCOPE.SUPPLIER_ONLY)` (L133), `expect(product.catalogScope)` (L133)

#### does not change catalogScope when attaching an existing product

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:136](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L136) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L137), `asSuperAdmin` (L137), `request.post · request.post("<fixture text>")` (L138), `existingProduct._id.toString` (L140), `lean` (L146), `Product.findById · Product.findById(existingProduct._id)` (L146)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ).send({ productId: existingProduct._id.toString(), supplierCategoryId, minimumOrderQuantity: 50, supplierPrice: 100, }).expect(201)` (L137), `expect(after.catalogScope == null &#124;&#124; after.catalogScope === CATALOG_SCOPE.CUSTOMER).toBe(true)` (L147), `expect(after.catalogScope == null &#124;&#124; after.catalogScope === CATALOG_SCOPE.CUSTOMER)` (L147)

#### excludes supplier-only products from GET /products

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:150](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L150) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L151), `request.get · request.get("<fixture text>")` (L153), `map` (L154), `String` (L154), `String` (L155), `String` (L156)
- **Expected assertions** `request.get("<fixture text>").expect(200)` (L153), `expect(ids).toContain(String(existingProduct._id))` (L155), `expect(ids)` (L155), `expect(ids).not.toContain(String(product._id))` (L156), `expect(ids)` (L156)

#### excludes supplier-only products from search

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:159](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L159) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L160), `request.get · request.get("<fixture text>")` (L162), `map` (L163), `String` (L163), `String` (L164)
- **Expected assertions** `request.get("<fixture text>").expect(200)` (L162), `expect(ids).not.toContain(String(product._id))` (L164), `expect(ids)` (L164)

#### blocks vendor access to supplier-only product detail

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:167](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L167) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L168), `request.get · request.get("<fixture text>")` (L170), `asVendor` (L171), `request.get · request.get("<fixture text>")` (L171)
- **Expected assertions** `request.get("<fixture text>").expect(404)` (L170), `asVendor(request.get("<fixture text>")).expect(404)` (L171)

#### blocks adding supplier-only products to cart

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:174](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L174) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L175), `send` (L177), `asVendor` (L177), `request.post · request.post("<fixture text>")` (L178), `product._id.toString` (L179)
- **Expected assertions** `asVendor( request.post("<fixture text>") ).send({ productId: product._id.toString(), quantity: 1 }).expect(400)` (L177)

#### blocks adding supplier-only products to wishlist

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:182](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L182) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L183), `send` (L185), `asVendor` (L185), `request.post · request.post("<fixture text>")` (L186), `product._id.toString` (L187)
- **Expected assertions** `asVendor( request.post("<fixture text>") ).send({ productId: product._id.toString() }).expect(400)` (L185)

#### keeps supplier-only products visible in Super Admin supplier product API

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:190](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L190) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L191), `asSuperAdmin` (L193), `request.get · request.get("<fixture text>")` (L194), `map` (L197)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L193), `expect(names).toContain("<fixture text>")` (L198), `expect(names)` (L198), `expect(response.product.catalogScope).toBe(CATALOG_SCOPE.SUPPLIER_ONLY)` (L199), `expect(response.product.catalogScope)` (L199)

#### keeps existing mapped products visible to vendor catalog

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:202](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L202) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L203), `asSuperAdmin` (L203), `request.post · request.post("<fixture text>")` (L204), `existingProduct._id.toString` (L206), `request.get · request.get("<fixture text>")` (L212), `map` (L213), `String` (L213), `String` (L214), `request.get · request.get("<fixture text>")` (L216)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ).send({ productId: existingProduct._id.toString(), supplierCategoryId, minimumOrderQuantity: 50, supplierPrice: 100, }).expect(201)` (L203), `request.get("<fixture text>").expect(200)` (L212), `expect(ids).toContain(String(existingProduct._id))` (L214), `expect(ids)` (L214), `request.get("<fixture text>").expect(200)` (L216)

#### still provisions inventory for supplier-only products

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:219](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L219) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L220), `Inventory.findOne · Inventory.findOne({ productId: product._id })` (L221)
- **Expected assertions** `expect(inventory).toBeTruthy()` (L222), `expect(inventory)` (L222)

#### allows supplier-only products to participate in supplier product search

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:225](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L225) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L226), `asSuperAdmin` (L228), `request.get · request.get("<fixture text>")` (L229), `map` (L232)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L228), `expect(names).toContain("<fixture text>")` (L233), `expect(names)` (L233)

#### excludes supplier-only products from category-filtered product list

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:236](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L236) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSupplierOnlyProduct` (L237), `request.get · request .get("<fixture text>")` (L239), `map` (L242)
- **Expected assertions** `request .get("<fixture text>") .expect(200)` (L239), `expect(names).toContain("<fixture text>")` (L243), `expect(names)` (L243), `expect(names).not.toContain("<fixture text>")` (L244), `expect(names)` (L244)

#### denies non Super Admin access to supplier product creation

- **Declaration** [tests/integration/productCatalogVisibility.integration.test.js:247](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js#L247) `Product catalog visibility isolation - pre-lock fix`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L248), `asAdmin` (L248), `request.post · request.post("<fixture text>")` (L249)
- **Expected assertions** `asAdmin( request.post("<fixture text>") ).send({ product: { name: "<fixture text>", price: 1000, moq: 1 }, supplierCategoryId, minimumOrderQuantity: 10, supplierPrice: 50, }).expect(403)` (L248)

### tests/integration/purchaseRequest.superAdmin.integration.test.js

- **Source** [tests/integration/purchaseRequest.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [src/modules/procurement/purchaseRequest.model.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.model.js) (`default as PurchaseRequest`), [src/modules/audit/audit.model.js](Production/b2b-backend/src/modules/audit/audit.model.js) (`default as Audit`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedActiveUser`, `seedCategory`, `seedProduct`, `seedPaidOrder`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/paymentStatus.js](Production/b2b-backend/src/constants/paymentStatus.js) (`PAYMENT_STATUS`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/purchaseRequestStatus.js](Production/b2b-backend/src/constants/purchaseRequestStatus.js) (`PURCHASE_REQUEST_STATUS`), [src/modules/procurement/procurementDemand.service.js](Production/b2b-backend/src/modules/procurement/procurementDemand.service.js) (`getBusinessDayRange`)
- **Suite and modifiers** `Super Admin purchase requests - Phase 5.1 · describe` (L40)
- **Setup, teardown and mocks** `beforeEach` (L94), `afterEach` (L123)
- **Current file outcome** passed · 8 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### returns supplier allocation for a demanded product without auto-selecting cheapest

- **Declaration** [tests/integration/purchaseRequest.superAdmin.integration.test.js:138](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L138) `Super Admin purchase requests - Phase 5.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L139), `request.get · request.get("<fixture text>")` (L140), `response.body.data.suppliers.find · response.body.data.suppliers.find((row) => row.isLowestPrice)` (L145)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L139), `expect(response.body.data.demandQuantity).toBe(100)` (L143), `expect(response.body.data.demandQuantity)` (L143), `expect(response.body.data.suppliers.length).toBe(2)` (L144), `expect(response.body.data.suppliers.length)` (L144), `expect(cheapest.supplierName).toBe("<fixture text>")` (L146), `expect(cheapest.supplierName)` (L146)

#### creates a draft purchase request with price and MOQ snapshots

- **Declaration** [tests/integration/purchaseRequest.superAdmin.integration.test.js:149](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L149) `Super Admin purchase requests - Phase 5.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L150), `asSuperAdmin` (L150), `request.post · request.post("<fixture text>")` (L151), `basePayload` (L153), `lean` (L163), `Product.findById · Product.findById(oil._id)` (L163)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send(basePayload()) .expect(201)` (L150), `expect(response.body.data.status).toBe(PURCHASE_REQUEST_STATUS.DRAFT)` (L156), `expect(response.body.data.status)` (L156), `expect(response.body.data.purchaseRequestNumber).toMatch("<fixture text>")` (L157), `expect(response.body.data.purchaseRequestNumber)` (L157), `expect(response.body.data.items[0].supplierPriceSnapshot).toBe(100)` (L158), `expect(response.body.data.items[0].supplierPriceSnapshot)` (L158), `expect(response.body.data.items[0].supplierMOQSnapshot).toBe(20)` (L159), `expect(response.body.data.items[0].supplierMOQSnapshot)` (L159), `expect(response.body.data.items[0].demandQuantity).toBe(100)` (L160), `expect(response.body.data.items[0].demandQuantity)` (L160), `expect(response.body.data.totalEstimatedCost).toBe(10000)` (L161), `expect(response.body.data.totalEstimatedCost)` (L161), `expect(productAfter.price).toBe(150)` (L164), `expect(productAfter.price)` (L164), `expect(productAfter.moq).toBe(1)` (L165), `expect(productAfter.moq)` (L165)

#### submits a purchase request and preserves snapshots when supplier price changes

- **Declaration** [tests/integration/purchaseRequest.superAdmin.integration.test.js:168](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L168) `Super Admin purchase requests - Phase 5.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L169), `asSuperAdmin` (L169), `request.post · request.post("<fixture text>")` (L170), `basePayload` (L172), `send` (L175), `asSuperAdmin` (L175), `request.patch · request.patch("<fixture text>")` (L176), `send` (L181), `asSuperAdmin` (L181), `request.patch · request.patch("<fixture text>")` (L182), `send` (L188), `asSuperAdmin` (L188), `request.patch · request.patch("<fixture text>")` (L189)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send(basePayload()) .expect(201)` (L169), `asSuperAdmin( request.patch("<fixture text>") ) .send({ price: 110 }) .expect(200)` (L175), `asSuperAdmin( request.patch("<fixture text>") ) .send({}) .expect(400)` (L181), `expect(blocked.body.message).toMatch("<fixture text>")` (L186), `expect(blocked.body.message)` (L186), `asSuperAdmin( request.patch("<fixture text>") ) .send({ confirmPriceRefresh: true }) .expect(200)` (L188), `expect(submitted.body.data.status).toBe(PURCHASE_REQUEST_STATUS.SUBMITTED)` (L194), `expect(submitted.body.data.status)` (L194), `expect(submitted.body.data.items[0].supplierPriceSnapshot).toBe(110)` (L195), `expect(submitted.body.data.items[0].supplierPriceSnapshot)` (L195), `expect(submitted.body.data.totalEstimatedCost).toBe(11000)` (L196), `expect(submitted.body.data.totalEstimatedCost)` (L196)

#### rejects purchase quantity below supplier MOQ and below demand

- **Declaration** [tests/integration/purchaseRequest.superAdmin.integration.test.js:199](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L199) `Super Admin purchase requests - Phase 5.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L200), `asSuperAdmin` (L200), `request.post · request.post("<fixture text>")` (L201), `basePayload` (L204), `oil._id.toString` (L206), `send` (L215), `asSuperAdmin` (L215), `request.post · request.post("<fixture text>")` (L216), `basePayload` (L219), `oil._id.toString` (L221)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ ...basePayload(), items: [{ productId: oil._id.toString(), supplierProductId: mappingA._id, demandQuantity: 100, purchaseQuantity: 15, }], }) .expect(400)` (L200), `expect(belowMoq.body.message).toMatch("<fixture text>")` (L213), `expect(belowMoq.body.message)` (L213), `asSuperAdmin( request.post("<fixture text>") ) .send({ ...basePayload(), items: [{ productId: oil._id.toString(), supplierProductId: mappingA._id, demandQuantity: 100, purchaseQuantity: 80, }], }) .expect(400)` (L215), `expect(belowDemand.body.message).toMatch("<fixture text>")` (L228), `expect(belowDemand.body.message)` (L228)

#### allows multiple items for one supplier and rejects cross-supplier mapping

- **Declaration** [tests/integration/purchaseRequest.superAdmin.integration.test.js:231](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L231) `Super Admin purchase requests - Phase 5.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `SupplierProduct.findOne · SupplierProduct.findOne({ supplierId: supplierA, productId: rice._id })` (L232), `send` (L234), `asSuperAdmin` (L234), `request.post · request.post("<fixture text>")` (L235), `oil._id.toString` (L242), `rice._id.toString` (L248), `riceMapping._id.toString` (L249), `send` (L260), `asSuperAdmin` (L260), `request.post · request.post("<fixture text>")` (L261), `oil._id.toString` (L267)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ supplierId: supplierA, demandDate, items: [ { productId: oil._id.toString(), supplierProductId: mappingA._id, demandQuantity: 100, purchaseQuantity: 100, }, { productId: rice._id.toString(), supplierProductId: riceM …` (L234), `expect(response.body.data.items.length).toBe(2)` (L257), `expect(response.body.data.items.length)` (L257), `expect(response.body.data.totalEstimatedCost).toBe(17500)` (L258), `expect(response.body.data.totalEstimatedCost)` (L258), `asSuperAdmin( request.post("<fixture text>") ) .send({ supplierId: supplierA, demandDate, items: [{ productId: oil._id.toString(), supplierProductId: mappingB._id, demandQuantity: 100, purchaseQuantity: 100, }], }) .expect(400)` (L260), `expect(crossSupplier.body.message).toMatch("<fixture text>")` (L274), `expect(crossSupplier.body.message)` (L274)

#### does not modify orders when creating purchase requests

- **Declaration** [tests/integration/purchaseRequest.superAdmin.integration.test.js:277](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L277) `Super Admin purchase requests - Phase 5.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `Order.countDocuments · Order.countDocuments()` (L278), `send` (L279), `asSuperAdmin` (L279), `request.post · request.post("<fixture text>")` (L279), `basePayload` (L280), `Order.countDocuments · Order.countDocuments()` (L282)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(basePayload()) .expect(201)` (L279), `expect(await Order.countDocuments()).toBe(beforeCount)` (L282), `expect(await Order.countDocuments())` (L282)

#### cancels draft requests and records audit

- **Declaration** [tests/integration/purchaseRequest.superAdmin.integration.test.js:285](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L285) `Super Admin purchase requests - Phase 5.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L286), `asSuperAdmin` (L286), `request.post · request.post("<fixture text>")` (L287), `basePayload` (L289), `asSuperAdmin` (L292), `request.patch · request.patch("<fixture text>")` (L293), `Audit.findOne · Audit.findOne({ entity: "<fixture text>", action: "<fixture text>", })` (L296)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send(basePayload()) .expect(201)` (L286), `asSuperAdmin( request.patch("<fixture text>") ).expect(200)` (L292), `expect(audit).toBeTruthy()` (L300), `expect(audit)` (L300)

#### denies non Super Admin access

- **Declaration** [tests/integration/purchaseRequest.superAdmin.integration.test.js:303](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js#L303) `Super Admin purchase requests - Phase 5.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L304), `set` (L304), `request.post · request .post("<fixture text>")` (L304), `sessionHeaders` (L306), `basePayload` (L307)
- **Expected assertions** `request .post("<fixture text>") .set(sessionHeaders(admin)) .send(basePayload()) .expect(403)` (L304)

### tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js

- **Source** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [src/modules/procurement/purchaseRequest.model.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.model.js) (`default as PurchaseRequest`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/audit/audit.model.js](Production/b2b-backend/src/modules/audit/audit.model.js) (`default as Audit`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedActiveUser`, `seedCategory`, `seedProduct`, `seedPaidOrder`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/paymentStatus.js](Production/b2b-backend/src/constants/paymentStatus.js) (`PAYMENT_STATUS`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/purchaseRequestStatus.js](Production/b2b-backend/src/constants/purchaseRequestStatus.js) (`PURCHASE_REQUEST_STATUS`), [src/modules/procurement/procurementDemand.service.js](Production/b2b-backend/src/modules/procurement/procurementDemand.service.js) (`getBusinessDayRange`), [src/modules/inventory/inventory.service.js](Production/b2b-backend/src/modules/inventory/inventory.service.js) (`getOrCreateDefaultWarehouse`)
- **Suite and modifiers** `Super Admin purchase request fulfillment - Phase 5.2 · describe` (L42)
- **Setup, teardown and mocks** `beforeEach` (L116), `afterEach` (L150)
- **Current file outcome** passed · 11 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### acknowledges a submitted purchase request and stores supplier response

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:154](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L154) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L155), `send` (L157), `asSuperAdmin` (L157), `request.patch · request.patch("<fixture text>")` (L158), `oil._id.toString` (L160), `Audit.findOne · Audit.findOne({ action: "<fixture text>" })` (L172)
- **Expected assertions** `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 80 }], expectedDeliveryDate: "<fixture text>", supplierResponseNotes: "<fixture text>", }).expect(200)` (L157), `expect(response.body.data.status).toBe(PURCHASE_REQUEST_STATUS.ACKNOWLEDGED)` (L165), `expect(response.body.data.status)` (L165), `expect(response.body.data.expectedDeliveryDate).toBe("<fixture text>")` (L166), `expect(response.body.data.expectedDeliveryDate)` (L166), `expect(response.body.data.supplierResponseNotes).toBe("<fixture text>")` (L167), `expect(response.body.data.supplierResponseNotes)` (L167), `expect(response.body.data.items[0].confirmedQuantity).toBe(80)` (L168), `expect(response.body.data.items[0].confirmedQuantity)` (L168), `expect(response.body.data.items[0].purchaseQuantity).toBe(100)` (L169), `expect(response.body.data.items[0].purchaseQuantity)` (L169), `expect(response.body.data.items[0].unconfirmedQuantity).toBe(20)` (L170), `expect(response.body.data.items[0].unconfirmedQuantity)` (L170), `expect(audit).toBeTruthy()` (L173), `expect(audit)` (L173)

#### rejects acknowledgement for draft, cancelled, and fulfilled requests

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:176](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L176) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L177), `asSuperAdmin` (L177), `request.post · request.post("<fixture text>")` (L178), `oil._id.toString` (L183), `send` (L190), `asSuperAdmin` (L190), `request.patch · request.patch("<fixture text>")` (L191), `oil._id.toString` (L193), `createSubmittedPurchaseRequest` (L196), `asSuperAdmin` (L197), `request.patch · request.patch("<fixture text>")` (L198), `send` (L201), `asSuperAdmin` (L201), `request.patch · request.patch("<fixture text>")` (L202), `oil._id.toString` (L204)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ).send({ supplierId: supplierA, demandDate, items: [{ productId: oil._id.toString(), supplierProductId: mappingA._id, demandQuantity: 100, purchaseQuantity: 100, }], }).expect(201)` (L177), `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(400)` (L190), `asSuperAdmin( request.patch("<fixture text>") ).expect(200)` (L197), `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(400)` (L201)

#### does not change inventory on create, submit, or acknowledge

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:208](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L208) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `getInventoryStock` (L209), `send` (L211), `asSuperAdmin` (L211), `request.post · request.post("<fixture text>")` (L212), `oil._id.toString` (L217), `getInventoryStock` (L224), `send` (L226), `asSuperAdmin` (L226), `request.patch · request.patch("<fixture text>")` (L227), `getInventoryStock` (L229), `send` (L231), `asSuperAdmin` (L231), `request.patch · request.patch("<fixture text>")` (L232), `oil._id.toString` (L234), `getInventoryStock` (L236)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ).send({ supplierId: supplierA, demandDate, items: [{ productId: oil._id.toString(), supplierProductId: mappingA._id, demandQuantity: 100, purchaseQuantity: 100, }], }).expect(201)` (L211), `expect(await getInventoryStock(oil._id)).toBe(stockBefore)` (L224), `expect(await getInventoryStock(oil._id))` (L224), `asSuperAdmin( request.patch("<fixture text>") ).send({}).expect(200)` (L226), `expect(await getInventoryStock(oil._id)).toBe(stockBefore)` (L229), `expect(await getInventoryStock(oil._id))` (L229), `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(200)` (L231), `expect(await getInventoryStock(oil._id)).toBe(stockBefore)` (L236), `expect(await getInventoryStock(oil._id))` (L236)

#### receives goods, increases inventory, and derives partial and full fulfillment status

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:239](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L239) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L240), `send` (L241), `asSuperAdmin` (L241), `request.patch · request.patch("<fixture text>")` (L242), `oil._id.toString` (L244), `getInventoryStock` (L247), `send` (L249), `asSuperAdmin` (L249), `request.patch · request.patch("<fixture text>")` (L250), `oil._id.toString` (L251), `getInventoryStock` (L256), `send` (L258), `asSuperAdmin` (L258), `request.patch · request.patch("<fixture text>")` (L259), `oil._id.toString` (L260), `getInventoryStock` (L265), `Audit.findOne · Audit.findOne({ action: "<fixture text>" })` (L267)
- **Expected assertions** `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(200)` (L241), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 60, notes: "<fixture text>" }).expect(200)` (L249), `expect(partial.body.data.status).toBe(PURCHASE_REQUEST_STATUS.PARTIALLY_FULFILLED)` (L253), `expect(partial.body.data.status)` (L253), `expect(partial.body.data.items[0].receivedQuantity).toBe(60)` (L254), `expect(partial.body.data.items[0].receivedQuantity)` (L254), `expect(partial.body.data.items[0].remainingQuantity).toBe(40)` (L255), `expect(partial.body.data.items[0].remainingQuantity)` (L255), `expect(await getInventoryStock(oil._id)).toBe(stockBefore + 60)` (L256), `expect(await getInventoryStock(oil._id))` (L256), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 40 }).expect(200)` (L258), `expect(fulfilled.body.data.status).toBe(PURCHASE_REQUEST_STATUS.FULFILLED)` (L262), `expect(fulfilled.body.data.status)` (L262), `expect(fulfilled.body.data.items[0].receivedQuantity).toBe(100)` (L263), `expect(fulfilled.body.data.items[0].receivedQuantity)` (L263), `expect(fulfilled.body.data.items[0].receipts.length).toBe(2)` (L264), `expect(fulfilled.body.data.items[0].receipts.length)` (L264), `expect(await getInventoryStock(oil._id)).toBe(stockBefore + 100)` (L265), `expect(await getInventoryStock(oil._id))` (L265), `expect(audit).toBeTruthy()` (L268), `expect(audit)` (L268)

#### rejects invalid receiving and protects terminal states

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:271](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L271) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L272), `send` (L274), `asSuperAdmin` (L274), `request.patch · request.patch("<fixture text>")` (L275), `oil._id.toString` (L276), `send` (L278), `asSuperAdmin` (L278), `request.patch · request.patch("<fixture text>")` (L279), `oil._id.toString` (L281), `send` (L284), `asSuperAdmin` (L284), `request.patch · request.patch("<fixture text>")` (L285), `oil._id.toString` (L286), `send` (L288), `asSuperAdmin` (L288), `request.patch · request.patch("<fixture text>")` (L289), `oil._id.toString` (L290), `send` (L292), `asSuperAdmin` (L292), `request.patch · request.patch("<fixture text>")` (L293), `oil._id.toString` (L294), `send` (L296), `asSuperAdmin` (L296), `request.patch · request.patch("<fixture text>")` (L297), `oil._id.toString` (L298)
- **Expected assertions** `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 10 }).expect(400)` (L274), `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(200)` (L278), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 0 }).expect(400)` (L284), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 120 }).expect(400)` (L288), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 100 }).expect(200)` (L292), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 1 }).expect(400)` (L296)

#### calculates overall partial fulfillment for multi-product requests

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:301](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L301) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L302), `oil._id.toString` (L304), `rice._id.toString` (L310), `send` (L317), `asSuperAdmin` (L317), `request.patch · request.patch("<fixture text>")` (L318), `oil._id.toString` (L321), `rice._id.toString` (L322), `send` (L326), `asSuperAdmin` (L326), `request.patch · request.patch("<fixture text>")` (L327), `oil._id.toString` (L328), `send` (L332), `asSuperAdmin` (L332), `request.patch · request.patch("<fixture text>")` (L333), `rice._id.toString` (L334)
- **Expected assertions** `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [ { productId: oil._id.toString(), confirmedQuantity: 100 }, { productId: rice._id.toString(), confirmedQuantity: 150 }, ], }).expect(200)` (L317), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 100 }).expect(200)` (L326), `expect(partial.body.data.status).toBe(PURCHASE_REQUEST_STATUS.PARTIALLY_FULFILLED)` (L330), `expect(partial.body.data.status)` (L330), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: rice._id.toString(), quantity: 150 }).expect(200)` (L332), `expect(fulfilled.body.data.status).toBe(PURCHASE_REQUEST_STATUS.FULFILLED)` (L336), `expect(fulfilled.body.data.status)` (L336)

#### preserves snapshots and does not mutate customer product pricing

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:339](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L339) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L340), `send` (L343), `asSuperAdmin` (L343), `request.patch · request.patch("<fixture text>")` (L344), `send` (L347), `asSuperAdmin` (L347), `request.patch · request.patch("<fixture text>")` (L348), `oil._id.toString` (L350), `send` (L353), `asSuperAdmin` (L353), `request.patch · request.patch("<fixture text>")` (L354), `oil._id.toString` (L355), `lean` (L361), `Product.findById · Product.findById(oil._id)` (L361)
- **Expected assertions** `asSuperAdmin( request.patch("<fixture text>") ).send({ price: 999 }).expect(200)` (L343), `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(200)` (L347), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 100 }).expect(200)` (L353), `expect(received.body.data.items[0].supplierPriceSnapshot).toBe(snapshotPrice)` (L357), `expect(received.body.data.items[0].supplierPriceSnapshot)` (L357), `expect(received.body.data.items[0].demandQuantity).toBe(100)` (L358), `expect(received.body.data.items[0].demandQuantity)` (L358), `expect(received.body.data.items[0].purchaseQuantity).toBe(100)` (L359), `expect(received.body.data.items[0].purchaseQuantity)` (L359), `expect(productAfter.price).toBe(150)` (L362), `expect(productAfter.price)` (L362), `expect(productAfter.moq).toBe(1)` (L363), `expect(productAfter.moq)` (L363)

#### does not modify orders when receiving goods

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:366](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L366) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L367), `send` (L368), `asSuperAdmin` (L368), `request.patch · request.patch("<fixture text>")` (L369), `oil._id.toString` (L371), `Order.countDocuments · Order.countDocuments()` (L374), `send` (L375), `asSuperAdmin` (L375), `request.patch · request.patch("<fixture text>")` (L376), `oil._id.toString` (L377), `Order.countDocuments · Order.countDocuments()` (L378)
- **Expected assertions** `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(200)` (L368), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 50 }).expect(200)` (L375), `expect(await Order.countDocuments()).toBe(beforeCount)` (L378), `expect(await Order.countDocuments())` (L378)

#### blocks cancellation after goods are received

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:381](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L381) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L382), `send` (L383), `asSuperAdmin` (L383), `request.patch · request.patch("<fixture text>")` (L384), `oil._id.toString` (L386), `send` (L389), `asSuperAdmin` (L389), `request.patch · request.patch("<fixture text>")` (L390), `oil._id.toString` (L391), `asSuperAdmin` (L393), `request.patch · request.patch("<fixture text>")` (L394)
- **Expected assertions** `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(200)` (L383), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: oil._id.toString(), quantity: 10 }).expect(200)` (L389), `asSuperAdmin( request.patch("<fixture text>") ).expect(400)` (L393)

#### rejects cross-request product manipulation

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:398](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L398) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L399), `send` (L400), `asSuperAdmin` (L400), `request.patch · request.patch("<fixture text>")` (L401), `oil._id.toString` (L403), `send` (L406), `asSuperAdmin` (L406), `request.patch · request.patch("<fixture text>")` (L407), `rice._id.toString` (L408)
- **Expected assertions** `asSuperAdmin( request.patch("<fixture text>") ).send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }], }).expect(200)` (L400), `asSuperAdmin( request.patch("<fixture text>") ).send({ productId: rice._id.toString(), quantity: 10 }).expect(400)` (L406)

#### denies non Super Admin roles

- **Declaration** [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js:411](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js#L411) `Super Admin purchase request fulfillment - Phase 5.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createSubmittedPurchaseRequest` (L412), `send` (L414), `set` (L414), `request.patch · request .patch("<fixture text>")` (L414), `sessionHeaders` (L416), `oil._id.toString` (L417), `send` (L420), `set` (L420), `request.patch · request .patch("<fixture text>")` (L420), `sessionHeaders` (L422), `oil._id.toString` (L423), `send` (L426), `request.patch · request .patch("<fixture text>")` (L426), `oil._id.toString` (L428)
- **Expected assertions** `request .patch("<fixture text>") .set(sessionHeaders(admin)) .send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }] }) .expect(403)` (L414), `request .patch("<fixture text>") .set(sessionHeaders(delivery)) .send({ productId: oil._id.toString(), quantity: 10 }) .expect(403)` (L420), `request .patch("<fixture text>") .send({ items: [{ productId: oil._id.toString(), confirmedQuantity: 100 }] }) .expect(401)` (L426)

### tests/integration/refund.integration.test.js

- **Source** [tests/integration/refund.integration.test.js:1](Production/b2b-backend/tests/integration/refund.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeAll`, `beforeEach`, `afterAll`), `supertest` (`default as supertest`), [src/modules/payment/refund.model.js](Production/b2b-backend/src/modules/payment/refund.model.js) (`default as Refund`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `setupRedis`, `teardownRedis`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`withAuth`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedPaidOrderWithPayment`), [tests/helpers/razorpayMock.js](Production/b2b-backend/tests/helpers/razorpayMock.js) (`ensureRazorpayMock`)
- **Suite and modifiers** `Refund API - lean integration · describe` (L12)
- **Setup, teardown and mocks** `beforeAll` (L13), `afterAll` (L24), `beforeEach` (L28)
- **Current file outcome** passed · 4 result cases
- **Historical artifact file outcome** failed · 0 result cases

#### creates a full refund (idempotent on repeat)

- **Declaration** [tests/integration/refund.integration.test.js:33](Production/b2b-backend/tests/integration/refund.integration.test.js#L33) `Refund API - lean integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedPaidOrderWithPayment` (L34), `withAuth` (L39), `send` (L40), `request.post · request.post("<fixture text>")` (L40), `order._id.toString` (L41), `Refund.findOne · Refund.findOne({ orderId: order._id })` (L50), `withAuth` (L53), `send` (L54), `request.post · request.post("<fixture text>")` (L54), `order._id.toString` (L55), `Refund.find · Refund.find({ orderId: order._id })` (L63)
- **Expected assertions** `withAuth( request.post("<fixture text>").send({ orderId: order._id.toString(), amount: 5000, reason: "<fixture text>", }), { accessToken, csrfToken } ).expect(200)` (L39), `expect(res1.body.success).toBe(true)` (L48), `expect(res1.body.success)` (L48), `expect(created).toBeDefined()` (L51), `expect(created)` (L51), `withAuth( request.post("<fixture text>").send({ orderId: order._id.toString(), amount: 5000, reason: "<fixture text>", }), { accessToken, csrfToken } ).expect(200)` (L53), `expect(res2.body.success).toBe(true)` (L62), `expect(res2.body.success)` (L62), `expect(refunds).toHaveLength(1)` (L64), `expect(refunds)` (L64)

#### rejects refund exceeding order amount

- **Declaration** [tests/integration/refund.integration.test.js:67](Production/b2b-backend/tests/integration/refund.integration.test.js#L67) `Refund API - lean integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedPaidOrderWithPayment` (L68), `withAuth` (L73), `send` (L74), `request.post · request.post("<fixture text>")` (L74), `order._id.toString` (L75)
- **Expected assertions** `withAuth( request.post("<fixture text>").send({ orderId: order._id.toString(), amount: 99999, reason: "<fixture text>", }), { accessToken, csrfToken } ).expect(400)` (L73)

#### rejects refund for unpaid order

- **Declaration** [tests/integration/refund.integration.test.js:83](Production/b2b-backend/tests/integration/refund.integration.test.js#L83) `Refund API - lean integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedActiveUser` (L85), `seedPendingOrder` (L86), `withAuth` (L88), `send` (L89), `request.post · request.post("<fixture text>")` (L89), `order._id.toString` (L90)
- **Expected assertions** `withAuth( request.post("<fixture text>").send({ orderId: order._id.toString(), amount: 3000, reason: "<fixture text>", }), { accessToken: session.accessToken, csrfToken: session.csrfToken } ).expect(400)` (L88)

#### requires authentication

- **Declaration** [tests/integration/refund.integration.test.js:98](Production/b2b-backend/tests/integration/refund.integration.test.js#L98) `Refund API - lean integration`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L99), `request.post · request .post("<fixture text>")` (L99)
- **Expected assertions** `request .post("<fixture text>") .send({ orderId: "<fixture text>", amount: 100 }) .expect(401)` (L99)

### tests/integration/return.integration.test.js

- **Source** [tests/integration/return.integration.test.js:1](Production/b2b-backend/tests/integration/return.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`afterEach`, `beforeEach`, `describe`, `expect`, `it`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedActiveUser`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`withAuth`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/modules/order/order.model.js](Production/b2b-backend/src/modules/order/order.model.js) (`default as Order`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/category/category.model.js](Production/b2b-backend/src/modules/category/category.model.js) (`default as Category`), [src/modules/warehouse/warehouse.model.js](Production/b2b-backend/src/modules/warehouse/warehouse.model.js) (`default as Warehouse`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [src/modules/return/return.model.js](Production/b2b-backend/src/modules/return/return.model.js) (`default as ReturnRequest`), [src/modules/payment/refund.model.js](Production/b2b-backend/src/modules/payment/refund.model.js) (`default as Refund`)
- **Suite and modifiers** `Return workflow · describe` (L20)
- **Setup, teardown and mocks** `beforeEach` (L22), `afterEach` (L33)
- **Current file outcome** passed · 8 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### creates an item-level return for the owner without restoring stock

- **Declaration** [tests/integration/return.integration.test.js:37](Production/b2b-backend/tests/integration/return.integration.test.js#L37) `Return workflow`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `create` (L38), `Inventory.findById · Inventory.findById(inventory._id)` (L41)
- **Expected assertions** `create().expect(200)` (L38), `expect(response.body.data.status).toBe("<fixture text>")` (L39), `expect(response.body.data.status)` (L39), `expect(response.body.data.items[0].requestedQuantity).toBe(2)` (L40), `expect(response.body.data.items[0].requestedQuantity)` (L40), `expect((await Inventory.findById(inventory._id)).stock).toBe(10)` (L41), `expect((await Inventory.findById(inventory._id)).stock)` (L41)

#### rejects ineligible orders, excessive quantities and OTHER without details

- **Declaration** [tests/integration/return.integration.test.js:44](Production/b2b-backend/tests/integration/return.integration.test.js#L44) `Return workflow`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `order.save · order.save()` (L45), `create` (L45), `order.save · order.save()` (L46), `create` (L47), `create` (L48)
- **Expected assertions** `create(customer, { idempotencyKey: "<fixture text>" }).expect(409)` (L45), `create(customer, { idempotencyKey: "<fixture text>", items: [{ orderItemId: order.items[0]._id, requestedQuantity: 6 }] }).expect(409)` (L47), `create(customer, { idempotencyKey: "<fixture text>", reason: "<fixture text>", reasonDetails: "<fixture text>" }).expect(400)` (L48)

#### enforces ownership and role isolation

- **Declaration** [tests/integration/return.integration.test.js:51](Production/b2b-backend/tests/integration/return.integration.test.js#L51) `Return workflow`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `create` (L52), `create` (L53), `create` (L54), `create` (L55), `set` (L56), `request.get · request.get("<fixture text>")` (L56), `withAuth` (L57), `request.post · request.post("<fixture text>")` (L57)
- **Expected assertions** `create(other, { idempotencyKey: "<fixture text>" }).expect(404)` (L52), `create(supplier, { idempotencyKey: "<fixture text>" }).expect(403)` (L53), `create(delivery, { idempotencyKey: "<fixture text>" }).expect(403)` (L54), `create().expect(200)` (L55), `request.get("<fixture text>").set("<fixture text>", "<fixture text>").expect(403)` (L56), `withAuth(request.post("<fixture text>"), customer).expect(403)` (L57)

#### prevents quantities claimed by an existing active return and is idempotent

- **Declaration** [tests/integration/return.integration.test.js:60](Production/b2b-backend/tests/integration/return.integration.test.js#L60) `Return workflow`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `create` (L61), `create` (L62), `create` (L64), `ReturnRequest.countDocuments · ReturnRequest.countDocuments({ orderId: order._id })` (L65)
- **Expected assertions** `create().expect(200)` (L61), `create().expect(200)` (L62), `expect(duplicate._id).toBe(first._id)` (L63), `expect(duplicate._id)` (L63), `create(customer, { idempotencyKey: "<fixture text>", items: [{ orderItemId: order.items[0]._id, requestedQuantity: 4 }] }).expect(409)` (L64), `expect(await ReturnRequest.countDocuments({ orderId: order._id })).toBe(1)` (L65), `expect(await ReturnRequest.countDocuments({ orderId: order._id }))` (L65)

#### allows an owner to cancel only while a request is pending

- **Declaration** [tests/integration/return.integration.test.js:68](Production/b2b-backend/tests/integration/return.integration.test.js#L68) `Return workflow`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `create` (L69), `withAuth` (L70), `request.post · request.post("<fixture text>")` (L70), `ReturnRequest.findById · ReturnRequest.findById(id)` (L71), `withAuth` (L72), `request.post · request.post("<fixture text>")` (L72)
- **Expected assertions** `create().expect(200)` (L69), `withAuth(request.post("<fixture text>"), customer).expect(200)` (L70), `expect((await ReturnRequest.findById(id)).status).toBe("<fixture text>")` (L71), `expect((await ReturnRequest.findById(id)).status)` (L71), `withAuth(request.post("<fixture text>"), customer).expect(409)` (L72)

#### runs approval, receiving and inspection with one-time sellable restock

- **Declaration** [tests/integration/return.integration.test.js:75](Production/b2b-backend/tests/integration/return.integration.test.js#L75) `Return workflow`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `create` (L76), `withAuth` (L77), `request.post · request.post("<fixture text>")` (L77), `Inventory.findById · Inventory.findById(inventory._id)` (L78), `ReturnRequest.findById · ReturnRequest.findById(id)` (L79), `send` (L80), `withAuth` (L80), `request.post · request.post("<fixture text>")` (L80), `ReturnRequest.findById · ReturnRequest.findById(id)` (L81), `send` (L82), `withAuth` (L82), `request.post · request.post("<fixture text>")` (L82), `Inventory.findById · Inventory.findById(inventory._id)` (L83), `send` (L84), `withAuth` (L84), `request.post · request.post("<fixture text>")` (L84), `Inventory.findById · Inventory.findById(inventory._id)` (L85)
- **Expected assertions** `create().expect(200)` (L76), `withAuth(request.post("<fixture text>"), admin).expect(200)` (L77), `expect((await Inventory.findById(inventory._id)).stock).toBe(10)` (L78), `expect((await Inventory.findById(inventory._id)).stock)` (L78), `expect(doc.pickupLogisticsId).toBeTruthy()` (L79), `expect(doc.pickupLogisticsId)` (L79), `withAuth(request.post("<fixture text>"), admin).send({ items: [{ itemId: doc.items[0]._id, receivedQuantity: 2 }], note: "<fixture text>" }).expect(200)` (L80), `withAuth(request.post("<fixture text>"), superAdmin).send({ resolution: "<fixture text>", items: [{ itemId: doc.items[0]._id, acceptedQuantity: 2, condition: "<fixture text>", notes: "<fixture text>" }] }).expect(200)` (L82), `expect((await Inventory.findById(inventory._id)).stock).toBe(12)` (L83), `expect((await Inventory.findById(inventory._id)).stock)` (L83), `withAuth(request.post("<fixture text>"), superAdmin).send({ resolution: "<fixture text>", items: [{ itemId: doc.items[0]._id, acceptedQuantity: 2, condition: "<fixture text>" }] }).expect(409)` (L84), `expect((await Inventory.findById(inventory._id)).stock).toBe(12)` (L85), `expect((await Inventory.findById(inventory._id)).stock)` (L85)

#### server-calculates a partial COD refund from historical line value

- **Declaration** [tests/integration/return.integration.test.js:88](Production/b2b-backend/tests/integration/return.integration.test.js#L88) `Return workflow`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `create` (L89), `withAuth` (L90), `request.post · request.post("<fixture text>")` (L90), `ReturnRequest.findById · ReturnRequest.findById(id)` (L90), `send` (L91), `withAuth` (L91), `request.post · request.post("<fixture text>")` (L91), `ReturnRequest.findById · ReturnRequest.findById(id)` (L91), `send` (L92), `withAuth` (L92), `request.post · request.post("<fixture text>")` (L92), `send` (L93), `withAuth` (L93), `request.post · request.post("<fixture text>")` (L93), `Refund.findOne · Refund.findOne({ returnRequestId: id })` (L94), `Refund.countDocuments · Refund.countDocuments({ returnRequestId: id })` (L97)
- **Expected assertions** `create().expect(200)` (L89), `withAuth(request.post("<fixture text>"), admin).expect(200)` (L90), `withAuth(request.post("<fixture text>"), admin).send({ items: [{ itemId: doc.items[0]._id, receivedQuantity: 2 }] }).expect(200)` (L91), `withAuth(request.post("<fixture text>"), admin).send({ resolution: "<fixture text>", items: [{ itemId: doc.items[0]._id, acceptedQuantity: 2, condition: "<fixture text>" }] }).expect(200)` (L92), `withAuth(request.post("<fixture text>"), superAdmin).send({ amount: 999999 }).expect(200)` (L93), `expect(refund.amount).toBe(188.8)` (L95), `expect(refund.amount)` (L95), `expect(refund.status).toBe("<fixture text>")` (L96), `expect(refund.status)` (L96), `expect(await Refund.countDocuments({ returnRequestId: id })).toBe(1)` (L97), `expect(await Refund.countDocuments({ returnRequestId: id }))` (L97)

#### creates one stock-backed replacement order idempotently

- **Declaration** [tests/integration/return.integration.test.js:100](Production/b2b-backend/tests/integration/return.integration.test.js#L100) `Return workflow`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `create` (L101), `withAuth` (L102), `request.post · request.post("<fixture text>")` (L102), `ReturnRequest.findById · ReturnRequest.findById(id)` (L102), `send` (L103), `withAuth` (L103), `request.post · request.post("<fixture text>")` (L103), `ReturnRequest.findById · ReturnRequest.findById(id)` (L103), `send` (L104), `withAuth` (L104), `request.post · request.post("<fixture text>")` (L104), `withAuth` (L105), `request.post · request.post("<fixture text>")` (L105), `ReturnRequest.findById · ReturnRequest.findById(id)` (L106), `Inventory.findById · Inventory.findById(inventory._id)` (L107), `withAuth` (L108), `request.post · request.post("<fixture text>")` (L108), `Order.countDocuments · Order.countDocuments({ returnRequestId: id })` (L109)
- **Expected assertions** `create(customer, { requestedResolution: "<fixture text>" }).expect(200)` (L101), `withAuth(request.post("<fixture text>"), admin).expect(200)` (L102), `withAuth(request.post("<fixture text>"), admin).send({ items: [{ itemId: doc.items[0]._id, receivedQuantity: 2 }] }).expect(200)` (L103), `withAuth(request.post("<fixture text>"), admin).send({ resolution: "<fixture text>", items: [{ itemId: doc.items[0]._id, acceptedQuantity: 2, condition: "<fixture text>" }] }).expect(200)` (L104), `withAuth(request.post("<fixture text>"), superAdmin).expect(200)` (L105), `expect(replacementId).toBeTruthy()` (L107), `expect(replacementId)` (L107), `expect((await Inventory.findById(inventory._id)).stock).toBe(8)` (L107), `expect((await Inventory.findById(inventory._id)).stock)` (L107), `withAuth(request.post("<fixture text>"), superAdmin).expect(200)` (L108), `expect(await Order.countDocuments({ returnRequestId: id })).toBe(1)` (L109), `expect(await Order.countDocuments({ returnRequestId: id }))` (L109)

### tests/integration/settings.integration.test.js

- **Source** [tests/integration/settings.integration.test.js:1](Production/b2b-backend/tests/integration/settings.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [src/modules/userSettings/userSettings.model.js](Production/b2b-backend/src/modules/userSettings/userSettings.model.js) (`default as UserSettings`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `generateTestUser`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/constants/userStatus.js](Production/b2b-backend/src/constants/userStatus.js) (`USER_STATUS`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Settings API - Integration Tests · describe` (L17), `GET /api/v1/settings · describe` (L50), `PUT /api/v1/settings · describe` (L71)
- **Setup, teardown and mocks** `beforeEach` (L22), `afterEach` (L46)
- **Current file outcome** passed · 5 result cases
- **Historical artifact file outcome** passed · 5 result cases

#### returns default user settings for authenticated user

- **Declaration** [tests/integration/settings.integration.test.js:51](Production/b2b-backend/tests/integration/settings.integration.test.js#L51) `Settings API - Integration Tests`, `GET /api/v1/settings`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `set` (L52), `request.get · request .get("<fixture text>")` (L52), `UserSettings.findOne · UserSettings.findOne({ userId })` (L61)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L52), `expect(response.body.success).toBe(true)` (L57), `expect(response.body.success)` (L57), `expect(response.body.data.notifications.email).toBe(true)` (L58), `expect(response.body.data.notifications.email)` (L58), `expect(response.body.data.preferences.theme).toBe("<fixture text>")` (L59), `expect(response.body.data.preferences.theme)` (L59), `expect(stored).toBeTruthy()` (L62), `expect(stored)` (L62)

#### rejects unauthenticated requests

- **Declaration** [tests/integration/settings.integration.test.js:65](Production/b2b-backend/tests/integration/settings.integration.test.js#L65) `Settings API - Integration Tests`, `GET /api/v1/settings`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request.get("<fixture text>")` (L66)
- **Expected assertions** `request.get("<fixture text>").expect(401)` (L66), `expect(response.body.success).toBe(false)` (L67), `expect(response.body.success)` (L67)

#### updates notification and theme preferences

- **Declaration** [tests/integration/settings.integration.test.js:72](Production/b2b-backend/tests/integration/settings.integration.test.js#L72) `Settings API - Integration Tests`, `PUT /api/v1/settings`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L73), `set` (L73), `set` (L73), `set` (L73), `request.put · request .put("<fixture text>")` (L73)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", csrfToken) .set("<fixture text>", "<fixture text>") .send({ notifications: { email: false, sms: true }, preferences: { theme: "<fixture text>", language: "<fixture text>" }, } …` (L73), `expect(response.body.success).toBe(true)` (L84), `expect(response.body.success)` (L84), `expect(response.body.data.notifications.email).toBe(false)` (L85), `expect(response.body.data.notifications.email)` (L85), `expect(response.body.data.preferences.theme).toBe("<fixture text>")` (L86), `expect(response.body.data.preferences.theme)` (L86)

#### rejects empty update payload

- **Declaration** [tests/integration/settings.integration.test.js:89](Production/b2b-backend/tests/integration/settings.integration.test.js#L89) `Settings API - Integration Tests`, `PUT /api/v1/settings`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L90), `set` (L90), `set` (L90), `set` (L90), `request.put · request .put("<fixture text>")` (L90)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", csrfToken) .set("<fixture text>", "<fixture text>") .send({}) .expect(400)` (L90), `expect(response.body.success).toBe(false)` (L98), `expect(response.body.success)` (L98)

#### rejects invalid theme value

- **Declaration** [tests/integration/settings.integration.test.js:101](Production/b2b-backend/tests/integration/settings.integration.test.js#L101) `Settings API - Integration Tests`, `PUT /api/v1/settings`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L102), `set` (L102), `set` (L102), `set` (L102), `request.put · request .put("<fixture text>")` (L102)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", csrfToken) .set("<fixture text>", "<fixture text>") .send({ preferences: { theme: "<fixture text>" } }) .expect(400)` (L102), `expect(response.body.success).toBe(false)` (L110), `expect(response.body.success)` (L110)

### tests/integration/supplier.superAdmin.integration.test.js

- **Source** [tests/integration/supplier.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/audit/audit.model.js](Production/b2b-backend/src/modules/audit/audit.model.js) (`default as Audit`), [src/modules/supplier/supplier.model.js](Production/b2b-backend/src/modules/supplier/supplier.model.js) (`default as Supplier`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/permissions.js](Production/b2b-backend/src/constants/permissions.js) (`hasPermission`, `PERMISSIONS`)
- **Suite and modifiers** `Super Admin Supplier onboarding - Phase 1.1 · describe` (L33)
- **Setup, teardown and mocks** `beforeEach` (L39), `afterEach` (L48)
- **Current file outcome** passed · 12 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### allows Super Admin to create a supplier

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:54](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L54) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L55), `asSuperAdmin` (L55), `request.post · request.post("<fixture text>")` (L55), `validSupplier` (L56), `Supplier.findById · Supplier.findById(response.body.data._id)` (L66)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L55), `expect(response.body.success).toBe(true)` (L59), `expect(response.body.success)` (L59), `expect(response.body.data.supplierName).toBe("<fixture text>")` (L60), `expect(response.body.data.supplierName)` (L60), `expect(response.body.data.companyName).toBe("<fixture text>")` (L61), `expect(response.body.data.companyName)` (L61), `expect(response.body.data.status).toBe(SUPPLIER_STATUS.PENDING)` (L62), `expect(response.body.data.status)` (L62), `expect(response.body.data.role).toBe(ROLES.SUPPLIER)` (L63), `expect(response.body.data.role)` (L63), `expect(response.body.data.userId).toBeNull()` (L64), `expect(response.body.data.userId)` (L64), `expect(stored).toBeTruthy()` (L67), `expect(stored)` (L67), `expect(stored.phone).toBe("<fixture text>")` (L68), `expect(stored.phone)` (L68)

#### denies Admin, Vendor, Delivery Partner, and unauthenticated create

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:71](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L71) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `validSupplier` (L72), `send` (L74), `set` (L74), `request.post · request .post("<fixture text>")` (L74), `sessionHeaders` (L76), `send` (L80), `set` (L80), `request.post · request .post("<fixture text>")` (L80), `sessionHeaders` (L82), `send` (L86), `set` (L86), `request.post · request .post("<fixture text>")` (L86), `sessionHeaders` (L88), `send` (L92), `request.post · request.post("<fixture text>")` (L92)
- **Expected assertions** `request .post("<fixture text>") .set(sessionHeaders(admin)) .send(payload) .expect(403)` (L74), `request .post("<fixture text>") .set(sessionHeaders(vendor)) .send({ ...payload, email: "<fixture text>" }) .expect(403)` (L80), `request .post("<fixture text>") .set(sessionHeaders(delivery)) .send({ ...payload, email: "<fixture text>" }) .expect(403)` (L86), `request.post("<fixture text>").send(payload).expect(401)` (L92)

#### allows Super Admin to retrieve suppliers and supplier details

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:95](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L95) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L96), `asSuperAdmin` (L96), `request.post · request.post("<fixture text>")` (L96), `validSupplier` (L97), `asSuperAdmin` (L100), `request.get · request.get("<fixture text>")` (L100), `asSuperAdmin` (L104), `request.get · request.get("<fixture text>")` (L105)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L96), `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L100), `expect(list.body.data.suppliers).toHaveLength(1)` (L101), `expect(list.body.data.suppliers)` (L101), `expect(list.body.data.suppliers[0].supplierName).toBe("<fixture text>")` (L102), `expect(list.body.data.suppliers[0].supplierName)` (L102), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L104), `expect(detail.body.data.companyName).toBe("<fixture text>")` (L107), `expect(detail.body.data.companyName)` (L107), `expect(detail.body.data.gstNumber).toBe("<fixture text>")` (L108), `expect(detail.body.data.gstNumber)` (L108)

#### denies non-Super Admin retrieve

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:111](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L111) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L112), `asSuperAdmin` (L112), `request.post · request.post("<fixture text>")` (L112), `validSupplier` (L113), `set` (L116), `request.get · request.get("<fixture text>")` (L116), `sessionHeaders` (L116), `set` (L117), `request.get · request .get("<fixture text>")` (L117), `sessionHeaders` (L119), `request.get · request.get("<fixture text>")` (L121)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L112), `request.get("<fixture text>").set(sessionHeaders(admin)).expect(403)` (L116), `request .get("<fixture text>") .set(sessionHeaders(vendor)) .expect(403)` (L117), `request.get("<fixture text>").expect(401)` (L121)

#### allows Super Admin to edit supplier without changing status or id

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:124](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L124) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L125), `asSuperAdmin` (L125), `request.post · request.post("<fixture text>")` (L125), `validSupplier` (L126), `send` (L132), `asSuperAdmin` (L132), `request.patch · request.patch("<fixture text>")` (L133), `getTime` (L146), `getTime` (L146)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L125), `asSuperAdmin( request.patch("<fixture text>") ) .send({ contactPerson: "<fixture text>", notes: "<fixture text>", status: SUPPLIER_STATUS.ACTIVE, }) .expect(200)` (L132), `expect(updated.body.data._id).toBe(originalId)` (L142), `expect(updated.body.data._id)` (L142), `expect(updated.body.data.contactPerson).toBe("<fixture text>")` (L143), `expect(updated.body.data.contactPerson)` (L143), `expect(updated.body.data.notes).toBe("<fixture text>")` (L144), `expect(updated.body.data.notes)` (L144), `expect(updated.body.data.status).toBe(SUPPLIER_STATUS.PENDING)` (L145), `expect(updated.body.data.status)` (L145), `expect(new Date(updated.body.data.createdAt).getTime()).toBe(new Date(originalCreatedAt).getTime())` (L146), `expect(new Date(updated.body.data.createdAt).getTime())` (L146)

#### approves, activates, and deactivates suppliers with valid transitions

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:149](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L149) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L150), `asSuperAdmin` (L150), `request.post · request.post("<fixture text>")` (L150), `validSupplier` (L151), `send` (L155), `asSuperAdmin` (L155), `request.patch · request.patch("<fixture text>")` (L155), `send` (L160), `asSuperAdmin` (L160), `request.patch · request.patch("<fixture text>")` (L160), `send` (L165), `asSuperAdmin` (L165), `request.patch · request.patch("<fixture text>")` (L165), `send` (L170), `asSuperAdmin` (L170), `request.patch · request.patch("<fixture text>")` (L170)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L150), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.APPROVED }) .expect(200)` (L155), `expect(approved.body.data.status).toBe(SUPPLIER_STATUS.APPROVED)` (L158), `expect(approved.body.data.status)` (L158), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.ACTIVE }) .expect(200)` (L160), `expect(activated.body.data.status).toBe(SUPPLIER_STATUS.ACTIVE)` (L163), `expect(activated.body.data.status)` (L163), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.INACTIVE }) .expect(200)` (L165), `expect(deactivated.body.data.status).toBe(SUPPLIER_STATUS.INACTIVE)` (L168), `expect(deactivated.body.data.status)` (L168), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.ACTIVE }) .expect(200)` (L170), `expect(reactivated.body.data.status).toBe(SUPPLIER_STATUS.ACTIVE)` (L173), `expect(reactivated.body.data.status)` (L173)

#### rejects invalid status transitions

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:176](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L176) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L177), `asSuperAdmin` (L177), `request.post · request.post("<fixture text>")` (L177), `validSupplier` (L178), `send` (L182), `asSuperAdmin` (L182), `request.patch · request.patch("<fixture text>")` (L182)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L177), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.ACTIVE }) .expect(400)` (L182), `expect(response.body.success).toBe(false)` (L186), `expect(response.body.success)` (L186), `expect(response.body.message).toMatch("<fixture text>")` (L187), `expect(response.body.message)` (L187)

#### rejects invalid supplier data

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:190](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L190) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L191), `asSuperAdmin` (L191), `request.post · request.post("<fixture text>")` (L191), `validSupplier` (L192), `send` (L195), `asSuperAdmin` (L195), `request.post · request.post("<fixture text>")` (L195), `validSupplier` (L196), `send` (L199), `asSuperAdmin` (L199), `request.post · request.post("<fixture text>")` (L199), `validSupplier` (L200), `send` (L203), `asSuperAdmin` (L203), `request.post · request.post("<fixture text>")` (L203), `validSupplier` (L204), `send` (L207), `asSuperAdmin` (L207), `request.post · request.post("<fixture text>")` (L207), `validSupplier` (L208), `asSuperAdmin` (L211), `request.get · request.get("<fixture text>")` (L211), `send` (L213), `asSuperAdmin` (L213), `request.patch · request.patch("<fixture text>")` (L213)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>" })) .expect(400)` (L191), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ companyName: "<fixture text>" })) .expect(400)` (L195), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ phone: "<fixture text>" })) .expect(400)` (L199), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ email: "<fixture text>" })) .expect(400)` (L203), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ gstNumber: "<fixture text>" })) .expect(400)` (L207), `asSuperAdmin(request.get("<fixture text>")).expect(400)` (L211), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: "<fixture text>" }) .expect(400)` (L213)

#### rejects duplicate supplier name, company, email, and GST

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:218](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L218) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L219), `asSuperAdmin` (L219), `request.post · request.post("<fixture text>")` (L219), `validSupplier` (L220), `send` (L223), `asSuperAdmin` (L223), `request.post · request.post("<fixture text>")` (L223), `validSupplier` (L224), `send` (L232), `asSuperAdmin` (L232), `request.post · request.post("<fixture text>")` (L232), `validSupplier` (L233), `send` (L241), `asSuperAdmin` (L241), `request.post · request.post("<fixture text>")` (L241), `validSupplier` (L242), `send` (L250), `asSuperAdmin` (L250), `request.post · request.post("<fixture text>")` (L250), `validSupplier` (L251)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L219), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ companyName: "<fixture text>", email: "<fixture text>", gstNumber: "<fixture text>", })) .expect(400)` (L223), `expect(duplicateName.body.message).toMatch("<fixture text>")` (L230), `expect(duplicateName.body.message)` (L230), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", email: "<fixture text>", gstNumber: "<fixture text>", })) .expect(400)` (L232), `expect(duplicateCompany.body.message).toMatch("<fixture text>")` (L239), `expect(duplicateCompany.body.message)` (L239), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", gstNumber: "<fixture text>", })) .expect(400)` (L241), `expect(duplicateEmail.body.message).toMatch("<fixture text>")` (L248), `expect(duplicateEmail.body.message)` (L248), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", })) .expect(400)` (L250), `expect(duplicateGst.body.message).toMatch("<fixture text>")` (L257), `expect(duplicateGst.body.message)` (L257)

#### allows two suppliers to share a phone number

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:260](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L260) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L261), `asSuperAdmin` (L261), `request.post · request.post("<fixture text>")` (L261), `validSupplier` (L262), `send` (L265), `asSuperAdmin` (L265), `request.post · request.post("<fixture text>")` (L265), `validSupplier` (L266)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L261), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", gstNumber: "<fixture text>", phone: "<fixture text>", })) .expect(201)` (L265)

#### writes audit events for create, edit, approve, activate, and deactivate

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:276](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L276) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L277), `asSuperAdmin` (L277), `request.post · request.post("<fixture text>")` (L277), `validSupplier` (L278), `send` (L282), `asSuperAdmin` (L282), `request.patch · request.patch("<fixture text>")` (L282), `send` (L285), `asSuperAdmin` (L285), `request.patch · request.patch("<fixture text>")` (L285), `send` (L288), `asSuperAdmin` (L288), `request.patch · request.patch("<fixture text>")` (L288), `send` (L291), `asSuperAdmin` (L291), `request.patch · request.patch("<fixture text>")` (L291), `map` (L295), `Audit.find · Audit.find({ entity: "<fixture text>" })` (L295)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier()) .expect(201)` (L277), `asSuperAdmin(request.patch("<fixture text>")) .send({ notes: "<fixture text>" }) .expect(200)` (L282), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.APPROVED }) .expect(200)` (L285), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.ACTIVE }) .expect(200)` (L288), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.INACTIVE }) .expect(200)` (L291), `expect(actions).toEqual(expect.arrayContaining([ "<fixture text>", "<fixture text>", "<fixture text>", "<fixture text>", "<fixture text>", ]))` (L296), `expect(actions)` (L296), `expect.arrayContaining([ "<fixture text>", "<fixture text>", "<fixture text>", "<fixture text>", "<fixture text>", ])` (L296)

#### does not grant Supplier any existing Admin/Vendor/Delivery permissions

- **Declaration** [tests/integration/supplier.superAdmin.integration.test.js:305](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js#L305) `Super Admin Supplier onboarding - Phase 1.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `hasPermission` (L306), `hasPermission` (L307), `hasPermission` (L308), `hasPermission` (L309), `hasPermission` (L310), `hasPermission` (L311), `hasPermission` (L312)
- **Expected assertions** `expect(hasPermission(ROLES.SUPPLIER, PERMISSIONS.USERS_UPDATE)).toBe(false)` (L306), `expect(hasPermission(ROLES.SUPPLIER, PERMISSIONS.USERS_UPDATE))` (L306), `expect(hasPermission(ROLES.SUPPLIER, PERMISSIONS.PRODUCTS_CREATE)).toBe(false)` (L307), `expect(hasPermission(ROLES.SUPPLIER, PERMISSIONS.PRODUCTS_CREATE))` (L307), `expect(hasPermission(ROLES.SUPPLIER, PERMISSIONS.ORDERS_APPROVE)).toBe(false)` (L308), `expect(hasPermission(ROLES.SUPPLIER, PERMISSIONS.ORDERS_APPROVE))` (L308), `expect(hasPermission(ROLES.SUPPLIER, PERMISSIONS.DELIVERIES_UPDATE)).toBe(false)` (L309), `expect(hasPermission(ROLES.SUPPLIER, PERMISSIONS.DELIVERIES_UPDATE))` (L309), `expect(hasPermission(ROLES.ADMIN, PERMISSIONS.PRODUCTS_CREATE)).toBe(true)` (L310), `expect(hasPermission(ROLES.ADMIN, PERMISSIONS.PRODUCTS_CREATE))` (L310), `expect(hasPermission(ROLES.VENDOR, PERMISSIONS.PRODUCTS_CREATE)).toBe(true)` (L311), `expect(hasPermission(ROLES.VENDOR, PERMISSIONS.PRODUCTS_CREATE))` (L311), `expect(hasPermission(ROLES.DELIVERY_PARTNER, PERMISSIONS.DELIVERIES_UPDATE)).toBe(true)` (L312), `expect(hasPermission(ROLES.DELIVERY_PARTNER, PERMISSIONS.DELIVERIES_UPDATE))` (L312)

### tests/integration/supplierCatalog.superAdmin.integration.test.js

- **Source** [tests/integration/supplierCatalog.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedActiveUser`, `seedCategory`, `seedProduct`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/supplierProductStatus.js](Production/b2b-backend/src/constants/supplierProductStatus.js) (`SUPPLIER_PRODUCT_STATUS`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`)
- **Suite and modifiers** `Super Admin supplier catalog overview - Phase 4.1 · describe` (L34)
- **Setup, teardown and mocks** `beforeEach` (L46), `afterEach` (L111)
- **Current file outcome** passed · 14 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### returns supplier catalog summary on list and detail

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:117](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L117) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L118), `request.get · request.get("<fixture text>")` (L118), `list.body.data.suppliers.find · list.body.data.suppliers.find((row) => row._id === supplierId)` (L119), `asSuperAdmin` (L127), `request.get · request.get("<fixture text>")` (L127), `detail.body.data.categories.every` (L135), `String` (L135), `String` (L135)
- **Expected assertions** `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L118), `expect(supplier.catalogSummary).toEqual(expect.objectContaining({ productCount: 3, categoryCount: 2, pricesConfigured: 1, pricesNotSet: 2, }))` (L120), `expect(supplier.catalogSummary)` (L120), `expect.objectContaining({ productCount: 3, categoryCount: 2, pricesConfigured: 1, pricesNotSet: 2, })` (L120), `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L127), `expect(detail.body.data.catalogSummary).toEqual(expect.objectContaining({ productCount: 3, pricesConfigured: 1, pricesNotSet: 2, categoryCount: 2, }))` (L128), `expect(detail.body.data.catalogSummary)` (L128), `expect.objectContaining({ productCount: 3, pricesConfigured: 1, pricesNotSet: 2, categoryCount: 2, })` (L128), `expect(detail.body.data.categories).toHaveLength(2)` (L134), `expect(detail.body.data.categories)` (L134), `expect(detail.body.data.categories.every((row) => String(row.supplierCategoryId) !== String(row.categoryId))).toBe(true)` (L135), `expect(detail.body.data.categories.every((row) => String(row.supplierCategoryId) !== String(row.categoryId)))` (L135), `expect(detail.body.data.categories).toEqual(expect.arrayContaining([ expect.objectContaining({ name: "<fixture text>", productCount: 2 }), expect.objectContaining({ name: "<fixture text>", productCount: 1 }), ]))` (L136), `expect(detail.body.data.categories)` (L136), `expect.arrayContaining([ expect.objectContaining({ name: "<fixture text>", productCount: 2 }), expect.objectContaining({ name: "<fixture text>", productCount: 1 }), ])` (L136), `expect.objectContaining({ name: "<fixture text>", productCount: 2 })` (L137), `expect.objectContaining({ name: "<fixture text>", productCount: 1 })` (L138)

#### handles empty supplier summary counts

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:142](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L142) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L143), `asSuperAdmin` (L143), `request.post · request.post("<fixture text>")` (L143), `validSupplier` (L144), `asSuperAdmin` (L153), `request.get · request.get("<fixture text>")` (L154)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", phone: "<fixture text>", gstNumber: undefined, })) .expect(201)` (L143), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L153), `expect(detail.body.data.catalogSummary).toEqual({ productCount: 0, activeProductCount: 0, categoryCount: 0, activeCategoryCount: 0, pricesConfigured: 0, pricesNotSet: 0, })` (L157), `expect(detail.body.data.catalogSummary)` (L157), `expect(detail.body.data.categories).toEqual([])` (L165), `expect(detail.body.data.categories)` (L165)

#### lists supplier products with supplier price, MOQ, and unset price as null

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:168](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L168) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L169), `request.get · request.get("<fixture text>")` (L170), `response.body.data.mappings.find · response.body.data.mappings.find((row) => row.product.name === "<fixture text>")` (L174), `response.body.data.mappings.find · response.body.data.mappings.find((row) => row.product.name === "<fixture text>")` (L175)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L169), `expect(response.body.data.total).toBe(3)` (L173), `expect(response.body.data.total)` (L173), `expect(sunflower.currentSupplierPrice).toBeNull()` (L176), `expect(sunflower.currentSupplierPrice)` (L176), `expect(groundnut.currentSupplierPrice).toBe(120)` (L177), `expect(groundnut.currentSupplierPrice)` (L177), `expect(groundnut.minimumOrderQuantity).toBe(30)` (L178), `expect(groundnut.minimumOrderQuantity)` (L178), `expect(sunflower.product.category.name).toBe("<fixture text>")` (L179), `expect(sunflower.product.category.name)` (L179)

#### filters supplier products by search, category, status, and price status

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:182](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L182) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L183), `request.get · request.get("<fixture text>")` (L184), `asSuperAdmin` (L189), `request.get · request.get("<fixture text>")` (L190), `asSuperAdmin` (L195), `request.get · request.get("<fixture text>")` (L196), `asSuperAdmin` (L200), `request.get · request.get("<fixture text>")` (L201)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L183), `expect(search.body.data.total).toBe(1)` (L186), `expect(search.body.data.total)` (L186), `expect(search.body.data.mappings[0].product.name).toBe("<fixture text>")` (L187), `expect(search.body.data.mappings[0].product.name)` (L187), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L189), `expect(category.body.data.total).toBe(1)` (L192), `expect(category.body.data.total)` (L192), `expect(category.body.data.mappings[0].product.name).toBe("<fixture text>")` (L193), `expect(category.body.data.mappings[0].product.name)` (L193), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L195), `expect(priced.body.data.total).toBe(1)` (L198), `expect(priced.body.data.total)` (L198), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L200), `expect(unpriced.body.data.total).toBe(2)` (L203), `expect(unpriced.body.data.total)` (L203)

#### lists supplier categories derived from mapped products

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:206](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L206) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L207), `request.get · request.get("<fixture text>")` (L208), `response.body.data.categories.find · response.body.data.categories.find((row) => row.name === "<fixture text>")` (L212), `response.body.data.categories.find · response.body.data.categories.find((row) => row.name === "<fixture text>")` (L213)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L207), `expect(response.body.data.total).toBe(2)` (L211), `expect(response.body.data.total)` (L211), `expect(cooking).toBeTruthy()` (L214), `expect(cooking)` (L214), `expect(edible).toBeTruthy()` (L215), `expect(edible)` (L215), `expect(cooking.productCount).toBe(2)` (L216), `expect(cooking.productCount)` (L216), `expect(edible.productCount).toBe(1)` (L217), `expect(edible.productCount)` (L217)

#### lists products for one supplier and category with supplier fields and pagination

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:220](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L220) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L221), `request.get · request.get("<fixture text>")` (L222)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L221), `expect(response.body.data.supplier.supplierName).toBe("<fixture text>")` (L225), `expect(response.body.data.supplier.supplierName)` (L225), `expect(response.body.data.category.name).toBe("<fixture text>")` (L226), `expect(response.body.data.category.name)` (L226), `expect(response.body.data.total).toBe(2)` (L227), `expect(response.body.data.total)` (L227), `expect(response.body.data.products).toHaveLength(1)` (L228), `expect(response.body.data.products)` (L228), `expect(response.body.data.pages).toBe(2)` (L229), `expect(response.body.data.pages)` (L229), `expect(response.body.data.products[0]).toEqual(expect.objectContaining({ minimumOrderQuantity: expect.any(Number), availabilityStatus: SUPPLIER_PRODUCT_STATUS.ACTIVE, }))` (L230), `expect(response.body.data.products[0])` (L230), `expect.objectContaining({ minimumOrderQuantity: expect.any(Number), availabilityStatus: SUPPLIER_PRODUCT_STATUS.ACTIVE, })` (L230), `expect.any(Number)` (L231), `expect(response.body.data.products[0].product.category.name).toBe("<fixture text>")` (L234), `expect(response.body.data.products[0].product.category.name)` (L234)

#### keeps category product search, status, supplier, and category scoped

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:237](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L237) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L238), `request.get · request.get("<fixture text>")` (L239), `asSuperAdmin` (L244), `request.get · request.get("<fixture text>")` (L245), `asSuperAdmin` (L251), `send` (L252), `request.patch · request.patch("<fixture text>")` (L252), `asSuperAdmin` (L255), `request.get · request.get("<fixture text>")` (L256), `activeOnly.body.data.products.every` (L258), `send` (L260), `asSuperAdmin` (L260), `request.post · request.post("<fixture text>")` (L260), `validSupplier` (L261), `send` (L263), `asSuperAdmin` (L263), `request.patch · request.patch("<fixture text>")` (L263), `send` (L264), `asSuperAdmin` (L264), `request.patch · request.patch("<fixture text>")` (L264), `send` (L265), `asSuperAdmin` (L265), `request.post · request.post("<fixture text>")` (L265), `categoryA._id.toString` (L265), `asSuperAdmin` (L266), `request.get · request.get("<fixture text>")` (L266)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L238), `expect(search.body.data.total).toBe(1)` (L241), `expect(search.body.data.total)` (L241), `expect(search.body.data.products[0].product.name).toBe("<fixture text>")` (L242), `expect(search.body.data.products[0].product.name)` (L242), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L244), `expect(otherCategory.body.data.products).toHaveLength(1)` (L247), `expect(otherCategory.body.data.products)` (L247), `expect(otherCategory.body.data.products[0].product.name).toBe("<fixture text>")` (L248), `expect(otherCategory.body.data.products[0].product.name)` (L248), `asSuperAdmin( request.patch("<fixture text>") .send({ status: SUPPLIER_PRODUCT_STATUS.INACTIVE }) ).expect(200)` (L251), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L255), `expect(activeOnly.body.data.products.every((row) => row.availabilityStatus === "<fixture text>")).toBe(true)` (L258), `expect(activeOnly.body.data.products.every((row) => row.availabilityStatus === "<fixture text>"))` (L258), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", phone: "<fixture text>", gstNumber: undefined })) .expect(201)` (L260), `asSuperAdmin(request.patch("<fixture text>")).send({ status: SUPPLIER_STATUS.APPROVED }).expect(200)` (L263), `asSuperAdmin(request.patch("<fixture text>")).send({ status: SUPPLIER_STATUS.ACTIVE }).expect(200)` (L264), `asSuperAdmin(request.post("<fixture text>")).send({ categoryId: categoryA._id.toString() }).expect(201)` (L265), `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L266), `expect(scoped.body.data.products).toEqual([])` (L267), `expect(scoped.body.data.products)` (L267)

#### requires valid supplier, category, relationship, and Super Admin authorization

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:270](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L270) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedCategory` (L271), `asSuperAdmin` (L272), `request.get · request.get("<fixture text>")` (L272), `asSuperAdmin` (L273), `request.get · request.get("<fixture text>")` (L273), `asSuperAdmin` (L274), `request.get · request.get("<fixture text>")` (L274), `asSuperAdmin` (L275), `request.get · request.get("<fixture text>")` (L275), `asSuperAdmin` (L276), `request.get · request.get("<fixture text>")` (L276), `set` (L277), `request.get · request.get("<fixture text>")` (L277), `sessionHeaders` (L277), `set` (L278), `request.get · request.get("<fixture text>")` (L278), `sessionHeaders` (L278), `set` (L279), `request.get · request.get("<fixture text>")` (L279), `sessionHeaders` (L279), `seedActiveUser` (L280), `set` (L281), `request.get · request.get("<fixture text>")` (L281), `sessionHeaders` (L281), `request.get · request.get("<fixture text>")` (L282)
- **Expected assertions** `asSuperAdmin(request.get("<fixture text>")).expect(404)` (L272), `asSuperAdmin(request.get("<fixture text>")).expect(400)` (L273), `asSuperAdmin(request.get("<fixture text>")).expect(400)` (L274), `asSuperAdmin(request.get("<fixture text>")).expect(404)` (L275), `asSuperAdmin(request.get("<fixture text>")).expect(404)` (L276), `request.get("<fixture text>").set(sessionHeaders(admin)).expect(403)` (L277), `request.get("<fixture text>").set(sessionHeaders(vendor)).expect(403)` (L278), `request.get("<fixture text>").set(sessionHeaders(delivery)).expect(403)` (L279), `request.get("<fixture text>").set(sessionHeaders(supplierUser)).expect(403)` (L281), `request.get("<fixture text>").expect(401)` (L282)

#### creates, updates, and safely deactivates a category-scoped supplier product only

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:285](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L285) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedProduct` (L286), `lean` (L287), `Product.findById · Product.findById(newProduct._id)` (L287), `send` (L289), `asSuperAdmin` (L289), `request.post · request.post("<fixture text>")` (L290), `newProduct._id.toString` (L292), `send` (L306), `asSuperAdmin` (L306), `request.patch · request.patch("<fixture text>")` (L307), `asSuperAdmin` (L312), `request.delete · request.delete("<fixture text>")` (L313), `Product.findById · Product.findById(newProduct._id)` (L316), `lean` (L317), `Product.findById · Product.findById(newProduct._id)` (L317)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ).send({ productId: newProduct._id.toString(), minimumOrderQuantity: 24, supplierPrice: 210.5, availabilityStatus: "<fixture text>", notes: "<fixture text>", }).expect(201)` (L289), `expect(created.body.data).toEqual(expect.objectContaining({ minimumOrderQuantity: 24, currentSupplierPrice: 210.5, availabilityStatus: "<fixture text>", }))` (L299), `expect(created.body.data)` (L299), `expect.objectContaining({ minimumOrderQuantity: 24, currentSupplierPrice: 210.5, availabilityStatus: "<fixture text>", })` (L299), `asSuperAdmin( request.patch("<fixture text>") ).send({ minimumOrderQuantity: 30, notes: "<fixture text>" }).expect(200)` (L306), `expect(updated.body.data.minimumOrderQuantity).toBe(30)` (L309), `expect(updated.body.data.minimumOrderQuantity)` (L309), `expect(updated.body.data.notes).toBe("<fixture text>")` (L310), `expect(updated.body.data.notes)` (L310), `asSuperAdmin( request.delete("<fixture text>") ).expect(200)` (L312), `expect(removed.body.data.availabilityStatus).toBe("<fixture text>")` (L315), `expect(removed.body.data.availabilityStatus)` (L315), `expect(await Product.findById(newProduct._id)).toBeTruthy()` (L316), `expect(await Product.findById(newProduct._id))` (L316), `expect(productAfter.price).toBe(productBefore.price)` (L318), `expect(productAfter.price)` (L318), `expect(productAfter.name).toBe(productBefore.name)` (L319), `expect(productAfter.name)` (L319)

#### enforces scoped mutation validation, duplicate integrity, and Super Admin-only access

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:322](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L322) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedProduct` (L323), `candidate._id.toString` (L325), `send` (L327), `set` (L327), `request.post · request.post(endpoint)` (L327), `sessionHeaders` (L327), `send` (L328), `set` (L328), `request.post · request.post(endpoint)` (L328), `sessionHeaders` (L328), `send` (L329), `set` (L329), `request.post · request.post(endpoint)` (L329), `sessionHeaders` (L329), `seedActiveUser` (L330), `send` (L331), `set` (L331), `request.post · request.post(endpoint)` (L331), `sessionHeaders` (L331), `send` (L332), `request.post · request.post(endpoint)` (L332), `send` (L334), `asSuperAdmin` (L334), `request.post · request.post(endpoint)` (L334), `send` (L335), `asSuperAdmin` (L335), `request.post · request.post(endpoint)` (L335) · 12 additional source occurrences
- **Expected assertions** `request.post(endpoint).set(sessionHeaders(admin)).send(payload).expect(403)` (L327), `request.post(endpoint).set(sessionHeaders(vendor)).send(payload).expect(403)` (L328), `request.post(endpoint).set(sessionHeaders(delivery)).send(payload).expect(403)` (L329), `request.post(endpoint).set(sessionHeaders(supplierUser)).send(payload).expect(403)` (L331), `request.post(endpoint).send(payload).expect(401)` (L332), `asSuperAdmin(request.post(endpoint)).send(payload).expect(201)` (L334), `asSuperAdmin(request.post(endpoint)).send(payload).expect(400)` (L335), `expect(duplicate.body.message).toMatch("<fixture text>")` (L336), `expect(duplicate.body.message)` (L336), `asSuperAdmin(request.post(endpoint)) .send({ productId: wrongCategoryProduct._id.toString(), minimumOrderQuantity: 1 }) .expect(400)` (L339), `asSuperAdmin(request.post(endpoint)) .send({ productId: "<fixture text>", minimumOrderQuantity: 1 }) .expect(400)` (L342), `asSuperAdmin(request.post(endpoint)) .send({ productId: new Product()._id.toString(), minimumOrderQuantity: 1 }) .expect(404)` (L345)

#### scopes supplier products to the requested supplier only

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:350](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L350) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L351), `asSuperAdmin` (L351), `request.post · request.post("<fixture text>")` (L351), `validSupplier` (L352), `asSuperAdmin` (L361), `request.get · request.get("<fixture text>")` (L362)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", phone: "<fixture text>", gstNumber: undefined, })) .expect(201)` (L351), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L361), `expect(response.body.data.total).toBe(0)` (L364), `expect(response.body.data.total)` (L364)

#### respects inactive mapping semantics in status filter

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:367](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L367) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L368), `request.get · request.get("<fixture text>")` (L369), `asSuperAdmin` (L373), `send` (L374), `request.patch · request.patch("<fixture text>")` (L374), `asSuperAdmin` (L378), `request.get · request.get("<fixture text>")` (L379)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L368), `asSuperAdmin( request.patch("<fixture text>") .send({ status: SUPPLIER_PRODUCT_STATUS.INACTIVE }) ).expect(200)` (L373), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L378), `expect(activeOnly.body.data.total).toBe(2)` (L381), `expect(activeOnly.body.data.total)` (L381)

#### denies Admin, Vendor, Delivery Partner, and unauthenticated access

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:384](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L384) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L385), `request.get · request .get("<fixture text>")` (L385), `sessionHeaders` (L387), `set` (L389), `request.get · request .get("<fixture text>")` (L389), `sessionHeaders` (L391), `set` (L393), `request.get · request .get("<fixture text>")` (L393), `sessionHeaders` (L395), `request.get · request .get("<fixture text>")` (L397)
- **Expected assertions** `request .get("<fixture text>") .set(sessionHeaders(admin)) .expect(403)` (L385), `request .get("<fixture text>") .set(sessionHeaders(vendor)) .expect(403)` (L389), `request .get("<fixture text>") .set(sessionHeaders(delivery)) .expect(403)` (L393), `request .get("<fixture text>") .expect(401)` (L397)

#### does not modify Product, Category, SupplierProduct pricing, orders, or cart data during reads

- **Declaration** [tests/integration/supplierCatalog.superAdmin.integration.test.js:402](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js#L402) `Super Admin supplier catalog overview - Phase 4.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `lean` (L403), `Product.findById · Product.findById(productA._id)` (L403), `lean` (L404), `SupplierProduct.findOne · SupplierProduct.findOne({ supplierId, productId: productA._id })` (L404), `asSuperAdmin` (L406), `request.get · request.get("<fixture text>")` (L406), `asSuperAdmin` (L407), `request.get · request.get("<fixture text>")` (L407), `asSuperAdmin` (L408), `request.get · request.get("<fixture text>")` (L408), `asSuperAdmin` (L409), `request.get · request.get("<fixture text>")` (L409), `lean` (L411), `Product.findById · Product.findById(productA._id)` (L411), `lean` (L412), `SupplierProduct.findOne · SupplierProduct.findOne({ supplierId, productId: productA._id })` (L412)
- **Expected assertions** `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L406), `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L407), `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L408), `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L409), `expect(productAfter).toEqual(productBefore)` (L414), `expect(productAfter)` (L414), `expect(mappingAfter.currentSupplierPrice).toEqual(mappingBefore.currentSupplierPrice)` (L415), `expect(mappingAfter.currentSupplierPrice)` (L415), `expect(mappingAfter.minimumOrderQuantity).toEqual(mappingBefore.minimumOrderQuantity)` (L416), `expect(mappingAfter.minimumOrderQuantity)` (L416)

### tests/integration/supplierCategory.superAdmin.integration.test.js

- **Source** [tests/integration/supplierCategory.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/audit/audit.model.js](Production/b2b-backend/src/modules/audit/audit.model.js) (`default as Audit`), [src/modules/category/category.model.js](Production/b2b-backend/src/modules/category/category.model.js) (`default as Category`), [src/modules/supplier/supplierCategory.model.js](Production/b2b-backend/src/modules/supplier/supplierCategory.model.js) (`default as SupplierCategory`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedCategory`, `seedProduct`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/supplierCategoryStatus.js](Production/b2b-backend/src/constants/supplierCategoryStatus.js) (`SUPPLIER_CATEGORY_STATUS`)
- **Suite and modifiers** `Super Admin supplier category management - Phase 4.2 · describe` (L33)
- **Setup, teardown and mocks** `beforeEach` (L43), `afterEach` (L73)
- **Current file outcome** passed · 9 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### allows Super Admin to associate an existing global category with a supplier

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:79](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L79) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L80), `asSuperAdmin` (L80), `request.post · request.post("<fixture text>")` (L81), `categoryA._id.toString` (L83), `categoryA._id.toString` (L87), `SupplierCategory.findOne · SupplierCategory.findOne({ supplierId, categoryId: categoryA._id })` (L91)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(201)` (L80), `expect(response.body.success).toBe(true)` (L86), `expect(response.body.success)` (L86), `expect(response.body.data.categoryId).toBe(categoryA._id.toString())` (L87), `expect(response.body.data.categoryId)` (L87), `expect(response.body.data.name).toBe("<fixture text>")` (L88), `expect(response.body.data.name)` (L88), `expect(response.body.data.status).toBe(SUPPLIER_CATEGORY_STATUS.ACTIVE)` (L89), `expect(response.body.data.status)` (L89), `expect(stored).toBeTruthy()` (L92), `expect(stored)` (L92)

#### prevents duplicate supplier-category associations

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:95](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L95) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L96), `asSuperAdmin` (L96), `request.post · request.post("<fixture text>")` (L97), `categoryA._id.toString` (L99), `send` (L102), `asSuperAdmin` (L102), `request.post · request.post("<fixture text>")` (L103), `categoryA._id.toString` (L105)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(201)` (L96), `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(409)` (L102), `expect(duplicate.body.message).toMatch("<fixture text>")` (L108), `expect(duplicate.body.message)` (L108)

#### lists explicit supplier categories with product counts and updates supplier summary

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:111](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L111) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L112), `asSuperAdmin` (L112), `request.post · request.post("<fixture text>")` (L112), `productA._id.toString` (L113), `send` (L116), `asSuperAdmin` (L116), `request.post · request.post("<fixture text>")` (L117), `categoryA._id.toString` (L119), `send` (L121), `asSuperAdmin` (L121), `request.post · request.post("<fixture text>")` (L122), `categoryB._id.toString` (L124), `asSuperAdmin` (L127), `request.get · request.get("<fixture text>")` (L128), `list.body.data.categories.find · list.body.data.categories.find((row) => row.name === "<fixture text>")` (L132), `asSuperAdmin` (L135), `request.get · request.get("<fixture text>")` (L136)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send({ productId: productA._id.toString(), minimumOrderQuantity: 50 }) .expect(201)` (L112), `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(201)` (L116), `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryB._id.toString() }) .expect(201)` (L121), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L127), `expect(list.body.data.total).toBe(2)` (L131), `expect(list.body.data.total)` (L131), `expect(cooking.productCount).toBe(1)` (L133), `expect(cooking.productCount)` (L133), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L135), `expect(detail.body.data.catalogSummary.categoryCount).toBe(2)` (L138), `expect(detail.body.data.catalogSummary.categoryCount)` (L138)

#### allows the same global category to be associated with different suppliers

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:141](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L141) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L142), `asSuperAdmin` (L142), `request.post · request.post("<fixture text>")` (L142), `validSupplier` (L143), `send` (L152), `asSuperAdmin` (L152), `request.patch · request.patch("<fixture text>")` (L153), `send` (L157), `asSuperAdmin` (L157), `request.patch · request.patch("<fixture text>")` (L158), `send` (L163), `asSuperAdmin` (L163), `request.post · request.post("<fixture text>")` (L164), `categoryA._id.toString` (L166), `send` (L169), `asSuperAdmin` (L169), `request.post · request.post("<fixture text>")` (L170), `categoryA._id.toString` (L172), `SupplierCategory.countDocuments · SupplierCategory.countDocuments({ categoryId: categoryA._id })` (L175)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", phone: "<fixture text>", gstNumber: undefined, })) .expect(201)` (L142), `asSuperAdmin( request.patch("<fixture text>") ) .send({ status: SUPPLIER_STATUS.APPROVED }) .expect(200)` (L152), `asSuperAdmin( request.patch("<fixture text>") ) .send({ status: SUPPLIER_STATUS.ACTIVE }) .expect(200)` (L157), `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(201)` (L163), `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(201)` (L169), `expect(await SupplierCategory.countDocuments({ categoryId: categoryA._id })).toBe(2)` (L175), `expect(await SupplierCategory.countDocuments({ categoryId: categoryA._id }))` (L175)

#### activates and deactivates supplier category associations

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:178](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L178) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L179), `asSuperAdmin` (L179), `request.post · request.post("<fixture text>")` (L180), `categoryA._id.toString` (L182), `send` (L187), `asSuperAdmin` (L187), `request.patch · request.patch("<fixture text>")` (L188), `asSuperAdmin` (L193), `request.get · request.get("<fixture text>")` (L194), `send` (L198), `asSuperAdmin` (L198), `request.patch · request.patch("<fixture text>")` (L199)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(201)` (L179), `asSuperAdmin( request.patch("<fixture text>") ) .send({ status: SUPPLIER_CATEGORY_STATUS.INACTIVE }) .expect(200)` (L187), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L193), `expect(inactiveList.body.data.total).toBe(1)` (L196), `expect(inactiveList.body.data.total)` (L196), `asSuperAdmin( request.patch("<fixture text>") ) .send({ status: SUPPLIER_CATEGORY_STATUS.ACTIVE }) .expect(200)` (L198)

#### blocks category association for inactive suppliers

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:205](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L205) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L206), `asSuperAdmin` (L206), `request.post · request.post("<fixture text>")` (L206), `validSupplier` (L207), `send` (L216), `asSuperAdmin` (L216), `request.post · request.post("<fixture text>")` (L217), `categoryA._id.toString` (L219)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", phone: "<fixture text>", gstNumber: undefined, })) .expect(201)` (L206), `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(400)` (L216)

#### denies Admin, Vendor, Delivery Partner, and unauthenticated access

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:223](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L223) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L224), `set` (L224), `request.post · request .post("<fixture text>")` (L224), `sessionHeaders` (L226), `categoryA._id.toString` (L227), `set` (L230), `request.get · request .get("<fixture text>")` (L230), `sessionHeaders` (L232), `set` (L235), `request.get · request .get("<fixture text>")` (L235), `sessionHeaders` (L237), `request.get · request .get("<fixture text>")` (L240)
- **Expected assertions** `request .post("<fixture text>") .set(sessionHeaders(admin)) .send({ categoryId: categoryA._id.toString() }) .expect(403)` (L224), `request .get("<fixture text>") .set(sessionHeaders(vendor)) .expect(403)` (L230), `request .get("<fixture text>") .set(sessionHeaders(delivery)) .expect(403)` (L235), `request .get("<fixture text>") .expect(401)` (L240)

#### does not modify global Category documents when managing supplier categories

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:245](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L245) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `lean` (L246), `Category.findById · Category.findById(categoryA._id)` (L246), `send` (L248), `asSuperAdmin` (L248), `request.post · request.post("<fixture text>")` (L249), `categoryA._id.toString` (L251), `asSuperAdmin` (L254), `request.get · request.get("<fixture text>")` (L255), `lean` (L258), `Category.findById · Category.findById(categoryA._id)` (L258)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(201)` (L248), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L254), `expect(categoryAfter).toEqual(categoryBefore)` (L259), `expect(categoryAfter)` (L259)

#### writes audit events for supplier category create and status changes

- **Declaration** [tests/integration/supplierCategory.superAdmin.integration.test.js:262](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js#L262) `Super Admin supplier category management - Phase 4.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L263), `asSuperAdmin` (L263), `request.post · request.post("<fixture text>")` (L264), `categoryA._id.toString` (L266), `send` (L269), `asSuperAdmin` (L269), `request.patch · request.patch("<fixture text>")` (L270), `sort` (L275), `Audit.find · Audit.find({ entity: "<fixture text>" })` (L275), `audits.some` (L276), `audits.some` (L277)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: categoryA._id.toString() }) .expect(201)` (L263), `asSuperAdmin( request.patch("<fixture text>") ) .send({ status: SUPPLIER_CATEGORY_STATUS.INACTIVE }) .expect(200)` (L269), `expect(audits.some((entry) => entry.action === "<fixture text>")).toBe(true)` (L276), `expect(audits.some((entry) => entry.action === "<fixture text>"))` (L276), `expect(audits.some((entry) => entry.action === "<fixture text>")).toBe(true)` (L277), `expect(audits.some((entry) => entry.action === "<fixture text>"))` (L277)

### tests/integration/supplierComparison.superAdmin.integration.test.js

- **Source** [tests/integration/supplierComparison.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `mongoose` (`default as mongoose`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedActiveUser`, `seedCategory`, `seedProduct`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/supplierProductStatus.js](Production/b2b-backend/src/constants/supplierProductStatus.js) (`SUPPLIER_PRODUCT_STATUS`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`)
- **Suite and modifiers** `Super Admin supplier comparison - Phase 2.2 · describe` (L34)
- **Setup, teardown and mocks** `beforeEach` (L41), `afterEach` (L52)
- **Current file outcome** passed · 10 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### allows Admin and Super Admin to use the shared product comparison while rejecting customer roles

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:95](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L95) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `set` (L96), `request.get · request.get("<fixture text>")` (L96), `sessionHeaders` (L96), `set` (L97), `request.get · request.get("<fixture text>")` (L97), `sessionHeaders` (L97), `seedActiveUser` (L98), `set` (L99), `request.get · request.get("<fixture text>")` (L99), `sessionHeaders` (L99)
- **Expected assertions** `request.get("<fixture text>").set(sessionHeaders(admin)).expect(200)` (L96), `request.get("<fixture text>").set(sessionHeaders(superAdmin)).expect(200)` (L97), `request.get("<fixture text>").set(sessionHeaders(customer)).expect(403)` (L99)

#### allows Super Admin to compare active priced suppliers and identifies the lowest price

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:102](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L102) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L103), `createActiveSupplier` (L104), `createActiveSupplier` (L111), `createMapping` (L119), `createMapping` (L120), `createMapping` (L121), `setPrice` (L122), `setPrice` (L123), `setPrice` (L124), `compare` (L126), `data.suppliers.map` (L135), `data.suppliers.every` (L144), `data.suppliers.every` (L145), `Product.findById · Product.findById(product._id)` (L147)
- **Expected assertions** `setPrice(abc, abcMap._id, 100).expect(200)` (L122), `setPrice(pqr, pqrMap._id, 105).expect(200)` (L123), `setPrice(xyz, xyzMap._id, 120).expect(200)` (L124), `compare(product._id).expect(200)` (L126), `expect(data.product.name).toBe("<fixture text>")` (L129), `expect(data.product.name)` (L129), `expect(data.product).not.toHaveProperty("<fixture text>")` (L130), `expect(data.product)` (L130), `expect(data.product).not.toHaveProperty("<fixture text>")` (L131), `expect(data.product)` (L131), `expect(data.lowestPrice).toBe(100)` (L132), `expect(data.lowestPrice)` (L132), `expect(data.emptyReason).toBeNull()` (L133), `expect(data.emptyReason)` (L133), `expect(data.suppliers).toHaveLength(3)` (L134), `expect(data.suppliers)` (L134), `expect(data.suppliers.map((row) => row.supplierName)).toEqual([ "<fixture text>", "<fixture text>", "<fixture text>", ])` (L135), `expect(data.suppliers.map((row) => row.supplierName))` (L135), `expect(data.suppliers[0].isLowestPrice).toBe(true)` (L140), `expect(data.suppliers[0].isLowestPrice)` (L140), `expect(data.suppliers[1].isLowestPrice).toBe(false)` (L141), `expect(data.suppliers[1].isLowestPrice)` (L141), `expect(data.suppliers[0].minimumOrderQuantity).toBe(50)` (L142), `expect(data.suppliers[0].minimumOrderQuantity)` (L142), `expect(data.suppliers[2].minimumOrderQuantity).toBe(20)` (L143), `expect(data.suppliers[2].minimumOrderQuantity)` (L143), `expect(data.suppliers.every((row) => row.isSelected === undefined)).toBe(true)` (L144), `expect(data.suppliers.every((row) => row.isSelected === undefined))` (L144), `expect(data.suppliers.every((row) => row.currentSupplierPrice !== 150)).toBe(true)` (L145), `expect(data.suppliers.every((row) => row.currentSupplierPrice !== 150))` (L145), `expect(storedProduct.price).toBe(150)` (L148), `expect(storedProduct.price)` (L148) · 2 additional source occurrences

#### marks equal lowest prices without choosing a winner

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:152](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L152) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L153), `createActiveSupplier` (L154), `createActiveSupplier` (L161), `createMapping` (L169), `createMapping` (L170), `createMapping` (L171), `setPrice` (L172), `setPrice` (L173), `setPrice` (L174), `compare` (L176), `map` (L178), `data.suppliers.filter` (L178), `data.suppliers.find · data.suppliers.find((row) => row.supplierName === "<fixture text>")` (L180)
- **Expected assertions** `setPrice(abc, abcMap._id, 100).expect(200)` (L172), `setPrice(pqr, pqrMap._id, 100).expect(200)` (L173), `setPrice(xyz, xyzMap._id, 120).expect(200)` (L174), `compare(product._id).expect(200)` (L176), `expect(data.lowestPrice).toBe(100)` (L177), `expect(data.lowestPrice)` (L177), `expect(lowest).toEqual(["<fixture text>", "<fixture text>"])` (L179), `expect(lowest)` (L179), `expect(data.suppliers.find((row) => row.supplierName === "<fixture text>").isLowestPrice).toBe(false)` (L180), `expect(data.suppliers.find((row) => row.supplierName === "<fixture text>").isLowestPrice)` (L180)

#### excludes inactive suppliers, inactive mappings, and does not rank missing prices as zero

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:183](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L183) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L184), `createActiveSupplier` (L185), `createActiveSupplier` (L192), `createActiveSupplier` (L199), `createMapping` (L207), `createMapping` (L208), `createMapping` (L209), `createMapping` (L210), `setPrice` (L212), `setPrice` (L213), `setPrice` (L214), `send` (L216), `asSuperAdmin` (L216), `request.patch · request.patch("<fixture text>")` (L216), `send` (L219), `asSuperAdmin` (L219), `request.patch · request.patch("<fixture text>")` (L220), `compare` (L225), `sort` (L226), `data.suppliers.map` (L226), `data.suppliers.find · data.suppliers.find((row) => row.supplierName === "<fixture text>")` (L228), `data.suppliers.every` (L231)
- **Expected assertions** `setPrice(active, activeMap._id, 100).expect(200)` (L212), `setPrice(inactiveSupplier, inactiveSupplierMap._id, 90).expect(200)` (L213), `setPrice(inactiveMappingSupplier, inactiveMapping._id, 80).expect(200)` (L214), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.INACTIVE }) .expect(200)` (L216), `asSuperAdmin( request.patch("<fixture text>") ) .send({ status: SUPPLIER_PRODUCT_STATUS.INACTIVE }) .expect(200)` (L219), `compare(product._id).expect(200)` (L225), `expect(data.suppliers.map((row) => row.supplierName).sort()).toEqual(["<fixture text>", "<fixture text>"])` (L226), `expect(data.suppliers.map((row) => row.supplierName).sort())` (L226), `expect(data.lowestPrice).toBe(100)` (L227), `expect(data.lowestPrice)` (L227), `expect(unpricedRow.currentSupplierPrice).toBeNull()` (L229), `expect(unpricedRow.currentSupplierPrice)` (L229), `expect(unpricedRow.isLowestPrice).toBe(false)` (L230), `expect(unpricedRow.isLowestPrice)` (L230), `expect(data.suppliers.every((row) => row.currentSupplierPrice !== 0)).toBe(true)` (L231), `expect(data.suppliers.every((row) => row.currentSupplierPrice !== 0))` (L231)

#### returns a no-mappings empty reason

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:234](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L234) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `compare` (L235)
- **Expected assertions** `compare(product._id).expect(200)` (L235), `expect(data.suppliers).toEqual([])` (L236), `expect(data.suppliers)` (L236), `expect(data.lowestPrice).toBeNull()` (L237), `expect(data.lowestPrice)` (L237), `expect(data.emptyReason).toBe("<fixture text>")` (L238), `expect(data.emptyReason)` (L238)

#### returns a no-active-suppliers empty reason

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:241](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L241) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L242), `createMapping` (L243), `setPrice` (L244), `send` (L245), `asSuperAdmin` (L245), `request.patch · request.patch("<fixture text>")` (L245), `compare` (L249)
- **Expected assertions** `setPrice(supplierId, mapping._id, 100).expect(200)` (L244), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.INACTIVE }) .expect(200)` (L245), `compare(product._id).expect(200)` (L249), `expect(data.suppliers).toEqual([])` (L250), `expect(data.suppliers)` (L250), `expect(data.lowestPrice).toBeNull()` (L251), `expect(data.lowestPrice)` (L251), `expect(data.emptyReason).toBe("<fixture text>")` (L252), `expect(data.emptyReason)` (L252)

#### returns a no-prices empty reason while listing unpriced active suppliers

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:255](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L255) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L256), `createMapping` (L257), `compare` (L259)
- **Expected assertions** `compare(product._id).expect(200)` (L259), `expect(data.emptyReason).toBe("<fixture text>")` (L260), `expect(data.emptyReason)` (L260), `expect(data.lowestPrice).toBeNull()` (L261), `expect(data.lowestPrice)` (L261), `expect(data.suppliers).toHaveLength(1)` (L262), `expect(data.suppliers)` (L262), `expect(data.suppliers[0].currentSupplierPrice).toBeNull()` (L263), `expect(data.suppliers[0].currentSupplierPrice)` (L263), `expect(data.suppliers[0].minimumOrderQuantity).toBe(40)` (L264), `expect(data.suppliers[0].minimumOrderQuantity)` (L264), `expect(data.suppliers[0].isLowestPrice).toBe(false)` (L265), `expect(data.suppliers[0].isLowestPrice)` (L265)

#### returns 404 for a missing product

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:268](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L268) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `toString` (L269), `compare` (L270)
- **Expected assertions** `compare(missingId).expect(404)` (L270), `expect(response.body.message).toMatch("<fixture text>")` (L271), `expect(response.body.message)` (L271)

#### denies Admin, Vendor, Delivery Partner, Supplier role, and unauthenticated access

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:274](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L274) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `seedActiveUser` (L276), `set` (L281), `request.get · request.get(path)` (L281), `sessionHeaders` (L281), `set` (L282), `request.get · request.get(path)` (L282), `sessionHeaders` (L282), `set` (L283), `request.get · request.get(path)` (L283), `sessionHeaders` (L283), `set` (L284), `request.get · request.get(path)` (L284), `sessionHeaders` (L284), `request.get · request.get(path)` (L285)
- **Expected assertions** `request.get(path).set(sessionHeaders(admin)).expect(403)` (L281), `request.get(path).set(sessionHeaders(vendor)).expect(403)` (L282), `request.get(path).set(sessionHeaders(delivery)).expect(403)` (L283), `request.get(path).set(sessionHeaders(supplierUser)).expect(403)` (L284), `request.get(path).expect(401)` (L285)

#### does not expose supplier comparison data on the public Product API

- **Declaration** [tests/integration/supplierComparison.superAdmin.integration.test.js:288](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js#L288) `Super Admin supplier comparison - Phase 2.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L289), `createMapping` (L290), `setPrice` (L291), `request.get · request.get("<fixture text>")` (L293)
- **Expected assertions** `setPrice(supplierId, mapping._id, 100).expect(200)` (L291), `request.get("<fixture text>").expect(200)` (L293), `expect(payload.price).toBe(150)` (L295), `expect(payload.price)` (L295), `expect(payload).not.toHaveProperty("<fixture text>")` (L296), `expect(payload)` (L296), `expect(payload).not.toHaveProperty("<fixture text>")` (L297), `expect(payload)` (L297), `expect(payload).not.toHaveProperty("<fixture text>")` (L298), `expect(payload)` (L298), `expect(payload).not.toHaveProperty("<fixture text>")` (L299), `expect(payload)` (L299)

### tests/integration/supplierProduct.superAdmin.integration.test.js

- **Source** [tests/integration/supplierProduct.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `mongoose` (`default as mongoose`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/audit/audit.model.js](Production/b2b-backend/src/modules/audit/audit.model.js) (`default as Audit`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedCategory`, `seedProduct`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/supplierProductStatus.js](Production/b2b-backend/src/constants/supplierProductStatus.js) (`SUPPLIER_PRODUCT_STATUS`)
- **Suite and modifiers** `Super Admin supplier-product mapping - Phase 1.2 · describe` (L33)
- **Setup, teardown and mocks** `beforeEach` (L40), `afterEach` (L51)
- **Current file outcome** passed · 13 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### allows Super Admin to create a supplier-product mapping

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:82](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L82) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L83), `send` (L84), `asSuperAdmin` (L84), `request.post · request.post("<fixture text>")` (L84), `mappingPayload` (L85), `Product.findById · Product.findById(product._id)` (L95)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(201)` (L84), `expect(response.body.success).toBe(true)` (L88), `expect(response.body.success)` (L88), `expect(response.body.data.minimumOrderQuantity).toBe(50)` (L89), `expect(response.body.data.minimumOrderQuantity)` (L89), `expect(response.body.data.availabilityStatus).toBe(SUPPLIER_PRODUCT_STATUS.ACTIVE)` (L90), `expect(response.body.data.availabilityStatus)` (L90), `expect(response.body.data.product.name).toBe("<fixture text>")` (L91), `expect(response.body.data.product.name)` (L91), `expect(response.body.data.product).not.toHaveProperty("<fixture text>")` (L92), `expect(response.body.data.product)` (L92), `expect(storedProduct.moq).toBe(1)` (L96), `expect(storedProduct.moq)` (L96), `expect(storedProduct.price).toBe(1000)` (L97), `expect(storedProduct.price)` (L97)

#### denies Admin, Vendor, Delivery Partner, and unauthenticated mapping create

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:100](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L100) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L101), `mappingPayload` (L102), `send` (L104), `set` (L104), `request.post · request .post("<fixture text>")` (L104), `sessionHeaders` (L106), `send` (L109), `set` (L109), `request.post · request .post("<fixture text>")` (L109), `sessionHeaders` (L111), `send` (L114), `set` (L114), `request.post · request .post("<fixture text>")` (L114), `sessionHeaders` (L116), `send` (L119), `request.post · request .post("<fixture text>")` (L119)
- **Expected assertions** `request .post("<fixture text>") .set(sessionHeaders(admin)) .send(payload) .expect(403)` (L104), `request .post("<fixture text>") .set(sessionHeaders(vendor)) .send(payload) .expect(403)` (L109), `request .post("<fixture text>") .set(sessionHeaders(delivery)) .send(payload) .expect(403)` (L114), `request .post("<fixture text>") .send(payload) .expect(401)` (L119)

#### rejects mapping when supplier does not exist

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:125](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L125) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `toString` (L126), `send` (L127), `asSuperAdmin` (L127), `request.post · request.post("<fixture text>")` (L127), `mappingPayload` (L128)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(404)` (L127), `expect(response.body.message).toMatch("<fixture text>")` (L130), `expect(response.body.message)` (L130)

#### rejects mapping when supplier is not ACTIVE

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:133](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L133) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L134), `asSuperAdmin` (L134), `request.post · request.post("<fixture text>")` (L134), `validSupplier` (L135), `send` (L139), `asSuperAdmin` (L139), `request.post · request.post("<fixture text>")` (L139), `mappingPayload` (L140), `send` (L144), `asSuperAdmin` (L144), `request.patch · request.patch("<fixture text>")` (L144), `send` (L147), `asSuperAdmin` (L147), `request.post · request.post("<fixture text>")` (L147), `mappingPayload` (L148)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ email: "<fixture text>", gstNumber: "<fixture text>", supplierName: "<fixture text>", companyName: "<fixture text>" })) .expect(201)` (L134), `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(400)` (L139), `expect(pendingRes.body.message).toBe("<fixture text>")` (L142), `expect(pendingRes.body.message)` (L142), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.APPROVED }) .expect(200)` (L144), `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(400)` (L147), `expect(approvedRes.body.message).toBe("<fixture text>")` (L150), `expect(approvedRes.body.message)` (L150)

#### rejects mapping when product does not exist

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:153](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L153) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L154), `send` (L155), `asSuperAdmin` (L155), `request.post · request.post("<fixture text>")` (L155), `mappingPayload` (L156), `toString` (L156)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload({ productId: new mongoose.Types.ObjectId().toString() })) .expect(404)` (L155), `expect(response.body.message).toBe("<fixture text>")` (L158), `expect(response.body.message)` (L158)

#### rejects non-positive MOQ values

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:161](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L161) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L162), `send` (L163), `asSuperAdmin` (L163), `request.post · request.post("<fixture text>")` (L163), `mappingPayload` (L164), `send` (L166), `asSuperAdmin` (L166), `request.post · request.post("<fixture text>")` (L166), `mappingPayload` (L167), `send` (L169), `asSuperAdmin` (L169), `request.post · request.post("<fixture text>")` (L169), `mappingPayload` (L170)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload({ minimumOrderQuantity: 0 })) .expect(400)` (L163), `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload({ minimumOrderQuantity: -5 })) .expect(400)` (L166), `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload({ minimumOrderQuantity: 1.5 })) .expect(400)` (L169)

#### rejects duplicate supplier-product mappings

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:174](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L174) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L175), `send` (L176), `asSuperAdmin` (L176), `request.post · request.post("<fixture text>")` (L176), `mappingPayload` (L177), `send` (L179), `asSuperAdmin` (L179), `request.post · request.post("<fixture text>")` (L179), `mappingPayload` (L180)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(201)` (L176), `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(400)` (L179), `expect(duplicate.body.message).toBe("<fixture text>")` (L182), `expect(duplicate.body.message)` (L182)

#### lists, views, and edits mappings without changing identity fields

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:185](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L185) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L186), `send` (L187), `asSuperAdmin` (L187), `request.post · request.post("<fixture text>")` (L187), `mappingPayload` (L188), `asSuperAdmin` (L192), `request.get · request.get("<fixture text>")` (L192), `asSuperAdmin` (L195), `request.get · request.get("<fixture text>")` (L196), `product._id.toString` (L198), `send` (L200), `asSuperAdmin` (L200), `request.patch · request.patch("<fixture text>")` (L201), `toString` (L206), `toString` (L207), `String` (L213), `String` (L213), `String` (L214), `String` (L214)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(201)` (L187), `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L192), `expect(list.body.data.mappings).toHaveLength(1)` (L193), `expect(list.body.data.mappings)` (L193), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L195), `expect(detail.body.data.productId).toBe(product._id.toString())` (L198), `expect(detail.body.data.productId)` (L198), `asSuperAdmin( request.patch("<fixture text>") ) .send({ minimumOrderQuantity: 20, notes: "<fixture text>", productId: new mongoose.Types.ObjectId().toString(), supplierId: new mongoose.Types.ObjectId().toString(), }) .expect(200)` (L200), `expect(updated.body.data.minimumOrderQuantity).toBe(20)` (L211), `expect(updated.body.data.minimumOrderQuantity)` (L211), `expect(updated.body.data.notes).toBe("<fixture text>")` (L212), `expect(updated.body.data.notes)` (L212), `expect(String(updated.body.data.productId)).toBe(String(product._id))` (L213), `expect(String(updated.body.data.productId))` (L213), `expect(String(updated.body.data.supplierId)).toBe(String(supplierId))` (L214), `expect(String(updated.body.data.supplierId))` (L214)

#### activates and deactivates a mapping

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:217](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L217) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L218), `send` (L219), `asSuperAdmin` (L219), `request.post · request.post("<fixture text>")` (L219), `mappingPayload` (L220), `send` (L224), `asSuperAdmin` (L224), `request.patch · request.patch("<fixture text>")` (L225), `send` (L231), `asSuperAdmin` (L231), `request.patch · request.patch("<fixture text>")` (L232)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(201)` (L219), `asSuperAdmin( request.patch("<fixture text>") ) .send({ status: SUPPLIER_PRODUCT_STATUS.INACTIVE }) .expect(200)` (L224), `expect(deactivated.body.data.availabilityStatus).toBe(SUPPLIER_PRODUCT_STATUS.INACTIVE)` (L229), `expect(deactivated.body.data.availabilityStatus)` (L229), `asSuperAdmin( request.patch("<fixture text>") ) .send({ status: SUPPLIER_PRODUCT_STATUS.ACTIVE }) .expect(200)` (L231), `expect(activated.body.data.availabilityStatus).toBe(SUPPLIER_PRODUCT_STATUS.ACTIVE)` (L236), `expect(activated.body.data.availabilityStatus)` (L236)

#### keeps existing mappings after the supplier becomes inactive and blocks new ones

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:239](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L239) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L240), `send` (L241), `asSuperAdmin` (L241), `request.post · request.post("<fixture text>")` (L241), `mappingPayload` (L242), `send` (L245), `asSuperAdmin` (L245), `request.patch · request.patch("<fixture text>")` (L245), `asSuperAdmin` (L249), `request.get · request.get("<fixture text>")` (L249), `send` (L253), `asSuperAdmin` (L253), `request.post · request.post("<fixture text>")` (L253), `mappingPayload` (L254)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(201)` (L241), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.INACTIVE }) .expect(200)` (L245), `asSuperAdmin(request.get("<fixture text>")).expect(200)` (L249), `expect(list.body.data.mappings).toHaveLength(1)` (L250), `expect(list.body.data.mappings)` (L250), `expect(list.body.data.mappings[0]._id).toBe(created.body.data._id)` (L251), `expect(list.body.data.mappings[0]._id)` (L251), `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(400)` (L253), `expect(blocked.body.message).toBe("<fixture text>")` (L256), `expect(blocked.body.message)` (L256)

#### writes audit events for mapping create, update, activate, and deactivate

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:259](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L259) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L260), `send` (L261), `asSuperAdmin` (L261), `request.post · request.post("<fixture text>")` (L261), `mappingPayload` (L262), `send` (L266), `asSuperAdmin` (L266), `request.patch · request.patch("<fixture text>")` (L266), `send` (L269), `asSuperAdmin` (L269), `request.patch · request.patch("<fixture text>")` (L269), `send` (L272), `asSuperAdmin` (L272), `request.patch · request.patch("<fixture text>")` (L272), `map` (L276), `Audit.find · Audit.find({ entity: "<fixture text>" })` (L276)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(201)` (L261), `asSuperAdmin(request.patch("<fixture text>")) .send({ notes: "<fixture text>" }) .expect(200)` (L266), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_PRODUCT_STATUS.INACTIVE }) .expect(200)` (L269), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_PRODUCT_STATUS.ACTIVE }) .expect(200)` (L272), `expect(actions).toEqual(expect.arrayContaining([ "<fixture text>", "<fixture text>", "<fixture text>", "<fixture text>", ]))` (L277), `expect(actions)` (L277), `expect.arrayContaining([ "<fixture text>", "<fixture text>", "<fixture text>", "<fixture text>", ])` (L277)

#### rejects invalid IDs and invalid availability status

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:285](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L285) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L286), `send` (L287), `asSuperAdmin` (L287), `request.post · request.post("<fixture text>")` (L287), `mappingPayload` (L288), `asSuperAdmin` (L290), `request.get · request.get("<fixture text>")` (L290), `send` (L292), `asSuperAdmin` (L292), `request.patch · request.patch("<fixture text>")` (L292)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload({ productId: "<fixture text>" })) .expect(400)` (L287), `asSuperAdmin(request.get("<fixture text>")) .expect(400)` (L290), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: "<fixture text>" }) .expect(400)` (L292)

#### does not delete mappings when listed after supplier deactivation

- **Declaration** [tests/integration/supplierProduct.superAdmin.integration.test.js:297](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js#L297) `Super Admin supplier-product mapping - Phase 1.2`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L298), `send` (L299), `asSuperAdmin` (L299), `request.post · request.post("<fixture text>")` (L299), `mappingPayload` (L300), `send` (L302), `asSuperAdmin` (L302), `request.patch · request.patch("<fixture text>")` (L302), `SupplierProduct.countDocuments · SupplierProduct.countDocuments({ supplierId })` (L306)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(mappingPayload()) .expect(201)` (L299), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.INACTIVE }) .expect(200)` (L302), `expect(stored).toBe(1)` (L307), `expect(stored)` (L307)

### tests/integration/supplierProductCatalog.superAdmin.integration.test.js

- **Source** [tests/integration/supplierProductCatalog.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/audit/audit.model.js](Production/b2b-backend/src/modules/audit/audit.model.js) (`default as Audit`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [src/modules/supplier/supplierProductPriceHistory.model.js](Production/b2b-backend/src/modules/supplier/supplierProductPriceHistory.model.js) (`default as SupplierProductPriceHistory`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as Inventory`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedCategory`, `seedProduct`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`)
- **Suite and modifiers** `Super Admin supplier product creation - Phase 4.3 · describe` (L34)
- **Setup, teardown and mocks** `beforeEach` (L44), `afterEach` (L84)
- **Current file outcome** passed · 7 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### searches existing products with identifying information

- **Declaration** [tests/integration/supplierProductCatalog.superAdmin.integration.test.js:90](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js#L90) `Super Admin supplier product creation - Phase 4.3`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `asSuperAdmin` (L91), `request.get · request.get("<fixture text>")` (L92)
- **Expected assertions** `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L91), `expect(response.body.data.products.length).toBeGreaterThan(0)` (L95), `expect(response.body.data.products.length)` (L95), `expect(row.name).toBe("<fixture text>")` (L97), `expect(row.name)` (L97), `expect(row.category.name).toBe("<fixture text>")` (L98), `expect(row.category.name)` (L98), `expect(row.alreadyMapped).toBe(false)` (L99), `expect(row.alreadyMapped)` (L99)

#### attaches an existing product without modifying the canonical Product

- **Declaration** [tests/integration/supplierProductCatalog.superAdmin.integration.test.js:102](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js#L102) `Super Admin supplier product creation - Phase 4.3`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `lean` (L103), `Product.findById · Product.findById(existingProduct._id)` (L103), `send` (L105), `asSuperAdmin` (L105), `request.post · request.post("<fixture text>")` (L106), `existingProduct._id.toString` (L109), `lean` (L120), `Product.findById · Product.findById(existingProduct._id)` (L120), `after.categoryId.toString` (L124), `before.categoryId.toString` (L124), `SupplierProductPriceHistory.findOne · SupplierProductPriceHistory.findOne({ supplierProductId: response.body.data._id, })` (L126), `Number` (L131)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ productId: existingProduct._id.toString(), supplierCategoryId, minimumOrderQuantity: 50, supplierPrice: 100, }) .expect(201)` (L105), `expect(response.body.data.minimumOrderQuantity).toBe(50)` (L116), `expect(response.body.data.minimumOrderQuantity)` (L116), `expect(response.body.data.currentSupplierPrice).toBe(100)` (L117), `expect(response.body.data.currentSupplierPrice)` (L117), `expect(response.body.data.product.name).toBe("<fixture text>")` (L118), `expect(response.body.data.product.name)` (L118), `expect(after.name).toBe(before.name)` (L121), `expect(after.name)` (L121), `expect(after.price).toBe(before.price)` (L122), `expect(after.price)` (L122), `expect(after.moq).toBe(before.moq)` (L123), `expect(after.moq)` (L123), `expect(after.categoryId.toString()).toBe(before.categoryId.toString())` (L124), `expect(after.categoryId.toString())` (L124), `expect(history).toBeTruthy()` (L129), `expect(history)` (L129), `expect(history.previousPrice).toBeNull()` (L130), `expect(history.previousPrice)` (L130), `expect(Number(history.price)).toBe(100)` (L131), `expect(Number(history.price))` (L131)

#### creates a new canonical Product and SupplierProduct mapping

- **Declaration** [tests/integration/supplierProductCatalog.superAdmin.integration.test.js:134](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js#L134) `Super Admin supplier product creation - Phase 4.3`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L135), `asSuperAdmin` (L135), `request.post · request.post("<fixture text>")` (L136), `Product.findOne · Product.findOne({ name: "<fixture text>" })` (L155), `Inventory.findOne · Inventory.findOne({ productId: product._id })` (L161)
- **Expected assertions** `asSuperAdmin( request.post("<fixture text>") ) .send({ product: { name: "<fixture text>", price: 1800, description: "<fixture text>", moq: 1, }, supplierCategoryId, minimumOrderQuantity: 40, supplierPrice: 120, }) .expect(201)` (L135), `expect(response.body.data.product.name).toBe("<fixture text>")` (L151), `expect(response.body.data.product.name)` (L151), `expect(response.body.data.minimumOrderQuantity).toBe(40)` (L152), `expect(response.body.data.minimumOrderQuantity)` (L152), `expect(response.body.data.currentSupplierPrice).toBe(120)` (L153), `expect(response.body.data.currentSupplierPrice)` (L153), `expect(product).toBeTruthy()` (L156), `expect(product)` (L156), `expect(product.price).toBe(1800)` (L157), `expect(product.price)` (L157), `expect(product.moq).toBe(1)` (L158), `expect(product.moq)` (L158), `expect(product.catalogScope).toBe("<fixture text>")` (L159), `expect(product.catalogScope)` (L159), `expect(inventory).toBeTruthy()` (L162), `expect(inventory)` (L162)

#### rejects duplicate supplier-product mappings

- **Declaration** [tests/integration/supplierProductCatalog.superAdmin.integration.test.js:165](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js#L165) `Super Admin supplier product creation - Phase 4.3`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `existingProduct._id.toString` (L167), `send` (L172), `asSuperAdmin` (L172), `request.post · request.post("<fixture text>")` (L172), `send` (L176), `asSuperAdmin` (L176), `request.post · request.post("<fixture text>")` (L176)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(payload) .expect(201)` (L172), `asSuperAdmin(request.post("<fixture text>")) .send(payload) .expect(400)` (L176), `expect(duplicate.body.message).toMatch("<fixture text>")` (L180), `expect(duplicate.body.message)` (L180)

#### allows multiple suppliers to map the same canonical Product

- **Declaration** [tests/integration/supplierProductCatalog.superAdmin.integration.test.js:183](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js#L183) `Super Admin supplier product creation - Phase 4.3`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L184), `asSuperAdmin` (L184), `request.post · request.post("<fixture text>")` (L184), `validSupplier` (L185), `send` (L195), `asSuperAdmin` (L195), `request.patch · request.patch("<fixture text>")` (L195), `send` (L198), `asSuperAdmin` (L198), `request.patch · request.patch("<fixture text>")` (L198), `send` (L202), `asSuperAdmin` (L202), `request.post · request.post("<fixture text>")` (L203), `category._id.toString` (L205), `send` (L208), `asSuperAdmin` (L208), `request.post · request.post("<fixture text>")` (L208), `existingProduct._id.toString` (L210), `send` (L216), `asSuperAdmin` (L216), `request.post · request.post("<fixture text>")` (L216), `existingProduct._id.toString` (L218), `SupplierProduct.countDocuments · SupplierProduct.countDocuments({ productId: existingProduct._id })` (L224)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", phone: "<fixture text>", gstNumber: undefined, })) .expect(201)` (L184), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.APPROVED }) .expect(200)` (L195), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.ACTIVE }) .expect(200)` (L198), `asSuperAdmin( request.post("<fixture text>") ) .send({ categoryId: category._id.toString() }) .expect(201)` (L202), `asSuperAdmin(request.post("<fixture text>")) .send({ productId: existingProduct._id.toString(), supplierCategoryId, minimumOrderQuantity: 30, }) .expect(201)` (L208), `asSuperAdmin(request.post("<fixture text>")) .send({ productId: existingProduct._id.toString(), supplierCategoryId: otherCategory.body.data._id, minimumOrderQuantity: 20, }) .expect(201)` (L216), `expect(await SupplierProduct.countDocuments({ productId: existingProduct._id })).toBe(2)` (L224), `expect(await SupplierProduct.countDocuments({ productId: existingProduct._id }))` (L224)

#### rejects invalid supplier category and inactive supplier creation

- **Declaration** [tests/integration/supplierProductCatalog.superAdmin.integration.test.js:227](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js#L227) `Super Admin supplier product creation - Phase 4.3`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `send` (L228), `asSuperAdmin` (L228), `request.post · request.post("<fixture text>")` (L228), `existingProduct._id.toString` (L230), `send` (L236), `asSuperAdmin` (L236), `request.post · request.post("<fixture text>")` (L236), `validSupplier` (L237), `send` (L246), `asSuperAdmin` (L246), `request.post · request.post("<fixture text>")` (L246), `existingProduct._id.toString` (L248)
- **Expected assertions** `asSuperAdmin(request.post("<fixture text>")) .send({ productId: existingProduct._id.toString(), supplierCategoryId: "<fixture text>", minimumOrderQuantity: 50, }) .expect(400)` (L228), `asSuperAdmin(request.post("<fixture text>")) .send(validSupplier({ supplierName: "<fixture text>", companyName: "<fixture text>", email: "<fixture text>", phone: "<fixture text>", gstNumber: undefined, })) .expect(201)` (L236), `asSuperAdmin(request.post("<fixture text>")) .send({ productId: existingProduct._id.toString(), supplierCategoryId, minimumOrderQuantity: 50, }) .expect(400)` (L246)

#### denies non Super Admin access and records create audit

- **Declaration** [tests/integration/supplierProductCatalog.superAdmin.integration.test.js:255](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js#L255) `Super Admin supplier product creation - Phase 4.3`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `existingProduct._id.toString` (L257), `send` (L262), `set` (L262), `request.post · request .post("<fixture text>")` (L262), `sessionHeaders` (L264), `send` (L268), `asSuperAdmin` (L268), `request.post · request.post("<fixture text>")` (L268), `Audit.find · Audit.find({ entity: "<fixture text>", entityId: response.body.data._id, })` (L272), `audits.some` (L276)
- **Expected assertions** `request .post("<fixture text>") .set(sessionHeaders(admin)) .send(payload) .expect(403)` (L262), `asSuperAdmin(request.post("<fixture text>")) .send(payload) .expect(201)` (L268), `expect(audits.some((entry) => entry.action === "<fixture text>")).toBe(true)` (L276), `expect(audits.some((entry) => entry.action === "<fixture text>"))` (L276)

### tests/integration/supplierProductPrice.superAdmin.integration.test.js

- **Source** [tests/integration/supplierProductPrice.superAdmin.integration.test.js:1](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `mongoose` (`default as mongoose`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/audit/audit.model.js](Production/b2b-backend/src/modules/audit/audit.model.js) (`default as Audit`), [src/modules/supplier/supplierProduct.model.js](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js) (`default as SupplierProduct`), [src/modules/supplier/supplierProductPriceHistory.model.js](Production/b2b-backend/src/modules/supplier/supplierProductPriceHistory.model.js) (`default as SupplierProductPriceHistory`), [src/modules/product/product.model.js](Production/b2b-backend/src/modules/product/product.model.js) (`default as Product`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) (`seedSuperAdminUser`, `seedAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedCategory`, `seedProduct`), [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) (`sessionHeaders`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/supplierProductStatus.js](Production/b2b-backend/src/constants/supplierProductStatus.js) (`SUPPLIER_PRODUCT_STATUS`)
- **Suite and modifiers** `Super Admin supplier product pricing - Phase 2.1 · describe` (L35)
- **Setup, teardown and mocks** `beforeEach` (L42), `afterEach` (L53)
- **Current file outcome** passed · 7 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### sets first supplier price with null previousPrice and does not change Product.price

- **Declaration** [tests/integration/supplierProductPrice.superAdmin.integration.test.js:93](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js#L93) `Super Admin supplier product pricing - Phase 2.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L94), `createMapping` (L95), `setPrice` (L98), `sort` (L101), `SupplierProductPriceHistory.find · SupplierProductPriceHistory.find({ supplierProductId: mapping._id })` (L101), `Product.findById · Product.findById(product._id)` (L106), `Audit.findOne · Audit.findOne({ action: "<fixture text>", entityId: mapping._id })` (L110)
- **Expected assertions** `expect(mapping.currentSupplierPrice).toBeNull()` (L96), `expect(mapping.currentSupplierPrice)` (L96), `setPrice(supplierId, mapping._id, 100).expect(200)` (L98), `expect(response.body.data.currentSupplierPrice).toBe(100)` (L99), `expect(response.body.data.currentSupplierPrice)` (L99), `expect(history).toHaveLength(1)` (L102), `expect(history)` (L102), `expect(history[0].price).toBe(100)` (L103), `expect(history[0].price)` (L103), `expect(history[0].previousPrice).toBeNull()` (L104), `expect(history[0].previousPrice)` (L104), `expect(storedProduct.price).toBe(150)` (L107), `expect(storedProduct.price)` (L107), `expect(storedProduct.moq).toBe(1)` (L108), `expect(storedProduct.moq)` (L108), `expect(audit).toBeTruthy()` (L111), `expect(audit)` (L111)

#### records price history on updates and rejects duplicate same-price submissions

- **Declaration** [tests/integration/supplierProductPrice.superAdmin.integration.test.js:114](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js#L114) `Super Admin supplier product pricing - Phase 2.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L115), `createMapping` (L116), `setPrice` (L118), `setPrice` (L119), `setPrice` (L120), `setPrice` (L122), `asSuperAdmin` (L125), `request.get · request.get("<fixture text>")` (L126), `SupplierProduct.findById · SupplierProduct.findById(mapping._id)` (L137)
- **Expected assertions** `setPrice(supplierId, mapping._id, 95).expect(200)` (L118), `setPrice(supplierId, mapping._id, 100).expect(200)` (L119), `setPrice(supplierId, mapping._id, 98).expect(200)` (L120), `setPrice(supplierId, mapping._id, 98).expect(400)` (L122), `expect(same.body.message).toMatch("<fixture text>")` (L123), `expect(same.body.message)` (L123), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L125), `expect(historyRes.body.data.history).toHaveLength(3)` (L129), `expect(historyRes.body.data.history)` (L129), `expect(historyRes.body.data.history[0].price).toBe(98)` (L130), `expect(historyRes.body.data.history[0].price)` (L130), `expect(historyRes.body.data.history[0].previousPrice).toBe(100)` (L131), `expect(historyRes.body.data.history[0].previousPrice)` (L131), `expect(historyRes.body.data.history[1].price).toBe(100)` (L132), `expect(historyRes.body.data.history[1].price)` (L132), `expect(historyRes.body.data.history[1].previousPrice).toBe(95)` (L133), `expect(historyRes.body.data.history[1].previousPrice)` (L133), `expect(historyRes.body.data.history[2].price).toBe(95)` (L134), `expect(historyRes.body.data.history[2].price)` (L134), `expect(historyRes.body.data.history[2].previousPrice).toBeNull()` (L135), `expect(historyRes.body.data.history[2].previousPrice)` (L135), `expect(stored.currentSupplierPrice).toBe(98)` (L138), `expect(stored.currentSupplierPrice)` (L138)

#### rejects invalid prices

- **Declaration** [tests/integration/supplierProductPrice.superAdmin.integration.test.js:141](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js#L141) `Super Admin supplier product pricing - Phase 2.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L142), `createMapping` (L143), `setPrice` (L146)
- **Expected assertions** `setPrice(supplierId, mapping._id, price).expect(400)` (L146), `expect(response.body.success).toBe(false)` (L147), `expect(response.body.success)` (L147)

#### rejects price updates when supplier or mapping is inactive and preserves existing price/history

- **Declaration** [tests/integration/supplierProductPrice.superAdmin.integration.test.js:151](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js#L151) `Super Admin supplier product pricing - Phase 2.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L152), `createMapping` (L153), `setPrice` (L154), `send` (L156), `asSuperAdmin` (L156), `request.patch · request.patch("<fixture text>")` (L156), `setPrice` (L160), `send` (L163), `asSuperAdmin` (L163), `request.patch · request.patch("<fixture text>")` (L163), `send` (L167), `asSuperAdmin` (L167), `request.patch · request.patch("<fixture text>")` (L167), `setPrice` (L171), `SupplierProduct.findById · SupplierProduct.findById(mapping._id)` (L174), `SupplierProductPriceHistory.countDocuments · SupplierProductPriceHistory.countDocuments({ supplierProductId: mapping._id })` (L176), `asSuperAdmin` (L179), `request.get · request.get("<fixture text>")` (L180)
- **Expected assertions** `setPrice(supplierId, mapping._id, 100).expect(200)` (L154), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_PRODUCT_STATUS.INACTIVE }) .expect(200)` (L156), `setPrice(supplierId, mapping._id, 120).expect(400)` (L160), `expect(inactiveMapping.body.message).toMatch("<fixture text>")` (L161), `expect(inactiveMapping.body.message)` (L161), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_PRODUCT_STATUS.ACTIVE }) .expect(200)` (L163), `asSuperAdmin(request.patch("<fixture text>")) .send({ status: SUPPLIER_STATUS.INACTIVE }) .expect(200)` (L167), `setPrice(supplierId, mapping._id, 120).expect(400)` (L171), `expect(inactiveSupplier.body.message).toMatch("<fixture text>")` (L172), `expect(inactiveSupplier.body.message)` (L172), `expect(stored.currentSupplierPrice).toBe(100)` (L175), `expect(stored.currentSupplierPrice)` (L175), `expect(historyCount).toBe(1)` (L177), `expect(historyCount)` (L177), `asSuperAdmin( request.get("<fixture text>") ).expect(200)` (L179), `expect(historyRes.body.data.history).toHaveLength(1)` (L182), `expect(historyRes.body.data.history)` (L182)

#### denies Admin, Vendor, Delivery Partner, and unauthenticated price updates

- **Declaration** [tests/integration/supplierProductPrice.superAdmin.integration.test.js:185](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js#L185) `Super Admin supplier product pricing - Phase 2.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L186), `createMapping` (L187), `send` (L190), `set` (L190), `request.patch · request.patch(path)` (L190), `sessionHeaders` (L190), `send` (L191), `set` (L191), `request.patch · request.patch(path)` (L191), `sessionHeaders` (L191), `send` (L192), `set` (L192), `request.patch · request.patch(path)` (L192), `sessionHeaders` (L192), `send` (L193), `request.patch · request.patch(path)` (L193)
- **Expected assertions** `request.patch(path).set(sessionHeaders(admin)).send({ price: 100 }).expect(403)` (L190), `request.patch(path).set(sessionHeaders(vendor)).send({ price: 100 }).expect(403)` (L191), `request.patch(path).set(sessionHeaders(delivery)).send({ price: 100 }).expect(403)` (L192), `request.patch(path).send({ price: 100 }).expect(401)` (L193)

#### lists mappings with unset price as null and does not expose product selling price on mapping

- **Declaration** [tests/integration/supplierProductPrice.superAdmin.integration.test.js:196](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js#L196) `Super Admin supplier product pricing - Phase 2.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L197), `createMapping` (L198), `asSuperAdmin` (L200), `request.get · request.get("<fixture text>")` (L200)
- **Expected assertions** `asSuperAdmin(request.get("<fixture text>")) .expect(200)` (L200), `expect(list.body.data.mappings[0].currentSupplierPrice).toBeNull()` (L203), `expect(list.body.data.mappings[0].currentSupplierPrice)` (L203), `expect(list.body.data.mappings[0].product).not.toHaveProperty("<fixture text>")` (L204), `expect(list.body.data.mappings[0].product)` (L204)

#### handles concurrent price updates without losing accepted history integrity

- **Declaration** [tests/integration/supplierProductPrice.superAdmin.integration.test.js:207](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js#L207) `Super Admin supplier product pricing - Phase 2.1`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createActiveSupplier` (L208), `createMapping` (L209), `setPrice` (L210), `Promise.allSettled` (L212), `setPrice` (L213), `setPrice` (L214), `results.filter` (L217), `fulfilled.map` (L220), `statuses.filter` (L221), `statuses.filter` (L222), `SupplierProduct.findById · SupplierProduct.findById(mapping._id)` (L226), `sort` (L229), `SupplierProductPriceHistory.find · SupplierProductPriceHistory.find({ supplierProductId: mapping._id })` (L229)
- **Expected assertions** `setPrice(supplierId, mapping._id, 100).expect(200)` (L210), `expect(fulfilled.length).toBe(2)` (L218), `expect(fulfilled.length)` (L218), `expect(successCount + conflictOrBusy).toBe(2)` (L223), `expect(successCount + conflictOrBusy)` (L223), `expect(successCount).toBeGreaterThanOrEqual(1)` (L224), `expect(successCount)` (L224), `expect([110, 120]).toContain(stored.currentSupplierPrice)` (L227), `expect([110, 120])` (L227), `expect(history.length).toBeGreaterThanOrEqual(2)` (L230), `expect(history.length)` (L230), `expect(history[0].price).toBe(100)` (L231), `expect(history[0].price)` (L231), `expect(history[history.length - 1].price).toBe(stored.currentSupplierPrice)` (L232), `expect(history[history.length - 1].price)` (L232), `expect(history[i].previousPrice).toBe(history[i - 1].price)` (L235), `expect(history[i].previousPrice)` (L235)

### tests/integration/user-profile.integration.test.js

- **Source** [tests/integration/user-profile.integration.test.js:1](Production/b2b-backend/tests/integration/user-profile.integration.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`, `afterEach`), `supertest` (`default as supertest`), [src/app.js](Production/b2b-backend/src/app.js) (`default as app`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`, `generateTestUser`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/constants/userStatus.js](Production/b2b-backend/src/constants/userStatus.js) (`USER_STATUS`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `User Profile API - Integration Tests · describe` (L16), `GET /api/v1/users/me · describe` (L48), `PUT /api/v1/users/me · describe` (L65)
- **Setup, teardown and mocks** `beforeEach` (L20), `afterEach` (L44)
- **Current file outcome** passed · 4 result cases
- **Historical artifact file outcome** failed · 4 result cases

#### returns authenticated user profile

- **Declaration** [tests/integration/user-profile.integration.test.js:49](Production/b2b-backend/tests/integration/user-profile.integration.test.js#L49) `User Profile API - Integration Tests`, `GET /api/v1/users/me`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `set` (L50), `request.get · request .get("<fixture text>")` (L50)
- **Expected assertions** `request .get("<fixture text>") .set("<fixture text>", "<fixture text>") .expect(200)` (L50), `expect(response.body.success).toBe(true)` (L55), `expect(response.body.success)` (L55), `expect(response.body.data.email).toBe("<fixture text>")` (L56), `expect(response.body.data.email)` (L56), `expect(response.body.data.password).toBeUndefined()` (L57), `expect(response.body.data.password)` (L57)

#### rejects unauthenticated access

- **Declaration** [tests/integration/user-profile.integration.test.js:60](Production/b2b-backend/tests/integration/user-profile.integration.test.js#L60) `User Profile API - Integration Tests`, `GET /api/v1/users/me`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `request.get · request.get("<fixture text>")` (L61)
- **Expected assertions** `request.get("<fixture text>").expect(401)` (L61)

#### updates profile fields for authenticated user

- **Declaration** [tests/integration/user-profile.integration.test.js:66](Production/b2b-backend/tests/integration/user-profile.integration.test.js#L66) `User Profile API - Integration Tests`, `PUT /api/v1/users/me`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L67), `set` (L67), `set` (L67), `set` (L67), `request.put · request .put("<fixture text>")` (L67)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .set("<fixture text>", csrfToken) .set("<fixture text>", "<fixture text>") .send({ name: "<fixture text>", companyName: "<fixture text>", businessAddress: "<fixture text>", }) .expect(200)` (L67), `expect(response.body.success).toBe(true)` (L79), `expect(response.body.success)` (L79), `expect(response.body.data.name).toBe("<fixture text>")` (L80), `expect(response.body.data.name)` (L80)

#### rejects profile update without CSRF token

- **Declaration** [tests/integration/user-profile.integration.test.js:83](Production/b2b-backend/tests/integration/user-profile.integration.test.js#L83) `User Profile API - Integration Tests`, `PUT /api/v1/users/me`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `send` (L87), `set` (L87), `request.put · request .put("<fixture text>")` (L87)
- **Expected assertions** `request .put("<fixture text>") .set("<fixture text>", "<fixture text>") .send({ name: "<fixture text>" }) .expect(403)` (L87), `expect(response.body.success).toBe(false)` (L94), `expect(response.body.success)` (L94)

### tests/integration/vendor.isolation.test.js

- **Source** [tests/integration/vendor.isolation.test.js:1](Production/b2b-backend/tests/integration/vendor.isolation.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`jest`), `mongoose` (`default as mongoose`), [src/modules/vendor/vendor.model.js](Production/b2b-backend/src/modules/vendor/vendor.model.js) (`default as Vendor`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`)
- **Suite and modifiers** `Vendor isolation and ownership boundaries · describe` (L6)
- **Setup, teardown and mocks** `beforeEach` (L7)
- **Current file outcome** passed · 2 result cases
- **Historical artifact file outcome** passed · 2 result cases

#### prevents vendor A from updating vendor B record via repository directly (ownership isolation)

- **Declaration** [tests/integration/vendor.isolation.test.js:12](Production/b2b-backend/tests/integration/vendor.isolation.test.js#L12) `Vendor isolation and ownership boundaries`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Vendor.create · Vendor.create({ name: "<fixture text>", companyId: new mongoose.Types.ObjectId() })` (L14), `Vendor.create · Vendor.create({ name: "<fixture text>", companyId: new mongoose.Types.ObjectId() })` (L15), `Vendor.findByIdAndUpdate · Vendor.findByIdAndUpdate(vendorB._id, { name: "<fixture text>" }, { new: true })` (L20), `Vendor.findById · Vendor.findById(vendorB._id)` (L21)
- **Expected assertions** `expect(refreshedB.name).toBe("<fixture text>")` (L22), `expect(refreshedB.name)` (L22)

#### service-level createVendor enforces required fields and does not elevate vendor rights

- **Declaration** [tests/integration/vendor.isolation.test.js:25](Production/b2b-backend/tests/integration/vendor.isolation.test.js#L25) `Vendor isolation and ownership boundaries`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `createVendor` (L29)
- **Expected assertions** `expect(createVendor(invalid)).rejects.toThrow()` (L29), `expect(createVendor(invalid))` (L29)

### tests/integration/warehouse.transfer.test.js

- **Source** [tests/integration/warehouse.transfer.test.js:1](Production/b2b-backend/tests/integration/warehouse.transfer.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`jest`), `mongoose` (`default as mongoose`), [src/modules/warehouse/warehouse.model.js](Production/b2b-backend/src/modules/warehouse/warehouse.model.js) (`default as Warehouse`), [src/modules/inventory/inventory.model.js](Production/b2b-backend/src/modules/inventory/inventory.model.js) (`default as InventoryModel`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/modules/warehouse/warehouse.service.js](Production/b2b-backend/src/modules/warehouse/warehouse.service.js) (`* as warehouseService`), [src/modules/inventory/inventory.service.js](Production/b2b-backend/src/modules/inventory/inventory.service.js) (`* as inventoryService`)
- **Suite and modifiers** `Warehouse transfer and reconciliation · describe` (L9)
- **Setup, teardown and mocks** `beforeEach` (L10)
- **Current file outcome** passed · 1 result cases
- **Historical artifact file outcome** failed · 1 result cases

#### creates two warehouses and transfers stock between them via inventory updates

- **Declaration** [tests/integration/warehouse.transfer.test.js:15](Production/b2b-backend/tests/integration/warehouse.transfer.test.js#L15) `Warehouse transfer and reconciliation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `failed`
- **Actions and fixture inputs** `Warehouse.create · Warehouse.create({ name: "<fixture text>", capacity: 1000 })` (L17), `Warehouse.create · Warehouse.create({ name: "<fixture text>", capacity: 1000 })` (L18), `InventoryModel.create · InventoryModel.create({ productId, warehouseId: w1._id, stock: 100, reservedStock: 0, })` (L22), `warehouseService.getWarehouses` (L30), `warehousesBefore.find · warehousesBefore.find(w => w._id.toString() === w1._id.toString())` (L31), `w._id.toString` (L31), `w1._id.toString` (L31), `inventoryService.updateStock` (L35), `inventoryService.updateStock` (L36), `warehouseService.getWarehouses` (L39), `warehousesAfter.find · warehousesAfter.find(w => w._id.toString() === w1._id.toString())` (L40), `w._id.toString` (L40), `w1._id.toString` (L40), `warehousesAfter.find · warehousesAfter.find(w => w._id.toString() === w2._id.toString())` (L41), `w._id.toString` (L41), `w2._id.toString` (L41)
- **Expected assertions** `expect(w1Before.currentLoad).toBe(100)` (L32), `expect(w1Before.currentLoad)` (L32), `expect(w1After.currentLoad).toBe(50)` (L43), `expect(w1After.currentLoad)` (L43), `expect(w2After.currentLoad).toBe(50)` (L44), `expect(w2After.currentLoad)` (L44)

### tests/unit/auth.session.test.js

- **Source** [tests/unit/auth.session.test.js:1](Production/b2b-backend/tests/unit/auth.session.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeAll`, `afterAll`, `beforeEach`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`clearDatabase`), [src/modules/user/user.model.js](Production/b2b-backend/src/modules/user/user.model.js) (`default as User`), [src/modules/auth/auth.service.js](Production/b2b-backend/src/modules/auth/auth.service.js) (`loginWithPassword`), [src/modules/auth/auth.token.js](Production/b2b-backend/src/modules/auth/auth.token.js) (`generateAccessToken`), [src/utils/hashPassword.js](Production/b2b-backend/src/utils/hashPassword.js) (`hashPassword`), [src/modules/auth/auth.repository.js](Production/b2b-backend/src/modules/auth/auth.repository.js) (`findUserByEmailOrMobile`)
- **Suite and modifiers** `Single Active Session - backend · describe` (L9)
- **Setup, teardown and mocks** `beforeEach` (L10)
- **Current file outcome** passed · 2 result cases
- **Historical artifact file outcome** passed · 2 result cases

#### login generates sessionId and stores on user and token

- **Declaration** [tests/unit/auth.session.test.js:14](Production/b2b-backend/tests/unit/auth.session.test.js#L14) `Single Active Session - backend`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L16), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, status: "<fixture text>" })` (L17), `loginWithPassword` (L19), `findUserByEmailOrMobile` (L22), `JSON.parse` (L25), `toString` (L25), `Buffer.from` (L25), `token.split` (L25)
- **Expected assertions** `expect(result.accessToken).toBeDefined()` (L20), `expect(result.accessToken)` (L20), `expect(result.refreshToken).toBeDefined()` (L21), `expect(result.refreshToken)` (L21), `expect(dbUser.activeSessionId).toBeDefined()` (L23), `expect(dbUser.activeSessionId)` (L23), `expect(decoded.sessionId).toBe(dbUser.activeSessionId)` (L26), `expect(decoded.sessionId)` (L26)

#### protect middleware rejects replaced session

- **Declaration** [tests/unit/auth.session.test.js:29](Production/b2b-backend/tests/unit/auth.session.test.js#L29) `Single Active Session - backend`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `hashPassword` (L31), `User.create · User.create({ name: "<fixture text>", email: "<fixture text>", mobile: "<fixture text>", password: hashed, status: "<fixture text>" })` (L32), `loginWithPassword` (L35), `loginWithPassword` (L39), `JSON.parse` (L43), `toString` (L43), `Buffer.from` (L43), `token1.split` (L43), `findUserByEmailOrMobile` (L44)
- **Expected assertions** `expect(decoded1.sessionId).not.toBe(dbUser.activeSessionId)` (L45), `expect(decoded1.sessionId)` (L45)

### tests/unit/auth.test.js

- **Source** [tests/unit/auth.test.js:1](Production/b2b-backend/tests/unit/auth.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`)
- **Suite and modifiers** `Authentication Service - Unit Tests · describe` (L4)
- **Current file outcome** passed · 1 result cases
- **Historical artifact file outcome** passed · 1 result cases

#### placeholder - auth service requires integration testing

- **Declaration** [tests/unit/auth.test.js:5](Production/b2b-backend/tests/unit/auth.test.js#L5) `Authentication Service - Unit Tests`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(true).toBe(true)` (L6), `expect(true)` (L6)

### tests/unit/bulkPricing.utils.test.js

- **Source** [tests/unit/bulkPricing.utils.test.js:1](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`), [src/utils/bulkPricing.utils.js](Production/b2b-backend/src/utils/bulkPricing.utils.js) (`getBulkUnitPrice`, `getLegacyDiscountPercent`, `calculateLinePricing`, `validateBulkPricingTiers`)
- **Suite and modifiers** `bulkPricing.utils · describe` (L9), `getBulkUnitPrice · describe` (L10), `getLegacyDiscountPercent · describe` (L39), `calculateLinePricing · describe` (L50), `validateBulkPricingTiers · describe` (L83)
- **Current file outcome** passed · 14 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### returns base price when quantity is below all tiers

- **Declaration** [tests/unit/bulkPricing.utils.test.js:17](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L17) `bulkPricing.utils`, `getBulkUnitPrice`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `getBulkUnitPrice` (L18)
- **Expected assertions** `expect(getBulkUnitPrice(100, tiers, 4)).toBe(100)` (L18), `expect(getBulkUnitPrice(100, tiers, 4))` (L18)

#### returns tier price at exact threshold

- **Declaration** [tests/unit/bulkPricing.utils.test.js:21](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L21) `bulkPricing.utils`, `getBulkUnitPrice`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `getBulkUnitPrice` (L22), `getBulkUnitPrice` (L23), `getBulkUnitPrice` (L24)
- **Expected assertions** `expect(getBulkUnitPrice(100, tiers, 5)).toBe(90)` (L22), `expect(getBulkUnitPrice(100, tiers, 5))` (L22), `expect(getBulkUnitPrice(100, tiers, 10)).toBe(80)` (L23), `expect(getBulkUnitPrice(100, tiers, 10))` (L23), `expect(getBulkUnitPrice(100, tiers, 20)).toBe(70)` (L24), `expect(getBulkUnitPrice(100, tiers, 20))` (L24)

#### returns highest applicable tier between thresholds

- **Declaration** [tests/unit/bulkPricing.utils.test.js:27](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L27) `bulkPricing.utils`, `getBulkUnitPrice`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `getBulkUnitPrice` (L28), `getBulkUnitPrice` (L29), `getBulkUnitPrice` (L30)
- **Expected assertions** `expect(getBulkUnitPrice(100, tiers, 7)).toBe(90)` (L28), `expect(getBulkUnitPrice(100, tiers, 7))` (L28), `expect(getBulkUnitPrice(100, tiers, 15)).toBe(80)` (L29), `expect(getBulkUnitPrice(100, tiers, 15))` (L29), `expect(getBulkUnitPrice(100, tiers, 25)).toBe(70)` (L30), `expect(getBulkUnitPrice(100, tiers, 25))` (L30)

#### returns base price when no tiers configured

- **Declaration** [tests/unit/bulkPricing.utils.test.js:33](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L33) `bulkPricing.utils`, `getBulkUnitPrice`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `getBulkUnitPrice` (L34), `getBulkUnitPrice` (L35)
- **Expected assertions** `expect(getBulkUnitPrice(100, [], 10)).toBe(100)` (L34), `expect(getBulkUnitPrice(100, [], 10))` (L34), `expect(getBulkUnitPrice(100, null, 10)).toBe(100)` (L35), `expect(getBulkUnitPrice(100, null, 10))` (L35)

#### returns correct legacy discount percentages

- **Declaration** [tests/unit/bulkPricing.utils.test.js:40](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L40) `bulkPricing.utils`, `getLegacyDiscountPercent`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `getLegacyDiscountPercent` (L41), `getLegacyDiscountPercent` (L42), `getLegacyDiscountPercent` (L43), `getLegacyDiscountPercent` (L44), `getLegacyDiscountPercent` (L45), `getLegacyDiscountPercent` (L46)
- **Expected assertions** `expect(getLegacyDiscountPercent(4)).toBe(0)` (L41), `expect(getLegacyDiscountPercent(4))` (L41), `expect(getLegacyDiscountPercent(5)).toBe(5)` (L42), `expect(getLegacyDiscountPercent(5))` (L42), `expect(getLegacyDiscountPercent(10)).toBe(10)` (L43), `expect(getLegacyDiscountPercent(10))` (L43), `expect(getLegacyDiscountPercent(15)).toBe(15)` (L44), `expect(getLegacyDiscountPercent(15))` (L44), `expect(getLegacyDiscountPercent(20)).toBe(20)` (L45), `expect(getLegacyDiscountPercent(20))` (L45), `expect(getLegacyDiscountPercent(25)).toBe(20)` (L46), `expect(getLegacyDiscountPercent(25))` (L46)

#### uses product bulk pricing when configured

- **Declaration** [tests/unit/bulkPricing.utils.test.js:59](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L59) `bulkPricing.utils`, `calculateLinePricing`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `calculateLinePricing` (L60)
- **Expected assertions** `expect(result.unitPrice).toBe(90)` (L61), `expect(result.unitPrice)` (L61), `expect(result.discountAmount).toBe(70)` (L62), `expect(result.discountAmount)` (L62), `expect(result.itemTotal).toBe(630)` (L63), `expect(result.itemTotal)` (L63), `expect(result.pricingSource).toBe("<fixture text>")` (L64), `expect(result.pricingSource)` (L64)

#### uses legacy pricing when no bulk tiers

- **Declaration** [tests/unit/bulkPricing.utils.test.js:67](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L67) `bulkPricing.utils`, `calculateLinePricing`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `calculateLinePricing` (L69)
- **Expected assertions** `expect(result.discountPercent).toBe(10)` (L70), `expect(result.discountPercent)` (L70), `expect(result.itemTotal).toBe(9000)` (L71), `expect(result.itemTotal)` (L71), `expect(result.pricingSource).toBe("<fixture text>")` (L72), `expect(result.pricingSource)` (L72)

#### returns no discount for legacy when qty below 5

- **Declaration** [tests/unit/bulkPricing.utils.test.js:75](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L75) `bulkPricing.utils`, `calculateLinePricing`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `calculateLinePricing` (L77)
- **Expected assertions** `expect(result.discountPercent).toBe(0)` (L78), `expect(result.discountPercent)` (L78), `expect(result.itemTotal).toBe(300)` (L79), `expect(result.itemTotal)` (L79)

#### accepts valid tiers

- **Declaration** [tests/unit/bulkPricing.utils.test.js:84](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L84) `bulkPricing.utils`, `validateBulkPricingTiers`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `validateBulkPricingTiers` (L85)
- **Expected assertions** `expect(result).toHaveLength(2)` (L92), `expect(result)` (L92), `expect(result[0].minQuantity).toBe(5)` (L93), `expect(result[0].minQuantity)` (L93)

#### rejects duplicate quantities

- **Declaration** [tests/unit/bulkPricing.utils.test.js:96](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L96) `bulkPricing.utils`, `validateBulkPricingTiers`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `validateBulkPricingTiers` (L98)
- **Expected assertions** `expect(() => validateBulkPricingTiers( [ { minQuantity: 5, price: 90 }, { minQuantity: 5, price: 80 }, ], 100 ) ).toThrow("<fixture text>")` (L97), `expect(() => validateBulkPricingTiers( [ { minQuantity: 5, price: 90 }, { minQuantity: 5, price: 80 }, ], 100 ) )` (L97)

#### rejects discount >= base price

- **Declaration** [tests/unit/bulkPricing.utils.test.js:108](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L108) `bulkPricing.utils`, `validateBulkPricingTiers`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `validateBulkPricingTiers` (L110)
- **Expected assertions** `expect(() => validateBulkPricingTiers([{ minQuantity: 5, price: 100 }], 100) ).toThrow("<fixture text>")` (L109), `expect(() => validateBulkPricingTiers([{ minQuantity: 5, price: 100 }], 100) )` (L109)

#### rejects non-positive quantity

- **Declaration** [tests/unit/bulkPricing.utils.test.js:114](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L114) `bulkPricing.utils`, `validateBulkPricingTiers`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `validateBulkPricingTiers` (L116)
- **Expected assertions** `expect(() => validateBulkPricingTiers([{ minQuantity: 0, price: 90 }], 100) ).toThrow("<fixture text>")` (L115), `expect(() => validateBulkPricingTiers([{ minQuantity: 0, price: 90 }], 100) )` (L115)

#### rejects negative tier price

- **Declaration** [tests/unit/bulkPricing.utils.test.js:120](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L120) `bulkPricing.utils`, `validateBulkPricingTiers`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `validateBulkPricingTiers` (L122)
- **Expected assertions** `expect(() => validateBulkPricingTiers([{ minQuantity: 5, price: -10 }], 100) ).toThrow("<fixture text>")` (L121), `expect(() => validateBulkPricingTiers([{ minQuantity: 5, price: -10 }], 100) )` (L121)

#### returns empty array for empty input

- **Declaration** [tests/unit/bulkPricing.utils.test.js:126](Production/b2b-backend/tests/unit/bulkPricing.utils.test.js#L126) `bulkPricing.utils`, `validateBulkPricingTiers`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `validateBulkPricingTiers` (L127)
- **Expected assertions** `expect(validateBulkPricingTiers([], 100)).toEqual([])` (L127), `expect(validateBulkPricingTiers([], 100))` (L127)

### tests/unit/cart.utils.test.js

- **Source** [tests/unit/cart.utils.test.js:1](Production/b2b-backend/tests/unit/cart.utils.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`), [src/modules/cart/cart.utils.js](Production/b2b-backend/src/modules/cart/cart.utils.js) (`normalizeProductRef`, `pruneStaleCartItems`), `mongoose` (`default as mongoose`)
- **Suite and modifiers** `cart.utils · describe` (L5)
- **Current file outcome** passed · 4 result cases
- **Historical artifact file outcome** passed · 4 result cases

#### normalizes populated product references

- **Declaration** [tests/unit/cart.utils.test.js:6](Production/b2b-backend/tests/unit/cart.utils.test.js#L6) `cart.utils`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `normalizeProductRef` (L8), `productId.toString` (L8)
- **Expected assertions** `expect(normalizeProductRef({ _id: productId })).toBe(productId.toString())` (L8), `expect(normalizeProductRef({ _id: productId }))` (L8)

#### normalizes raw ObjectId references

- **Declaration** [tests/unit/cart.utils.test.js:11](Production/b2b-backend/tests/unit/cart.utils.test.js#L11) `cart.utils`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `normalizeProductRef` (L13), `productId.toString` (L13)
- **Expected assertions** `expect(normalizeProductRef(productId)).toBe(productId.toString())` (L13), `expect(normalizeProductRef(productId))` (L13)

#### returns null for missing product references

- **Declaration** [tests/unit/cart.utils.test.js:16](Production/b2b-backend/tests/unit/cart.utils.test.js#L16) `cart.utils`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `normalizeProductRef` (L17)
- **Expected assertions** `expect(normalizeProductRef(null)).toBeNull()` (L17), `expect(normalizeProductRef(null))` (L17)

#### prunes stale cart items with null populated products

- **Declaration** [tests/unit/cart.utils.test.js:20](Production/b2b-backend/tests/unit/cart.utils.test.js#L20) `cart.utils`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `pruneStaleCartItems` (L30), `normalizeProductRef` (L34), `validId.toString` (L34)
- **Expected assertions** `expect(pruned).toBe(true)` (L32), `expect(pruned)` (L32), `expect(cart.items).toHaveLength(1)` (L33), `expect(cart.items)` (L33), `expect(normalizeProductRef(cart.items[0].productId)).toBe(validId.toString())` (L34), `expect(normalizeProductRef(cart.items[0].productId))` (L34)

### tests/unit/combinedDiscount.utils.test.js

- **Source** [tests/unit/combinedDiscount.utils.test.js:1](Production/b2b-backend/tests/unit/combinedDiscount.utils.test.js#L1)
- **Subject, fixtures and helpers** [src/utils/bulkPricing.utils.js](Production/b2b-backend/src/utils/bulkPricing.utils.js) (`applyBestProductPromotion`, `calculateLinePricing`)
- **Suite and modifiers** `combined special and bulk promotions · describe` (L3)
- **Current file outcome** passed · 6 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### quantity %i applies special and qualifying bulk discount

- **Declaration** [tests/unit/combinedDiscount.utils.test.js:10](Production/b2b-backend/tests/unit/combinedDiscount.utils.test.js#L10) `combined special and bulk promotions`, `test.each`
- **Current case outcome** No matched title in the current artifact.
- **Actions and fixture inputs** `applyBestProductPromotion` (L16), `calculateLinePricing` (L16)
- **Expected assertions** `expect(result.specialDiscountAmount).toBe(special)` (L17), `expect(result.specialDiscountAmount)` (L17), `expect(result.bulkDiscountAmount).toBe(bulk)` (L18), `expect(result.bulkDiscountAmount)` (L18), `expect(result.discountAmount).toBe(special + bulk)` (L19), `expect(result.discountAmount)` (L19), `expect(result.itemTotal).toBe(100 * quantity - total)` (L20), `expect(result.itemTotal)` (L20)

#### classifies tier savings as bulk discount at quantity %i

- **Declaration** [tests/unit/combinedDiscount.utils.test.js:23](Production/b2b-backend/tests/unit/combinedDiscount.utils.test.js#L23) `combined special and bulk promotions`, `it.each`
- **Current case outcome** No matched title in the current artifact.
- **Actions and fixture inputs** `calculateLinePricing` (L27)
- **Expected assertions** `expect(result.specialDiscountAmount).toBe(0)` (L32), `expect(result.specialDiscountAmount)` (L32), `expect(result.bulkDiscountAmount).toBe(expectedBulkDiscount)` (L33), `expect(result.bulkDiscountAmount)` (L33), `expect(result.discountAmount).toBe(expectedBulkDiscount)` (L34), `expect(result.discountAmount)` (L34)

### tests/unit/deliveryOfferDistance.test.js

- **Source** [tests/unit/deliveryOfferDistance.test.js:1](Production/b2b-backend/tests/unit/deliveryOfferDistance.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `expect`, `it`), [src/errors/AppError.js](Production/b2b-backend/src/errors/AppError.js) (`default as AppError`), [src/modules/logistics/deliveryDistance.service.js](Production/b2b-backend/src/modules/logistics/deliveryDistance.service.js) (`calculateRouteDistance`), [src/modules/logistics/deliveryAmount.service.js](Production/b2b-backend/src/modules/logistics/deliveryAmount.service.js) (`suggestDeliveryAmount`, `validateDeliveryAmount`)
- **Suite and modifiers** `delivery offer distance and amount rules · describe` (L6)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### calculates a deterministic warehouse-to-drop Haversine distance

- **Declaration** [tests/unit/deliveryOfferDistance.test.js:7](Production/b2b-backend/tests/unit/deliveryOfferDistance.test.js#L7) `delivery offer distance and amount rules`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `calculateRouteDistance` (L8)
- **Expected assertions** `expect(result.distanceUnit).toBe("<fixture text>")` (L13), `expect(result.distanceUnit)` (L13), `expect(result.distance).toBeGreaterThan(1)` (L14), `expect(result.distance)` (L14), `expect(result.distance).toBeLessThan(2)` (L15), `expect(result.distance)` (L15)

#### rejects missing or invalid coordinates instead of fabricating distance

- **Declaration** [tests/unit/deliveryOfferDistance.test.js:18](Production/b2b-backend/tests/unit/deliveryOfferDistance.test.js#L18) `delivery offer distance and amount rules`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `calculateRouteDistance` (L19), `calculateRouteDistance` (L20)
- **Expected assertions** `expect(() => calculateRouteDistance({ warehouse: {}, order: {} })).toThrow(AppError)` (L19), `expect(() => calculateRouteDistance({ warehouse: {}, order: {} }))` (L19), `expect(() => calculateRouteDistance({ warehouse: { location: { coordinates: { latitude: 200, longitude: 78 } } }, order: { address: { location: { latitude: 17, longitude: 78 } } }, })).toThrow("<fixture text>")` (L20), `expect(() => calculateRouteDistance({ warehouse: { location: { coordinates: { latitude: 200, longitude: 78 } } }, order: { address: { location: { latitude: 17, longitude: 78 } } }, }))` (L20)

#### uses the documented deterministic delivery amount suggestion

- **Declaration** [tests/unit/deliveryOfferDistance.test.js:26](Production/b2b-backend/tests/unit/deliveryOfferDistance.test.js#L26) `delivery offer distance and amount rules`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `suggestDeliveryAmount` (L27), `validateDeliveryAmount` (L28), `validateDeliveryAmount` (L29), `validateDeliveryAmount` (L30)
- **Expected assertions** `expect(suggestDeliveryAmount(5.2)).toBe(110)` (L27), `expect(suggestDeliveryAmount(5.2))` (L27), `expect(validateDeliveryAmount(140)).toBe(140)` (L28), `expect(validateDeliveryAmount(140))` (L28), `expect(() => validateDeliveryAmount(0)).toThrow("<fixture text>")` (L29), `expect(() => validateDeliveryAmount(0))` (L29), `expect(() => validateDeliveryAmount(10.123)).toThrow("<fixture text>")` (L30), `expect(() => validateDeliveryAmount(10.123))` (L30)

### tests/unit/destructiveGuard.test.js

- **Source** [tests/unit/destructiveGuard.test.js:1](Production/b2b-backend/tests/unit/destructiveGuard.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `expect`, `it`, `beforeEach`, `afterEach`), [src/utils/destructiveGuard.js](Production/b2b-backend/src/utils/destructiveGuard.js) (`assertDestructiveOperationAllowed`, `APPLICATION_DATABASE_NAME`)
- **Suite and modifiers** `destructiveGuard · describe` (L7)
- **Setup, teardown and mocks** `beforeEach` (L10), `afterEach` (L14)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** passed · 3 result cases

#### blocks destructive operations in production

- **Declaration** [tests/unit/destructiveGuard.test.js:18](Production/b2b-backend/tests/unit/destructiveGuard.test.js#L18) `destructiveGuard`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `assertDestructiveOperationAllowed` (L22)
- **Expected assertions** `expect(() => assertDestructiveOperationAllowed("<fixture text>")).toThrow("<fixture text>")` (L22), `expect(() => assertDestructiveOperationAllowed("<fixture text>"))` (L22)

#### requires explicit confirmation outside production

- **Declaration** [tests/unit/destructiveGuard.test.js:25](Production/b2b-backend/tests/unit/destructiveGuard.test.js#L25) `destructiveGuard`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `assertDestructiveOperationAllowed` (L29)
- **Expected assertions** `expect(() => assertDestructiveOperationAllowed("<fixture text>")).toThrow("<fixture text>")` (L29), `expect(() => assertDestructiveOperationAllowed("<fixture text>"))` (L29)

#### uses test as the application database name

- **Declaration** [tests/unit/destructiveGuard.test.js:32](Production/b2b-backend/tests/unit/destructiveGuard.test.js#L32) `destructiveGuard`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(APPLICATION_DATABASE_NAME).toBe("<fixture text>")` (L33), `expect(APPLICATION_DATABASE_NAME)` (L33)

### tests/unit/fileValidation.test.js

- **Source** [tests/unit/fileValidation.test.js:1](Production/b2b-backend/tests/unit/fileValidation.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`), [src/services/fileValidation.service.js](Production/b2b-backend/src/services/fileValidation.service.js) (`* as fileValidation`), `fs` (`default as fs`), `path` (`default as path`), [src/errors/AppError.js](Production/b2b-backend/src/errors/AppError.js) (`default as AppError`)
- **Suite and modifiers** `File Validation Service - Unit Tests · describe` (L7), `validateFileUpload() · describe` (L8), `sanitizeFilename() · describe` (L127), `basicMalwareCheck() · describe` (L182), `Security & Edge Cases · describe` (L225)
- **Current file outcome** passed · 24 result cases
- **Historical artifact file outcome** passed · 24 result cases

#### should accept valid image file

- **Declaration** [tests/unit/fileValidation.test.js:9](Production/b2b-backend/tests/unit/fileValidation.test.js#L9) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Buffer.from` (L11), `fileValidation.validateFileUpload` (L20)
- **Expected assertions** `expect(result).toBe(true)` (L22), `expect(result)` (L22)

#### should reject file exceeding size limit

- **Declaration** [tests/unit/fileValidation.test.js:25](Production/b2b-backend/tests/unit/fileValidation.test.js#L25) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L32), `fileValidation.validateFileUpload` (L33)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow(AppError)` (L32), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L32), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow("<fixture text>")` (L33), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L33)

#### should reject disallowed file type

- **Declaration** [tests/unit/fileValidation.test.js:36](Production/b2b-backend/tests/unit/fileValidation.test.js#L36) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L43)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow(AppError)` (L43), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L43)

#### should reject blocked file extensions

- **Declaration** [tests/unit/fileValidation.test.js:46](Production/b2b-backend/tests/unit/fileValidation.test.js#L46) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L56)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow(AppError)` (L56), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L56)

#### should validate magic numbers for images

- **Declaration** [tests/unit/fileValidation.test.js:60](Production/b2b-backend/tests/unit/fileValidation.test.js#L60) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Buffer.from` (L62), `fileValidation.validateFileUpload` (L71)
- **Expected assertions** `expect(result).toBe(true)` (L72), `expect(result)` (L72)

#### should detect MIME type mismatch

- **Declaration** [tests/unit/fileValidation.test.js:75](Production/b2b-backend/tests/unit/fileValidation.test.js#L75) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Buffer.from` (L77), `fileValidation.validateFileUpload` (L86), `fileValidation.validateFileUpload` (L87)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow(AppError)` (L86), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L86), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow("<fixture text>")` (L87), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L87)

#### should reject empty file

- **Declaration** [tests/unit/fileValidation.test.js:90](Production/b2b-backend/tests/unit/fileValidation.test.js#L90) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L98), `fileValidation.validateFileUpload` (L99)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow(AppError)` (L98), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L98), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow("<fixture text>")` (L99), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L99)

#### should reject file with no extension

- **Declaration** [tests/unit/fileValidation.test.js:102](Production/b2b-backend/tests/unit/fileValidation.test.js#L102) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L109)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow(AppError)` (L109), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L109)

#### should sanitize dangerous filenames

- **Declaration** [tests/unit/fileValidation.test.js:112](Production/b2b-backend/tests/unit/fileValidation.test.js#L112) `File Validation Service - Unit Tests`, `validateFileUpload()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L122)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow(AppError)` (L122), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L122)

#### should remove path traversal attempts

- **Declaration** [tests/unit/fileValidation.test.js:128](Production/b2b-backend/tests/unit/fileValidation.test.js#L128) `File Validation Service - Unit Tests`, `sanitizeFilename()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.sanitizeFilename` (L130)
- **Expected assertions** `expect(safe).toMatch("<fixture text>")` (L133), `expect(safe)` (L133), `expect(safe).not.toContain("<fixture text>")` (L134), `expect(safe)` (L134)

#### should handle special characters

- **Declaration** [tests/unit/fileValidation.test.js:137](Production/b2b-backend/tests/unit/fileValidation.test.js#L137) `File Validation Service - Unit Tests`, `sanitizeFilename()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.sanitizeFilename` (L139)
- **Expected assertions** `expect(safe).toMatch("<fixture text>")` (L142), `expect(safe)` (L142), `expect(safe).toContain("<fixture text>")` (L143), `expect(safe)` (L143)

#### should handle Unicode characters

- **Declaration** [tests/unit/fileValidation.test.js:146](Production/b2b-backend/tests/unit/fileValidation.test.js#L146) `File Validation Service - Unit Tests`, `sanitizeFilename()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.sanitizeFilename` (L148)
- **Expected assertions** `expect(safe).toBeDefined()` (L150), `expect(safe)` (L150), `expect(safe.length).toBeGreaterThan(0)` (L151), `expect(safe.length)` (L151), `expect(safe).toMatch("<fixture text>")` (L152), `expect(safe)` (L152)

#### should preserve valid filename with unique prefix

- **Declaration** [tests/unit/fileValidation.test.js:155](Production/b2b-backend/tests/unit/fileValidation.test.js#L155) `File Validation Service - Unit Tests`, `sanitizeFilename()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.sanitizeFilename` (L157)
- **Expected assertions** `expect(safe).toMatch("<fixture text>")` (L160), `expect(safe)` (L160), `expect(safe).toContain("<fixture text>")` (L161), `expect(safe)` (L161)

#### should handle very long filenames

- **Declaration** [tests/unit/fileValidation.test.js:164](Production/b2b-backend/tests/unit/fileValidation.test.js#L164) `File Validation Service - Unit Tests`, `sanitizeFilename()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `a.repeat` (L165), `fileValidation.sanitizeFilename` (L166)
- **Expected assertions** `expect(safe.length).toBeLessThanOrEqual(255)` (L168), `expect(safe.length)` (L168), `expect(safe).toMatch("<fixture text>")` (L169), `expect(safe)` (L169)

#### should handle edge case filenames

- **Declaration** [tests/unit/fileValidation.test.js:172](Production/b2b-backend/tests/unit/fileValidation.test.js#L172) `File Validation Service - Unit Tests`, `sanitizeFilename()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.sanitizeFilename` (L174)
- **Expected assertions** `expect(safe).toBeDefined()` (L177), `expect(safe)` (L177), `expect(safe).toMatch("<fixture text>")` (L178), `expect(safe)` (L178)

#### should detect suspicious file signatures at file start for non-image uploads

- **Declaration** [tests/unit/fileValidation.test.js:183](Production/b2b-backend/tests/unit/fileValidation.test.js#L183) `File Validation Service - Unit Tests`, `basicMalwareCheck()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Buffer.from` (L184), `fileValidation.basicMalwareCheck` (L186), `fileValidation.basicMalwareCheck` (L187)
- **Expected assertions** `expect(() => fileValidation.basicMalwareCheck(exeBuffer, { category: "<fixture text>" })).toThrow(AppError)` (L186), `expect(() => fileValidation.basicMalwareCheck(exeBuffer, { category: "<fixture text>" }))` (L186), `expect(() => fileValidation.basicMalwareCheck(exeBuffer, { category: "<fixture text>" })).toThrow("<fixture text>")` (L187), `expect(() => fileValidation.basicMalwareCheck(exeBuffer, { category: "<fixture text>" }))` (L187)

#### should detect script injection attempts

- **Declaration** [tests/unit/fileValidation.test.js:190](Production/b2b-backend/tests/unit/fileValidation.test.js#L190) `File Validation Service - Unit Tests`, `basicMalwareCheck()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Buffer.from` (L191), `fileValidation.basicMalwareCheck` (L193), `fileValidation.basicMalwareCheck` (L194)
- **Expected assertions** `expect(() => fileValidation.basicMalwareCheck(scriptBuffer, { category: "<fixture text>" })).toThrow(AppError)` (L193), `expect(() => fileValidation.basicMalwareCheck(scriptBuffer, { category: "<fixture text>" }))` (L193), `expect(() => fileValidation.basicMalwareCheck(scriptBuffer, { category: "<fixture text>" })).toThrow("<fixture text>")` (L194), `expect(() => fileValidation.basicMalwareCheck(scriptBuffer, { category: "<fixture text>" }))` (L194)

#### should accept normal image file

- **Declaration** [tests/unit/fileValidation.test.js:197](Production/b2b-backend/tests/unit/fileValidation.test.js#L197) `File Validation Service - Unit Tests`, `basicMalwareCheck()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Buffer.from` (L198), `fileValidation.basicMalwareCheck` (L200)
- **Expected assertions** `expect(result).toBe(true)` (L201), `expect(result)` (L201)

#### should accept validated image buffers that contain PK byte sequences

- **Declaration** [tests/unit/fileValidation.test.js:204](Production/b2b-backend/tests/unit/fileValidation.test.js#L204) `File Validation Service - Unit Tests`, `basicMalwareCheck()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Buffer.alloc` (L205), `fileValidation.basicMalwareCheck` (L213)
- **Expected assertions** `expect(result).toBe(true)` (L214), `expect(result)` (L214)

#### should reject vbaProject files

- **Declaration** [tests/unit/fileValidation.test.js:217](Production/b2b-backend/tests/unit/fileValidation.test.js#L217) `File Validation Service - Unit Tests`, `basicMalwareCheck()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Buffer.from` (L218), `fileValidation.basicMalwareCheck` (L220), `fileValidation.basicMalwareCheck` (L221)
- **Expected assertions** `expect(() => fileValidation.basicMalwareCheck(macroBuffer, { category: "<fixture text>" })).toThrow(AppError)` (L220), `expect(() => fileValidation.basicMalwareCheck(macroBuffer, { category: "<fixture text>" }))` (L220), `expect(() => fileValidation.basicMalwareCheck(macroBuffer, { category: "<fixture text>" })).toThrow("<fixture text>")` (L221), `expect(() => fileValidation.basicMalwareCheck(macroBuffer, { category: "<fixture text>" }))` (L221)

#### should handle null file

- **Declaration** [tests/unit/fileValidation.test.js:226](Production/b2b-backend/tests/unit/fileValidation.test.js#L226) `File Validation Service - Unit Tests`, `Security & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L227), `fileValidation.validateFileUpload` (L228)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(null, "<fixture text>")).toThrow(AppError)` (L227), `expect(() => fileValidation.validateFileUpload(null, "<fixture text>"))` (L227), `expect(() => fileValidation.validateFileUpload(null, "<fixture text>")).toThrow("<fixture text>")` (L228), `expect(() => fileValidation.validateFileUpload(null, "<fixture text>"))` (L228)

#### should handle missing originalname

- **Declaration** [tests/unit/fileValidation.test.js:231](Production/b2b-backend/tests/unit/fileValidation.test.js#L231) `File Validation Service - Unit Tests`, `Security & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L238)
- **Expected assertions** `expect(() => fileValidation.validateFileUpload(file, "<fixture text>")).toThrow(AppError)` (L238), `expect(() => fileValidation.validateFileUpload(file, "<fixture text>"))` (L238)

#### should validate documents category

- **Declaration** [tests/unit/fileValidation.test.js:241](Production/b2b-backend/tests/unit/fileValidation.test.js#L241) `File Validation Service - Unit Tests`, `Security & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L248)
- **Expected assertions** `expect(result).toBe(true)` (L249), `expect(result)` (L249)

#### should validate spreadsheets category

- **Declaration** [tests/unit/fileValidation.test.js:252](Production/b2b-backend/tests/unit/fileValidation.test.js#L252) `File Validation Service - Unit Tests`, `Security & Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fileValidation.validateFileUpload` (L259)
- **Expected assertions** `expect(result).toBe(true)` (L260), `expect(result)` (L260)

### tests/unit/fraudDetection.test.js

- **Source** [tests/unit/fraudDetection.test.js:1](Production/b2b-backend/tests/unit/fraudDetection.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`), [src/services/fraudDetection.service.js](Production/b2b-backend/src/services/fraudDetection.service.js) (`fraudDetection`), [src/config/redis.js](Production/b2b-backend/src/config/redis.js) (`redisClient`)
- **Suite and modifiers** `Fraud Detection Service - Unit Tests · describe` (L5), `trackLoginAttempt() · describe` (L12), `trackOTPAttempt() · describe` (L50), `trackPaymentAttempt() · describe` (L75), `blockUser() · describe` (L122), `isUserBlocked() · describe` (L143), `Pattern Detection · describe` (L170), `Edge Cases · describe` (L203)
- **Setup, teardown and mocks** `beforeEach` (L6), `setTimeout` (L163)
- **Current file outcome** passed · 19 result cases
- **Historical artifact file outcome** passed · 19 result cases

#### should allow first login attempt

- **Declaration** [tests/unit/fraudDetection.test.js:13](Production/b2b-backend/tests/unit/fraudDetection.test.js#L13) `Fraud Detection Service - Unit Tests`, `trackLoginAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackLoginAttempt` (L15)
- **Expected assertions** `expect(result).toBeDefined()` (L17), `expect(result)` (L17), `expect(result.attempts).toBe(1)` (L18), `expect(result.attempts)` (L18), `expect(result.remaining).toBe(4)` (L19), `expect(result.remaining)` (L19)

#### should block after 5 failed attempts

- **Declaration** [tests/unit/fraudDetection.test.js:22](Production/b2b-backend/tests/unit/fraudDetection.test.js#L22) `Fraud Detection Service - Unit Tests`, `trackLoginAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackLoginAttempt` (L27), `fraudDetection.trackLoginAttempt` (L32)
- **Expected assertions** `expect( fraudDetection.trackLoginAttempt(userId, "<fixture text>") ).rejects.toThrow("<fixture text>")` (L31), `expect( fraudDetection.trackLoginAttempt(userId, "<fixture text>") )` (L31)

#### should reset attempts after expiry time

- **Declaration** [tests/unit/fraudDetection.test.js:36](Production/b2b-backend/tests/unit/fraudDetection.test.js#L36) `Fraud Detection Service - Unit Tests`, `trackLoginAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackLoginAttempt` (L39), `fraudDetection.trackLoginAttempt` (L40), `redisClient.del` (L43), `fraudDetection.trackLoginAttempt` (L45)
- **Expected assertions** `expect((await fraudDetection.trackLoginAttempt(userId, "<fixture text>")).attempts).toBe(2)` (L40), `expect((await fraudDetection.trackLoginAttempt(userId, "<fixture text>")).attempts)` (L40), `expect(result.attempts).toBe(1)` (L46), `expect(result.attempts)` (L46)

#### should allow OTP verification attempts

- **Declaration** [tests/unit/fraudDetection.test.js:51](Production/b2b-backend/tests/unit/fraudDetection.test.js#L51) `Fraud Detection Service - Unit Tests`, `trackOTPAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackOTPAttempt` (L53)
- **Expected assertions** `expect(result).toBeDefined()` (L55), `expect(result)` (L55), `expect(result.attempts).toBeLessThanOrEqual(3)` (L56), `expect(result.attempts)` (L56), `expect(result.remaining).toBeGreaterThanOrEqual(0)` (L57), `expect(result.remaining)` (L57)

#### should block after 3 failed OTP attempts

- **Declaration** [tests/unit/fraudDetection.test.js:60](Production/b2b-backend/tests/unit/fraudDetection.test.js#L60) `Fraud Detection Service - Unit Tests`, `trackOTPAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackOTPAttempt` (L65), `fraudDetection.trackOTPAttempt` (L70)
- **Expected assertions** `expect( fraudDetection.trackOTPAttempt(userId) ).rejects.toThrow("<fixture text>")` (L69), `expect( fraudDetection.trackOTPAttempt(userId) )` (L69)

#### should allow normal payment attempts

- **Declaration** [tests/unit/fraudDetection.test.js:76](Production/b2b-backend/tests/unit/fraudDetection.test.js#L76) `Fraud Detection Service - Unit Tests`, `trackPaymentAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackPaymentAttempt` (L78)
- **Expected assertions** `expect(result).toBeDefined()` (L80), `expect(result)` (L80), `expect(result.hourlyAttempts).toBeGreaterThan(0)` (L81), `expect(result.hourlyAttempts)` (L81), `expect(result.dailyPayments).toBeGreaterThan(0)` (L82), `expect(result.dailyPayments)` (L82)

#### should block excessive payment attempts per hour

- **Declaration** [tests/unit/fraudDetection.test.js:85](Production/b2b-backend/tests/unit/fraudDetection.test.js#L85) `Fraud Detection Service - Unit Tests`, `trackPaymentAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackPaymentAttempt` (L90), `fraudDetection.trackPaymentAttempt` (L95)
- **Expected assertions** `expect( fraudDetection.trackPaymentAttempt(userId, 5000) ).rejects.toThrow("<fixture text>")` (L94), `expect( fraudDetection.trackPaymentAttempt(userId, 5000) )` (L94)

#### should flag large amount transactions

- **Declaration** [tests/unit/fraudDetection.test.js:99](Production/b2b-backend/tests/unit/fraudDetection.test.js#L99) `Fraud Detection Service - Unit Tests`, `trackPaymentAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackPaymentAttempt` (L104)
- **Expected assertions** `expect( fraudDetection.trackPaymentAttempt(userId, 1000001) // Exceeds 1000000 threshold ).rejects.toThrow("<fixture text>")` (L103), `expect( fraudDetection.trackPaymentAttempt(userId, 1000001) // Exceeds 1000000 threshold )` (L103)

#### should flag rapid payment attempts

- **Declaration** [tests/unit/fraudDetection.test.js:108](Production/b2b-backend/tests/unit/fraudDetection.test.js#L108) `Fraud Detection Service - Unit Tests`, `trackPaymentAttempt()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackPaymentAttempt` (L112), `fraudDetection.trackPaymentAttempt` (L113), `fraudDetection.trackPaymentAttempt` (L114)
- **Expected assertions** `expect(result1.hourlyAttempts).toBe(1)` (L116), `expect(result1.hourlyAttempts)` (L116), `expect(result2.hourlyAttempts).toBe(2)` (L117), `expect(result2.hourlyAttempts)` (L117), `expect(result3.hourlyAttempts).toBe(3)` (L118), `expect(result3.hourlyAttempts)` (L118)

#### should block user for specified duration

- **Declaration** [tests/unit/fraudDetection.test.js:123](Production/b2b-backend/tests/unit/fraudDetection.test.js#L123) `Fraud Detection Service - Unit Tests`, `blockUser()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.blockUser` (L125), `fraudDetection.isUserBlocked` (L127)
- **Expected assertions** `expect(result.blocked).toBe(true)` (L128), `expect(result.blocked)` (L128)

#### should store block reason

- **Declaration** [tests/unit/fraudDetection.test.js:131](Production/b2b-backend/tests/unit/fraudDetection.test.js#L131) `Fraud Detection Service - Unit Tests`, `blockUser()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.blockUser` (L135), `fraudDetection.isUserBlocked` (L137)
- **Expected assertions** `expect(blockInfo.blocked).toBe(true)` (L138), `expect(blockInfo.blocked)` (L138), `expect(blockInfo.reason).toBe(reason)` (L139), `expect(blockInfo.reason)` (L139)

#### should return false for non-blocked user

- **Declaration** [tests/unit/fraudDetection.test.js:144](Production/b2b-backend/tests/unit/fraudDetection.test.js#L144) `Fraud Detection Service - Unit Tests`, `isUserBlocked()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.isUserBlocked` (L145)
- **Expected assertions** `expect(result.blocked).toBe(false)` (L146), `expect(result.blocked)` (L146)

#### should return true for blocked user

- **Declaration** [tests/unit/fraudDetection.test.js:149](Production/b2b-backend/tests/unit/fraudDetection.test.js#L149) `Fraud Detection Service - Unit Tests`, `isUserBlocked()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.blockUser` (L151), `fraudDetection.isUserBlocked` (L153)
- **Expected assertions** `expect(result.blocked).toBe(true)` (L154), `expect(result.blocked)` (L154), `expect(result.reason).toBe("<fixture text>")` (L155), `expect(result.reason)` (L155)

#### should return false after block expires

- **Declaration** [tests/unit/fraudDetection.test.js:158](Production/b2b-backend/tests/unit/fraudDetection.test.js#L158) `Fraud Detection Service - Unit Tests`, `isUserBlocked()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.blockUser` (L160), `setTimeout` (L163), `fraudDetection.isUserBlocked` (L165)
- **Expected assertions** `expect(result.blocked).toBe(false)` (L166), `expect(result.blocked)` (L166)

#### should detect velocity abuse

- **Declaration** [tests/unit/fraudDetection.test.js:171](Production/b2b-backend/tests/unit/fraudDetection.test.js#L171) `Fraud Detection Service - Unit Tests`, `Pattern Detection`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackLoginAttempt` (L176), `fraudDetection.trackLoginAttempt` (L181)
- **Expected assertions** `expect( fraudDetection.trackLoginAttempt(userId, "<fixture text>") ).rejects.toThrow("<fixture text>")` (L180), `expect( fraudDetection.trackLoginAttempt(userId, "<fixture text>") )` (L180)

#### should track suspicious patterns

- **Declaration** [tests/unit/fraudDetection.test.js:185](Production/b2b-backend/tests/unit/fraudDetection.test.js#L185) `Fraud Detection Service - Unit Tests`, `Pattern Detection`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackLoginAttempt` (L190), `fraudDetection.analyzeSuspiciousPatterns` (L194)
- **Expected assertions** `expect(result).toBeDefined()` (L198), `expect(result)` (L198), `expect(result.suspicious).toBeDefined()` (L199), `expect(result.suspicious)` (L199)

#### should handle Redis connection errors gracefully

- **Declaration** [tests/unit/fraudDetection.test.js:204](Production/b2b-backend/tests/unit/fraudDetection.test.js#L204) `Fraud Detection Service - Unit Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackLoginAttempt` (L206)
- **Expected assertions** `expect(result).toBeDefined()` (L207), `expect(result)` (L207), `expect(result.attempts).toBeDefined()` (L208), `expect(result.attempts)` (L208)

#### should handle invalid user IDs

- **Declaration** [tests/unit/fraudDetection.test.js:211](Production/b2b-backend/tests/unit/fraudDetection.test.js#L211) `Fraud Detection Service - Unit Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackLoginAttempt` (L212)
- **Expected assertions** `expect(result).toBeDefined()` (L213), `expect(result)` (L213), `expect(result.attempts).toBeDefined()` (L214), `expect(result.attempts)` (L214)

#### should handle negative amounts

- **Declaration** [tests/unit/fraudDetection.test.js:217](Production/b2b-backend/tests/unit/fraudDetection.test.js#L217) `Fraud Detection Service - Unit Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `fraudDetection.trackPaymentAttempt` (L219)
- **Expected assertions** `expect(result).toBeDefined()` (L220), `expect(result)` (L220), `expect(result.hourlyAttempts).toBeDefined()` (L221), `expect(result.hourlyAttempts)` (L221)

### tests/unit/geocoding.service.test.js

- **Source** [tests/unit/geocoding.service.test.js:1](Production/b2b-backend/tests/unit/geocoding.service.test.js#L1)
- **Subject, fixtures and helpers** [src/services/geocoding.service.js](Production/b2b-backend/src/services/geocoding.service.js) (`addressFingerprint`, `formatGeocodingQuery`, `geocodeAddress`)
- **Suite and modifiers** `geocoding service · describe` (L3)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### builds a stable server-side query without requiring coordinates

- **Declaration** [tests/unit/geocoding.service.test.js:6](Production/b2b-backend/tests/unit/geocoding.service.test.js#L6) `geocoding service`, `test`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `formatGeocodingQuery` (L7), `addressFingerprint` (L8)
- **Expected assertions** `expect(formatGeocodingQuery(address)).toContain("<fixture text>")` (L7), `expect(formatGeocodingQuery(address))` (L7), `expect(addressFingerprint(address)).toHaveLength(64)` (L8), `expect(addressFingerprint(address))` (L8)

#### maps a provider result to internal coordinates

- **Declaration** [tests/unit/geocoding.service.test.js:11](Production/b2b-backend/tests/unit/geocoding.service.test.js#L11) `geocoding service`, `test`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `geocodeAddress` (L14)
- **Expected assertions** `expect(geocodeAddress(address)).resolves.toMatchObject({ latitude: 17.385, longitude: 78.4867 })` (L14), `expect(geocodeAddress(address))` (L14)

#### rejects an unresolvable address

- **Declaration** [tests/unit/geocoding.service.test.js:18](Production/b2b-backend/tests/unit/geocoding.service.test.js#L18) `geocoding service`, `test`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `geocodeAddress` (L21)
- **Expected assertions** `expect(geocodeAddress(address)).rejects.toMatchObject({ code: "<fixture text>" })` (L21), `expect(geocodeAddress(address))` (L21)

### tests/unit/loginIdentifier.test.js

- **Source** [tests/unit/loginIdentifier.test.js:1](Production/b2b-backend/tests/unit/loginIdentifier.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `expect`, `it`), [src/utils/loginIdentifier.js](Production/b2b-backend/src/utils/loginIdentifier.js) (`normalizeLoginIdentifier`)
- **Suite and modifiers** `normalizeLoginIdentifier · describe` (L4)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** passed · 3 result cases

#### normalizes 10-digit mobile numbers

- **Declaration** [tests/unit/loginIdentifier.test.js:5](Production/b2b-backend/tests/unit/loginIdentifier.test.js#L5) `normalizeLoginIdentifier`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `normalizeLoginIdentifier` (L6)
- **Expected assertions** `expect(normalizeLoginIdentifier("<fixture text>")).toEqual({ email: null, mobile: "<fixture text>", raw: "<fixture text>", })` (L6), `expect(normalizeLoginIdentifier("<fixture text>"))` (L6)

#### strips +91 country code

- **Declaration** [tests/unit/loginIdentifier.test.js:13](Production/b2b-backend/tests/unit/loginIdentifier.test.js#L13) `normalizeLoginIdentifier`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `normalizeLoginIdentifier` (L14)
- **Expected assertions** `expect(normalizeLoginIdentifier("<fixture text>")).toEqual({ email: null, mobile: "<fixture text>", raw: "<fixture text>", })` (L14), `expect(normalizeLoginIdentifier("<fixture text>"))` (L14)

#### normalizes email to lowercase

- **Declaration** [tests/unit/loginIdentifier.test.js:21](Production/b2b-backend/tests/unit/loginIdentifier.test.js#L21) `normalizeLoginIdentifier`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `normalizeLoginIdentifier` (L22)
- **Expected assertions** `expect(normalizeLoginIdentifier("<fixture text>")).toEqual({ email: "<fixture text>", mobile: null, raw: "<fixture text>", })` (L22), `expect(normalizeLoginIdentifier("<fixture text>"))` (L22)

### tests/unit/logistics.validation.test.js

- **Source** [tests/unit/logistics.validation.test.js:1](Production/b2b-backend/tests/unit/logistics.validation.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `expect`, `it`), [src/modules/logistics/logistics.validation.js](Production/b2b-backend/src/modules/logistics/logistics.validation.js) (`completeDeliverySchema`, `updateLocationSchema`)
- **Suite and modifiers** `delivery operation validation · describe` (L4)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### accepts bounded notes and supported proof references

- **Declaration** [tests/unit/logistics.validation.test.js:5](Production/b2b-backend/tests/unit/logistics.validation.test.js#L5) `delivery operation validation`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `completeDeliverySchema.validate` (L6)
- **Expected assertions** `expect(result.error).toBeUndefined()` (L10), `expect(result.error)` (L10)

#### rejects malformed proof and oversized notes

- **Declaration** [tests/unit/logistics.validation.test.js:13](Production/b2b-backend/tests/unit/logistics.validation.test.js#L13) `delivery operation validation`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `completeDeliverySchema.validate` (L14), `x.repeat` (L16)
- **Expected assertions** `expect(result.error).toBeDefined()` (L18), `expect(result.error)` (L18)

#### bounds location coordinates

- **Declaration** [tests/unit/logistics.validation.test.js:21](Production/b2b-backend/tests/unit/logistics.validation.test.js#L21) `delivery operation validation`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `updateLocationSchema.validate` (L22)
- **Expected assertions** `expect(result.error).toBeDefined()` (L26), `expect(result.error)` (L26)

### tests/unit/mongoSanitize.test.js

- **Source** [tests/unit/mongoSanitize.test.js:1](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`jest`), [src/middlewares/mongoSanitize.middleware.js](Production/b2b-backend/src/middlewares/mongoSanitize.middleware.js) (`mongoSanitizeMiddleware`)
- **Suite and modifiers** `mongoSanitizeMiddleware · describe` (L4), `mongoSanitizeMiddleware · describe` (L86)
- **Setup, teardown and mocks** `beforeEach` (L9), `beforeEach` (L91)
- **Current file outcome** passed · 10 result cases
- **Historical artifact file outcome** passed · 10 result cases

#### should remove keys starting with $ from req.body

- **Declaration** [tests/unit/mongoSanitize.test.js:21](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L21) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoSanitizeMiddleware` (L26)
- **Expected assertions** `expect(req.body.username).toBe("<fixture text>")` (L27), `expect(req.body.username)` (L27), `expect(req.body.password.$ne).toBeUndefined()` (L28), `expect(req.body.password.$ne)` (L28), `expect(next).toHaveBeenCalled()` (L29), `expect(next)` (L29)

#### should remove keys containing . from req.query

- **Declaration** [tests/unit/mongoSanitize.test.js:32](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L32) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoSanitizeMiddleware` (L37)
- **Expected assertions** `expect(req.query.sort).toBe("<fixture text>")` (L38), `expect(req.query.sort)` (L38), `expect(req.query["<fixture text>"]).toBeUndefined()` (L39), `expect(req.query["<fixture text>"])` (L39), `expect(next).toHaveBeenCalled()` (L40), `expect(next)` (L40)

#### should remove keys starting with $ from req.params

- **Declaration** [tests/unit/mongoSanitize.test.js:43](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L43) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoSanitizeMiddleware` (L47)
- **Expected assertions** `expect(req.params.id.$gt).toBeUndefined()` (L48), `expect(req.params.id.$gt)` (L48), `expect(next).toHaveBeenCalled()` (L49), `expect(next)` (L49)

#### should handle nested objects and arrays

- **Declaration** [tests/unit/mongoSanitize.test.js:52](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L52) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoSanitizeMiddleware` (L63)
- **Expected assertions** `expect(req.body.filters[0].op.$regex).toBeUndefined()` (L64), `expect(req.body.filters[0].op.$regex)` (L64), `expect(req.body.filters[1].value).toBe("<fixture text>")` (L65), `expect(req.body.filters[1].value)` (L65), `expect(req.body.nested.attack.$where).toBeUndefined()` (L66), `expect(req.body.nested.attack.$where)` (L66), `expect(req.body.nested.safe).toBe("<fixture text>")` (L67), `expect(req.body.nested.safe)` (L67), `expect(next).toHaveBeenCalled()` (L68), `expect(next)` (L68)

#### should not remove valid keys

- **Declaration** [tests/unit/mongoSanitize.test.js:71](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L71) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `JSON.parse` (L79), `JSON.stringify` (L79), `mongoSanitizeMiddleware` (L80)
- **Expected assertions** `expect(req.body).toEqual(originalBody)` (L81), `expect(req.body)` (L81), `expect(next).toHaveBeenCalled()` (L82), `expect(next)` (L82)

#### should remove keys starting with $ from req.body

- **Declaration** [tests/unit/mongoSanitize.test.js:103](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L103) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoSanitizeMiddleware` (L108)
- **Expected assertions** `expect(req.body.username).toBe("<fixture text>")` (L109), `expect(req.body.username)` (L109), `expect(req.body.password.$ne).toBeUndefined()` (L110), `expect(req.body.password.$ne)` (L110), `expect(next).toHaveBeenCalled()` (L111), `expect(next)` (L111)

#### should remove keys containing . from req.query

- **Declaration** [tests/unit/mongoSanitize.test.js:114](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L114) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoSanitizeMiddleware` (L119)
- **Expected assertions** `expect(req.query.sort).toBe("<fixture text>")` (L120), `expect(req.query.sort)` (L120), `expect(req.query["<fixture text>"]).toBeUndefined()` (L121), `expect(req.query["<fixture text>"])` (L121), `expect(next).toHaveBeenCalled()` (L122), `expect(next)` (L122)

#### should remove keys starting with $ from req.params

- **Declaration** [tests/unit/mongoSanitize.test.js:125](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L125) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoSanitizeMiddleware` (L129)
- **Expected assertions** `expect(req.params.id.$gt).toBeUndefined()` (L130), `expect(req.params.id.$gt)` (L130), `expect(next).toHaveBeenCalled()` (L131), `expect(next)` (L131)

#### should handle nested objects and arrays

- **Declaration** [tests/unit/mongoSanitize.test.js:134](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L134) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `mongoSanitizeMiddleware` (L145)
- **Expected assertions** `expect(req.body.filters[0].op.$regex).toBeUndefined()` (L146), `expect(req.body.filters[0].op.$regex)` (L146), `expect(req.body.filters[1].value).toBe("<fixture text>")` (L147), `expect(req.body.filters[1].value)` (L147), `expect(req.body.nested.attack.$where).toBeUndefined()` (L148), `expect(req.body.nested.attack.$where)` (L148), `expect(req.body.nested.safe).toBe("<fixture text>")` (L149), `expect(req.body.nested.safe)` (L149), `expect(next).toHaveBeenCalled()` (L150), `expect(next)` (L150)

#### should not remove valid keys

- **Declaration** [tests/unit/mongoSanitize.test.js:153](Production/b2b-backend/tests/unit/mongoSanitize.test.js#L153) `mongoSanitizeMiddleware`, `test`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `JSON.parse` (L161), `JSON.stringify` (L161), `mongoSanitizeMiddleware` (L162)
- **Expected assertions** `expect(req.body).toEqual(originalBody)` (L163), `expect(req.body)` (L163), `expect(next).toHaveBeenCalled()` (L164), `expect(next)` (L164)

### tests/unit/order.paymentCompletedFilter.test.js

- **Source** [tests/unit/order.paymentCompletedFilter.test.js:1](Production/b2b-backend/tests/unit/order.paymentCompletedFilter.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`), [src/modules/order/order.service.js](Production/b2b-backend/src/modules/order/order.service.js) (`buildPaymentCompletedFilter`), [src/constants/paymentStatus.js](Production/b2b-backend/src/constants/paymentStatus.js) (`PAYMENT_STATUS`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`)
- **Suite and modifiers** `buildPaymentCompletedFilter · describe` (L6)
- **Current file outcome** passed · 1 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### includes PAID payments and delivered/completed COD orders

- **Declaration** [tests/unit/order.paymentCompletedFilter.test.js:7](Production/b2b-backend/tests/unit/order.paymentCompletedFilter.test.js#L7) `buildPaymentCompletedFilter`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `buildPaymentCompletedFilter` (L8)
- **Expected assertions** `expect(buildPaymentCompletedFilter()).toEqual({ $or: [ { paymentStatus: PAYMENT_STATUS.PAID }, { paymentMethod: "<fixture text>", status: { $in: [ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED] }, }, ], })` (L8), `expect(buildPaymentCompletedFilter())` (L8)

### tests/unit/orderStatusSync.test.js

- **Source** [tests/unit/orderStatusSync.test.js:1](Production/b2b-backend/tests/unit/orderStatusSync.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`), [src/modules/order/orderStatusSync.js](Production/b2b-backend/src/modules/order/orderStatusSync.js) (`mapLogisticsStatusToOrderStatus`, `shouldApplyDeliveryOrderStatus`, `LOGISTICS_TO_ORDER_STATUS`), [src/constants/orderStatus.js](Production/b2b-backend/src/constants/orderStatus.js) (`ORDER_STATUS`), [src/constants/deliveryStatus.js](Production/b2b-backend/src/constants/deliveryStatus.js) (`DELIVERY_STATUS`)
- **Suite and modifiers** `orderStatusSync · describe` (L10)
- **Current file outcome** passed · 5 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### maps logistics statuses to canonical order statuses

- **Declaration** [tests/unit/orderStatusSync.test.js:11](Production/b2b-backend/tests/unit/orderStatusSync.test.js#L11) `orderStatusSync`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `mapLogisticsStatusToOrderStatus` (L12), `mapLogisticsStatusToOrderStatus` (L13), `mapLogisticsStatusToOrderStatus` (L14), `mapLogisticsStatusToOrderStatus` (L15), `mapLogisticsStatusToOrderStatus` (L18), `mapLogisticsStatusToOrderStatus` (L19)
- **Expected assertions** `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.ASSIGNED)).toBe(ORDER_STATUS.ASSIGNED)` (L12), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.ASSIGNED))` (L12), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.ACCEPTED)).toBe(ORDER_STATUS.ACCEPTED)` (L13), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.ACCEPTED))` (L13), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.PICKED)).toBe(ORDER_STATUS.PICKED_UP)` (L14), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.PICKED))` (L14), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.OUT_FOR_DELIVERY)).toBe( ORDER_STATUS.OUT_FOR_DELIVERY )` (L15), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.OUT_FOR_DELIVERY))` (L15), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.DELIVERED)).toBe(ORDER_STATUS.DELIVERED)` (L18), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.DELIVERED))` (L18), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.FAILED)).toBe(ORDER_STATUS.DELIVERY_FAILED)` (L19), `expect(mapLogisticsStatusToOrderStatus(DELIVERY_STATUS.FAILED))` (L19)

#### exposes full logistics mapping table

- **Declaration** [tests/unit/orderStatusSync.test.js:22](Production/b2b-backend/tests/unit/orderStatusSync.test.js#L22) `orderStatusSync`, `it`
- **Current case outcome** `passed`
- **Expected assertions** `expect(LOGISTICS_TO_ORDER_STATUS[DELIVERY_STATUS.COMPLETED]).toBe(ORDER_STATUS.COMPLETED)` (L23), `expect(LOGISTICS_TO_ORDER_STATUS[DELIVERY_STATUS.COMPLETED])` (L23), `expect(LOGISTICS_TO_ORDER_STATUS[DELIVERY_STATUS.CANCELLED]).toBe(ORDER_STATUS.CANCELLED)` (L24), `expect(LOGISTICS_TO_ORDER_STATUS[DELIVERY_STATUS.CANCELLED])` (L24)

#### allows delivery phase transitions from packed order state

- **Declaration** [tests/unit/orderStatusSync.test.js:27](Production/b2b-backend/tests/unit/orderStatusSync.test.js#L27) `orderStatusSync`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `shouldApplyDeliveryOrderStatus` (L28), `shouldApplyDeliveryOrderStatus` (L29), `shouldApplyDeliveryOrderStatus` (L31)
- **Expected assertions** `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.PACKED, ORDER_STATUS.ASSIGNED)).toBe(true)` (L28), `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.PACKED, ORDER_STATUS.ASSIGNED))` (L28), `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.ASSIGNED, ORDER_STATUS.ACCEPTED)).toBe(true)` (L29), `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.ASSIGNED, ORDER_STATUS.ACCEPTED))` (L29), `expect( shouldApplyDeliveryOrderStatus(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERED) ).toBe(true)` (L30), `expect( shouldApplyDeliveryOrderStatus(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERED) )` (L30)

#### blocks backwards delivery transitions

- **Declaration** [tests/unit/orderStatusSync.test.js:35](Production/b2b-backend/tests/unit/orderStatusSync.test.js#L35) `orderStatusSync`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `shouldApplyDeliveryOrderStatus` (L36), `shouldApplyDeliveryOrderStatus` (L39)
- **Expected assertions** `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.DELIVERED, ORDER_STATUS.OUT_FOR_DELIVERY)).toBe( false )` (L36), `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.DELIVERED, ORDER_STATUS.OUT_FOR_DELIVERY))` (L36), `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.ACCEPTED, ORDER_STATUS.ASSIGNED)).toBe(false)` (L39), `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.ACCEPTED, ORDER_STATUS.ASSIGNED))` (L39)

#### always applies failure statuses

- **Declaration** [tests/unit/orderStatusSync.test.js:42](Production/b2b-backend/tests/unit/orderStatusSync.test.js#L42) `orderStatusSync`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `shouldApplyDeliveryOrderStatus` (L43), `shouldApplyDeliveryOrderStatus` (L47)
- **Expected assertions** `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERY_FAILED)).toBe( true )` (L43), `expect(shouldApplyDeliveryOrderStatus(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERY_FAILED))` (L43), `expect( shouldApplyDeliveryOrderStatus(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.CUSTOMER_UNAVAILABLE) ).toBe(true)` (L46), `expect( shouldApplyDeliveryOrderStatus(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.CUSTOMER_UNAVAILABLE) )` (L46)

### tests/unit/passwordPolicy.test.js

- **Source** [tests/unit/passwordPolicy.test.js:1](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`, `afterEach`), [src/utils/passwordPolicy.js](Production/b2b-backend/src/utils/passwordPolicy.js) (`* as passwordPolicy`), [src/errors/AppError.js](Production/b2b-backend/src/errors/AppError.js) (`default as AppError`)
- **Suite and modifiers** `Password Policy Service - Unit Tests · describe` (L5), `validatePassword() · describe` (L20), `validatePassword() - relaxed mode (AUTH_STRICT_MODE=false) · describe` (L69), `calculatePasswordStrength() · describe` (L97), `checkPasswordBreach() · describe` (L123), `validatePasswordChange() · describe` (L140)
- **Setup, teardown and mocks** `beforeEach` (L8), `afterEach` (L12), `beforeEach` (L70)
- **Current file outcome** passed · 22 result cases
- **Historical artifact file outcome** passed · 22 result cases

#### should accept strong password

- **Declaration** [tests/unit/passwordPolicy.test.js:21](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L21) `Password Policy Service - Unit Tests`, `validatePassword()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L22)
- **Expected assertions** `expect(result).toBe(true)` (L23), `expect(result)` (L23)

#### should reject password shorter than 12 characters

- **Declaration** [tests/unit/passwordPolicy.test.js:26](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L26) `Password Policy Service - Unit Tests`, `validatePassword()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L28)
- **Expected assertions** `expect(() => { passwordPolicy.validatePassword("<fixture text>"); }).toThrow("<fixture text>")` (L27), `expect(() => { passwordPolicy.validatePassword("<fixture text>"); })` (L27)

#### should reject password without uppercase letter

- **Declaration** [tests/unit/passwordPolicy.test.js:32](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L32) `Password Policy Service - Unit Tests`, `validatePassword()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L34)
- **Expected assertions** `expect(() => { passwordPolicy.validatePassword("<fixture text>"); }).toThrow("<fixture text>")` (L33), `expect(() => { passwordPolicy.validatePassword("<fixture text>"); })` (L33)

#### should reject password without lowercase letter

- **Declaration** [tests/unit/passwordPolicy.test.js:38](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L38) `Password Policy Service - Unit Tests`, `validatePassword()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L40)
- **Expected assertions** `expect(() => { passwordPolicy.validatePassword("<fixture text>"); }).toThrow("<fixture text>")` (L39), `expect(() => { passwordPolicy.validatePassword("<fixture text>"); })` (L39)

#### should reject password without number

- **Declaration** [tests/unit/passwordPolicy.test.js:44](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L44) `Password Policy Service - Unit Tests`, `validatePassword()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L46)
- **Expected assertions** `expect(() => { passwordPolicy.validatePassword("<fixture text>"); }).toThrow("<fixture text>")` (L45), `expect(() => { passwordPolicy.validatePassword("<fixture text>"); })` (L45)

#### should reject password without special character

- **Declaration** [tests/unit/passwordPolicy.test.js:50](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L50) `Password Policy Service - Unit Tests`, `validatePassword()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L52)
- **Expected assertions** `expect(() => { passwordPolicy.validatePassword("<fixture text>"); }).toThrow("<fixture text>")` (L51), `expect(() => { passwordPolicy.validatePassword("<fixture text>"); })` (L51)

#### should reject sequential characters

- **Declaration** [tests/unit/passwordPolicy.test.js:56](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L56) `Password Policy Service - Unit Tests`, `validatePassword()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L58)
- **Expected assertions** `expect(() => { passwordPolicy.validatePassword("<fixture text>"); }).toThrow("<fixture text>")` (L57), `expect(() => { passwordPolicy.validatePassword("<fixture text>"); })` (L57)

#### should reject password with repeated characters

- **Declaration** [tests/unit/passwordPolicy.test.js:62](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L62) `Password Policy Service - Unit Tests`, `validatePassword()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L64)
- **Expected assertions** `expect(() => { passwordPolicy.validatePassword("<fixture text>"); }).toThrow("<fixture text>")` (L63), `expect(() => { passwordPolicy.validatePassword("<fixture text>"); })` (L63)

#### should accept 6-character password

- **Declaration** [tests/unit/passwordPolicy.test.js:74](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L74) `Password Policy Service - Unit Tests`, `validatePassword() - relaxed mode (AUTH_STRICT_MODE=false)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L75)
- **Expected assertions** `expect(passwordPolicy.validatePassword("<fixture text>")).toBe(true)` (L75), `expect(passwordPolicy.validatePassword("<fixture text>"))` (L75)

#### should accept simple alphanumeric password

- **Declaration** [tests/unit/passwordPolicy.test.js:78](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L78) `Password Policy Service - Unit Tests`, `validatePassword() - relaxed mode (AUTH_STRICT_MODE=false)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L79)
- **Expected assertions** `expect(passwordPolicy.validatePassword("<fixture text>")).toBe(true)` (L79), `expect(passwordPolicy.validatePassword("<fixture text>"))` (L79)

#### should reject password shorter than 6 characters

- **Declaration** [tests/unit/passwordPolicy.test.js:82](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L82) `Password Policy Service - Unit Tests`, `validatePassword() - relaxed mode (AUTH_STRICT_MODE=false)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L84)
- **Expected assertions** `expect(() => { passwordPolicy.validatePassword("<fixture text>"); }).toThrow("<fixture text>")` (L83), `expect(() => { passwordPolicy.validatePassword("<fixture text>"); })` (L83)

#### should allow common passwords in relaxed mode

- **Declaration** [tests/unit/passwordPolicy.test.js:88](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L88) `Password Policy Service - Unit Tests`, `validatePassword() - relaxed mode (AUTH_STRICT_MODE=false)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L89)
- **Expected assertions** `expect(passwordPolicy.validatePassword("<fixture text>")).toBe(true)` (L89), `expect(passwordPolicy.validatePassword("<fixture text>"))` (L89)

#### should allow sequential characters in relaxed mode

- **Declaration** [tests/unit/passwordPolicy.test.js:92](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L92) `Password Policy Service - Unit Tests`, `validatePassword() - relaxed mode (AUTH_STRICT_MODE=false)`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePassword` (L93)
- **Expected assertions** `expect(passwordPolicy.validatePassword("<fixture text>")).toBe(true)` (L93), `expect(passwordPolicy.validatePassword("<fixture text>"))` (L93)

#### should rate strong password as 80-100

- **Declaration** [tests/unit/passwordPolicy.test.js:98](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L98) `Password Policy Service - Unit Tests`, `calculatePasswordStrength()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.calculatePasswordStrength` (L99)
- **Expected assertions** `expect(strength).toBeGreaterThanOrEqual(80)` (L100), `expect(strength)` (L100), `expect(strength).toBeLessThanOrEqual(100)` (L101), `expect(strength)` (L101)

#### should rate medium password as 40-80

- **Declaration** [tests/unit/passwordPolicy.test.js:104](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L104) `Password Policy Service - Unit Tests`, `calculatePasswordStrength()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.calculatePasswordStrength` (L105)
- **Expected assertions** `expect(strength).toBeGreaterThanOrEqual(40)` (L106), `expect(strength)` (L106), `expect(strength).toBeLessThanOrEqual(80)` (L107), `expect(strength)` (L107)

#### should rate weak password as 0-60

- **Declaration** [tests/unit/passwordPolicy.test.js:110](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L110) `Password Policy Service - Unit Tests`, `calculatePasswordStrength()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.calculatePasswordStrength` (L111)
- **Expected assertions** `expect(strength).toBeGreaterThanOrEqual(0)` (L112), `expect(strength)` (L112), `expect(strength).toBeLessThanOrEqual(60)` (L113), `expect(strength)` (L113)

#### should return low score for very weak password

- **Declaration** [tests/unit/passwordPolicy.test.js:116](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L116) `Password Policy Service - Unit Tests`, `calculatePasswordStrength()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.calculatePasswordStrength` (L117)
- **Expected assertions** `expect(strength).toBeGreaterThanOrEqual(0)` (L118), `expect(strength)` (L118), `expect(strength).toBeLessThanOrEqual(40)` (L119), `expect(strength)` (L119)

#### should return breach info object

- **Declaration** [tests/unit/passwordPolicy.test.js:124](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L124) `Password Policy Service - Unit Tests`, `checkPasswordBreach()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.checkPasswordBreach` (L125)
- **Expected assertions** `expect(result).toHaveProperty("<fixture text>")` (L126), `expect(result)` (L126), `expect(result).toHaveProperty("<fixture text>")` (L127), `expect(result)` (L127), `expect(typeof result.breached).toBe("<fixture text>")` (L128), `expect(typeof result.breached)` (L128), `expect(typeof result.count).toBe("<fixture text>")` (L129), `expect(typeof result.count)` (L129)

#### should handle API errors gracefully

- **Declaration** [tests/unit/passwordPolicy.test.js:132](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L132) `Password Policy Service - Unit Tests`, `checkPasswordBreach()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.checkPasswordBreach` (L133)
- **Expected assertions** `expect(result).toHaveProperty("<fixture text>")` (L134), `expect(result)` (L134), `expect(result).toHaveProperty("<fixture text>")` (L135), `expect(result)` (L135), `expect(typeof result.breached).toBe("<fixture text>")` (L136), `expect(typeof result.breached)` (L136)

#### should accept valid password change

- **Declaration** [tests/unit/passwordPolicy.test.js:141](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L141) `Password Policy Service - Unit Tests`, `validatePasswordChange()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePasswordChange` (L143)
- **Expected assertions** `expect(() => { passwordPolicy.validatePasswordChange( "<fixture text>", "<fixture text>" ); }).not.toThrow()` (L142), `expect(() => { passwordPolicy.validatePasswordChange( "<fixture text>", "<fixture text>" ); })` (L142)

#### should reject if new password same as old

- **Declaration** [tests/unit/passwordPolicy.test.js:150](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L150) `Password Policy Service - Unit Tests`, `validatePasswordChange()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePasswordChange` (L152)
- **Expected assertions** `expect(() => { passwordPolicy.validatePasswordChange( "<fixture text>", "<fixture text>" ); }).toThrow("<fixture text>")` (L151), `expect(() => { passwordPolicy.validatePasswordChange( "<fixture text>", "<fixture text>" ); })` (L151)

#### should reject if new password fails validation

- **Declaration** [tests/unit/passwordPolicy.test.js:159](Production/b2b-backend/tests/unit/passwordPolicy.test.js#L159) `Password Policy Service - Unit Tests`, `validatePasswordChange()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `passwordPolicy.validatePasswordChange` (L161)
- **Expected assertions** `expect(() => { passwordPolicy.validatePasswordChange( "<fixture text>", "<fixture text>" ); }).toThrow(AppError)` (L160), `expect(() => { passwordPolicy.validatePasswordChange( "<fixture text>", "<fixture text>" ); })` (L160)

### tests/unit/product.test.js

- **Source** [tests/unit/product.test.js:1](Production/b2b-backend/tests/unit/product.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`), [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) (`generateTestProduct`, `assertValidationError`)
- **Suite and modifiers** `Product Module - Unit Tests · describe` (L12), `Product Data Validation · describe` (L17), `Product Price Calculations · describe` (L60), `Product Stock Management · describe` (L89), `Product Status · describe` (L120), `Product Category Assignment · describe` (L139), `Product Vendor Assignment · describe` (L148)
- **Setup, teardown and mocks** `beforeEach` (L13)
- **Current file outcome** passed · 13 result cases
- **Historical artifact file outcome** passed · 13 result cases

#### should validate required product fields

- **Declaration** [tests/unit/product.test.js:18](Production/b2b-backend/tests/unit/product.test.js#L18) `Product Module - Unit Tests`, `Product Data Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L19)
- **Expected assertions** `expect(validProduct).toHaveProperty("<fixture text>")` (L21), `expect(validProduct)` (L21), `expect(validProduct).toHaveProperty("<fixture text>")` (L22), `expect(validProduct)` (L22), `expect(validProduct).toHaveProperty("<fixture text>")` (L23), `expect(validProduct)` (L23), `expect(validProduct).toHaveProperty("<fixture text>")` (L24), `expect(validProduct)` (L24), `expect(validProduct.name).toBeTruthy()` (L25), `expect(validProduct.name)` (L25), `expect(validProduct.price).toBeGreaterThan(0)` (L26), `expect(validProduct.price)` (L26), `expect(validProduct.stock).toBeGreaterThanOrEqual(0)` (L27), `expect(validProduct.stock)` (L27)

#### should generate unique SKU for each product

- **Declaration** [tests/unit/product.test.js:30](Production/b2b-backend/tests/unit/product.test.js#L30) `Product Module - Unit Tests`, `Product Data Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L31), `generateTestProduct` (L32)
- **Expected assertions** `expect(product1.sku).toBeDefined()` (L34), `expect(product1.sku)` (L34), `expect(product2.sku).toBeDefined()` (L35), `expect(product2.sku)` (L35), `expect(product1.sku).not.toBe(product2.sku)` (L36), `expect(product1.sku)` (L36)

#### should handle MOQ (Minimum Order Quantity) validation

- **Declaration** [tests/unit/product.test.js:39](Production/b2b-backend/tests/unit/product.test.js#L39) `Product Module - Unit Tests`, `Product Data Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L40)
- **Expected assertions** `expect(isValidOrder).toBe(false)` (L46), `expect(isValidOrder)` (L46), `expect(productWithMOQ.moq).toBe(10)` (L47), `expect(productWithMOQ.moq)` (L47)

#### should allow order quantity equal to or above MOQ

- **Declaration** [tests/unit/product.test.js:50](Production/b2b-backend/tests/unit/product.test.js#L50) `Product Module - Unit Tests`, `Product Data Validation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L51)
- **Expected assertions** `expect(validQuantity >= productWithMOQ.moq).toBe(true)` (L55), `expect(validQuantity >= productWithMOQ.moq)` (L55), `expect(aboveMOQ >= productWithMOQ.moq).toBe(true)` (L56), `expect(aboveMOQ >= productWithMOQ.moq)` (L56)

#### should calculate correct total price for quantity

- **Declaration** [tests/unit/product.test.js:61](Production/b2b-backend/tests/unit/product.test.js#L61) `Product Module - Unit Tests`, `Product Price Calculations`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L62)
- **Expected assertions** `expect(totalPrice).toBe(10000)` (L67), `expect(totalPrice)` (L67)

#### should handle bulk pricing tiers

- **Declaration** [tests/unit/product.test.js:70](Production/b2b-backend/tests/unit/product.test.js#L70) `Product Module - Unit Tests`, `Product Price Calculations`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L71), `meetsMOQ` (L83), `meetsMOQ` (L84), `isBulkOrder` (L85)
- **Expected assertions** `expect(meetsMOQ(smallOrder)).toBe(false)` (L83), `expect(meetsMOQ(smallOrder))` (L83), `expect(meetsMOQ(bulkOrder)).toBe(true)` (L84), `expect(meetsMOQ(bulkOrder))` (L84), `expect(isBulkOrder(bulkOrder)).toBe(true)` (L85), `expect(isBulkOrder(bulkOrder))` (L85)

#### should validate stock availability

- **Declaration** [tests/unit/product.test.js:90](Production/b2b-backend/tests/unit/product.test.js#L90) `Product Module - Unit Tests`, `Product Stock Management`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L91)
- **Expected assertions** `expect(hasStock).toBe(true)` (L96), `expect(hasStock)` (L96), `expect(product.stock).toBe(50)` (L97), `expect(product.stock)` (L97)

#### should detect insufficient stock

- **Declaration** [tests/unit/product.test.js:100](Production/b2b-backend/tests/unit/product.test.js#L100) `Product Module - Unit Tests`, `Product Stock Management`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L101)
- **Expected assertions** `expect(hasStock).toBe(false)` (L106), `expect(hasStock)` (L106)

#### should calculate remaining stock after reservation

- **Declaration** [tests/unit/product.test.js:109](Production/b2b-backend/tests/unit/product.test.js#L109) `Product Module - Unit Tests`, `Product Stock Management`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Expected assertions** `expect(remainingStock).toBe(70)` (L115), `expect(remainingStock)` (L115), `expect(remainingStock).toBeGreaterThan(0)` (L116), `expect(remainingStock)` (L116)

#### should validate active product status

- **Declaration** [tests/unit/product.test.js:121](Production/b2b-backend/tests/unit/product.test.js#L121) `Product Module - Unit Tests`, `Product Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L122)
- **Expected assertions** `expect(activeProduct.status).toBe("<fixture text>")` (L124), `expect(activeProduct.status)` (L124), `expect(activeProduct.isActive).toBe(true)` (L125), `expect(activeProduct.isActive)` (L125)

#### should handle inactive products

- **Declaration** [tests/unit/product.test.js:128](Production/b2b-backend/tests/unit/product.test.js#L128) `Product Module - Unit Tests`, `Product Status`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L129)
- **Expected assertions** `expect(inactiveProduct.status).toBe("<fixture text>")` (L134), `expect(inactiveProduct.status)` (L134), `expect(inactiveProduct.isActive).toBe(false)` (L135), `expect(inactiveProduct.isActive)` (L135)

#### should have valid category reference

- **Declaration** [tests/unit/product.test.js:140](Production/b2b-backend/tests/unit/product.test.js#L140) `Product Module - Unit Tests`, `Product Category Assignment`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L141)
- **Expected assertions** `expect(product.categoryId).toBeDefined()` (L143), `expect(product.categoryId)` (L143), `expect(product.category).toBeDefined()` (L144), `expect(product.category)` (L144)

#### should have valid vendor reference

- **Declaration** [tests/unit/product.test.js:149](Production/b2b-backend/tests/unit/product.test.js#L149) `Product Module - Unit Tests`, `Product Vendor Assignment`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `generateTestProduct` (L150)
- **Expected assertions** `expect(product.vendorId).toBeDefined()` (L152), `expect(product.vendorId)` (L152)

### tests/unit/superAdminOperations.service.test.js

- **Source** [tests/unit/superAdminOperations.service.test.js:1](Production/b2b-backend/tests/unit/superAdminOperations.service.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `expect`, `test`), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js) (`dateRange`, `listTransactions`)
- **Suite and modifiers** `Super Admin V2 operations · describe` (L4)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### uses deterministic Asia/Kolkata boundaries for a selected date

- **Declaration** [tests/unit/superAdminOperations.service.test.js:5](Production/b2b-backend/tests/unit/superAdminOperations.service.test.js#L5) `Super Admin V2 operations`, `test`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `dateRange` (L6), `range.start.toISOString` (L7), `range.end.toISOString` (L8)
- **Expected assertions** `expect(range.start.toISOString()).toBe("<fixture text>")` (L7), `expect(range.start.toISOString())` (L7), `expect(range.end.toISOString()).toBe("<fixture text>")` (L8), `expect(range.end.toISOString())` (L8)

#### rejects reversed date ranges

- **Declaration** [tests/unit/superAdminOperations.service.test.js:11](Production/b2b-backend/tests/unit/superAdminOperations.service.test.js#L11) `Super Admin V2 operations`, `test`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `dateRange` (L12)
- **Expected assertions** `expect(() => dateRange({ startDate: "<fixture text>", endDate: "<fixture text>" })).toThrow("<fixture text>")` (L12), `expect(() => dateRange({ startDate: "<fixture text>", endDate: "<fixture text>" }))` (L12)

#### does not fabricate supplier payment records

- **Declaration** [tests/unit/superAdminOperations.service.test.js:15](Production/b2b-backend/tests/unit/superAdminOperations.service.test.js#L15) `Super Admin V2 operations`, `test`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `listTransactions` (L16)
- **Expected assertions** `expect(result.transactions).toEqual([])` (L17), `expect(result.transactions)` (L17), `expect(result.authoritativeSourceAvailable).toBe(true)` (L18), `expect(result.authoritativeSourceAvailable)` (L18), `expect(result.summary.totalAmount).toBe(0)` (L19), `expect(result.summary.totalAmount)` (L19)

### tests/unit/supplier.service.test.js

- **Source** [tests/unit/supplier.service.test.js:1](Production/b2b-backend/tests/unit/supplier.service.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`), [src/modules/supplier/supplier.service.js](Production/b2b-backend/src/modules/supplier/supplier.service.js) (`assertSupplierStatusTransition`), [src/constants/supplierStatus.js](Production/b2b-backend/src/constants/supplierStatus.js) (`SUPPLIER_STATUS`), [src/constants/roles.js](Production/b2b-backend/src/constants/roles.js) (`ROLES`), [src/errors/AppError.js](Production/b2b-backend/src/errors/AppError.js) (`default as AppError`)
- **Suite and modifiers** `Supplier status transitions · describe` (L9)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### allows the Phase 1.1 lifecycle

- **Declaration** [tests/unit/supplier.service.test.js:10](Production/b2b-backend/tests/unit/supplier.service.test.js#L10) `Supplier status transitions`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `assertSupplierStatusTransition` (L11), `assertSupplierStatusTransition` (L12), `assertSupplierStatusTransition` (L13), `assertSupplierStatusTransition` (L14)
- **Expected assertions** `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.PENDING, SUPPLIER_STATUS.APPROVED)).not.toThrow()` (L11), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.PENDING, SUPPLIER_STATUS.APPROVED))` (L11), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.APPROVED, SUPPLIER_STATUS.ACTIVE)).not.toThrow()` (L12), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.APPROVED, SUPPLIER_STATUS.ACTIVE))` (L12), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.ACTIVE, SUPPLIER_STATUS.INACTIVE)).not.toThrow()` (L13), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.ACTIVE, SUPPLIER_STATUS.INACTIVE))` (L13), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.INACTIVE, SUPPLIER_STATUS.ACTIVE)).not.toThrow()` (L14), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.INACTIVE, SUPPLIER_STATUS.ACTIVE))` (L14)

#### rejects skipped or reverse transitions

- **Declaration** [tests/unit/supplier.service.test.js:17](Production/b2b-backend/tests/unit/supplier.service.test.js#L17) `Supplier status transitions`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `assertSupplierStatusTransition` (L18), `assertSupplierStatusTransition` (L19), `assertSupplierStatusTransition` (L20), `assertSupplierStatusTransition` (L21)
- **Expected assertions** `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.PENDING, SUPPLIER_STATUS.ACTIVE)).toThrow(AppError)` (L18), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.PENDING, SUPPLIER_STATUS.ACTIVE))` (L18), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.APPROVED, SUPPLIER_STATUS.INACTIVE)).toThrow(AppError)` (L19), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.APPROVED, SUPPLIER_STATUS.INACTIVE))` (L19), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.ACTIVE, SUPPLIER_STATUS.APPROVED)).toThrow(AppError)` (L20), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.ACTIVE, SUPPLIER_STATUS.APPROVED))` (L20), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.PENDING, SUPPLIER_STATUS.INACTIVE)).toThrow(AppError)` (L21), `expect(() => assertSupplierStatusTransition(SUPPLIER_STATUS.PENDING, SUPPLIER_STATUS.INACTIVE))` (L21)

#### keeps Supplier as a centralized role without login mapping requirements

- **Declaration** [tests/unit/supplier.service.test.js:24](Production/b2b-backend/tests/unit/supplier.service.test.js#L24) `Supplier status transitions`, `it`
- **Current case outcome** `passed`
- **Expected assertions** `expect(ROLES.SUPPLIER).toBe("<fixture text>")` (L25), `expect(ROLES.SUPPLIER)` (L25)

### tests/unit/supplierOrderStatus.test.js

- **Source** [tests/unit/supplierOrderStatus.test.js:1](Production/b2b-backend/tests/unit/supplierOrderStatus.test.js#L1)
- **Subject, fixtures and helpers** [src/constants/supplierOrderStatus.js](Production/b2b-backend/src/constants/supplierOrderStatus.js) (`SUPPLIER_ORDER_STATUS`, `SUPPLIER_ORDER_TRANSITIONS`)
- **Suite and modifiers** `supplier order lifecycle · describe` (L3)
- **Current file outcome** passed · 2 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### allows the required procurement path

- **Declaration** [tests/unit/supplierOrderStatus.test.js:4](Production/b2b-backend/tests/unit/supplierOrderStatus.test.js#L4) `supplier order lifecycle`, `it`
- **Current case outcome** `passed`
- **Expected assertions** `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.ASSIGNED]).toContain(SUPPLIER_ORDER_STATUS.SENT)` (L5), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.ASSIGNED])` (L5), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.SENT]).toContain(SUPPLIER_ORDER_STATUS.ACKNOWLEDGED)` (L6), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.SENT])` (L6), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.COLLECTED]).toContain(SUPPLIER_ORDER_STATUS.RECEIVED_AT_WAREHOUSE)` (L7), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.COLLECTED])` (L7)

#### does not allow terminal supplier orders to be reopened

- **Declaration** [tests/unit/supplierOrderStatus.test.js:10](Production/b2b-backend/tests/unit/supplierOrderStatus.test.js#L10) `supplier order lifecycle`, `it`
- **Current case outcome** `passed`
- **Expected assertions** `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.RECEIVED_AT_WAREHOUSE]).toEqual([])` (L11), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.RECEIVED_AT_WAREHOUSE])` (L11), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.CANCELLED]).toEqual([])` (L12), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.CANCELLED])` (L12), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.REJECTED]).toEqual([])` (L13), `expect(SUPPLIER_ORDER_TRANSITIONS[SUPPLIER_ORDER_STATUS.REJECTED])` (L13)

### tests/unit/twoFactorAuth.test.js

- **Source** [tests/unit/twoFactorAuth.test.js:1](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `jest`, `beforeEach`), [src/services/twoFactorAuth.service.js](Production/b2b-backend/src/services/twoFactorAuth.service.js) (`twoFactorAuth`), `@otplib/preset-default` (`authenticator`)
- **Suite and modifiers** `Two-Factor Authentication Service - Unit Tests · describe` (L5), `generateSecret() · describe` (L6), `generateQRCode() · describe` (L31), `verifyToken() · describe` (L48), `generateBackupCodes() · describe` (L100), `validateLogin2FA() · describe` (L136), `Token Generation · describe` (L196), `Security · describe` (L219), `Edge Cases · describe` (L249)
- **Setup, teardown and mocks** `beforeEach` (L51), `beforeEach` (L140), `setTimeout` (L209)
- **Current file outcome** passed · 30 result cases
- **Historical artifact file outcome** passed · 30 result cases

#### should generate a valid secret

- **Declaration** [tests/unit/twoFactorAuth.test.js:7](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L7) `Two-Factor Authentication Service - Unit Tests`, `generateSecret()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L8)
- **Expected assertions** `expect(result).toBeDefined()` (L10), `expect(result)` (L10), `expect(result).toHaveProperty("<fixture text>")` (L11), `expect(result)` (L11), `expect(result.secret).toMatch("<fixture text>")` (L12), `expect(result.secret)` (L12)

#### should generate different secrets each time

- **Declaration** [tests/unit/twoFactorAuth.test.js:15](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L15) `Two-Factor Authentication Service - Unit Tests`, `generateSecret()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L16), `twoFactorAuth.generateSecret` (L17)
- **Expected assertions** `expect(secret1.secret).not.toBe(secret2.secret)` (L19), `expect(secret1.secret)` (L19)

#### should generate secret with email parameter

- **Declaration** [tests/unit/twoFactorAuth.test.js:22](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L22) `Two-Factor Authentication Service - Unit Tests`, `generateSecret()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L24)
- **Expected assertions** `expect(result).toBeDefined()` (L26), `expect(result)` (L26), `expect(result.secret).toBeDefined()` (L27), `expect(result.secret)` (L27)

#### should generate QR code data URL

- **Declaration** [tests/unit/twoFactorAuth.test.js:32](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L32) `Two-Factor Authentication Service - Unit Tests`, `generateQRCode()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L33), `twoFactorAuth.generateQRCode` (L34)
- **Expected assertions** `expect(qrCode).toBeDefined()` (L36), `expect(qrCode)` (L36), `expect(qrCode).toMatch("<fixture text>")` (L37), `expect(qrCode)` (L37)

#### should handle empty email/secret

- **Declaration** [tests/unit/twoFactorAuth.test.js:40](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L40) `Two-Factor Authentication Service - Unit Tests`, `generateQRCode()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateQRCode` (L42)
- **Expected assertions** `expect(qrCode).toBeDefined()` (L43), `expect(qrCode)` (L43), `expect(qrCode).toMatch("<fixture text>")` (L44), `expect(qrCode)` (L44)

#### should verify valid TOTP token

- **Declaration** [tests/unit/twoFactorAuth.test.js:55](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L55) `Two-Factor Authentication Service - Unit Tests`, `verifyToken()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `authenticator.generate` (L57), `twoFactorAuth.verifyToken` (L58)
- **Expected assertions** `expect(isValid).toBe(true)` (L60), `expect(isValid)` (L60)

#### should reject invalid token

- **Declaration** [tests/unit/twoFactorAuth.test.js:63](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L63) `Two-Factor Authentication Service - Unit Tests`, `verifyToken()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.verifyToken` (L64)
- **Expected assertions** `expect(isValid).toBe(false)` (L65), `expect(isValid)` (L65)

#### should reject expired token

- **Declaration** [tests/unit/twoFactorAuth.test.js:68](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L68) `Two-Factor Authentication Service - Unit Tests`, `verifyToken()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.verifyToken` (L71)
- **Expected assertions** `expect(isValid).toBe(false)` (L72), `expect(isValid)` (L72)

#### should reject malformed token

- **Declaration** [tests/unit/twoFactorAuth.test.js:75](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L75) `Two-Factor Authentication Service - Unit Tests`, `verifyToken()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.verifyToken` (L76)
- **Expected assertions** `expect(isValid).toBe(false)` (L77), `expect(isValid)` (L77)

#### should handle empty token

- **Declaration** [tests/unit/twoFactorAuth.test.js:80](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L80) `Two-Factor Authentication Service - Unit Tests`, `verifyToken()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.verifyToken` (L81)
- **Expected assertions** `expect(isValid).toBe(false)` (L82), `expect(isValid)` (L82)

#### should handle null token

- **Declaration** [tests/unit/twoFactorAuth.test.js:85](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L85) `Two-Factor Authentication Service - Unit Tests`, `verifyToken()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.verifyToken` (L86)
- **Expected assertions** `expect(isValid).toBe(false)` (L87), `expect(isValid)` (L87)

#### should allow window tolerance for time drift

- **Declaration** [tests/unit/twoFactorAuth.test.js:90](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L90) `Two-Factor Authentication Service - Unit Tests`, `verifyToken()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `authenticator.generate` (L92), `twoFactorAuth.verifyToken` (L95)
- **Expected assertions** `expect(isValid).toBe(true)` (L96), `expect(isValid)` (L96)

#### should generate 10 backup codes by default

- **Declaration** [tests/unit/twoFactorAuth.test.js:101](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L101) `Two-Factor Authentication Service - Unit Tests`, `generateBackupCodes()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateBackupCodes` (L102)
- **Expected assertions** `expect(codes).toHaveLength(10)` (L104), `expect(codes)` (L104)

#### should generate requested number of codes

- **Declaration** [tests/unit/twoFactorAuth.test.js:107](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L107) `Two-Factor Authentication Service - Unit Tests`, `generateBackupCodes()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateBackupCodes` (L108)
- **Expected assertions** `expect(codes).toHaveLength(5)` (L110), `expect(codes)` (L110)

#### should generate unique codes

- **Declaration** [tests/unit/twoFactorAuth.test.js:113](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L113) `Two-Factor Authentication Service - Unit Tests`, `generateBackupCodes()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateBackupCodes` (L114)
- **Expected assertions** `expect(uniqueCodes.size).toBe(codes.length)` (L117), `expect(uniqueCodes.size)` (L117)

#### should generate codes in correct format

- **Declaration** [tests/unit/twoFactorAuth.test.js:120](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L120) `Two-Factor Authentication Service - Unit Tests`, `generateBackupCodes()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateBackupCodes` (L121), `codes.forEach` (L123)
- **Expected assertions** `expect(code).toMatch("<fixture text>")` (L124), `expect(code)` (L124)

#### should generate different codes on each call

- **Declaration** [tests/unit/twoFactorAuth.test.js:128](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L128) `Two-Factor Authentication Service - Unit Tests`, `generateBackupCodes()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateBackupCodes` (L129), `twoFactorAuth.generateBackupCodes` (L130)
- **Expected assertions** `expect(codes1).not.toEqual(codes2)` (L132), `expect(codes1)` (L132)

#### should validate correct TOTP token

- **Declaration** [tests/unit/twoFactorAuth.test.js:145](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L145) `Two-Factor Authentication Service - Unit Tests`, `validateLogin2FA()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `authenticator.generate` (L146), `twoFactorAuth.validateLogin2FA` (L147)
- **Expected assertions** `expect(result.valid).toBe(true)` (L149), `expect(result.valid)` (L149), `expect(result.method).toBe("<fixture text>")` (L150), `expect(result.method)` (L150)

#### should validate backup code

- **Declaration** [tests/unit/twoFactorAuth.test.js:153](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L153) `Two-Factor Authentication Service - Unit Tests`, `validateLogin2FA()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Promise.all` (L156), `backupCodes.map` (L157), `twoFactorAuth.hashBackupCode` (L157), `twoFactorAuth.validateLogin2FA` (L160)
- **Expected assertions** `expect(result.valid).toBe(true)` (L162), `expect(result.valid)` (L162), `expect(result.method).toBe("<fixture text>")` (L163), `expect(result.method)` (L163), `expect(result.usedCodeIndex).toBeDefined()` (L164), `expect(result.usedCodeIndex)` (L164)

#### should identify used backup code index

- **Declaration** [tests/unit/twoFactorAuth.test.js:167](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L167) `Two-Factor Authentication Service - Unit Tests`, `validateLogin2FA()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Promise.all` (L169), `backupCodes.map` (L170), `twoFactorAuth.hashBackupCode` (L170), `twoFactorAuth.validateLogin2FA` (L173)
- **Expected assertions** `expect(result.valid).toBe(true)` (L175), `expect(result.valid)` (L175), `expect(result.usedCodeIndex).toBe(2)` (L176), `expect(result.usedCodeIndex)` (L176)

#### should reject invalid token

- **Declaration** [tests/unit/twoFactorAuth.test.js:179](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L179) `Two-Factor Authentication Service - Unit Tests`, `validateLogin2FA()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `Promise.all` (L180), `backupCodes.map` (L181), `twoFactorAuth.hashBackupCode` (L181), `twoFactorAuth.validateLogin2FA` (L183)
- **Expected assertions** `expect(result.valid).toBe(false)` (L185), `expect(result.valid)` (L185), `expect(result.method).toBeNull()` (L186), `expect(result.method)` (L186)

#### should reject empty token

- **Declaration** [tests/unit/twoFactorAuth.test.js:189](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L189) `Two-Factor Authentication Service - Unit Tests`, `validateLogin2FA()`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.validateLogin2FA` (L190)
- **Expected assertions** `expect(result.valid).toBe(false)` (L192), `expect(result.valid)` (L192)

#### should generate 6-digit token via authenticator

- **Declaration** [tests/unit/twoFactorAuth.test.js:197](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L197) `Two-Factor Authentication Service - Unit Tests`, `Token Generation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L198), `authenticator.generate` (L199)
- **Expected assertions** `expect(token).toMatch("<fixture text>")` (L201), `expect(token)` (L201)

#### should generate valid token format over time

- **Declaration** [tests/unit/twoFactorAuth.test.js:204](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L204) `Two-Factor Authentication Service - Unit Tests`, `Token Generation`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L205), `authenticator.generate` (L206), `setTimeout` (L209), `authenticator.generate` (L211)
- **Expected assertions** `expect(token1).toMatch("<fixture text>")` (L214), `expect(token1)` (L214), `expect(token2).toMatch("<fixture text>")` (L215), `expect(token2)` (L215)

#### should verify token independently

- **Declaration** [tests/unit/twoFactorAuth.test.js:220](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L220) `Two-Factor Authentication Service - Unit Tests`, `Security`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L221), `authenticator.generate` (L222), `twoFactorAuth.validateLogin2FA` (L225), `twoFactorAuth.validateLogin2FA` (L229)
- **Expected assertions** `expect(validation1.valid).toBe(true)` (L226), `expect(validation1.valid)` (L226), `expect(validation2.valid).toBe(true)` (L230), `expect(validation2.valid)` (L230)

#### should reject invalid tokens consistently

- **Declaration** [tests/unit/twoFactorAuth.test.js:233](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L233) `Two-Factor Authentication Service - Unit Tests`, `Security`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L234), `map` (L237), `fill` (L237), `Array` (L237), `twoFactorAuth.validateLogin2FA` (L239), `Promise.all` (L241), `results.filter` (L242)
- **Expected assertions** `expect(failedCount).toBe(10)` (L245), `expect(failedCount)` (L245)

#### should handle invalid secret format gracefully

- **Declaration** [tests/unit/twoFactorAuth.test.js:250](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L250) `Two-Factor Authentication Service - Unit Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.verifyToken` (L252)
- **Expected assertions** `expect(isValid).toBe(false)` (L253), `expect(isValid)` (L253)

#### should handle very long tokens

- **Declaration** [tests/unit/twoFactorAuth.test.js:256](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L256) `Two-Factor Authentication Service - Unit Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L257), `1.repeat` (L258), `twoFactorAuth.verifyToken` (L260)
- **Expected assertions** `expect(isValid).toBe(false)` (L261), `expect(isValid)` (L261)

#### should handle special characters in token

- **Declaration** [tests/unit/twoFactorAuth.test.js:264](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L264) `Two-Factor Authentication Service - Unit Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L265), `twoFactorAuth.verifyToken` (L266)
- **Expected assertions** `expect(isValid).toBe(false)` (L268), `expect(isValid)` (L268)

#### should handle concurrent verification attempts

- **Declaration** [tests/unit/twoFactorAuth.test.js:271](Production/b2b-backend/tests/unit/twoFactorAuth.test.js#L271) `Two-Factor Authentication Service - Unit Tests`, `Edge Cases`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `twoFactorAuth.generateSecret` (L272), `authenticator.generate` (L273), `map` (L276), `fill` (L276), `Array` (L276), `twoFactorAuth.validateLogin2FA` (L278), `Promise.all` (L280), `results.filter` (L281)
- **Expected assertions** `expect(successCount).toBe(5)` (L284), `expect(successCount)` (L284)

### tests/unit/userSettings.service.test.js

- **Source** [tests/unit/userSettings.service.test.js:1](Production/b2b-backend/tests/unit/userSettings.service.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`describe`, `it`, `expect`, `beforeEach`), `mongoose` (`default as mongoose`), `mongodb-memory-server` (`MongoMemoryServer`), [src/modules/userSettings/userSettings.model.js](Production/b2b-backend/src/modules/userSettings/userSettings.model.js) (`default as UserSettings`), [src/modules/userSettings/userSettings.service.js](Production/b2b-backend/src/modules/userSettings/userSettings.service.js) (`getOrCreateUserSettings`, `updateUserSettings`), [src/errors/AppError.js](Production/b2b-backend/src/errors/AppError.js) (`default as AppError`)
- **Suite and modifiers** `UserSettings Service - Unit Tests · describe` (L13)
- **Setup, teardown and mocks** `beforeEach` (L14)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** passed · 3 result cases

#### creates default settings when none exist

- **Declaration** [tests/unit/userSettings.service.test.js:25](Production/b2b-backend/tests/unit/userSettings.service.test.js#L25) `UserSettings Service - Unit Tests`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `getOrCreateUserSettings` (L27)
- **Expected assertions** `expect(settings.notifications.email).toBe(true)` (L29), `expect(settings.notifications.email)` (L29), `expect(settings.preferences.theme).toBe("<fixture text>")` (L30), `expect(settings.preferences.theme)` (L30)

#### updates nested notification and preference fields

- **Declaration** [tests/unit/userSettings.service.test.js:33](Production/b2b-backend/tests/unit/userSettings.service.test.js#L33) `UserSettings Service - Unit Tests`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `getOrCreateUserSettings` (L35), `updateUserSettings` (L37)
- **Expected assertions** `expect(updated.notifications.email).toBe(false)` (L42), `expect(updated.notifications.email)` (L42), `expect(updated.preferences.theme).toBe("<fixture text>")` (L43), `expect(updated.preferences.theme)` (L43)

#### throws when update payload has no valid fields

- **Declaration** [tests/unit/userSettings.service.test.js:46](Production/b2b-backend/tests/unit/userSettings.service.test.js#L46) `UserSettings Service - Unit Tests`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `updateUserSettings` (L49)
- **Expected assertions** `expect(updateUserSettings(userId, "<fixture text>", {})).rejects.toBeInstanceOf(AppError)` (L49), `expect(updateUserSettings(userId, "<fixture text>", {}))` (L49)

### tests/unit/warehouse.validation.test.js

- **Source** [tests/unit/warehouse.validation.test.js:1](Production/b2b-backend/tests/unit/warehouse.validation.test.js#L1)
- **Subject, fixtures and helpers** [src/modules/warehouse/warehouse.validation.js](Production/b2b-backend/src/modules/warehouse/warehouse.validation.js) (`createWarehouseSchema`, `updateWarehouseSchema`)
- **Suite and modifiers** `warehouse origin validation · describe` (L3)
- **Current file outcome** passed · 2 result cases
- **Historical artifact file outcome** No matching file in historical JSON.

#### accepts valid delivery-origin coordinates

- **Declaration** [tests/unit/warehouse.validation.test.js:4](Production/b2b-backend/tests/unit/warehouse.validation.test.js#L4) `warehouse origin validation`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `createWarehouseSchema.validate` (L5)
- **Expected assertions** `expect(error).toBeUndefined()` (L6), `expect(error)` (L6)

#### rejects coordinates outside the valid ranges

- **Declaration** [tests/unit/warehouse.validation.test.js:9](Production/b2b-backend/tests/unit/warehouse.validation.test.js#L9) `warehouse origin validation`, `it`
- **Current case outcome** `passed`
- **Actions and fixture inputs** `updateWarehouseSchema.validate` (L10)
- **Expected assertions** `expect(error).toBeDefined()` (L11), `expect(error)` (L11)

### tests/unit/xssSanitize.test.js

- **Source** [tests/unit/xssSanitize.test.js:1](Production/b2b-backend/tests/unit/xssSanitize.test.js#L1)
- **Subject, fixtures and helpers** `@jest/globals` (`jest`), [src/middlewares/xssSanitize.middleware.js](Production/b2b-backend/src/middlewares/xssSanitize.middleware.js) (`xssSanitizeMiddleware`)
- **Suite and modifiers** `xssSanitizeMiddleware · describe` (L4)
- **Setup, teardown and mocks** `beforeEach` (L9)
- **Current file outcome** passed · 3 result cases
- **Historical artifact file outcome** passed · 3 result cases

#### sanitizes <script> tags in req.body

- **Declaration** [tests/unit/xssSanitize.test.js:14](Production/b2b-backend/tests/unit/xssSanitize.test.js#L14) `xssSanitizeMiddleware`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `xssSanitizeMiddleware` (L16)
- **Expected assertions** `expect(req.body.comment).toBe("<fixture text>")` (L17), `expect(req.body.comment)` (L17), `expect(next).toHaveBeenCalled()` (L18), `expect(next)` (L18)

#### sanitizes javascript: protocols in req.query

- **Declaration** [tests/unit/xssSanitize.test.js:21](Production/b2b-backend/tests/unit/xssSanitize.test.js#L21) `xssSanitizeMiddleware`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `xssSanitizeMiddleware` (L23)
- **Expected assertions** `expect(req.query.redirect).toBe("<fixture text>")` (L24), `expect(req.query.redirect)` (L24), `expect(next).toHaveBeenCalled()` (L25), `expect(next)` (L25)

#### sanitizes nested objects and arrays

- **Declaration** [tests/unit/xssSanitize.test.js:28](Production/b2b-backend/tests/unit/xssSanitize.test.js#L28) `xssSanitizeMiddleware`, `it`
- **Current case outcome** `passed`
- **Historical case outcome** `passed`
- **Actions and fixture inputs** `xssSanitizeMiddleware` (L33)
- **Expected assertions** `expect(req.body.user.name).toBe("<fixture text>")` (L34), `expect(req.body.user.name)` (L34), `expect(req.body.tags[0]).toBe("<fixture text>")` (L35), `expect(req.body.tags[0])` (L35), `expect(req.body.tags[1]).toBe("<fixture text>")` (L36), `expect(req.body.tags[1])` (L36), `expect(next).toHaveBeenCalled()` (L37), `expect(next)` (L37)

### Test and fixture supporting files

- [tests/env.setup.js](Production/b2b-backend/tests/env.setup.js) · 
- [tests/helpers/httpTestHelpers.js](Production/b2b-backend/tests/helpers/httpTestHelpers.js) · `loginUser`, `authenticatedHeaders`, `bearerHeaders`, `withAuth`, `sessionHeaders`, `withCsrf`, `default `
- [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js) · `DEFAULT_PASSWORD`, `seedActiveUser`, `seedAdminUser`, `seedSuperAdminUser`, `seedVendorUser`, `seedDeliveryPartner`, `seedRefreshToken`, `seedCategory`, `seedProduct`, `seedWarehouse`, `seedInventory`, `seedCustomerCatalogFixture`, `resolveCategoryId`, `seedRoleSessions`, `seedB2BCatalogFixture`, `seedCheckoutFixture`, `seedInventoryAdminFixture`, `seedConfirmedOrder`, `DEFAULT_SHIPPING_ADDRESS`, `seedPendingOrder`, `seedPaidOrder`, `seedPaymentRecord`, `seedPaidOrderWithPayment`, `computeExpectedOrderTotal`, `computeExpectedOrderTotalForItems`, `default `
- [tests/helpers/razorpayMock.js](Production/b2b-backend/tests/helpers/razorpayMock.js) · `MockRazorpay`, `ensureRazorpayMock`, `generateWebhookPayload`, `default MockRazorpay`
- [tests/helpers/testUtils.js](Production/b2b-backend/tests/helpers/testUtils.js) · `setupTestDB`, `teardownTestDB`, `ensureTestDbConnected`, `clearDatabase`, `setupRedis`, `teardownRedis`, `mockExternalServices`, `generateTestUser`, `generateTestRegisterPayload`, `generateTestProduct`, `generateTestAddress`, `generateTestOrderItem`, `generateTestOrder`, `generateTestPayment`, `generateTestInventory`, `waitFor`, `createAuthContext`, `mockRequest`, `mockResponse`, `mockNext`, `verifyTokenStructure`, `verifyPasswordHash`, `assertErrorResponse`, `assertValidationError`, `factories`, `default `, `safeCloseQueue`, `safeObliterateQueue`, `safeCloseWorker`, `safeCloseQueueEvents`, `cleanupQueuesAndWorkers`, `waitForJob`
- [tests/setup.js](Production/b2b-backend/tests/setup.js) · 
- [tests/smoke/smoke.js](Production/b2b-backend/tests/smoke/smoke.js) · 
- [tests/unit/mongoSanitize.manual.js](Production/b2b-backend/tests/unit/mongoSanitize.manual.js) · 
- [tests/unit/xssSanitize.manual.js](Production/b2b-backend/tests/unit/xssSanitize.manual.js) ·

### Current suite failures and collection notes

The corrected Jest run used the committed configuration and both declared projects. Per-file rows below are result metadata. Failure output that might contain records or environment details is omitted. Case and source lines remain available in the dossiers above.


### Source-only ESLint results

| File | Error count | Warning count | Rule categories |
| --- | --- | --- | --- |
| [src/app.js](Production/b2b-backend/src/app.js) | 0 | 2 | `no-unused-vars` |
| [src/config/__mocks__/redis.js](Production/b2b-backend/src/config/__mocks__/redis.js) | 0 | 6 | `no-unused-vars` |
| [src/config/db.js](Production/b2b-backend/src/config/db.js) | 0 | 3 | `no-unused-vars` |
| [src/config/env.js](Production/b2b-backend/src/config/env.js) | 0 | 3 | `no-unused-vars` |
| [src/config/logger.js](Production/b2b-backend/src/config/logger.js) | 0 | 1 | `no-unused-vars` |
| [src/config/queue.js](Production/b2b-backend/src/config/queue.js) | 0 | 1 | `no-unused-vars` |
| [src/config/rateLimiter.js](Production/b2b-backend/src/config/rateLimiter.js) | 0 | 2 | `no-unused-vars` |
| [src/config/redis.js](Production/b2b-backend/src/config/redis.js) | 1 | 3 | `no-unused-vars`, `no-undef` |
| [src/config/sentry.js](Production/b2b-backend/src/config/sentry.js) | 0 | 2 | `no-unused-vars` |
| [src/controllers/health.controller.js](Production/b2b-backend/src/controllers/health.controller.js) | 0 | 1 | `no-unused-vars` |
| [src/jobs/notification.job.js](Production/b2b-backend/src/jobs/notification.job.js) | 0 | 1 | `no-unused-vars` |
| [src/middlewares/error.middleware.js](Production/b2b-backend/src/middlewares/error.middleware.js) | 0 | 1 | `no-unused-vars` |
| [src/middlewares/idempotency.middleware.js](Production/b2b-backend/src/middlewares/idempotency.middleware.js) | 0 | 1 | `no-unused-vars` |
| [src/modules/auth/auth.controller.js](Production/b2b-backend/src/modules/auth/auth.controller.js) | 0 | 1 | `no-unused-vars` |
| [src/modules/auth/auth.service.js](Production/b2b-backend/src/modules/auth/auth.service.js) | 0 | 2 | `no-unused-vars` |
| [src/modules/invoice/invoice.generator.js](Production/b2b-backend/src/modules/invoice/invoice.generator.js) | 0 | 2 | `no-unused-vars` |
| [src/modules/invoice/invoice.service.js](Production/b2b-backend/src/modules/invoice/invoice.service.js) | 0 | 2 | `no-unused-vars` |
| [src/modules/logistics/logistics.service.js](Production/b2b-backend/src/modules/logistics/logistics.service.js) | 0 | 1 | `no-unused-vars` |
| [src/modules/order/order.controller.js](Production/b2b-backend/src/modules/order/order.controller.js) | 0 | 1 | `no-unused-vars` |
| [src/modules/order/order.service.js](Production/b2b-backend/src/modules/order/order.service.js) | 0 | 9 | `no-unused-vars` |
| [src/modules/payment/payment.service.js](Production/b2b-backend/src/modules/payment/payment.service.js) | 0 | 1 | `no-unused-vars` |
| [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js) | 0 | 2 | `no-unused-vars` |
| [src/modules/superAdmin/superAdmin.service.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.service.js) | 0 | 1 | `no-unused-vars` |
| [src/services/encryption.service.js](Production/b2b-backend/src/services/encryption.service.js) | 0 | 1 | `no-unused-vars` |
| [src/services/fileValidation.service.js](Production/b2b-backend/src/services/fileValidation.service.js) | 0 | 2 | `no-unused-vars` |
| [src/services/geocoding.service.js](Production/b2b-backend/src/services/geocoding.service.js) | 3 | 0 | `no-undef` |
| [src/services/monitoring.service.js](Production/b2b-backend/src/services/monitoring.service.js) | 1 | 0 | `no-undef` |
| [src/services/twoFactorAuth.service.js](Production/b2b-backend/src/services/twoFactorAuth.service.js) | 0 | 1 | `no-unused-vars` |
| [src/utils/cdn.js](Production/b2b-backend/src/utils/cdn.js) | 2 | 0 | `no-undef` |
| [src/utils/destructiveGuard.js](Production/b2b-backend/src/utils/destructiveGuard.js) | 1 | 1 | `no-undef`, `no-unused-vars` |
| [src/utils/migration/inspector.js](Production/b2b-backend/src/utils/migration/inspector.js) | 0 | 1 | `no-unused-vars` |
| [src/utils/passwordPolicy.js](Production/b2b-backend/src/utils/passwordPolicy.js) | 2 | 0 | `no-undef` |
| [src/utils/queryTimeout.js](Production/b2b-backend/src/utils/queryTimeout.js) | 0 | 1 | `no-unused-vars` |
| [src/workers/index.js](Production/b2b-backend/src/workers/index.js) | 2 | 10 | `no-unused-vars`, `no-undef` |

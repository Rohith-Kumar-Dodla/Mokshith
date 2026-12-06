# DailyDropp backend handover, part 2

## Mongoose schema, indexes and entity relationships

Collection names use Mongoose naming unless explicitly supplied. Embedded schema fields, defaults, constraints, indexes, methods, virtuals and middleware retain source expressions. These are code definitions. Live database index creation, drift, record counts, retention, and production collection names still require authorized operational evidence.

[Master handover](DAILYDROPP_BACKEND_HANDOVER.md)

### Registered model index

| Model | Collection name derived from source | Definition |
| --- | --- | --- |
| `Lock` | `locks` | [src/config/redis.js:526](Production/b2b-backend/src/config/redis.js#L526) |
| `PasswordResetToken` | `passwordresettokens` | [src/models/PasswordResetToken.model.js:30](Production/b2b-backend/src/models/PasswordResetToken.model.js#L30) |
| `RefreshToken` | `refreshtokens` | [src/models/RefreshToken.model.js:210](Production/b2b-backend/src/models/RefreshToken.model.js#L210) |
| `Audit` | `audits` | [src/modules/audit/audit.model.js:36](Production/b2b-backend/src/modules/audit/audit.model.js#L36) |
| `Cart` | `carts` | [src/modules/cart/cart.model.js:31](Production/b2b-backend/src/modules/cart/cart.model.js#L31) |
| `Category` | `categories` | [src/modules/category/category.model.js:51](Production/b2b-backend/src/modules/category/category.model.js#L51) |
| `Company` | `companies` | [src/modules/company/company.model.js:51](Production/b2b-backend/src/modules/company/company.model.js#L51) |
| `CompanyDocument` | `companydocuments` | [src/modules/companyDocument/companyDocument.model.js:26](Production/b2b-backend/src/modules/companyDocument/companyDocument.model.js#L26) |
| `CreditLedger` | `creditledgers` | [src/modules/credit/credit.ledger.js:19](Production/b2b-backend/src/modules/credit/credit.ledger.js#L19) |
| `Credit` | `credits` | [src/modules/credit/credit.model.js:40](Production/b2b-backend/src/modules/credit/credit.model.js#L40) |
| `DeleteRequest` | `deleterequests` | [src/modules/deleteRequest/deleteRequest.model.js:23](Production/b2b-backend/src/modules/deleteRequest/deleteRequest.model.js#L23) |
| `Inventory` | `inventories` | [src/modules/inventory/inventory.model.js:51](Production/b2b-backend/src/modules/inventory/inventory.model.js#L51) |
| `Invoice` | `invoices` | [src/modules/invoice/invoice.model.js:52](Production/b2b-backend/src/modules/invoice/invoice.model.js#L52) |
| `DeliveryOffer` | `deliveryoffers` | [src/modules/logistics/deliveryOffer.model.js:66](Production/b2b-backend/src/modules/logistics/deliveryOffer.model.js#L66) |
| `Logistics` | `logistics` | [src/modules/logistics/logistics.model.js:93](Production/b2b-backend/src/modules/logistics/logistics.model.js#L93) |
| `Notification` | `notifications` | [src/modules/notification/notification.model.js:52](Production/b2b-backend/src/modules/notification/notification.model.js#L52) |
| `Order` | `orders` | [src/modules/order/order.model.js:188](Production/b2b-backend/src/modules/order/order.model.js#L188) |
| `PaymentProof` | `paymentproofs` | [src/modules/payment-proof/paymentProof.model.js:67](Production/b2b-backend/src/modules/payment-proof/paymentProof.model.js#L67) |
| `Payment` | `payments` | [src/modules/payment/payment.model.js:61](Production/b2b-backend/src/modules/payment/payment.model.js#L61) |
| `Refund` | `refunds` | [src/modules/payment/refund.model.js:153](Production/b2b-backend/src/modules/payment/refund.model.js#L153) |
| `PlatformSettings` | `platformsettings` | [src/modules/platformSettings/platformSettings.model.js:43](Production/b2b-backend/src/modules/platformSettings/platformSettings.model.js#L43) |
| `ProcurementPlan` | `procurementplans` | [src/modules/procurement/procurementPlan.model.js:108](Production/b2b-backend/src/modules/procurement/procurementPlan.model.js#L108) |
| `PurchaseRequest` | `purchaserequests` | [src/modules/procurement/purchaseRequest.model.js:200](Production/b2b-backend/src/modules/procurement/purchaseRequest.model.js#L200) |
| `PurchaseRequestCounter` | `purchaserequestcounters` | [src/modules/procurement/purchaseRequestCounter.model.js:19](Production/b2b-backend/src/modules/procurement/purchaseRequestCounter.model.js#L19) |
| `SupplierAllocation` | `supplierallocations` | [src/modules/procurement/supplierAllocation.model.js:20](Production/b2b-backend/src/modules/procurement/supplierAllocation.model.js#L20) |
| `SupplierOrder` | `supplierorders` | [src/modules/procurement/supplierOrder.model.js:40](Production/b2b-backend/src/modules/procurement/supplierOrder.model.js#L40) |
| `Product` | `products` | [src/modules/product/product.model.js:141](Production/b2b-backend/src/modules/product/product.model.js#L141) |
| `Promotion` | `promotions` | [src/modules/promotion/promotion.model.js:75](Production/b2b-backend/src/modules/promotion/promotion.model.js#L75) |
| `ReturnRequest` | `returnrequests` | [src/modules/return/return.model.js:67](Production/b2b-backend/src/modules/return/return.model.js#L67) |
| `Review` | `reviews` | [src/modules/review/review.model.js:33](Production/b2b-backend/src/modules/review/review.model.js#L33) |
| `Settings` | `settings` | [src/modules/settings/settings.model.js:23](Production/b2b-backend/src/modules/settings/settings.model.js#L23) |
| `Shipment` | `shipments` | [src/modules/shipment/shipment.model.js:34](Production/b2b-backend/src/modules/shipment/shipment.model.js#L34) |
| `Supplier` | `suppliers` | [src/modules/supplier/supplier.model.js:88](Production/b2b-backend/src/modules/supplier/supplier.model.js#L88) |
| `SupplierCategory` | `suppliercategories` | [src/modules/supplier/supplierCategory.model.js:40](Production/b2b-backend/src/modules/supplier/supplierCategory.model.js#L40) |
| `SupplierProduct` | `supplierproducts` | [src/modules/supplier/supplierProduct.model.js:68](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js#L68) |
| `SupplierProductPriceHistory` | `supplierproductpricehistories` | [src/modules/supplier/supplierProductPriceHistory.model.js:50](Production/b2b-backend/src/modules/supplier/supplierProductPriceHistory.model.js#L50) |
| `Support` | `supports` | [src/modules/support/support.model.js:128](Production/b2b-backend/src/modules/support/support.model.js#L128) |
| `User` | `users` | [src/modules/user/user.model.js:224](Production/b2b-backend/src/modules/user/user.model.js#L224) |
| `UserSettings` | `usersettings` | [src/modules/userSettings/userSettings.model.js:47](Production/b2b-backend/src/modules/userSettings/userSettings.model.js#L47) |
| `Vendor` | `vendors` | [src/modules/vendor/vendor.model.js:47](Production/b2b-backend/src/modules/vendor/vendor.model.js#L47) |
| `Warehouse` | `warehouses` | [src/modules/warehouse/warehouse.model.js:47](Production/b2b-backend/src/modules/warehouse/warehouse.model.js#L47) |
| `Wishlist` | `wishlists` | [src/modules/wishlist/wishlist.model.js:25](Production/b2b-backend/src/modules/wishlist/wishlist.model.js#L25) |

### Relationship edges

The diagram shows explicit Mongoose references, including references inside inline nested documents. Separate embedded schema fields appear in the model dossiers. ObjectId relationships are application-managed.

```mermaid
flowchart LR
PasswordResetToken --> User
RefreshToken --> User
Audit --> User
Cart --> User
Cart --> Product
Category --> Category
Company --> User
CompanyDocument --> User
Credit --> User
DeleteRequest --> User
Inventory --> Product
Inventory --> Warehouse
Invoice --> Order
Invoice --> User
DeliveryOffer --> Logistics
DeliveryOffer --> Order
DeliveryOffer --> User
DeliveryOffer --> Warehouse
Logistics --> Order
Logistics --> Warehouse
Logistics --> ReturnRequest
Logistics --> User
Logistics --> DeliveryOffer
Notification --> User
Order --> User
Order --> Product
Order --> Promotion
Order --> Logistics
Order --> ReturnRequest
Order --> Order
PaymentProof --> Order
PaymentProof --> User
Payment --> Order
Payment --> User
Refund --> Order
Refund --> Payment
Refund --> User
Refund --> Product
Refund --> ReturnRequest
PlatformSettings --> User
ProcurementPlan --> User
PurchaseRequest --> Supplier
PurchaseRequest --> User
SupplierAllocation --> Order
SupplierAllocation --> Product
SupplierAllocation --> Supplier
SupplierAllocation --> SupplierProduct
SupplierAllocation --> SupplierOrder
SupplierAllocation --> User
SupplierOrder --> Order
SupplierOrder --> Supplier
SupplierOrder --> User
Product --> Category
Product --> User
Product --> Company
Promotion --> Product
ReturnRequest --> Order
ReturnRequest --> User
ReturnRequest --> Logistics
ReturnRequest --> Refund
Review --> User
Review --> Product
Shipment --> Order
Shipment --> Warehouse
Supplier --> User
SupplierCategory --> Supplier
SupplierCategory --> Category
SupplierCategory --> User
SupplierProduct --> Supplier
SupplierProduct --> Product
SupplierProduct --> User
SupplierProductPriceHistory --> SupplierProduct
SupplierProductPriceHistory --> Supplier
SupplierProductPriceHistory --> Product
SupplierProductPriceHistory --> User
Support --> User
Support --> Order
Support --> Payment
Support --> Logistics
Support --> Product
User --> Company
UserSettings --> User
Vendor --> Company
Wishlist --> User
Wishlist --> Product
```

### Lock

- **Definition** [src/config/redis.js:526](Production/b2b-backend/src/config/redis.js#L526)
- **Registration and collection** `Lock → locks`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** ``
- **Consumers** [scripts/clearAuthRateLimits.js](Production/b2b-backend/scripts/clearAuthRateLimits.js), [server.js](Production/b2b-backend/server.js), [src/config/rateLimiter.js](Production/b2b-backend/src/config/rateLimiter.js), [src/config/socketAdapter.js](Production/b2b-backend/src/config/socketAdapter.js), [src/controllers/health.controller.js](Production/b2b-backend/src/controllers/health.controller.js), [src/jobs/notification.job.js](Production/b2b-backend/src/jobs/notification.job.js), [src/middlewares/cache.middleware.js](Production/b2b-backend/src/middlewares/cache.middleware.js), [src/middlewares/idempotency.middleware.js](Production/b2b-backend/src/middlewares/idempotency.middleware.js), [src/middlewares/securityAudit.middleware.js](Production/b2b-backend/src/middlewares/securityAudit.middleware.js), [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [src/queues/notification.queue.js](Production/b2b-backend/src/queues/notification.queue.js), [src/services/fraudDetection.service.js](Production/b2b-backend/src/services/fraudDetection.service.js), [src/services/monitoring.service.js](Production/b2b-backend/src/services/monitoring.service.js), [src/services/queueManager.service.js](Production/b2b-backend/src/services/queueManager.service.js), [src/services/redis.service.js](Production/b2b-backend/src/services/redis.service.js), [src/utils/cacheInvalidation.js](Production/b2b-backend/src/utils/cacheInvalidation.js), [src/workers/index.js](Production/b2b-backend/src/workers/index.js), [src/workers/postOrder.worker.js](Production/b2b-backend/src/workers/postOrder.worker.js), [src/workers/postPayment.worker.js](Production/b2b-backend/src/workers/postPayment.worker.js), [tests/integration/auth.integration.test.js](Production/b2b-backend/tests/integration/auth.integration.test.js), [tests/integration/bulkPricing.integration.test.js](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/category.integration.test.js](Production/b2b-backend/tests/integration/category.integration.test.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/circuit.breaker.test.js](Production/b2b-backend/tests/integration/circuit.breaker.test.js), [tests/integration/delivery.orderStatusSync.test.js](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js), [tests/integration/health.endpoint.test.js](Production/b2b-backend/tests/integration/health.endpoint.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js), [tests/integration/lock.cleanup.test.js](Production/b2b-backend/tests/integration/lock.cleanup.test.js), [tests/integration/maintenance.mode.test.js](Production/b2b-backend/tests/integration/maintenance.mode.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/payment.webhook.idempotency.test.js](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js), [tests/integration/procurementDemand.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/productCatalogVisibility.integration.test.js](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/settings.integration.test.js](Production/b2b-backend/tests/integration/settings.integration.test.js), [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js), [tests/integration/supplierCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js), [tests/integration/supplierCategory.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js), [tests/integration/supplierComparison.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js), [tests/integration/supplierProduct.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js), [tests/integration/user-profile.integration.test.js](Production/b2b-backend/tests/integration/user-profile.integration.test.js), [tests/unit/fraudDetection.test.js](Production/b2b-backend/tests/unit/fraudDetection.test.js)
- **Related tests** [tests/integration/auth.integration.test.js](Production/b2b-backend/tests/integration/auth.integration.test.js), [tests/integration/bulkPricing.integration.test.js](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/category.integration.test.js](Production/b2b-backend/tests/integration/category.integration.test.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/circuit.breaker.test.js](Production/b2b-backend/tests/integration/circuit.breaker.test.js), [tests/integration/delivery.orderStatusSync.test.js](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js), [tests/integration/health.endpoint.test.js](Production/b2b-backend/tests/integration/health.endpoint.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js), [tests/integration/lock.cleanup.test.js](Production/b2b-backend/tests/integration/lock.cleanup.test.js), [tests/integration/maintenance.mode.test.js](Production/b2b-backend/tests/integration/maintenance.mode.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/payment.webhook.idempotency.test.js](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js), [tests/integration/procurementDemand.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/productCatalogVisibility.integration.test.js](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/settings.integration.test.js](Production/b2b-backend/tests/integration/settings.integration.test.js), [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js), [tests/integration/supplierCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js), [tests/integration/supplierCategory.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js), [tests/integration/supplierComparison.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js), [tests/integration/supplierProduct.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js), [tests/integration/user-profile.integration.test.js](Production/b2b-backend/tests/integration/user-profile.integration.test.js), [tests/unit/fraudDetection.test.js](Production/b2b-backend/tests/unit/fraudDetection.test.js)

| Field | Definition and options |
| --- | --- |
| `key` | `{ type: String, required: true, unique: true, index: true }` |
| `value` | `{ type: String, required: true }` |
| `expiresAt` | `{ type: Date, required: true, index: true }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "key": "Example key",
  "value": "Example value",
  "expiresAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.default.Schema({
        key: { type: String, required: true, unique: true, index: true },
        value: { type: String, required: true },
        expiresAt: { type: Date, required: true, index: true }
      })
```

### PasswordResetToken

- **Definition** [src/models/PasswordResetToken.model.js:3](Production/b2b-backend/src/models/PasswordResetToken.model.js#L3)
- **Registration and collection** `PasswordResetToken → passwordresettokens`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/auth/auth.service.js](Production/b2b-backend/src/modules/auth/auth.service.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true, }` |
| `tokenHash` | `{ type: String, required: true, index: true, }` |
| `expiresAt` | `{ type: Date, required: true, }` |
| `usedAt` | `{ type: Date, default: null, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "tokenHash": "<synthetic placeholder>",
  "expiresAt": "2026-01-01T00:00:00.000Z",
  "usedAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    usedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L28 `passwordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })`

### RefreshToken

- **Definition** [src/models/RefreshToken.model.js:7](Production/b2b-backend/src/models/RefreshToken.model.js#L7)
- **Registration and collection** `RefreshToken → refreshtokens`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/auth/auth.service.js](Production/b2b-backend/src/modules/auth/auth.service.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/auth.integration.test.js](Production/b2b-backend/tests/integration/auth.integration.test.js), [tests/integration/auth.refresh_logout.test.js](Production/b2b-backend/tests/integration/auth.refresh_logout.test.js)
- **Related tests** [tests/integration/auth.integration.test.js](Production/b2b-backend/tests/integration/auth.integration.test.js), [tests/integration/auth.refresh_logout.test.js](Production/b2b-backend/tests/integration/auth.refresh_logout.test.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }` |
| `token` | `{ type: String, required: true, unique: true, index: true }` |
| `family` | `{ type: String, required: true, index: true }` |
| `parentToken` | `{ type: String, default: null }` |
| `expiresAt` | `{ type: Date, required: true }` |
| `deviceInfo` | `{ deviceId: String, deviceName: String, browser: String, os: String, userAgent: String }` |
| `ipAddress` | `{ type: String, required: true }` |
| `location` | `{ country: String, city: String, region: String }` |
| `isRevoked` | `{ type: Boolean, default: false, index: true }` |
| `revokedAt` | `{ type: Date, default: null }` |
| `revokedBy` | `{ type: String, enum: ['user', 'admin', 'system', 'security', 'rotation_abuse'], default: null }` |
| `revokedReason` | `{ type: String, default: null }` |
| `lastUsedAt` | `{ type: Date, default: null }` |
| `usageCount` | `{ type: Number, default: 0 }` |
| `reuseDetected` | `{ type: Boolean, default: false }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "token": "<synthetic placeholder>",
  "family": "Example family",
  "parentToken": "<synthetic placeholder>",
  "expiresAt": "2026-01-01T00:00:00.000Z",
  "deviceInfo": {
    "deviceId": "Example deviceId",
    "deviceName": "Example deviceName",
    "browser": "Example browser",
    "os": "Example os",
    "userAgent": "Example userAgent"
  },
  "ipAddress": "Example ipAddress",
  "location": {
    "country": "Example country",
    "city": "Example city",
    "region": "Example region"
  },
  "isRevoked": false,
  "revokedAt": "2026-01-01T00:00:00.000Z",
  "revokedBy": "user",
  "revokedReason": "Example revokedReason",
  "lastUsedAt": "2026-01-01T00:00:00.000Z",
  "usageCount": 0,
  "reuseDetected": false
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    token: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    // Token family for rotation detection
    family: {
      type: String,
      required: true,
      index: true
    },

    // Parent token for rotation chain tracking
    parentToken: {
      type: String,
      default: null
    },

    expiresAt: {
      type: Date,
      required: true
    },

    // Security metadata
    deviceInfo: {
      deviceId: String,
      deviceName: String,
      browser: String,
      os: String,
      userAgent: String
    },

    ipAddress: {
      type: String,
      required: true
    },

    location: {
      country: String,
      city: String,
      region: String
    },

    // Revocation tracking
    isRevoked: {
      type: Boolean,
      default: false,
      index: true
    },

    revokedAt: {
      type: Date,
      default: null
    },

    revokedBy: {
      type: String,
      enum: ['user', 'admin', 'system', 'security', 'rotation_abuse'],
      default: null
    },

    revokedReason: {
      type: String,
      default: null
    },

    // Usage tracking for fraud detection
    lastUsedAt: {
      type: Date,
      default: null
    },

    usageCount: {
      type: Number,
      default: 0
    },

    // Reuse detection flag
    reuseDetected: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
)
```

Associated index, virtual and middleware declarations.

- L107 `refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })`
- L110 `refreshTokenSchema.index({ userId: 1, isRevoked: 1, expiresAt: 1 })`
- L113 `refreshTokenSchema.index({ family: 1, isRevoked: 1 })`
- L202 `refreshTokenSchema.virtual('revoked')`
- L207 `refreshTokenSchema.set('toObject', { virtuals: true })`
- L208 `refreshTokenSchema.set('toJSON', { virtuals: true })`

### Audit

- **Definition** [src/modules/audit/audit.model.js:3](Production/b2b-backend/src/modules/audit/audit.model.js#L3)
- **Registration and collection** `Audit → audits`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/middlewares/ipBlock.middleware.js](Production/b2b-backend/src/middlewares/ipBlock.middleware.js), [src/modules/audit/audit.repository.js](Production/b2b-backend/src/modules/audit/audit.repository.js), [src/modules/auth/auth.controller.js](Production/b2b-backend/src/modules/auth/auth.controller.js), [src/modules/deleteRequest/deleteRequest.service.js](Production/b2b-backend/src/modules/deleteRequest/deleteRequest.service.js), [src/modules/procurement/procurementPlan.service.js](Production/b2b-backend/src/modules/procurement/procurementPlan.service.js), [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js), [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/procurement/supplierOrder.service.js](Production/b2b-backend/src/modules/procurement/supplierOrder.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js), [src/modules/superAdmin/superAdmin.service.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.service.js), [src/modules/supplier/supplier.service.js](Production/b2b-backend/src/modules/supplier/supplier.service.js), [src/modules/supplier/supplierCategory.service.js](Production/b2b-backend/src/modules/supplier/supplierCategory.service.js), [src/modules/supplier/supplierProduct.service.js](Production/b2b-backend/src/modules/supplier/supplierProduct.service.js), [src/services/audit.service.js](Production/b2b-backend/src/services/audit.service.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js), [tests/integration/supplierCategory.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js), [tests/integration/supplierProduct.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js)
- **Related tests** [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js), [tests/integration/supplierCategory.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js), [tests/integration/supplierProduct.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, index: true, ref: 'User' }` |
| `userEmail` | `String` |
| `role` | `String` |
| `action` | `{ type: String, required: true, }` |
| `entity` | `{ type: String, required: true, }` |
| `entityId` | `mongoose.Schema.Types.ObjectId` |
| `details` | `String` |
| `data` | `{ type: Object, default: {}, }` |
| `ip` | `String` |
| `severity` | `{ type: String, enum: ['INFO', 'WARNING', 'ERROR', 'CRITICAL'], default: 'INFO' }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "userEmail": "example@example.invalid",
  "role": "Example role",
  "action": "Example action",
  "entity": "Example entity",
  "entityId": "507f1f77bcf86cd799439011",
  "details": "Example details",
  "ip": "Example ip",
  "severity": "INFO"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      index: true,
      ref: 'User'
    },
    userEmail: String,
    role: String,
    action: {
      type: String,
      required: true,
    },
    entity: {
      type: String,
      required: true,
    },
    entityId: mongoose.Schema.Types.ObjectId,
    details: String,
    data: {
      type: Object,
      default: {},
    },
    ip: String,
    severity: {
      type: String,
      enum: ['INFO', 'WARNING', 'ERROR', 'CRITICAL'],
      default: 'INFO'
    }
  },
  { timestamps: true }
)
```

### Cart

- **Definition** [src/modules/cart/cart.model.js:3](Production/b2b-backend/src/modules/cart/cart.model.js#L3)
- **Registration and collection** `Cart → carts`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/resetDatabase.js](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js), [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/cart/cart.repository.js](Production/b2b-backend/src/modules/cart/cart.repository.js), [src/modules/payment/payment.service.js](Production/b2b-backend/src/modules/payment/payment.service.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js)
- **Related tests** [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/unit/cart.utils.test.js](Production/b2b-backend/tests/unit/cart.utils.test.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true, }` |
| `items` | `[ { productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, }, quantity: { type: Number, default: 1, min: 1, }, }, ]` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "items": []
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
          min: 1,
        },
      },
    ],
  },
  { timestamps: true }
)
```

### Category

- **Definition** [src/modules/category/category.model.js:3](Production/b2b-backend/src/modules/category/category.model.js#L3)
- **Registration and collection** `Category → categories`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/resetDatabase.js](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js), [dangerous-dev-tools/seed.js](Production/b2b-backend/dangerous-dev-tools/seed.js), [dangerous-dev-tools/seedCatalog.js](Production/b2b-backend/dangerous-dev-tools/seedCatalog.js), [dangerous-dev-tools/seedWholesale.js](Production/b2b-backend/dangerous-dev-tools/seedWholesale.js), [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/category/category.repository.js](Production/b2b-backend/src/modules/category/category.repository.js), [src/modules/category/category.service.js](Production/b2b-backend/src/modules/category/category.service.js), [src/modules/deleteRequest/deleteRequest.service.js](Production/b2b-backend/src/modules/deleteRequest/deleteRequest.service.js), [src/modules/superAdmin/superAdmin.service.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.service.js), [src/modules/supplier/supplierCategory.service.js](Production/b2b-backend/src/modules/supplier/supplierCategory.service.js), [src/modules/supplier/supplierProduct.service.js](Production/b2b-backend/src/modules/supplier/supplierProduct.service.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/category.integration.test.js](Production/b2b-backend/tests/integration/category.integration.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/supplierCategory.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js)
- **Related tests** [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/category.integration.test.js](Production/b2b-backend/tests/integration/category.integration.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/supplierCategory.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `name` | `{ type: String, required: true, trim: true, }` |
| `slug` | `{ type: String, trim: true, lowercase: true, }` |
| `parentId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null, index: true, }` |
| `description` | `{ type: String, trim: true, default: '', }` |
| `image` | `{ type: String, default: null, }` |
| `imagePublicId` | `{ type: String, default: null, }` |
| `isActive` | `{ type: Boolean, default: true, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "name": "Example name",
  "slug": "Example slug",
  "parentId": "507f1f77bcf86cd799439011",
  "description": "",
  "image": "Example image",
  "imagePublicId": "Example imagePublicId",
  "isActive": true
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },

    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    image: {
      type: String,
      default: null,
    },

    imagePublicId: {
      type: String,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L49 `categorySchema.index({ name: 1, parentId: 1 }, { unique: true })`

### Company

- **Definition** [src/modules/company/company.model.js:3](Production/b2b-backend/src/modules/company/company.model.js#L3)
- **Registration and collection** `Company → companies`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/seed.js](Production/b2b-backend/dangerous-dev-tools/seed.js), [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/company/company.repository.js](Production/b2b-backend/src/modules/company/company.repository.js), [src/modules/superAdmin/superAdmin.repository.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.repository.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js)

| Field | Definition and options |
| --- | --- |
| `name` | `{ type: String, required: true, trim: true, }` |
| `email` | `{ type: String, required: true, lowercase: true, trim: true, // index removed to avoid duplicate index definition; unique index defined below }` |
| `phone` | `{ type: String, trim: true, }` |
| `address` | `{ type: String, trim: true, }` |
| `gstNumber` | `{ type: String, trim: true, index: true, }` |
| `isActive` | `{ type: Boolean, default: true, }` |
| `createdBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "name": "Example name",
  "email": "example@example.invalid",
  "phone": "9999990000",
  "address": "Example address",
  "gstNumber": "Example gstNumber",
  "isActive": true,
  "createdBy": "507f1f77bcf86cd799439011"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      // index removed to avoid duplicate index definition; unique index defined below
    },

    phone: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },

    gstNumber: {
      type: String,
      trim: true,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L49 `companySchema.index({ email: 1 }, { unique: true })`

### CompanyDocument

- **Definition** [src/modules/companyDocument/companyDocument.model.js:3](Production/b2b-backend/src/modules/companyDocument/companyDocument.model.js#L3)
- **Registration and collection** `CompanyDocument → companydocuments`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js)

| Field | Definition and options |
| --- | --- |
| `name` | `{ type: String, required: true, trim: true, index: true }` |
| `type` | `{ type: String, enum: ['GST_CERTIFICATE', 'PAN', 'COMPANY_REGISTRATION', 'BUSINESS_LICENSE', 'TRADE_LICENSE', 'AGREEMENT', 'INSURANCE', 'BANK_DOCUMENT', 'COMPLIANCE_DOCUMENT', 'OTHER'], required: true, index: true, }` |
| `description` | `{ type: String, trim: true, maxlength: 1000, default: '' }` |
| `documentNumber` | `{ type: String, trim: true, maxlength: 100, default: '' }` |
| `issuedDate` | `Date` |
| `expiryDate` | `{ type: Date, index: true }` |
| `fileUrl` | `{ type: String, required: true, select: false }` |
| `fileKey` | `{ type: String, default: null, select: false }` |
| `originalName` | `{ type: String, required: true }` |
| `mimeType` | `{ type: String, required: true }` |
| `fileSize` | `{ type: Number, required: true, min: 1 }` |
| `uploadedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }` |
| `notes` | `{ type: String, trim: true, maxlength: 500, default: '' }` |
| `isArchived` | `{ type: Boolean, default: false, index: true }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "name": "Example name",
  "type": "GST_CERTIFICATE",
  "description": "",
  "documentNumber": "",
  "issuedDate": "2026-01-01T00:00:00.000Z",
  "expiryDate": "2026-01-01T00:00:00.000Z",
  "fileUrl": "Example fileUrl",
  "fileKey": "Example fileKey",
  "originalName": "Example originalName",
  "mimeType": "Example mimeType",
  "fileSize": 1,
  "uploadedBy": "507f1f77bcf86cd799439011",
  "notes": "",
  "isArchived": false
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema({
  name: { type: String, required: true, trim: true, index: true },
  type: {
    type: String,
    enum: ['GST_CERTIFICATE', 'PAN', 'COMPANY_REGISTRATION', 'BUSINESS_LICENSE', 'TRADE_LICENSE', 'AGREEMENT', 'INSURANCE', 'BANK_DOCUMENT', 'COMPLIANCE_DOCUMENT', 'OTHER'],
    required: true,
    index: true,
  },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  documentNumber: { type: String, trim: true, maxlength: 100, default: '' },
  issuedDate: Date,
  expiryDate: { type: Date, index: true },
  fileUrl: { type: String, required: true, select: false },
  fileKey: { type: String, default: null, select: false },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  fileSize: { type: Number, required: true, min: 1 },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  notes: { type: String, trim: true, maxlength: 500, default: '' },
  isArchived: { type: Boolean, default: false, index: true },
}, { timestamps: true })
```

Associated index, virtual and middleware declarations.

- L25 `companyDocumentSchema.index({ isArchived: 1, createdAt: -1 })`

### CreditLedger

- **Definition** [src/modules/credit/credit.ledger.js:3](Production/b2b-backend/src/modules/credit/credit.ledger.js#L3)
- **Registration and collection** `CreditLedger → creditledgers`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/credit/credit.repository.js](Production/b2b-backend/src/modules/credit/credit.repository.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `mongoose.Schema.Types.ObjectId` |
| `type` | `{ type: String, enum: ['DEBIT', 'CREDIT'], }` |
| `amount` | `Number` |
| `description` | `String` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "type": "DEBIT",
  "amount": 1,
  "description": "Example description"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: mongoose.Schema.Types.ObjectId,

    type: {
      type: String,
      enum: ['DEBIT', 'CREDIT'],
    },

    amount: Number,

    description: String,
  },
  { timestamps: true }
)
```

### Credit

- **Definition** [src/modules/credit/credit.model.js:3](Production/b2b-backend/src/modules/credit/credit.model.js#L3)
- **Registration and collection** `Credit → credits`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/credit/credit.repository.js](Production/b2b-backend/src/modules/credit/credit.repository.js), [src/modules/credit/credit.scheduler.js](Production/b2b-backend/src/modules/credit/credit.scheduler.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, }` |
| `creditLimit` | `{ type: Number, default: 0, }` |
| `usedCredit` | `{ type: Number, default: 0, }` |
| `availableCredit` | `{ type: Number, default: 0, }` |
| `status` | `{ type: String, enum: ['ACTIVE', 'BLOCKED'], default: 'ACTIVE', }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "creditLimit": 0,
  "usedCredit": 0,
  "availableCredit": 0,
  "status": "ACTIVE"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    creditLimit: {
      type: Number,
      default: 0,
    },

    usedCredit: {
      type: Number,
      default: 0,
    },

    availableCredit: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ['ACTIVE', 'BLOCKED'],
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L36 `creditSchema.pre('save', function () { this.availableCredit = this.creditLimit - this.usedCredit; })`

### DeleteRequest

- **Definition** [src/modules/deleteRequest/deleteRequest.model.js:3](Production/b2b-backend/src/modules/deleteRequest/deleteRequest.model.js#L3)
- **Registration and collection** `DeleteRequest → deleterequests`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/deleteRequest/deleteRequest.service.js](Production/b2b-backend/src/modules/deleteRequest/deleteRequest.service.js)

| Field | Definition and options |
| --- | --- |
| `requester` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }` |
| `requesterRole` | `{ type: String, required: true }` |
| `entityType` | `{ type: String, enum: ['PRODUCT', 'CATEGORY', 'WAREHOUSE', 'USER'], required: true, index: true }` |
| `entityId` | `{ type: mongoose.Schema.Types.ObjectId, required: true, index: true }` |
| `entityDisplay` | `{ type: String, required: true, trim: true }` |
| `entityVersion` | `{ type: Date, default: null }` |
| `reason` | `{ type: String, trim: true, maxlength: 500, default: '' }` |
| `status` | `{ type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'FAILED', 'STALE'], default: 'PENDING', index: true }` |
| `reviewedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }` |
| `reviewedAt` | `{ type: Date, default: null }` |
| `rejectionReason` | `{ type: String, trim: true, maxlength: 500, default: '' }` |
| `executionResult` | `{ type: mongoose.Schema.Types.Mixed, default: null }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "requester": "507f1f77bcf86cd799439011",
  "requesterRole": "Example requesterRole",
  "entityType": "PRODUCT",
  "entityId": "507f1f77bcf86cd799439011",
  "entityDisplay": "Example entityDisplay",
  "entityVersion": "2026-01-01T00:00:00.000Z",
  "reason": "",
  "status": "PENDING",
  "reviewedBy": "507f1f77bcf86cd799439011",
  "reviewedAt": "2026-01-01T00:00:00.000Z",
  "rejectionReason": ""
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  requesterRole: { type: String, required: true },
  entityType: { type: String, enum: ['PRODUCT', 'CATEGORY', 'WAREHOUSE', 'USER'], required: true, index: true },
  entityId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  entityDisplay: { type: String, required: true, trim: true },
  entityVersion: { type: Date, default: null },
  reason: { type: String, trim: true, maxlength: 500, default: '' },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'FAILED', 'STALE'], default: 'PENDING', index: true },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null },
  rejectionReason: { type: String, trim: true, maxlength: 500, default: '' },
  executionResult: { type: mongoose.Schema.Types.Mixed, default: null },
}, { timestamps: true })
```

Associated index, virtual and middleware declarations.

- L18 `deleteRequestSchema.index( { entityType: 1, entityId: 1, status: 1 }, { unique: true, partialFilterExpression: { status: 'PENDING' } } )`

### Inventory

- **Definition** [src/modules/inventory/inventory.model.js:3](Production/b2b-backend/src/modules/inventory/inventory.model.js#L3)
- **Registration and collection** `Inventory → inventories`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/admin/admin.service.js](Production/b2b-backend/src/modules/admin/admin.service.js), [src/modules/inventory/inventory.repository.js](Production/b2b-backend/src/modules/inventory/inventory.repository.js), [src/modules/warehouse/warehouse.service.js](Production/b2b-backend/src/modules/warehouse/warehouse.service.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/bulkPricing.integration.test.js](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/inventory.concurrency.stress.test.js](Production/b2b-backend/tests/integration/inventory.concurrency.stress.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js), [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/productCatalogVisibility.integration.test.js](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/warehouse.transfer.test.js](Production/b2b-backend/tests/integration/warehouse.transfer.test.js)
- **Related tests** [tests/integration/bulkPricing.integration.test.js](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/inventory.concurrency.stress.test.js](Production/b2b-backend/tests/integration/inventory.concurrency.stress.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js), [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/productCatalogVisibility.integration.test.js](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/warehouse.transfer.test.js](Production/b2b-backend/tests/integration/warehouse.transfer.test.js)

| Field | Definition and options |
| --- | --- |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true, }` |
| `warehouseId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true, index: true, }` |
| `stock` | `{ type: Number, default: 0, min: 0, }` |
| `reservedStock` | `{ type: Number, default: 0, min: 0, }` |
| `reorderLevel` | `{ type: Number, default: 10, min: 0, }` |
| `version` | `{ type: Number, default: 0, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "productId": "507f1f77bcf86cd799439011",
  "warehouseId": "507f1f77bcf86cd799439011",
  "stock": 0,
  "reservedStock": 0,
  "reorderLevel": 10,
  "version": 0
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },

    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
      required: true,
      index: true,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    reservedStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    reorderLevel: {
      type: Number,
      default: 10,
      min: 0,
    },

    version: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L46 `inventorySchema.index( { productId: 1, warehouseId: 1 }, { unique: true } )`

### Invoice

- **Definition** [src/modules/invoice/invoice.model.js:3](Production/b2b-backend/src/modules/invoice/invoice.model.js#L3)
- **Registration and collection** `Invoice → invoices`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/invoice/invoice.repository.js](Production/b2b-backend/src/modules/invoice/invoice.repository.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js)

| Field | Definition and options |
| --- | --- |
| `orderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true, // 🔥 one invoice per order index: true, }` |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', }` |
| `amount` | `{ type: Number, required: true, }` |
| `gst` | `{ type: Number, default: 18, }` |
| `taxAmount` | `{ type: Number, required: true, }` |
| `totalAmount` | `{ type: Number, required: true, }` |
| `invoiceNumber` | `{ type: String, unique: true, required: true, }` |
| `fileUrl` | `{ type: String, default: null, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439011",
  "amount": 1,
  "gst": 18,
  "taxAmount": 1,
  "totalAmount": 1,
  "invoiceNumber": "Example invoiceNumber",
  "fileUrl": "Example fileUrl"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true, // 🔥 one invoice per order
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    amount: {
      type: Number,
      required: true,
    },

    gst: {
      type: Number,
      default: 18,
    },

    taxAmount: {
      type: Number,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    invoiceNumber: {
      type: String,
      unique: true,
      required: true,
    },

    fileUrl: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
)
```

### locationSnapshotSchema

- **Definition** [src/modules/logistics/deliveryOffer.model.js:4](Production/b2b-backend/src/modules/logistics/deliveryOffer.model.js#L4)
- **Purpose** Embedded or auxiliary schema. Its shape is incorporated by callers or model fields.
- **Model options** `{ _id: false }`
- **Consumers** [src/modules/logistics/logistics.service.js](Production/b2b-backend/src/modules/logistics/logistics.service.js)
- **Related tests** [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/unit/logistics.validation.test.js](Production/b2b-backend/tests/unit/logistics.validation.test.js)

| Field | Definition and options |
| --- | --- |
| `latitude` | `Number` |
| `longitude` | `Number` |
| `label` | `String` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "latitude": 1,
  "longitude": 1,
  "label": "Example label"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    latitude: Number,
    longitude: Number,
    label: String,
  },
  { _id: false }
)
```

### DeliveryOffer

- **Definition** [src/modules/logistics/deliveryOffer.model.js:13](Production/b2b-backend/src/modules/logistics/deliveryOffer.model.js#L13)
- **Registration and collection** `DeliveryOffer → deliveryoffers`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/logistics/logistics.service.js](Production/b2b-backend/src/modules/logistics/logistics.service.js)
- **Related tests** [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/unit/logistics.validation.test.js](Production/b2b-backend/tests/unit/logistics.validation.test.js)

| Field | Definition and options |
| --- | --- |
| `logisticsId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Logistics', required: true, index: true, }` |
| `orderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true, }` |
| `deliveryPartnerId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true, }` |
| `attemptNumber` | `{ type: Number, required: true, min: 1 }` |
| `version` | `{ type: Number, required: true, min: 1 }` |
| `status` | `{ type: String, enum: Object.values(DELIVERY_OFFER_STATUS), default: DELIVERY_OFFER_STATUS.OFFERED, index: true, }` |
| `deliveryAmount` | `{ type: Number, required: true, min: 0 }` |
| `currency` | `{ type: String, default: 'INR', immutable: true }` |
| `distance` | `{ type: Number, required: true, min: 0 }` |
| `distanceUnit` | `{ type: String, enum: ['KM'], default: 'KM', immutable: true }` |
| `origin` | `{ type: locationSnapshotSchema, required: true, immutable: true }` |
| `destination` | `{ type: locationSnapshotSchema, required: true, immutable: true }` |
| `pickupWarehouseId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', default: null, immutable: true }` |
| `pickupWarehouseName` | `{ type: String, default: '', immutable: true }` |
| `pickupAddress` | `{ type: String, default: '', immutable: true }` |
| `createdBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true }` |
| `expiresAt` | `{ type: Date, required: true, index: true }` |
| `respondedAt` | `Date` |
| `acceptedAt` | `Date` |
| `rejectedAt` | `Date` |
| `rejectionReason` | `{ type: String, trim: true, maxlength: 500, default: null }` |
| `rejectionCode` | `{ type: String, trim: true, default: null }` |
| `idempotencyKey` | `{ type: String, unique: true, sparse: true, index: true }` |
| `lastActionRequestId` | `{ type: String, default: null }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "logisticsId": "507f1f77bcf86cd799439011",
  "orderId": "507f1f77bcf86cd799439011",
  "deliveryPartnerId": "507f1f77bcf86cd799439011",
  "attemptNumber": 1,
  "version": 1,
  "status": "Example status",
  "deliveryAmount": 1,
  "currency": "INR",
  "distance": 1,
  "distanceUnit": "KM",
  "origin": {
    "latitude": 1,
    "longitude": 1,
    "label": "Example label"
  },
  "destination": {
    "latitude": 1,
    "longitude": 1,
    "label": "Example label"
  },
  "pickupWarehouseId": "507f1f77bcf86cd799439011",
  "pickupWarehouseName": "",
  "pickupAddress": "",
  "createdBy": "507f1f77bcf86cd799439011",
  "expiresAt": "2026-01-01T00:00:00.000Z",
  "respondedAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    logisticsId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Logistics',
      required: true,
      index: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    deliveryPartnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    attemptNumber: { type: Number, required: true, min: 1 },
    version: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: Object.values(DELIVERY_OFFER_STATUS),
      default: DELIVERY_OFFER_STATUS.OFFERED,
      index: true,
    },
    deliveryAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR', immutable: true },
    distance: { type: Number, required: true, min: 0 },
    distanceUnit: { type: String, enum: ['KM'], default: 'KM', immutable: true },
    origin: { type: locationSnapshotSchema, required: true, immutable: true },
    destination: { type: locationSnapshotSchema, required: true, immutable: true },
    pickupWarehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', default: null, immutable: true },
    pickupWarehouseName: { type: String, default: '', immutable: true },
    pickupAddress: { type: String, default: '', immutable: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
    expiresAt: { type: Date, required: true, index: true },
    respondedAt: Date,
    acceptedAt: Date,
    rejectedAt: Date,
    rejectionReason: { type: String, trim: true, maxlength: 500, default: null },
    rejectionCode: { type: String, trim: true, default: null },
    idempotencyKey: { type: String, unique: true, sparse: true, index: true },
    lastActionRequestId: { type: String, default: null },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L63 `deliveryOfferSchema.index({ logisticsId: 1, version: 1 }, { unique: true })`
- L64 `deliveryOfferSchema.index({ deliveryPartnerId: 1, status: 1, expiresAt: 1 })`

### Logistics

- **Definition** [src/modules/logistics/logistics.model.js:4](Production/b2b-backend/src/modules/logistics/logistics.model.js#L4)
- **Registration and collection** `Logistics → logistics`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/admin/admin.service.js](Production/b2b-backend/src/modules/admin/admin.service.js), [src/modules/logistics/logistics.repository.js](Production/b2b-backend/src/modules/logistics/logistics.repository.js), [src/modules/logistics/logistics.service.js](Production/b2b-backend/src/modules/logistics/logistics.service.js), [src/modules/order/order.service.js](Production/b2b-backend/src/modules/order/order.service.js), [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js), [src/services/deliveryAssignment.service.js](Production/b2b-backend/src/services/deliveryAssignment.service.js), [tests/integration/delivery.assignment.isolation.test.js](Production/b2b-backend/tests/integration/delivery.assignment.isolation.test.js), [tests/integration/delivery.orderStatusSync.test.js](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js), [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js)
- **Related tests** [tests/integration/delivery.assignment.isolation.test.js](Production/b2b-backend/tests/integration/delivery.assignment.isolation.test.js), [tests/integration/delivery.orderStatusSync.test.js](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js), [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/unit/logistics.validation.test.js](Production/b2b-backend/tests/unit/logistics.validation.test.js)

| Field | Definition and options |
| --- | --- |
| `orderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true, }` |
| `warehouseId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', }` |
| `contextType` | `{ type: String, enum: ['OUTBOUND_DELIVERY', 'RETURN_PICKUP'], default: 'OUTBOUND_DELIVERY', index: true }` |
| `returnRequestId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest', unique: true, sparse: true, index: true }` |
| `pickupWarehouseId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', default: null }` |
| `pickupWarehouseName` | `{ type: String, default: '' }` |
| `pickupAddress` | `{ type: String, default: '' }` |
| `pickupLatitude` | `{ type: Number, min: -90, max: 90, default: null }` |
| `pickupLongitude` | `{ type: Number, min: -180, max: 180, default: null }` |
| `deliveryPartnerId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', }` |
| `status` | `{ type: String, enum: Object.values(DELIVERY_STATUS), default: DELIVERY_STATUS.ASSIGNED, }` |
| `address` | `{ type: String, required: true, }` |
| `customerName` | `String` |
| `phone` | `String` |
| `etaMinutes` | `{ type: Number, default: 0, }` |
| `currentLocation` | `{ lat: Number, lng: Number, }` |
| `trackingNumber` | `{ type: String, unique: true, }` |
| `estimatedDelivery` | `Date` |
| `deliveredAt` | `Date` |
| `completedAt` | `Date` |
| `deliveryNotes` | `String` |
| `deliveryProofImage` | `String` |
| `lastRejectedPartnerId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `rejectedAt` | `Date` |
| `rejectionReason` | `{ type: String, trim: true, maxlength: 500, default: null, }` |
| `currentOfferId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryOffer', default: null, index: true, }` |
| `currentOfferVersion` | `{ type: Number, default: 0 }` |
| `rejectionCount` | `{ type: Number, default: 0, min: 0 }` |
| `distanceKm` | `{ type: Number, default: null, min: 0 }` |
| `distanceUnit` | `{ type: String, enum: ['KM'], default: 'KM' }` |
| `deliveryAmount` | `{ type: Number, default: null, min: 0 }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "warehouseId": "507f1f77bcf86cd799439011",
  "contextType": "OUTBOUND_DELIVERY",
  "returnRequestId": "507f1f77bcf86cd799439011",
  "pickupWarehouseId": "507f1f77bcf86cd799439011",
  "pickupWarehouseName": "",
  "pickupAddress": "",
  "pickupLatitude": 1,
  "pickupLongitude": 1,
  "deliveryPartnerId": "507f1f77bcf86cd799439011",
  "status": "Example status",
  "address": "Example address",
  "customerName": "Example customerName",
  "phone": "9999990000",
  "etaMinutes": 0,
  "currentLocation": {
    "lat": 1,
    "lng": 1
  },
  "trackingNumber": "Example trackingNumber",
  "estimatedDelivery": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },

    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
    },
    contextType: { type: String, enum: ['OUTBOUND_DELIVERY', 'RETURN_PICKUP'], default: 'OUTBOUND_DELIVERY', index: true },
    returnRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest', unique: true, sparse: true, index: true },
    pickupWarehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', default: null },
    pickupWarehouseName: { type: String, default: '' },
    pickupAddress: { type: String, default: '' },
    pickupLatitude: { type: Number, min: -90, max: 90, default: null },
    pickupLongitude: { type: Number, min: -180, max: 180, default: null },

    deliveryPartnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    status: {
      type: String,
      enum: Object.values(DELIVERY_STATUS),
      default: DELIVERY_STATUS.ASSIGNED,
    },

    address: {
      type: String,
      required: true,
    },
    customerName: String,
    phone: String,
    etaMinutes: {
      type: Number,
      default: 0,
    },
    currentLocation: {
      lat: Number,
      lng: Number,
    },

    trackingNumber: {
      type: String,
      unique: true,
    },

    estimatedDelivery: Date,

    deliveredAt: Date,
    completedAt: Date,
    deliveryNotes: String,
    deliveryProofImage: String,

    /** Last partner who rejected this assignment (audit; not the active assignee) */
    lastRejectedPartnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rejectedAt: Date,
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    currentOfferId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryOffer',
      default: null,
      index: true,
    },
    currentOfferVersion: { type: Number, default: 0 },
    rejectionCount: { type: Number, default: 0, min: 0 },
    distanceKm: { type: Number, default: null, min: 0 },
    distanceUnit: { type: String, enum: ['KM'], default: 'KM' },
    deliveryAmount: { type: Number, default: null, min: 0 },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L91 `logisticsSchema.index({ deliveryPartnerId: 1, status: 1 })`

### Notification

- **Definition** [src/modules/notification/notification.model.js:3](Production/b2b-backend/src/modules/notification/notification.model.js#L3)
- **Registration and collection** `Notification → notifications`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/resetDatabase.js](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js), [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/notification/notification.repository.js](Production/b2b-backend/src/modules/notification/notification.repository.js), [src/services/notification.service.js](Production/b2b-backend/src/services/notification.service.js), [tests/integration/notification.worker.test.js](Production/b2b-backend/tests/integration/notification.worker.test.js)
- **Related tests** [tests/integration/notification.worker.test.js](Production/b2b-backend/tests/integration/notification.worker.test.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, }` |
| `title` | `{ type: String, required: true, }` |
| `message` | `{ type: String, required: true, }` |
| `type` | `{ type: String, enum: ['ORDER', 'PAYMENT', 'SYSTEM', 'ACCOUNT', 'USER', 'CATALOG', 'SUPPLIER', 'LOGISTICS', 'INVENTORY'], default: 'SYSTEM', }` |
| `category` | `{ type: String, trim: true, uppercase: true, index: true, default: 'SYSTEM' }` |
| `eventType` | `{ type: String, trim: true, uppercase: true, index: true, default: 'SYSTEM_EVENT' }` |
| `entityType` | `{ type: String, trim: true, uppercase: true, default: null }` |
| `entityId` | `{ type: mongoose.Schema.Types.ObjectId, default: null }` |
| `actionUrl` | `{ type: String, trim: true, default: null }` |
| `severity` | `{ type: String, enum: ['INFO', 'SUCCESS', 'WARNING', 'ERROR'], default: 'INFO' }` |
| `eventKey` | `{ type: String, trim: true, default: undefined }` |
| `actorId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }` |
| `metadata` | `{ type: mongoose.Schema.Types.Mixed, default: {} }` |
| `isRead` | `{ type: Boolean, default: false, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "title": "Example title",
  "message": "Example message",
  "type": "ORDER",
  "category": "SYSTEM",
  "eventType": "SYSTEM_EVENT",
  "entityType": "Example entityType",
  "entityId": "507f1f77bcf86cd799439011",
  "actionUrl": "Example actionUrl",
  "severity": "INFO",
  "eventKey": "Example eventKey",
  "actorId": "507f1f77bcf86cd799439011",
  "isRead": false
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ['ORDER', 'PAYMENT', 'SYSTEM', 'ACCOUNT', 'USER', 'CATALOG', 'SUPPLIER', 'LOGISTICS', 'INVENTORY'],
      default: 'SYSTEM',
    },

    category: { type: String, trim: true, uppercase: true, index: true, default: 'SYSTEM' },
    eventType: { type: String, trim: true, uppercase: true, index: true, default: 'SYSTEM_EVENT' },
    entityType: { type: String, trim: true, uppercase: true, default: null },
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    actionUrl: { type: String, trim: true, default: null },
    severity: { type: String, enum: ['INFO', 'SUCCESS', 'WARNING', 'ERROR'], default: 'INFO' },
    // Keep absent when no idempotency key is supplied. A sparse unique index
    // still indexes explicit null values, which would suppress unrelated
    // legacy notifications for the same user.
    eventKey: { type: String, trim: true, default: undefined },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L48 `notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 })`
- L49 `notificationSchema.index({ userId: 1, category: 1, createdAt: -1 })`
- L50 `notificationSchema.index({ userId: 1, eventKey: 1 }, { unique: true, sparse: true })`

### Order

- **Definition** [src/modules/order/order.model.js:5](Production/b2b-backend/src/modules/order/order.model.js#L5)
- **Registration and collection** `Order → orders`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/resetDatabase.js](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js), [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/admin/admin.service.js](Production/b2b-backend/src/modules/admin/admin.service.js), [src/modules/analytics/analytics.repository.js](Production/b2b-backend/src/modules/analytics/analytics.repository.js), [src/modules/credit/credit.service.js](Production/b2b-backend/src/modules/credit/credit.service.js), [src/modules/invoice/invoice.controller.js](Production/b2b-backend/src/modules/invoice/invoice.controller.js), [src/modules/invoice/invoice.service.js](Production/b2b-backend/src/modules/invoice/invoice.service.js), [src/modules/logistics/logistics.controller.js](Production/b2b-backend/src/modules/logistics/logistics.controller.js), [src/modules/logistics/logistics.service.js](Production/b2b-backend/src/modules/logistics/logistics.service.js), [src/modules/order/order.repository.js](Production/b2b-backend/src/modules/order/order.repository.js), [src/modules/order/order.scheduler.js](Production/b2b-backend/src/modules/order/order.scheduler.js), [src/modules/order/order.service.js](Production/b2b-backend/src/modules/order/order.service.js), [src/modules/order/orderStatusSync.js](Production/b2b-backend/src/modules/order/orderStatusSync.js), [src/modules/payment-proof/paymentProof.service.js](Production/b2b-backend/src/modules/payment-proof/paymentProof.service.js), [src/modules/payment/payment.service.js](Production/b2b-backend/src/modules/payment/payment.service.js), [src/modules/procurement/procurementDemand.service.js](Production/b2b-backend/src/modules/procurement/procurementDemand.service.js), [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/procurement/supplierOrder.service.js](Production/b2b-backend/src/modules/procurement/supplierOrder.service.js), [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [src/modules/shipment/shipment.service.js](Production/b2b-backend/src/modules/shipment/shipment.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js), [src/modules/superAdmin/superAdmin.repository.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.repository.js), [src/modules/superAdmin/superAdmin.service.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.service.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/delivery.orderStatusSync.test.js](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js), [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/payment.integration.stable.test.js](Production/b2b-backend/tests/integration/payment.integration.stable.test.js), [tests/integration/payment.webhook.idempotency.test.js](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js), [tests/integration/procurementDemand.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js)
- **Related tests** [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/delivery.orderStatusSync.test.js](Production/b2b-backend/tests/integration/delivery.orderStatusSync.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js), [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/payment.integration.stable.test.js](Production/b2b-backend/tests/integration/payment.integration.stable.test.js), [tests/integration/payment.webhook.idempotency.test.js](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js), [tests/integration/procurementDemand.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementDemand.superAdmin.integration.test.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/order.test.js](Production/b2b-backend/tests/integration/order.test.js), [tests/unit/order.paymentCompletedFilter.test.js](Production/b2b-backend/tests/unit/order.paymentCompletedFilter.test.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true, }` |
| `items` | `[ { productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, }, name: { type: String, required: true }, price: { type: Number, required: true }, quantity: { type: Number, required: true, min: 1 }, discountPercent: { type: Number, default: 0 }, discountAmount: { type: Number, default: 0 }, specialDiscountAmount: { type: Number, default: 0 }, bulkDiscountAmount: { type: Number, default: 0 }, finalPrice: { type: Number }, gstRate: { type: Number, min: 0, max: 100 }, gstAmount: { type: Number, min: 0 }, promotionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Promotion' …` |
| `totalAmount` | `{ type: Number, required: true, }` |
| `subtotal` | `{ type: Number, default: 0 }` |
| `discountAmount` | `{ type: Number, default: 0 }` |
| `specialDiscountAmount` | `{ type: Number, default: 0 }` |
| `bulkDiscountAmount` | `{ type: Number, default: 0 }` |
| `taxAmount` | `{ type: Number, default: 0 }` |
| `totalWeight` | `{ type: Number, default: 0, }` |
| `requiresHeavyVehicle` | `{ type: Boolean, default: false, }` |
| `commissionRate` | `{ type: Number, default: 0 }` |
| `commissionAmount` | `{ type: Number, default: 0 }` |
| `paymentMethod` | `{ type: String, enum: ['COD', 'ONLINE', 'CREDIT', 'RAZORPAY', 'UPI', 'CARD', 'HYBRID', 'BANK_TRANSFER'], default: 'COD', required: true, }` |
| `shipmentId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Logistics', }` |
| `paymentStatus` | `{ type: String, enum: Object.values(PAYMENT_STATUS), default: PAYMENT_STATUS.PENDING, required: true, index: true, }` |
| `collectionMode` | `{ type: String, enum: ['QR', 'CASH'], }` |
| `paymentCollectedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `paymentCollectedAt` | `{ type: Date, default: null, }` |
| `cashCollectionProof` | `{ type: String, default: null, }` |
| `cashProofUploadedAt` | `{ type: Date, default: null, }` |
| `collectionNotes` | `{ type: String, default: '', }` |
| `address` | `{ name: { type: String, required: true }, phone: { type: String, required: true }, addressLine: { type: String, required: true }, city: { type: String, required: true }, state: { type: String, required: true }, pincode: { type: String, required: true }, location: { latitude: { type: Number, min: -90, max: 90 }, longitude: { type: Number, min: -180, max: 180 }, }, }` |
| `shippingAddress` | `{ name: String, phone: String, addressLine: String, city: String, state: String, pincode: String, location: { latitude: { type: Number, min: -90, max: 90 }, longitude: { type: Number, min: -180, max: 180 }, }, }` |
| `status` | `{ type: String, enum: Object.values(ORDER_STATUS), default: ORDER_STATUS.PENDING, required: true, index: true, }` |
| `idempotencyKey` | `{ type: String, unique: true, sparse: true, index: true, }` |
| `supplierAllocationLock` | `{ type: Boolean, default: false }` |
| `returnRequestId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest', unique: true, sparse: true, index: true }` |
| `replacementForOrderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null, index: true }` |
| `metadata` | `{ type: Object, default: {}, }` |
| `paymentAttempts` | `{ type: Number, default: 0, index: true, }` |
| `statusHistory` | `[ { status: { type: String, required: true }, changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, changedAt: { type: Date, default: Date.now }, note: { type: String, default: '' }, }, ]` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "items": [],
  "totalAmount": 1,
  "subtotal": 0,
  "discountAmount": 0,
  "specialDiscountAmount": 0,
  "bulkDiscountAmount": 0,
  "taxAmount": 0,
  "totalWeight": 0,
  "requiresHeavyVehicle": false,
  "commissionRate": 0,
  "commissionAmount": 0,
  "paymentMethod": "COD",
  "shipmentId": "507f1f77bcf86cd799439011",
  "paymentStatus": "Example paymentStatus",
  "collectionMode": "QR",
  "paymentCollectedBy": "507f1f77bcf86cd799439011",
  "paymentCollectedAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        discountPercent: { type: Number, default: 0 },
        discountAmount: { type: Number, default: 0 },
        specialDiscountAmount: { type: Number, default: 0 },
        bulkDiscountAmount: { type: Number, default: 0 },
        finalPrice: { type: Number },
        gstRate: { type: Number, min: 0, max: 100 },
        gstAmount: { type: Number, min: 0 },
        promotionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Promotion' },
        promotionName: { type: String },
        promotionCode: { type: String },
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },
    subtotal: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    specialDiscountAmount: { type: Number, default: 0 },
    bulkDiscountAmount: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },

    totalWeight: {
      type: Number,
      default: 0,
    },

    requiresHeavyVehicle: {
      type: Boolean,
      default: false,
    },

    commissionRate: {
      type: Number,
      default: 0
    },

    commissionAmount: {
      type: Number,
      default: 0
    },

    paymentMethod: {
      type: String,
      enum: ['COD', 'ONLINE', 'CREDIT', 'RAZORPAY', 'UPI', 'CARD', 'HYBRID', 'BANK_TRANSFER'],
      default: 'COD',
      required: true,
    },

    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Logistics',
    },

    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
      required: true,
      index: true,
    },

    // COD collection metadata (Order is source of truth)
    collectionMode: {
      type: String,
      enum: ['QR', 'CASH'],
    },
    paymentCollectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    paymentCollectedAt: {
      type: Date,
      default: null,
    },
    cashCollectionProof: {
      type: String,
      default: null,
    },
    cashProofUploadedAt: {
      type: Date,
      default: null,
    },
    collectionNotes: {
      type: String,
      default: '',
    },

    address: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      location: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
      },
    },

    shippingAddress: {
      name: String,
      phone: String,
      addressLine: String,
      city: String,
      state: String,
      pincode: String,
      location: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
      },
    },

    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
      required: true,
      index: true,
    },

    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    supplierAllocationLock: { type: Boolean, default: false },
    returnRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest', unique: true, sparse: true, index: true },
    replacementForOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null, index: true },

    metadata: {
      type: Object,
      default: {},
    },
    
    // Track how many times payment creation was attempted for this order
    paymentAttempts: {
      type: Number,
      default: 0,
      index: true,
    },

    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        changedAt: { type: Date, default: Date.now },
        note: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L183 `orderSchema.index({ userId: 1, createdAt: -1 })`
- L184 `orderSchema.index({ status: 1, createdAt: -1 })`
- L185 `orderSchema.index({ paymentStatus: 1, status: 1 })`
- L186 `orderSchema.index({ userId: 1, status: 1 })`

### PaymentProof

- **Definition** [src/modules/payment-proof/paymentProof.model.js:4](Production/b2b-backend/src/modules/payment-proof/paymentProof.model.js#L4)
- **Registration and collection** `PaymentProof → paymentproofs`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/payment-proof/paymentProof.service.js](Production/b2b-backend/src/modules/payment-proof/paymentProof.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js)

| Field | Definition and options |
| --- | --- |
| `orderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true, }` |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true, }` |
| `amount` | `{ type: Number, required: true, min: 0, }` |
| `paymentMethod` | `{ type: String, enum: ['BANK_TRANSFER'], default: 'BANK_TRANSFER', required: true, }` |
| `utrNumber` | `{ type: String, required: true, trim: true, index: true, }` |
| `screenshot` | `{ type: String, required: true, }` |
| `status` | `{ type: String, enum: Object.values(PAYMENT_PROOF_STATUS), default: PAYMENT_PROOF_STATUS.PENDING, required: true, index: true, }` |
| `rejectionReason` | `{ type: String, default: null, }` |
| `verifiedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `verifiedAt` | `{ type: Date, default: null, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439011",
  "amount": 1,
  "paymentMethod": "BANK_TRANSFER",
  "utrNumber": "Example utrNumber",
  "screenshot": "Example screenshot",
  "status": "Example status",
  "rejectionReason": "Example rejectionReason",
  "verifiedBy": "507f1f77bcf86cd799439011",
  "verifiedAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['BANK_TRANSFER'],
      default: 'BANK_TRANSFER',
      required: true,
    },
    utrNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    screenshot: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(PAYMENT_PROOF_STATUS),
      default: PAYMENT_PROOF_STATUS.PENDING,
      required: true,
      index: true,
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L63 `paymentProofSchema.index({ orderId: 1, status: 1 })`
- L64 `paymentProofSchema.index({ status: 1, createdAt: -1 })`
- L65 `paymentProofSchema.index({ userId: 1, createdAt: -1 })`

### Payment

- **Definition** [src/modules/payment/payment.model.js:3](Production/b2b-backend/src/modules/payment/payment.model.js#L3)
- **Registration and collection** `Payment → payments`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/payment/payment.repository.js](Production/b2b-backend/src/modules/payment/payment.repository.js), [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/payment.integration.stable.test.js](Production/b2b-backend/tests/integration/payment.integration.stable.test.js)
- **Related tests** [tests/integration/payment.integration.stable.test.js](Production/b2b-backend/tests/integration/payment.integration.stable.test.js), [tests/integration/payment.test.js](Production/b2b-backend/tests/integration/payment.test.js), [tests/integration/payment.webhook.idempotency.test.js](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js)

| Field | Definition and options |
| --- | --- |
| `orderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true, }` |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, }` |
| `amount` | `{ type: Number, required: true, }` |
| `status` | `{ type: String, enum: ['INITIATED', 'PENDING', 'SUCCESS', 'FAILED'], default: 'INITIATED', index: true, }` |
| `paymentMethod` | `{ type: String, enum: ['ONLINE', 'COD', 'CREDIT', 'HYBRID'], default: 'ONLINE', }` |
| `transactionId` | `{ type: String, index: true, }` |
| `razorpayPaymentId` | `{ type: String, unique: true, sparse: true, index: true, }` |
| `metadata` | `{ type: Object, default: {} }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439011",
  "amount": 1,
  "status": "INITIATED",
  "paymentMethod": "ONLINE",
  "transactionId": "Example transactionId",
  "razorpayPaymentId": "Example razorpayPaymentId"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ['INITIATED', 'PENDING', 'SUCCESS', 'FAILED'],
      default: 'INITIATED',
      index: true,
    },

    paymentMethod: {
      type: String,
      enum: ['ONLINE', 'COD', 'CREDIT', 'HYBRID'],
      default: 'ONLINE',
    },

    transactionId: {
      type: String,
      index: true,
    },

    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    
    metadata: {
      type: Object,
      default: {}
    }
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L57 `paymentSchema.index({ userId: 1, createdAt: -1 })`
- L58 `paymentSchema.index({ status: 1, createdAt: -1 })`
- L59 `paymentSchema.index({ orderId: 1, status: 1 })`

### Refund

- **Definition** [src/modules/payment/refund.model.js:7](Production/b2b-backend/src/modules/payment/refund.model.js#L7)
- **Registration and collection** `Refund → refunds`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true, collection: 'refunds', }`
- **Consumers** [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js), [tests/integration/refund.integration.test.js](Production/b2b-backend/tests/integration/refund.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js)
- **Related tests** [tests/integration/refund.integration.test.js](Production/b2b-backend/tests/integration/refund.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/payment.integration.stable.test.js](Production/b2b-backend/tests/integration/payment.integration.stable.test.js), [tests/integration/payment.test.js](Production/b2b-backend/tests/integration/payment.test.js), [tests/integration/payment.webhook.idempotency.test.js](Production/b2b-backend/tests/integration/payment.webhook.idempotency.test.js)

| Field | Definition and options |
| --- | --- |
| `orderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true, }` |
| `paymentId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Payment', required: false, index: true, }` |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true, }` |
| `amount` | `{ type: Number, required: true, min: 0, }` |
| `refundType` | `{ type: String, enum: ['FULL', 'PARTIAL'], required: true, }` |
| `status` | `{ type: String, enum: ['INITIATED', 'PROCESSING', 'MANUAL_REFUND_REQUIRED', 'SUCCESS', 'FAILED'], default: 'INITIATED', index: true, }` |
| `razorpayRefundId` | `{ type: String, unique: true, sparse: true, index: true, }` |
| `razorpayPaymentId` | `{ type: String, required: false, index: true, }` |
| `reason` | `{ type: String, maxlength: 500, }` |
| `initiatedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, }` |
| `inventoryRestored` | `{ type: Boolean, default: false, }` |
| `restoredItems` | `[{ productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', }, quantity: Number, restoredAt: Date, }]` |
| `gatewayResponse` | `{ type: Object, default: {}, }` |
| `errorDetails` | `{ message: String, code: String, timestamp: Date, }` |
| `metadata` | `{ type: Object, default: {}, }` |
| `returnRequestId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest', unique: true, sparse: true, index: true }` |
| `refundMethod` | `{ type: String, enum: ['GATEWAY', 'MANUAL', 'CREDIT'], default: 'GATEWAY' }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "paymentId": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439011",
  "amount": 1,
  "refundType": "FULL",
  "status": "INITIATED",
  "razorpayRefundId": "Example razorpayRefundId",
  "razorpayPaymentId": "Example razorpayPaymentId",
  "reason": "Example reason",
  "initiatedBy": "507f1f77bcf86cd799439011",
  "inventoryRestored": false,
  "restoredItems": [],
  "errorDetails": {
    "message": "Example message",
    "code": "Example code",
    "timestamp": "2026-01-01T00:00:00.000Z"
  },
  "returnRequestId": "507f1f77bcf86cd799439011",
  "refundMethod": "GATEWAY"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },

    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      required: false,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    refundType: {
      type: String,
      enum: ['FULL', 'PARTIAL'],
      required: true,
    },

    status: {
      type: String,
      enum: ['INITIATED', 'PROCESSING', 'MANUAL_REFUND_REQUIRED', 'SUCCESS', 'FAILED'],
      default: 'INITIATED',
      index: true,
    },

    razorpayRefundId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },

    razorpayPaymentId: {
      type: String,
      required: false,
      index: true,
    },

    reason: {
      type: String,
      maxlength: 500,
    },

    initiatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Inventory restoration tracking
    inventoryRestored: {
      type: Boolean,
      default: false,
    },

    restoredItems: [{
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
      quantity: Number,
      restoredAt: Date,
    }],

    // Gateway response
    gatewayResponse: {
      type: Object,
      default: {},
    },

    // Error tracking
    errorDetails: {
      message: String,
      code: String,
      timestamp: Date,
    },

    metadata: {
      type: Object,
      default: {},
    },
    returnRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest', unique: true, sparse: true, index: true },
    refundMethod: { type: String, enum: ['GATEWAY', 'MANUAL', 'CREDIT'], default: 'GATEWAY' },
  },
  {
    timestamps: true,
    collection: 'refunds',
  }
)
```

Associated index, virtual and middleware declarations.

- L115 `refundSchema.index({ orderId: 1, status: 1 })`
- L116 `refundSchema.index({ razorpayPaymentId: 1, status: 1 })`
- L117 `refundSchema.index({ createdAt: -1 })`
- L120 `refundSchema.virtual('isComplete')`

### PlatformSettings

- **Definition** [src/modules/platformSettings/platformSettings.model.js:3](Production/b2b-backend/src/modules/platformSettings/platformSettings.model.js#L3)
- **Registration and collection** `PlatformSettings → platformsettings`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/platformSettings/platformSettings.service.js](Production/b2b-backend/src/modules/platformSettings/platformSettings.service.js)

| Field | Definition and options |
| --- | --- |
| `singletonKey` | `{ type: String, default: 'platform', unique: true, immutable: true, }` |
| `maintenanceMode` | `{ type: Boolean, default: false, }` |
| `maintenanceMessage` | `{ type: String, default: 'Website is currently under maintenance.\nPlease try again later.', trim: true, maxlength: 1000, }` |
| `supportPhone` | `{ type: String, default: '', trim: true, maxlength: 30, }` |
| `supportEmail` | `{ type: String, default: '', trim: true, maxlength: 120, }` |
| `updatedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "singletonKey": "Example singletonKey",
  "maintenanceMode": false,
  "maintenanceMessage": "Website is currently under maintenance.\nPlease try again later.",
  "supportPhone": "",
  "supportEmail": "",
  "updatedBy": "507f1f77bcf86cd799439011"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'platform',
      unique: true,
      immutable: true,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    maintenanceMessage: {
      type: String,
      default:
        'Website is currently under maintenance.\nPlease try again later.',
      trim: true,
      maxlength: 1000,
    },
    supportPhone: {
      type: String,
      default: '',
      trim: true,
      maxlength: 30,
    },
    supportEmail: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
)
```

### procurementPlanItemSchema

- **Definition** [src/modules/procurement/procurementPlan.model.js:4](Production/b2b-backend/src/modules/procurement/procurementPlan.model.js#L4)
- **Purpose** Embedded or auxiliary schema. Its shape is incorporated by callers or model fields.
- **Model options** `{ _id: false }`
- **Consumers** [src/modules/procurement/procurementPlan.service.js](Production/b2b-backend/src/modules/procurement/procurementPlan.service.js)
- **Related tests** [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, }` |
| `productNameSnapshot` | `{ type: String, trim: true, default: '', }` |
| `requiredQuantity` | `{ type: Number, required: true, min: 0, }` |
| `supplierId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null, }` |
| `supplierProductId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'SupplierProduct', default: null, }` |
| `supplierNameSnapshot` | `{ type: String, trim: true, default: '', }` |
| `plannedQuantity` | `{ type: Number, default: null, }` |
| `supplierPriceSnapshot` | `{ type: Number, default: null, }` |
| `supplierMoqSnapshot` | `{ type: Number, default: null, }` |
| `estimatedCost` | `{ type: Number, default: 0, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "productId": "507f1f77bcf86cd799439011",
  "productNameSnapshot": "",
  "requiredQuantity": 1,
  "supplierId": "507f1f77bcf86cd799439011",
  "supplierProductId": "507f1f77bcf86cd799439011",
  "supplierNameSnapshot": "",
  "plannedQuantity": 1,
  "supplierPriceSnapshot": 1,
  "supplierMoqSnapshot": 1,
  "estimatedCost": 0
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productNameSnapshot: {
      type: String,
      trim: true,
      default: '',
    },
    requiredQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      default: null,
    },
    supplierProductId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SupplierProduct',
      default: null,
    },
    supplierNameSnapshot: {
      type: String,
      trim: true,
      default: '',
    },
    plannedQuantity: {
      type: Number,
      default: null,
    },
    supplierPriceSnapshot: {
      type: Number,
      default: null,
    },
    supplierMoqSnapshot: {
      type: Number,
      default: null,
    },
    estimatedCost: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
)
```

### ProcurementPlan

- **Definition** [src/modules/procurement/procurementPlan.model.js:56](Production/b2b-backend/src/modules/procurement/procurementPlan.model.js#L56)
- **Registration and collection** `ProcurementPlan → procurementplans`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/procurement/procurementPlan.service.js](Production/b2b-backend/src/modules/procurement/procurementPlan.service.js)
- **Related tests** [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `procurementDate` | `{ type: String, required: true, }` |
| `status` | `{ type: String, enum: Object.values(PROCUREMENT_PLAN_STATUS), default: PROCUREMENT_PLAN_STATUS.DRAFT, index: true, }` |
| `items` | `{ type: [procurementPlanItemSchema], default: [], }` |
| `totalEstimatedCost` | `{ type: Number, default: 0, }` |
| `createdBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true, }` |
| `updatedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `confirmedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `confirmedAt` | `{ type: Date, default: null, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "procurementDate": "Example procurementDate",
  "status": "Example status",
  "items": [],
  "totalEstimatedCost": 0,
  "createdBy": "507f1f77bcf86cd799439011",
  "updatedBy": "507f1f77bcf86cd799439011",
  "confirmedBy": "507f1f77bcf86cd799439011",
  "confirmedAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    procurementDate: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(PROCUREMENT_PLAN_STATUS),
      default: PROCUREMENT_PLAN_STATUS.DRAFT,
      index: true,
    },
    items: {
      type: [procurementPlanItemSchema],
      default: [],
    },
    totalEstimatedCost: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    confirmedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    confirmedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L100 `procurementPlanSchema.index( { procurementDate: 1 }, { unique: true, partialFilterExpression: { status: { $in: ['DRAFT', 'CONFIRMED'] } }, } )`

### purchaseRequestReceiptSchema

- **Definition** [src/modules/procurement/purchaseRequest.model.js:4](Production/b2b-backend/src/modules/procurement/purchaseRequest.model.js#L4)
- **Purpose** Embedded or auxiliary schema. Its shape is incorporated by callers or model fields.
- **Model options** `{ _id: true }`
- **Consumers** [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js)
- **Related tests** [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `quantity` | `{ type: Number, required: true, min: 1, }` |
| `receivedAt` | `{ type: Date, default: Date.now, }` |
| `receivedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `notes` | `{ type: String, trim: true, default: '', }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "quantity": 1,
  "receivedAt": "2026-01-01T00:00:00.000Z",
  "receivedBy": "507f1f77bcf86cd799439011",
  "notes": ""
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: true }
)
```

### purchaseRequestItemSchema

- **Definition** [src/modules/procurement/purchaseRequest.model.js:29](Production/b2b-backend/src/modules/procurement/purchaseRequest.model.js#L29)
- **Purpose** Embedded or auxiliary schema. Its shape is incorporated by callers or model fields.
- **Model options** `{ _id: false }`
- **Consumers** [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js)
- **Related tests** [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, }` |
| `productNameSnapshot` | `{ type: String, trim: true, default: '', }` |
| `supplierProductId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'SupplierProduct', required: true, }` |
| `demandQuantity` | `{ type: Number, required: true, min: 0, }` |
| `purchaseQuantity` | `{ type: Number, required: true, min: 1, }` |
| `supplierPriceSnapshot` | `{ type: Number, required: true, min: 0, }` |
| `supplierMOQSnapshot` | `{ type: Number, required: true, min: 1, }` |
| `estimatedSubtotal` | `{ type: Number, default: 0, }` |
| `confirmedQuantity` | `{ type: Number, default: null, min: 0, }` |
| `receivedQuantity` | `{ type: Number, default: 0, min: 0, }` |
| `receipts` | `{ type: [purchaseRequestReceiptSchema], default: [], }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "productId": "507f1f77bcf86cd799439011",
  "productNameSnapshot": "",
  "supplierProductId": "507f1f77bcf86cd799439011",
  "demandQuantity": 1,
  "purchaseQuantity": 1,
  "supplierPriceSnapshot": 1,
  "supplierMOQSnapshot": 1,
  "estimatedSubtotal": 0,
  "confirmedQuantity": 1,
  "receivedQuantity": 0,
  "receipts": []
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productNameSnapshot: {
      type: String,
      trim: true,
      default: '',
    },
    supplierProductId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SupplierProduct',
      required: true,
    },
    demandQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    purchaseQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    supplierPriceSnapshot: {
      type: Number,
      required: true,
      min: 0,
    },
    supplierMOQSnapshot: {
      type: Number,
      required: true,
      min: 1,
    },
    estimatedSubtotal: {
      type: Number,
      default: 0,
    },
    confirmedQuantity: {
      type: Number,
      default: null,
      min: 0,
    },
    receivedQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    receipts: {
      type: [purchaseRequestReceiptSchema],
      default: [],
    },
  },
  { _id: false }
)
```

### PurchaseRequest

- **Definition** [src/modules/procurement/purchaseRequest.model.js:88](Production/b2b-backend/src/modules/procurement/purchaseRequest.model.js#L88)
- **Registration and collection** `PurchaseRequest → purchaserequests`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js)
- **Related tests** [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `purchaseRequestNumber` | `{ type: String, required: true, unique: true, trim: true, index: true, }` |
| `supplierId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true, }` |
| `supplierNameSnapshot` | `{ type: String, trim: true, default: '', }` |
| `demandDate` | `{ type: String, required: true, index: true, }` |
| `status` | `{ type: String, enum: Object.values(PURCHASE_REQUEST_STATUS), default: PURCHASE_REQUEST_STATUS.DRAFT, index: true, }` |
| `items` | `{ type: [purchaseRequestItemSchema], default: [], }` |
| `totalEstimatedCost` | `{ type: Number, default: 0, }` |
| `notes` | `{ type: String, trim: true, default: '', }` |
| `expectedDeliveryDate` | `{ type: String, trim: true, default: '', }` |
| `supplierResponseNotes` | `{ type: String, trim: true, default: '', }` |
| `requestedAt` | `{ type: Date, default: null, }` |
| `requestedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `submittedAt` | `{ type: Date, default: null, }` |
| `submittedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `acknowledgedAt` | `{ type: Date, default: null, }` |
| `acknowledgedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `fulfilledAt` | `{ type: Date, default: null, }` |
| `cancelledAt` | `{ type: Date, default: null, }` |
| `cancelledBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `createdBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true, }` |
| `updatedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "purchaseRequestNumber": "Example purchaseRequestNumber",
  "supplierId": "507f1f77bcf86cd799439011",
  "supplierNameSnapshot": "",
  "demandDate": "Example demandDate",
  "status": "Example status",
  "items": [],
  "totalEstimatedCost": 0,
  "notes": "",
  "expectedDeliveryDate": "",
  "supplierResponseNotes": "",
  "requestedAt": "2026-01-01T00:00:00.000Z",
  "requestedBy": "507f1f77bcf86cd799439011",
  "submittedAt": "2026-01-01T00:00:00.000Z",
  "submittedBy": "507f1f77bcf86cd799439011",
  "acknowledgedAt": "2026-01-01T00:00:00.000Z",
  "acknowledgedBy": "507f1f77bcf86cd799439011",
  "fulfilledAt": "2026-01-01T00:00:00.000Z",
  "cancelledAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    purchaseRequestNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
      index: true,
    },
    supplierNameSnapshot: {
      type: String,
      trim: true,
      default: '',
    },
    demandDate: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(PURCHASE_REQUEST_STATUS),
      default: PURCHASE_REQUEST_STATUS.DRAFT,
      index: true,
    },
    items: {
      type: [purchaseRequestItemSchema],
      default: [],
    },
    totalEstimatedCost: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    expectedDeliveryDate: {
      type: String,
      trim: true,
      default: '',
    },
    supplierResponseNotes: {
      type: String,
      trim: true,
      default: '',
    },
    requestedAt: {
      type: Date,
      default: null,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    fulfilledAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L197 `purchaseRequestSchema.index({ supplierId: 1, status: 1, demandDate: 1 })`
- L198 `purchaseRequestSchema.index({ createdAt: -1 })`

### PurchaseRequestCounter

- **Definition** [src/modules/procurement/purchaseRequestCounter.model.js:3](Production/b2b-backend/src/modules/procurement/purchaseRequestCounter.model.js#L3)
- **Registration and collection** `PurchaseRequestCounter → purchaserequestcounters`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: false }`
- **Consumers** [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js), [src/modules/procurement/supplierOrder.service.js](Production/b2b-backend/src/modules/procurement/supplierOrder.service.js)

| Field | Definition and options |
| --- | --- |
| `year` | `{ type: Number, required: true, unique: true, index: true, }` |
| `seq` | `{ type: Number, default: 0, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "year": 1,
  "seq": 0
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    year: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    seq: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: false }
)
```

### SupplierAllocation

- **Definition** [src/modules/procurement/supplierAllocation.model.js:3](Production/b2b-backend/src/modules/procurement/supplierAllocation.model.js#L3)
- **Registration and collection** `SupplierAllocation → supplierallocations`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js), [src/modules/supplier/supplierProduct.service.js](Production/b2b-backend/src/modules/supplier/supplierProduct.service.js)

| Field | Definition and options |
| --- | --- |
| `customerOrderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true }` |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }` |
| `supplierId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true }` |
| `supplierProductId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'SupplierProduct', required: true }` |
| `quantity` | `{ type: Number, required: true, min: 1 }` |
| `unitSupplierPriceSnapshot` | `{ type: Number, required: true, min: 0 }` |
| `status` | `{ type: String, enum: ['ACTIVE', 'CANCELLED'], default: 'ACTIVE', index: true }` |
| `supplierRequestId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'SupplierOrder', default: null, index: true }` |
| `idempotencyKey` | `{ type: String, required: true, unique: true, index: true }` |
| `createdBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }` |
| `updatedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "customerOrderId": "507f1f77bcf86cd799439011",
  "productId": "507f1f77bcf86cd799439011",
  "supplierId": "507f1f77bcf86cd799439011",
  "supplierProductId": "507f1f77bcf86cd799439011",
  "quantity": 1,
  "unitSupplierPriceSnapshot": 1,
  "status": "ACTIVE",
  "supplierRequestId": "507f1f77bcf86cd799439011",
  "idempotencyKey": "Example idempotencyKey",
  "createdBy": "507f1f77bcf86cd799439011",
  "updatedBy": "507f1f77bcf86cd799439011"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema({
  customerOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  supplierProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupplierProduct', required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitSupplierPriceSnapshot: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['ACTIVE', 'CANCELLED'], default: 'ACTIVE', index: true },
  supplierRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupplierOrder', default: null, index: true },
  idempotencyKey: { type: String, required: true, unique: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })
```

Associated index, virtual and middleware declarations.

- L17 `supplierAllocationSchema.index({ customerOrderId: 1, productId: 1, status: 1 })`
- L18 `supplierAllocationSchema.index({ customerOrderId: 1, supplierId: 1, supplierRequestId: 1 })`

### supplierOrderItemSchema

- **Definition** [src/modules/procurement/supplierOrder.model.js:4](Production/b2b-backend/src/modules/procurement/supplierOrder.model.js#L4)
- **Purpose** Embedded or auxiliary schema. Its shape is incorporated by callers or model fields.
- **Model options** `{ _id: true }`
- **Consumers** [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/procurement/supplierOrder.service.js](Production/b2b-backend/src/modules/procurement/supplierOrder.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js)

| Field | Definition and options |
| --- | --- |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }` |
| `productNameSnapshot` | `{ type: String, required: true, trim: true }` |
| `supplierProductId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'SupplierProduct', required: true }` |
| `supplierSkuSnapshot` | `{ type: String, default: '' }` |
| `quantity` | `{ type: Number, required: true, min: 1 }` |
| `unitSupplierPrice` | `{ type: Number, required: true, min: 0 }` |
| `subtotal` | `{ type: Number, required: true, min: 0 }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "productId": "507f1f77bcf86cd799439011",
  "productNameSnapshot": "Example productNameSnapshot",
  "supplierProductId": "507f1f77bcf86cd799439011",
  "supplierSkuSnapshot": "",
  "quantity": 1,
  "unitSupplierPrice": 1,
  "subtotal": 1
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productNameSnapshot: { type: String, required: true, trim: true },
  supplierProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupplierProduct', required: true },
  supplierSkuSnapshot: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  unitSupplierPrice: { type: Number, required: true, min: 0 },
  subtotal: { type: Number, required: true, min: 0 },
}, { _id: true })
```

### SupplierOrder

- **Definition** [src/modules/procurement/supplierOrder.model.js:14](Production/b2b-backend/src/modules/procurement/supplierOrder.model.js#L14)
- **Registration and collection** `SupplierOrder → supplierorders`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/procurement/supplierOrder.service.js](Production/b2b-backend/src/modules/procurement/supplierOrder.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js)

| Field | Definition and options |
| --- | --- |
| `supplierOrderNumber` | `{ type: String, required: true, unique: true, index: true }` |
| `customerOrderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true }` |
| `allocationRequestKey` | `{ type: String, unique: true, sparse: true, index: true }` |
| `supplierId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true }` |
| `assignedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }` |
| `assignedAt` | `{ type: Date, default: Date.now }` |
| `recommendedSupplierId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null }` |
| `recommendationPrice` | `{ type: Number, default: null }` |
| `selectedSupplierPrice` | `{ type: Number, default: null }` |
| `status` | `{ type: String, enum: Object.values(SUPPLIER_ORDER_STATUS), default: SUPPLIER_ORDER_STATUS.ASSIGNED, index: true }` |
| `rejectionReason` | `{ type: String, trim: true, default: '' }` |
| `items` | `{ type: [supplierOrderItemSchema], required: true, min: 1 }` |
| `totalSupplierCost` | `{ type: Number, required: true, min: 0 }` |
| `whatsappStatus` | `{ type: String, enum: ['NONE', 'MESSAGE_GENERATED', 'WHATSAPP_OPENED'], default: 'NONE' }` |
| `whatsappMessage` | `{ type: String, default: '' }` |
| `whatsappGeneratedAt` | `{ type: Date, default: null }` |
| `whatsappOpenedAt` | `{ type: Date, default: null }` |
| `acknowledgedAt` | `{ type: Date, default: null }` |
| `collectedAt` | `{ type: Date, default: null }` |
| `receivedAtWarehouseAt` | `{ type: Date, default: null }` |
| `warehouseDestination` | `{ type: String, default: '' }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "supplierOrderNumber": "Example supplierOrderNumber",
  "customerOrderId": "507f1f77bcf86cd799439011",
  "allocationRequestKey": "Example allocationRequestKey",
  "supplierId": "507f1f77bcf86cd799439011",
  "assignedBy": "507f1f77bcf86cd799439011",
  "assignedAt": "2026-01-01T00:00:00.000Z",
  "recommendedSupplierId": "507f1f77bcf86cd799439011",
  "recommendationPrice": 1,
  "selectedSupplierPrice": 1,
  "status": "Example status",
  "rejectionReason": "",
  "items": [],
  "totalSupplierCost": 1,
  "whatsappStatus": "NONE",
  "whatsappMessage": "",
  "whatsappGeneratedAt": "2026-01-01T00:00:00.000Z",
  "whatsappOpenedAt": "2026-01-01T00:00:00.000Z",
  "acknowledgedAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema({
  supplierOrderNumber: { type: String, required: true, unique: true, index: true },
  customerOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  allocationRequestKey: { type: String, unique: true, sparse: true, index: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedAt: { type: Date, default: Date.now },
  recommendedSupplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null },
  recommendationPrice: { type: Number, default: null },
  selectedSupplierPrice: { type: Number, default: null },
  status: { type: String, enum: Object.values(SUPPLIER_ORDER_STATUS), default: SUPPLIER_ORDER_STATUS.ASSIGNED, index: true },
  rejectionReason: { type: String, trim: true, default: '' },
  items: { type: [supplierOrderItemSchema], required: true, min: 1 },
  totalSupplierCost: { type: Number, required: true, min: 0 },
  whatsappStatus: { type: String, enum: ['NONE', 'MESSAGE_GENERATED', 'WHATSAPP_OPENED'], default: 'NONE' },
  whatsappMessage: { type: String, default: '' },
  whatsappGeneratedAt: { type: Date, default: null },
  whatsappOpenedAt: { type: Date, default: null },
  acknowledgedAt: { type: Date, default: null },
  collectedAt: { type: Date, default: null },
  receivedAtWarehouseAt: { type: Date, default: null },
  warehouseDestination: { type: String, default: '' },
}, { timestamps: true })
```

Associated index, virtual and middleware declarations.

- L38 `supplierOrderSchema.index({ customerOrderId: 1, supplierId: 1, createdAt: -1 })`

### Product

- **Definition** [src/modules/product/product.model.js:4](Production/b2b-backend/src/modules/product/product.model.js#L4)
- **Registration and collection** `Product → products`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/resetDatabase.js](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js), [dangerous-dev-tools/seed.js](Production/b2b-backend/dangerous-dev-tools/seed.js), [dangerous-dev-tools/seedCatalog.js](Production/b2b-backend/dangerous-dev-tools/seedCatalog.js), [dangerous-dev-tools/seedWholesale.js](Production/b2b-backend/dangerous-dev-tools/seedWholesale.js), [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/cart/cart.service.js](Production/b2b-backend/src/modules/cart/cart.service.js), [src/modules/category/category.repository.js](Production/b2b-backend/src/modules/category/category.repository.js), [src/modules/category/category.service.js](Production/b2b-backend/src/modules/category/category.service.js), [src/modules/deleteRequest/deleteRequest.service.js](Production/b2b-backend/src/modules/deleteRequest/deleteRequest.service.js), [src/modules/inventory/inventory.service.js](Production/b2b-backend/src/modules/inventory/inventory.service.js), [src/modules/order/order.service.js](Production/b2b-backend/src/modules/order/order.service.js), [src/modules/pricing/pricing.service.js](Production/b2b-backend/src/modules/pricing/pricing.service.js), [src/modules/procurement/procurementDemand.service.js](Production/b2b-backend/src/modules/procurement/procurementDemand.service.js), [src/modules/procurement/procurementPlan.service.js](Production/b2b-backend/src/modules/procurement/procurementPlan.service.js), [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js), [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/procurement/supplierOrder.service.js](Production/b2b-backend/src/modules/procurement/supplierOrder.service.js), [src/modules/product/product.repository.js](Production/b2b-backend/src/modules/product/product.repository.js), [src/modules/search/search.service.js](Production/b2b-backend/src/modules/search/search.service.js), [src/modules/superAdmin/superAdmin.repository.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.repository.js), [src/modules/supplier/supplierCategory.service.js](Production/b2b-backend/src/modules/supplier/supplierCategory.service.js), [src/modules/supplier/supplierProduct.service.js](Production/b2b-backend/src/modules/supplier/supplierProduct.service.js), [src/modules/wishlist/wishlist.service.js](Production/b2b-backend/src/modules/wishlist/wishlist.service.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/bulkPricing.integration.test.js](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/category.integration.test.js](Production/b2b-backend/tests/integration/category.integration.test.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/productCatalogVisibility.integration.test.js](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/supplierCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js), [tests/integration/supplierComparison.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js)
- **Related tests** [tests/integration/bulkPricing.integration.test.js](Production/b2b-backend/tests/integration/bulkPricing.integration.test.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/category.integration.test.js](Production/b2b-backend/tests/integration/category.integration.test.js), [tests/integration/checkout.integration.test.js](Production/b2b-backend/tests/integration/checkout.integration.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/inventory.reservation.test.js](Production/b2b-backend/tests/integration/inventory.reservation.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/productCatalogVisibility.integration.test.js](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/supplierCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js), [tests/integration/supplierComparison.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierComparison.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js), [tests/unit/product.test.js](Production/b2b-backend/tests/unit/product.test.js)

| Field | Definition and options |
| --- | --- |
| `name` | `{ type: String, required: true, trim: true, index: true, }` |
| `sku` | `{ type: String, trim: true, uppercase: true, sparse: true, unique: true, index: true, }` |
| `description` | `{ type: String, trim: true, }` |
| `price` | `{ type: Number, required: true, min: 0, }` |
| `stock` | `{ type: Number, default: 0, min: 0, }` |
| `categoryId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true, }` |
| `vendorId` | `{ type: mongoose.Schema.Types.ObjectId, // Seeded "vendors" are users with role=VENDOR. Store ownership as the User id. ref: 'User', required: false, }` |
| `companyId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: false, }` |
| `isActive` | `{ type: Boolean, default: true, index: true, }` |
| `catalogScope` | `{ type: String, enum: Object.values(CATALOG_SCOPE), default: CATALOG_SCOPE.CUSTOMER, index: true, }` |
| `unit` | `{ type: String, default: 'unit', }` |
| `minOrderQty` | `{ type: Number, default: 1, min: 1, }` |
| `weight` | `{ type: Number, default: 0, }` |
| `moq` | `{ type: Number, default: 1, min: 1, }` |
| `gst` | `{ type: Number, default: 18, // Legacy compatibility default; calculations read this field. min: 0, max: 100, }` |
| `image` | `{ type: String, required: false, }` |
| `imageUrl` | `{ type: String, required: false, }` |
| `imagePublicId` | `{ type: String, required: false, }` |
| `bulkPricing` | `[ { minQuantity: Number, price: Number, }, ]` |
| `variants` | `[ { name: String, value: String, additionalPrice: { type: Number, default: 0, }, stock: { type: Number, default: 0, }, }, ]` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "name": "Example name",
  "sku": "Example sku",
  "description": "Example description",
  "price": 1,
  "stock": 0,
  "categoryId": "507f1f77bcf86cd799439011",
  "vendorId": "507f1f77bcf86cd799439011",
  "companyId": "507f1f77bcf86cd799439011",
  "isActive": true,
  "catalogScope": "Example catalogScope",
  "unit": "unit",
  "minOrderQty": 1,
  "weight": 0,
  "moq": 1,
  "gst": 18,
  "image": "Example image",
  "imageUrl": "Example imageUrl",
  "imagePublicId": "Example imagePublicId"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    sku: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      unique: true,
      index: true,
    },

    description: {
      type: String,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },

    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      // Seeded "vendors" are users with role=VENDOR. Store ownership as the User id.
      ref: 'User',
      required: false,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: false,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    catalogScope: {
      type: String,
      enum: Object.values(CATALOG_SCOPE),
      default: CATALOG_SCOPE.CUSTOMER,
      index: true,
    },

    unit: {
      type: String,
      default: 'unit',
    },

    minOrderQty: {
      type: Number,
      default: 1,
      min: 1,
    },

    weight: {
      type: Number,
      default: 0,
    },

    moq: {
      type: Number,
      default: 1,
      min: 1,
    },

    gst: {
      type: Number,
      default: 18, // Legacy compatibility default; calculations read this field.
      min: 0,
      max: 100,
    },

    image: {
      type: String,
      required: false,
    },

    imageUrl: {
      type: String,
      required: false,
    },

    imagePublicId: {
      type: String,
      required: false,
    },

    bulkPricing: [
      {
        minQuantity: Number,
        price: Number,
      },
    ],

    variants: [
      {
        name: String,
        value: String,
        additionalPrice: {
          type: Number,
          default: 0,
        },
        stock: {
          type: Number,
          default: 0,
        },
      },
    ],
  },
  { timestamps: true }
)
```

### Promotion

- **Definition** [src/modules/promotion/promotion.model.js:3](Production/b2b-backend/src/modules/promotion/promotion.model.js#L3)
- **Registration and collection** `Promotion → promotions`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/product/product.service.js](Production/b2b-backend/src/modules/product/product.service.js), [src/modules/promotion/promotion.repository.js](Production/b2b-backend/src/modules/promotion/promotion.repository.js)

| Field | Definition and options |
| --- | --- |
| `name` | `{ type: String, trim: true, default: '' }` |
| `message` | `{ type: String, trim: true, default: '' }` |
| `code` | `{ type: String, unique: true, uppercase: true, trim: true, required: true, index: true, }` |
| `discountType` | `{ type: String, enum: ['PERCENTAGE', 'FLAT'], required: true, }` |
| `promotionKind` | `{ type: String, enum: ['SPECIAL', 'BULK'], default: 'SPECIAL', index: true, }` |
| `discountApplication` | `{ type: String, enum: ['ORDER_FLAT', 'PER_UNIT'], default: 'ORDER_FLAT', }` |
| `minimumQuantity` | `{ type: Number, min: 1, default: 1, }` |
| `value` | `{ type: Number, required: true, min: 0, }` |
| `maxDiscount` | `{ type: Number, default: null, // 🔥 for percentage cap }` |
| `isActive` | `{ type: Boolean, default: true, }` |
| `expiresAt` | `{ type: Date, default: null, }` |
| `startAt` | `{ type: Date, default: null }` |
| `endAt` | `{ type: Date, default: null }` |
| `productIds` | `[{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true }]` |
| `status` | `{ type: String, enum: ['DRAFT', 'SCHEDULED', 'ACTIVE', 'EXPIRED', 'PAUSED'], default: 'ACTIVE', index: true, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "name": "",
  "message": "",
  "code": "Example code",
  "discountType": "PERCENTAGE",
  "promotionKind": "SPECIAL",
  "discountApplication": "ORDER_FLAT",
  "minimumQuantity": 1,
  "value": 1,
  "maxDiscount": 1,
  "isActive": true,
  "expiresAt": "2026-01-01T00:00:00.000Z",
  "startAt": "2026-01-01T00:00:00.000Z",
  "endAt": "2026-01-01T00:00:00.000Z",
  "productIds": [],
  "status": "DRAFT"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    message: { type: String, trim: true, default: '' },
    code: {
      type: String,
      unique: true,
      uppercase: true,
      trim: true,
      required: true,
      index: true,
    },

    discountType: {
      type: String,
      enum: ['PERCENTAGE', 'FLAT'],
      required: true,
    },

    promotionKind: {
      type: String,
      enum: ['SPECIAL', 'BULK'],
      default: 'SPECIAL',
      index: true,
    },

    discountApplication: {
      type: String,
      enum: ['ORDER_FLAT', 'PER_UNIT'],
      default: 'ORDER_FLAT',
    },

    minimumQuantity: {
      type: Number,
      min: 1,
      default: 1,
    },

    value: {
      type: Number,
      required: true,
      min: 0,
    },

    maxDiscount: {
      type: Number,
      default: null, // 🔥 for percentage cap
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    expiresAt: {
      type: Date,
      default: null,
    },

    startAt: { type: Date, default: null },
    endAt: { type: Date, default: null },
    productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true }],
    status: {
      type: String,
      enum: ['DRAFT', 'SCHEDULED', 'ACTIVE', 'EXPIRED', 'PAUSED'],
      default: 'ACTIVE',
      index: true,
    },
  },
  { timestamps: true }
)
```

### itemSchema

- **Definition** [src/modules/return/return.model.js:14](Production/b2b-backend/src/modules/return/return.model.js#L14)
- **Purpose** Embedded or auxiliary schema. Its shape is incorporated by callers or model fields.
- **Model options** `{ _id: true }`
- **Consumers** [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js)
- **Related tests** [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `orderItemId` | `{ type: mongoose.Schema.Types.ObjectId, required: true }` |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }` |
| `name` | `{ type: String, required: true }` |
| `orderedQuantity` | `{ type: Number, required: true }` |
| `requestedQuantity` | `{ type: Number, required: true, min: 1 }` |
| `approvedQuantity` | `{ type: Number, default: 0, min: 0 }` |
| `receivedQuantity` | `{ type: Number, default: 0, min: 0 }` |
| `acceptedQuantity` | `{ type: Number, default: 0, min: 0 }` |
| `rejectedQuantity` | `{ type: Number, default: 0, min: 0 }` |
| `replacementQuantity` | `{ type: Number, default: 0, min: 0 }` |
| `unitRefundAmount` | `{ type: Number, required: true, min: 0 }` |
| `condition` | `{ type: String, enum: ['UNINSPECTED', 'SELLABLE', 'DAMAGED', 'DEFECTIVE', 'REJECTED'], default: 'UNINSPECTED' }` |
| `inspectionNotes` | `{ type: String, default: '', maxlength: 1000 }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "orderItemId": "507f1f77bcf86cd799439011",
  "productId": "507f1f77bcf86cd799439011",
  "name": "Example name",
  "orderedQuantity": 1,
  "requestedQuantity": 1,
  "approvedQuantity": 0,
  "receivedQuantity": 0,
  "acceptedQuantity": 0,
  "rejectedQuantity": 0,
  "replacementQuantity": 0,
  "unitRefundAmount": 1,
  "condition": "UNINSPECTED",
  "inspectionNotes": ""
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema({
  orderItemId: { type: mongoose.Schema.Types.ObjectId, required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  orderedQuantity: { type: Number, required: true },
  requestedQuantity: { type: Number, required: true, min: 1 },
  approvedQuantity: { type: Number, default: 0, min: 0 },
  receivedQuantity: { type: Number, default: 0, min: 0 },
  acceptedQuantity: { type: Number, default: 0, min: 0 },
  rejectedQuantity: { type: Number, default: 0, min: 0 },
  replacementQuantity: { type: Number, default: 0, min: 0 },
  unitRefundAmount: { type: Number, required: true, min: 0 },
  condition: { type: String, enum: ['UNINSPECTED', 'SELLABLE', 'DAMAGED', 'DEFECTIVE', 'REJECTED'], default: 'UNINSPECTED' },
  inspectionNotes: { type: String, default: '', maxlength: 1000 },
}, { _id: true })
```

### historySchema

- **Definition** [src/modules/return/return.model.js:30](Production/b2b-backend/src/modules/return/return.model.js#L30)
- **Purpose** Embedded or auxiliary schema. Its shape is incorporated by callers or model fields.
- **Model options** `{ _id: false }`
- **Consumers** [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js)
- **Related tests** [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `status` | `{ type: String, enum: Object.values(RETURN_STATUS), required: true }` |
| `actorId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }` |
| `actorRole` | `String` |
| `note` | `{ type: String, default: '', maxlength: 1000 }` |
| `at` | `{ type: Date, default: Date.now }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "status": "Example status",
  "actorId": "507f1f77bcf86cd799439011",
  "actorRole": "Example actorRole",
  "note": "",
  "at": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema({
  status: { type: String, enum: Object.values(RETURN_STATUS), required: true },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorRole: String,
  note: { type: String, default: '', maxlength: 1000 },
  at: { type: Date, default: Date.now },
}, { _id: false })
```

### ReturnRequest

- **Definition** [src/modules/return/return.model.js:38](Production/b2b-backend/src/modules/return/return.model.js#L38)
- **Registration and collection** `ReturnRequest → returnrequests`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js)
- **Related tests** [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `orderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true }` |
| `customerId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }` |
| `requestedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }` |
| `status` | `{ type: String, enum: Object.values(RETURN_STATUS), default: RETURN_STATUS.REQUESTED, index: true }` |
| `reason` | `{ type: String, enum: RETURN_REASONS, required: true }` |
| `reasonDetails` | `{ type: String, trim: true, maxlength: 1000, default: '' }` |
| `requestedResolution` | `{ type: String, enum: RETURN_RESOLUTIONS, required: true }` |
| `finalResolution` | `{ type: String, enum: [...RETURN_RESOLUTIONS, null], default: null }` |
| `items` | `{ type: [itemSchema], validate: value => Array.isArray(value) && value.length > 0 }` |
| `pickupLogisticsId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Logistics', default: null }` |
| `refundId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Refund', default: null }` |
| `refundAmount` | `{ type: Number, default: 0 }` |
| `replacementOrderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null }` |
| `inventoryRestored` | `{ type: Boolean, default: false }` |
| `inspectedAt` | `Date` |
| `inspectedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }` |
| `approvedAt` | `Date` |
| `approvedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }` |
| `rejectedAt` | `Date` |
| `rejectedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }` |
| `history` | `[historySchema]` |
| `idempotencyKey` | `{ type: String, required: true }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "customerId": "507f1f77bcf86cd799439011",
  "requestedBy": "507f1f77bcf86cd799439011",
  "status": "Example status",
  "reason": "Example reason",
  "reasonDetails": "",
  "requestedResolution": "Example requestedResolution",
  "finalResolution": "Example finalResolution",
  "items": [],
  "pickupLogisticsId": "507f1f77bcf86cd799439011",
  "refundId": "507f1f77bcf86cd799439011",
  "refundAmount": 0,
  "replacementOrderId": "507f1f77bcf86cd799439011",
  "inventoryRestored": false,
  "inspectedAt": "2026-01-01T00:00:00.000Z",
  "inspectedBy": "507f1f77bcf86cd799439011",
  "approvedAt": "2026-01-01T00:00:00.000Z",
  "approvedBy": "507f1f77bcf86cd799439011"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: Object.values(RETURN_STATUS), default: RETURN_STATUS.REQUESTED, index: true },
  reason: { type: String, enum: RETURN_REASONS, required: true },
  reasonDetails: { type: String, trim: true, maxlength: 1000, default: '' },
  requestedResolution: { type: String, enum: RETURN_RESOLUTIONS, required: true },
  finalResolution: { type: String, enum: [...RETURN_RESOLUTIONS, null], default: null },
  items: { type: [itemSchema], validate: value => Array.isArray(value) && value.length > 0 },
  pickupLogisticsId: { type: mongoose.Schema.Types.ObjectId, ref: 'Logistics', default: null },
  refundId: { type: mongoose.Schema.Types.ObjectId, ref: 'Refund', default: null },
  refundAmount: { type: Number, default: 0 },
  replacementOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  inventoryRestored: { type: Boolean, default: false },
  inspectedAt: Date,
  inspectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectedAt: Date,
  rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  history: [historySchema],
  idempotencyKey: { type: String, required: true },
}, { timestamps: true })
```

Associated index, virtual and middleware declarations.

- L63 `returnRequestSchema.index({ customerId: 1, createdAt: -1 })`
- L64 `returnRequestSchema.index({ status: 1, createdAt: -1 })`
- L65 `returnRequestSchema.index({ orderId: 1, idempotencyKey: 1 }, { unique: true })`

### Review

- **Definition** [src/modules/review/review.model.js:3](Production/b2b-backend/src/modules/review/review.model.js#L3)
- **Registration and collection** `Review → reviews`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/review/review.repository.js](Production/b2b-backend/src/modules/review/review.repository.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, }` |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true, }` |
| `rating` | `{ type: Number, min: 1, max: 5, required: true, }` |
| `comment` | `{ type: String, trim: true, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "productId": "507f1f77bcf86cd799439011",
  "rating": 1,
  "comment": "Example comment"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },

    comment: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
)
```

### Settings

- **Definition** [src/modules/settings/settings.model.js:3](Production/b2b-backend/src/modules/settings/settings.model.js#L3)
- **Registration and collection** `Settings → settings`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/settings/settings.repository.js](Production/b2b-backend/src/modules/settings/settings.repository.js)
- **Related tests** [tests/integration/settings.integration.test.js](Production/b2b-backend/tests/integration/settings.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `key` | `{ type: String, unique: true, required: true, trim: true, index: true, }` |
| `value` | `mongoose.Schema.Types.Mixed` |
| `description` | `{ type: String, default: '', }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "key": "Example key",
  "description": ""
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      index: true,
    },

    value: mongoose.Schema.Types.Mixed,

    description: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
)
```

### Shipment

- **Definition** [src/modules/shipment/shipment.model.js:3](Production/b2b-backend/src/modules/shipment/shipment.model.js#L3)
- **Registration and collection** `Shipment → shipments`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/shipment/shipment.repository.js](Production/b2b-backend/src/modules/shipment/shipment.repository.js)

| Field | Definition and options |
| --- | --- |
| `orderId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true, }` |
| `warehouseId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true, }` |
| `status` | `{ type: String, enum: ['CREATED', 'IN_TRANSIT', 'DELIVERED'], default: 'CREATED', index: true, }` |
| `trackingNumber` | `{ type: String, unique: true, index: true, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "warehouseId": "507f1f77bcf86cd799439011",
  "status": "CREATED",
  "trackingNumber": "Example trackingNumber"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },

    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
      required: true,
    },

    status: {
      type: String,
      enum: ['CREATED', 'IN_TRANSIT', 'DELIVERED'],
      default: 'CREATED',
      index: true,
    },

    trackingNumber: {
      type: String,
      unique: true,
      index: true,
    },
  },
  { timestamps: true }
)
```

### Supplier

- **Definition** [src/modules/supplier/supplier.model.js:5](Production/b2b-backend/src/modules/supplier/supplier.model.js#L5)
- **Registration and collection** `Supplier → suppliers`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/procurement/procurementPlan.service.js](Production/b2b-backend/src/modules/procurement/procurementPlan.service.js), [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js), [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/procurement/supplierOrder.service.js](Production/b2b-backend/src/modules/procurement/supplierOrder.service.js), [src/modules/superAdmin/superAdmin.service.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.service.js), [src/modules/supplier/supplier.service.js](Production/b2b-backend/src/modules/supplier/supplier.service.js), [src/modules/supplier/supplierCategory.service.js](Production/b2b-backend/src/modules/supplier/supplierCategory.service.js), [src/modules/supplier/supplierProduct.service.js](Production/b2b-backend/src/modules/supplier/supplierProduct.service.js), [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js)
- **Related tests** [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js), [tests/unit/supplier.service.test.js](Production/b2b-backend/tests/unit/supplier.service.test.js)

| Field | Definition and options |
| --- | --- |
| `supplierName` | `{ type: String, required: true, trim: true, index: true, }` |
| `companyName` | `{ type: String, required: true, trim: true, index: true, }` |
| `contactPerson` | `{ type: String, trim: true, default: '', }` |
| `phone` | `{ type: String, required: true, trim: true, }` |
| `email` | `{ type: String, lowercase: true, trim: true, default: undefined, }` |
| `businessAddress` | `{ type: String, trim: true, default: '', }` |
| `gstNumber` | `{ type: String, trim: true, uppercase: true, default: undefined, }` |
| `notes` | `{ type: String, trim: true, default: '', }` |
| `status` | `{ type: String, enum: Object.values(SUPPLIER_STATUS), default: SUPPLIER_STATUS.PENDING, index: true, }` |
| `role` | `{ type: String, enum: [ROLES.SUPPLIER], default: ROLES.SUPPLIER, }` |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `createdBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `isDeleted` | `{ type: Boolean, default: false, index: true, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "supplierName": "Example supplierName",
  "companyName": "Example companyName",
  "contactPerson": "",
  "phone": "9999990000",
  "email": "example@example.invalid",
  "businessAddress": "",
  "gstNumber": "Example gstNumber",
  "notes": "",
  "status": "Example status",
  "role": "Example role",
  "userId": "507f1f77bcf86cd799439011",
  "createdBy": "507f1f77bcf86cd799439011",
  "isDeleted": false
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    supplierName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    contactPerson: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: undefined,
    },
    businessAddress: {
      type: String,
      trim: true,
      default: '',
    },
    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: undefined,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(SUPPLIER_STATUS),
      default: SUPPLIER_STATUS.PENDING,
      index: true,
    },
    role: {
      type: String,
      enum: [ROLES.SUPPLIER],
      default: ROLES.SUPPLIER,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L81 `supplierSchema.index({ email: 1 }, { unique: true, sparse: true })`
- L82 `supplierSchema.index({ gstNumber: 1 }, { unique: true, sparse: true })`
- L84 `supplierSchema.pre(/^find/, function () { this.find({ isDeleted: { $ne: true } }); })`

### SupplierCategory

- **Definition** [src/modules/supplier/supplierCategory.model.js:4](Production/b2b-backend/src/modules/supplier/supplierCategory.model.js#L4)
- **Registration and collection** `SupplierCategory → suppliercategories`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/category/category.service.js](Production/b2b-backend/src/modules/category/category.service.js), [src/modules/supplier/supplierCategory.service.js](Production/b2b-backend/src/modules/supplier/supplierCategory.service.js), [src/modules/supplier/supplierProduct.service.js](Production/b2b-backend/src/modules/supplier/supplierProduct.service.js), [tests/integration/supplierCategory.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js)
- **Related tests** [tests/integration/supplierCategory.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCategory.superAdmin.integration.test.js), [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js), [tests/unit/supplier.service.test.js](Production/b2b-backend/tests/unit/supplier.service.test.js)

| Field | Definition and options |
| --- | --- |
| `supplierId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true, }` |
| `categoryId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true, }` |
| `status` | `{ type: String, enum: Object.values(SUPPLIER_CATEGORY_STATUS), default: SUPPLIER_CATEGORY_STATUS.ACTIVE, index: true, }` |
| `createdBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `updatedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "supplierId": "507f1f77bcf86cd799439011",
  "categoryId": "507f1f77bcf86cd799439011",
  "status": "Example status",
  "createdBy": "507f1f77bcf86cd799439011",
  "updatedBy": "507f1f77bcf86cd799439011"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(SUPPLIER_CATEGORY_STATUS),
      default: SUPPLIER_CATEGORY_STATUS.ACTIVE,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L38 `supplierCategorySchema.index({ supplierId: 1, categoryId: 1 }, { unique: true })`

### SupplierProduct

- **Definition** [src/modules/supplier/supplierProduct.model.js:4](Production/b2b-backend/src/modules/supplier/supplierProduct.model.js#L4)
- **Registration and collection** `SupplierProduct → supplierproducts`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/procurement/procurementPlan.service.js](Production/b2b-backend/src/modules/procurement/procurementPlan.service.js), [src/modules/procurement/purchaseRequest.service.js](Production/b2b-backend/src/modules/procurement/purchaseRequest.service.js), [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/procurement/supplierOrder.service.js](Production/b2b-backend/src/modules/procurement/supplierOrder.service.js), [src/modules/supplier/supplierCategory.service.js](Production/b2b-backend/src/modules/supplier/supplierCategory.service.js), [src/modules/supplier/supplierProduct.service.js](Production/b2b-backend/src/modules/supplier/supplierProduct.service.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/productCatalogVisibility.integration.test.js](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/supplierCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js), [tests/integration/supplierProduct.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js)
- **Related tests** [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/productCatalogVisibility.integration.test.js](Production/b2b-backend/tests/integration/productCatalogVisibility.integration.test.js), [tests/integration/purchaseRequest.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequest.superAdmin.integration.test.js), [tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/purchaseRequestFulfillment.superAdmin.integration.test.js), [tests/integration/supplierCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierCatalog.superAdmin.integration.test.js), [tests/integration/supplierProduct.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProduct.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js), [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js), [tests/unit/supplier.service.test.js](Production/b2b-backend/tests/unit/supplier.service.test.js)

| Field | Definition and options |
| --- | --- |
| `supplierId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true, }` |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true, }` |
| `minimumOrderQuantity` | `{ type: Number, required: true, min: 1, }` |
| `quantity` | `{ type: Number, required: true, default: 0, min: 0, }` |
| `currentSupplierPrice` | `{ type: Number, default: null, validate: { validator(value) { if (value == null) return true; return typeof value === 'number' && Number.isFinite(value) && value > 0; }, message: 'Supplier price must be greater than 0', }, }` |
| `availabilityStatus` | `{ type: String, enum: Object.values(SUPPLIER_PRODUCT_STATUS), default: SUPPLIER_PRODUCT_STATUS.ACTIVE, index: true, }` |
| `notes` | `{ type: String, trim: true, default: '', }` |
| `createdBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `updatedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "supplierId": "507f1f77bcf86cd799439011",
  "productId": "507f1f77bcf86cd799439011",
  "minimumOrderQuantity": 1,
  "quantity": 0,
  "currentSupplierPrice": 1,
  "availabilityStatus": "Example availabilityStatus",
  "notes": "",
  "createdBy": "507f1f77bcf86cd799439011",
  "updatedBy": "507f1f77bcf86cd799439011"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    minimumOrderQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    // Supplier purchase / procurement cost only. Does not affect Product.price.
    currentSupplierPrice: {
      type: Number,
      default: null,
      validate: {
        validator(value) {
          if (value == null) return true;
          return typeof value === 'number' && Number.isFinite(value) && value > 0;
        },
        message: 'Supplier price must be greater than 0',
      },
    },
    availabilityStatus: {
      type: String,
      enum: Object.values(SUPPLIER_PRODUCT_STATUS),
      default: SUPPLIER_PRODUCT_STATUS.ACTIVE,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L66 `supplierProductSchema.index({ supplierId: 1, productId: 1 }, { unique: true })`

### SupplierProductPriceHistory

- **Definition** [src/modules/supplier/supplierProductPriceHistory.model.js:3](Production/b2b-backend/src/modules/supplier/supplierProductPriceHistory.model.js#L3)
- **Registration and collection** `SupplierProductPriceHistory → supplierproductpricehistories`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: false, }`
- **Consumers** [src/modules/supplier/supplierProduct.service.js](Production/b2b-backend/src/modules/supplier/supplierProduct.service.js), [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js)
- **Related tests** [tests/integration/procurementPlan.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/procurementPlan.superAdmin.integration.test.js), [tests/integration/supplierProductCatalog.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductCatalog.superAdmin.integration.test.js), [tests/integration/supplierProductPrice.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplierProductPrice.superAdmin.integration.test.js), [tests/integration/supplier.superAdmin.integration.test.js](Production/b2b-backend/tests/integration/supplier.superAdmin.integration.test.js), [tests/unit/supplier.service.test.js](Production/b2b-backend/tests/unit/supplier.service.test.js)

| Field | Definition and options |
| --- | --- |
| `supplierProductId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'SupplierProduct', required: true, index: true, }` |
| `supplierId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true, }` |
| `productId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true, }` |
| `price` | `{ type: Number, required: true, min: 0.01, }` |
| `previousPrice` | `{ type: Number, default: null, }` |
| `changedBy` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `changedAt` | `{ type: Date, default: Date.now, index: true, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "supplierProductId": "507f1f77bcf86cd799439011",
  "supplierId": "507f1f77bcf86cd799439011",
  "productId": "507f1f77bcf86cd799439011",
  "price": 1,
  "previousPrice": 1,
  "changedBy": "507f1f77bcf86cd799439011",
  "changedAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    supplierProductId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SupplierProduct',
      required: true,
      index: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0.01,
    },
    previousPrice: {
      type: Number,
      default: null,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    changedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
)
```

Associated index, virtual and middleware declarations.

- L48 `supplierProductPriceHistorySchema.index({ supplierProductId: 1, changedAt: -1 })`

### messageSchema

- **Definition** [src/modules/support/support.model.js:18](Production/b2b-backend/src/modules/support/support.model.js#L18)
- **Purpose** Embedded or auxiliary schema. Its shape is incorporated by callers or model fields.
- **Model options** `{ _id: true }`
- **Consumers** [src/modules/support/support.service.js](Production/b2b-backend/src/modules/support/support.service.js), [src/modules/support/support.validation.js](Production/b2b-backend/src/modules/support/support.validation.js)

| Field | Definition and options |
| --- | --- |
| `sender` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, }` |
| `senderRole` | `{ type: String, required: true, }` |
| `message` | `{ type: String, required: true, trim: true, maxlength: 5000, }` |
| `attachments` | `[ { url: String, name: String, type: String, }, ]` |
| `createdAt` | `{ type: Date, default: Date.now, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "sender": "507f1f77bcf86cd799439011",
  "senderRole": "Example senderRole",
  "message": "Example message",
  "attachments": [],
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderRole: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    attachments: [
      {
        url: String,
        name: String,
        type: String,
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
)
```

### Support

- **Definition** [src/modules/support/support.model.js:50](Production/b2b-backend/src/modules/support/support.model.js#L50)
- **Registration and collection** `Support → supports`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/support/support.service.js](Production/b2b-backend/src/modules/support/support.service.js), [src/modules/support/support.validation.js](Production/b2b-backend/src/modules/support/support.validation.js)

| Field | Definition and options |
| --- | --- |
| `ticketId` | `{ type: String, unique: true, index: true, }` |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true, }` |
| `subject` | `{ type: String, trim: true, maxlength: 200, default: 'Support Request', }` |
| `category` | `{ type: String, trim: true, maxlength: 80, default: 'GENERAL' }` |
| `description` | `{ type: String, trim: true, maxlength: 5000, default: '' }` |
| `message` | `{ type: String, default: '', }` |
| `messages` | `{ type: [messageSchema], default: [], }` |
| `status` | `{ type: String, enum: Object.values(SUPPORT_STATUS), default: SUPPORT_STATUS.OPEN, index: true, }` |
| `priority` | `{ type: String, enum: Object.values(SUPPORT_PRIORITY), default: SUPPORT_PRIORITY.MEDIUM, index: true, }` |
| `lastMessage` | `{ type: String, default: '', }` |
| `lastMessageAt` | `{ type: Date, default: Date.now, }` |
| `assignedAdmin` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, }` |
| `closedAt` | `{ type: Date, default: null, }` |
| `relatedOrder` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null }` |
| `relatedPayment` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Payment', default: null }` |
| `relatedDelivery` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Logistics', default: null }` |
| `relatedProduct` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "ticketId": "Example ticketId",
  "userId": "507f1f77bcf86cd799439011",
  "subject": "Support Request",
  "category": "GENERAL",
  "description": "",
  "message": "",
  "messages": [],
  "status": "Example status",
  "priority": "Example priority",
  "lastMessage": "",
  "lastMessageAt": "2026-01-01T00:00:00.000Z",
  "assignedAdmin": "507f1f77bcf86cd799439011",
  "closedAt": "2026-01-01T00:00:00.000Z",
  "relatedOrder": "507f1f77bcf86cd799439011",
  "relatedPayment": "507f1f77bcf86cd799439011",
  "relatedDelivery": "507f1f77bcf86cd799439011",
  "relatedProduct": "507f1f77bcf86cd799439011"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    ticketId: {
      type: String,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 200,
      default: 'Support Request',
    },
    category: { type: String, trim: true, maxlength: 80, default: 'GENERAL' },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    // Legacy single-message field kept for backward compatibility
    message: {
      type: String,
      default: '',
    },
    messages: {
      type: [messageSchema],
      default: [],
    },
    status: {
      type: String,
      enum: Object.values(SUPPORT_STATUS),
      default: SUPPORT_STATUS.OPEN,
      index: true,
    },
    priority: {
      type: String,
      enum: Object.values(SUPPORT_PRIORITY),
      default: SUPPORT_PRIORITY.MEDIUM,
      index: true,
    },
    lastMessage: {
      type: String,
      default: '',
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
    assignedAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    closedAt: {
      type: Date,
      default: null,
    },
    relatedOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    relatedPayment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', default: null },
    relatedDelivery: { type: mongoose.Schema.Types.ObjectId, ref: 'Logistics', default: null },
    relatedProduct: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L117 `supportSchema.index({ status: 1, createdAt: -1 })`
- L118 `supportSchema.index({ userId: 1, createdAt: -1 })`
- L120 `supportSchema.pre('save', function generateTicketId() { if (!this.ticketId) { const stamp = Date.now().toString(36).toUpperCase(); const rand = Math.random().toString(36).slice(2, 6).toUpperCase(); this.ticketId = ˋSUP-${stamp}-${rand}ˋ; } })`

### User

- **Definition** [src/modules/user/user.model.js:6](Production/b2b-backend/src/modules/user/user.model.js#L6)
- **Registration and collection** `User → users`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/resetDatabase.js](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js), [dangerous-dev-tools/seed.js](Production/b2b-backend/dangerous-dev-tools/seed.js), [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/bootstrap/superAdminBootstrap.js](Production/b2b-backend/src/bootstrap/superAdminBootstrap.js), [src/modules/admin/admin.repository.js](Production/b2b-backend/src/modules/admin/admin.repository.js), [src/modules/admin/admin.service.js](Production/b2b-backend/src/modules/admin/admin.service.js), [src/modules/auth/auth.repository.js](Production/b2b-backend/src/modules/auth/auth.repository.js), [src/modules/auth/auth.service.js](Production/b2b-backend/src/modules/auth/auth.service.js), [src/modules/deleteRequest/deleteRequest.service.js](Production/b2b-backend/src/modules/deleteRequest/deleteRequest.service.js), [src/modules/notification/businessNotification.service.js](Production/b2b-backend/src/modules/notification/businessNotification.service.js), [src/modules/order/order.service.js](Production/b2b-backend/src/modules/order/order.service.js), [src/modules/procurement/supplierAllocation.service.js](Production/b2b-backend/src/modules/procurement/supplierAllocation.service.js), [src/modules/superAdmin/operations.service.js](Production/b2b-backend/src/modules/superAdmin/operations.service.js), [src/modules/superAdmin/superAdmin.repository.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.repository.js), [src/modules/superAdmin/superAdmin.service.js](Production/b2b-backend/src/modules/superAdmin/superAdmin.service.js), [src/modules/support/support.service.js](Production/b2b-backend/src/modules/support/support.service.js), [src/modules/user/user.repository.js](Production/b2b-backend/src/modules/user/user.repository.js), [src/modules/user/user.service.js](Production/b2b-backend/src/modules/user/user.service.js), [src/services/deliveryAssignment.service.js](Production/b2b-backend/src/services/deliveryAssignment.service.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/auth.integration.test.js](Production/b2b-backend/tests/integration/auth.integration.test.js), [tests/integration/auth.refresh_logout.test.js](Production/b2b-backend/tests/integration/auth.refresh_logout.test.js), [tests/integration/auth.session.integration.test.js](Production/b2b-backend/tests/integration/auth.session.integration.test.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/category.integration.test.js](Production/b2b-backend/tests/integration/category.integration.test.js), [tests/integration/delivery.assignment.isolation.test.js](Production/b2b-backend/tests/integration/delivery.assignment.isolation.test.js), [tests/integration/finance.access.integration.test.js](Production/b2b-backend/tests/integration/finance.access.integration.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/payment.integration.stable.test.js](Production/b2b-backend/tests/integration/payment.integration.stable.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/settings.integration.test.js](Production/b2b-backend/tests/integration/settings.integration.test.js), [tests/integration/user-profile.integration.test.js](Production/b2b-backend/tests/integration/user-profile.integration.test.js), [tests/unit/auth.session.test.js](Production/b2b-backend/tests/unit/auth.session.test.js)
- **Related tests** [tests/integration/auth.integration.test.js](Production/b2b-backend/tests/integration/auth.integration.test.js), [tests/integration/auth.refresh_logout.test.js](Production/b2b-backend/tests/integration/auth.refresh_logout.test.js), [tests/integration/auth.session.integration.test.js](Production/b2b-backend/tests/integration/auth.session.integration.test.js), [tests/integration/cart.integration.test.js](Production/b2b-backend/tests/integration/cart.integration.test.js), [tests/integration/category.integration.test.js](Production/b2b-backend/tests/integration/category.integration.test.js), [tests/integration/delivery.assignment.isolation.test.js](Production/b2b-backend/tests/integration/delivery.assignment.isolation.test.js), [tests/integration/finance.access.integration.test.js](Production/b2b-backend/tests/integration/finance.access.integration.test.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/payment.integration.stable.test.js](Production/b2b-backend/tests/integration/payment.integration.stable.test.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js), [tests/integration/settings.integration.test.js](Production/b2b-backend/tests/integration/settings.integration.test.js), [tests/integration/user-profile.integration.test.js](Production/b2b-backend/tests/integration/user-profile.integration.test.js), [tests/unit/auth.session.test.js](Production/b2b-backend/tests/unit/auth.session.test.js)

| Field | Definition and options |
| --- | --- |
| `name` | `{ type: String, required: true, trim: true, index: true, }` |
| `email` | `{ type: String, required: true, unique: true, lowercase: true, trim: true, index: true, }` |
| `mobile` | `{ type: String, required: true, unique: true, trim: true, index: true, }` |
| `password` | `{ type: String, required: true, select: false, }` |
| `role` | `{ type: String, enum: Object.values(ROLES), default: ROLES.B2B_CUSTOMER, }` |
| `companyId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null, }` |
| `status` | `{ type: String, enum: Object.values(USER_STATUS), default: USER_STATUS.PENDING, index: true, }` |
| `isDeleted` | `{ type: Boolean, default: false, index: true, }` |
| `isVerified` | `{ type: Boolean, default: false, }` |
| `refreshToken` | `{ type: String, select: false, }` |
| `twoFactorEnabled` | `{ type: Boolean, default: false }` |
| `twoFactorSecret` | `{ type: String, select: false }` |
| `twoFactorBackupCodes` | `[{ type: String, select: false }]` |
| `twoFactorMethod` | `{ type: String, enum: ['totp', 'sms', 'email'], default: 'totp' }` |
| `lastPasswordChange` | `{ type: Date, default: Date.now }` |
| `passwordHistory` | `[{ hash: String, changedAt: Date }]` |
| `loginAttempts` | `{ type: Number, default: 0 }` |
| `lockUntil` | `{ type: Date }` |
| `securityQuestions` | `[{ question: String, answer: String // Hashed }]` |
| `addresses` | `[ { name: { type: String, required: true }, phone: { type: String, required: true }, addressLine: { type: String, required: true }, city: { type: String, required: true }, state: { type: String, required: true }, pincode: { type: String, required: true }, isDefault: { type: Boolean, default: false }, }, ]` |
| `creditLimit` | `{ type: Number, default: 50000, min: 0, }` |
| `availableCredit` | `{ type: Number, default: 50000, min: 0, }` |
| `profileImage` | `String` |
| `profileImagePublicId` | `String` |
| `phone` | `String` |
| `address` | `String` |
| `companyName` | `String` |
| `gstNumber` | `String` |
| `businessName` | `String` |
| `businessAddress` | `String` |
| `ownerName` | `String` |
| `vendorAddress` | `vendorAddressMongooseSchema` |
| `employeeId` | `String` |
| `internalRole` | `{ type: String, enum: ['EXECUTIVE', 'SWEEPER', 'CLEANING_STAFF', 'ACCOUNTANT', 'STORE_STAFF', 'WAREHOUSE_STAFF', 'SECURITY', 'OTHER'], }` |
| `department` | `{ type: String, trim: true, maxlength: 100 }` |
| `joiningDate` | `Date` |
| `staffNotes` | `{ type: String, trim: true, maxlength: 500 }` |
| `upiId` | `{ type: String, trim: true, default: '', }` |
| `qrImage` | `{ type: String, default: '', }` |
| `qrImagePublicId` | `{ type: String, default: '', }` |
| `serviceArea` | `String` |
| `vehicleType` | `{ type: String, enum: ['TWO_WHEELER', 'THREE_WHEELER', 'FOUR_WHEELER', 'HEAVY_VEHICLE'], }` |
| `vehicleNumber` | `String` |
| `licenseNumber` | `String` |
| `activeSessionId` | `{ type: String, default: null, index: true, }` |
| `lastLoginAt` | `{ type: Date, }` |
| `lastLoginDevice` | `{ type: String, }` |
| `lastLoginIp` | `{ type: String, }` |
| `activeSessions` | `[ { deviceId: String, deviceName: String, browser: String, os: String, lastActive: { type: Date, default: Date.now }, ip: String, location: String } ]` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "name": "Example name",
  "email": "example@example.invalid",
  "mobile": "9999990000",
  "password": "<synthetic placeholder>",
  "role": "Example role",
  "companyId": "507f1f77bcf86cd799439011",
  "status": "Example status",
  "isDeleted": false,
  "isVerified": false,
  "refreshToken": "<synthetic placeholder>",
  "twoFactorEnabled": false,
  "twoFactorSecret": "<synthetic placeholder>",
  "twoFactorBackupCodes": [],
  "twoFactorMethod": "totp",
  "lastPasswordChange": "2026-01-01T00:00:00.000Z",
  "passwordHistory": [],
  "loginAttempts": 0,
  "lockUntil": "2026-01-01T00:00:00.000Z"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.B2B_CUSTOMER,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },

    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.PENDING,
      index: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    refreshToken: {
      type: String,
      select: false,
    },

    // 2FA / MFA fields
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },

    twoFactorSecret: {
      type: String,
      select: false
    },

    twoFactorBackupCodes: [{
      type: String,
      select: false
    }],

    twoFactorMethod: {
      type: String,
      enum: ['totp', 'sms', 'email'],
      default: 'totp'
    },

    // Security tracking
    lastPasswordChange: {
      type: Date,
      default: Date.now
    },

    passwordHistory: [{
      hash: String,
      changedAt: Date
    }],

    loginAttempts: {
      type: Number,
      default: 0
    },

    lockUntil: {
      type: Date
    },

    securityQuestions: [{
      question: String,
      answer: String // Hashed
    }],

    addresses: [
      {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        addressLine: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
        isDefault: { type: Boolean, default: false },
      },
    ],

    creditLimit: {
      type: Number,
      default: 50000,
      min: 0,
    },

    availableCredit: {
      type: Number,
      default: 50000,
      min: 0,
    },

    profileImage: String,
    profileImagePublicId: String,
    phone: String,
    address: String,
    companyName: String,

    // B2B Customer / Vendor profile fields
    gstNumber: String,
    businessName: String,
    businessAddress: String,
    ownerName: String,
    vendorAddress: vendorAddressMongooseSchema,
    employeeId: String,
    internalRole: {
      type: String,
      enum: ['EXECUTIVE', 'SWEEPER', 'CLEANING_STAFF', 'ACCOUNTANT', 'STORE_STAFF', 'WAREHOUSE_STAFF', 'SECURITY', 'OTHER'],
    },
    department: { type: String, trim: true, maxlength: 100 },
    joiningDate: Date,
    staffNotes: { type: String, trim: true, maxlength: 500 },
    // Vendor payment settings for COD QR collection
    upiId: {
      type: String,
      trim: true,
      default: '',
    },
    qrImage: {
      type: String,
      default: '',
    },
    qrImagePublicId: {
      type: String,
      default: '',
    },

    // Delivery Partner specific fields
    serviceArea: String,
    vehicleType: {
      type: String,
      enum: ['TWO_WHEELER', 'THREE_WHEELER', 'FOUR_WHEELER', 'HEAVY_VEHICLE'],
    },
    vehicleNumber: String,
    licenseNumber: String,

    // Single active session enforcement
    activeSessionId: {
      type: String,
      default: null,
      index: true,
    },
    lastLoginAt: {
      type: Date,
    },
    lastLoginDevice: {
      type: String,
    },
    lastLoginIp: {
      type: String,
    },

    activeSessions: [
      {
        deviceId: String,
        deviceName: String,
        browser: String,
        os: String,
        lastActive: { type: Date, default: Date.now },
        ip: String,
        location: String
      }
    ],
  },
  { timestamps: true }
)
```

Associated index, virtual and middleware declarations.

- L220 `userSchema.pre(/^find/, function () { this.find({ isDeleted: { $ne: true } }); })`

### UserSettings

- **Definition** [src/modules/userSettings/userSettings.model.js:16](Production/b2b-backend/src/modules/userSettings/userSettings.model.js#L16)
- **Registration and collection** `UserSettings → usersettings`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [src/modules/userSettings/userSettings.service.js](Production/b2b-backend/src/modules/userSettings/userSettings.service.js), [tests/integration/settings.integration.test.js](Production/b2b-backend/tests/integration/settings.integration.test.js), [tests/unit/userSettings.service.test.js](Production/b2b-backend/tests/unit/userSettings.service.test.js)
- **Related tests** [tests/integration/settings.integration.test.js](Production/b2b-backend/tests/integration/settings.integration.test.js), [tests/unit/userSettings.service.test.js](Production/b2b-backend/tests/unit/userSettings.service.test.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true, }` |
| `role` | `{ type: String, required: true, index: true, }` |
| `notifications` | `{ type: notificationSchema, default: () => ({}), }` |
| `preferences` | `{ type: preferenceSchema, default: () => ({}), }` |
| `businessDetails` | `{ type: String, default: '', maxlength: 2000, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "role": "Example role",
  "businessDetails": ""
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    role: {
      type: String,
      required: true,
      index: true,
    },
    notifications: {
      type: notificationSchema,
      default: () => ({}),
    },
    preferences: {
      type: preferenceSchema,
      default: () => ({}),
    },
    businessDetails: {
      type: String,
      default: '',
      maxlength: 2000,
    },
  },
  { timestamps: true }
)
```

### Vendor

- **Definition** [src/modules/vendor/vendor.model.js:3](Production/b2b-backend/src/modules/vendor/vendor.model.js#L3)
- **Registration and collection** `Vendor → vendors`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/resetDatabase.js](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js), [dangerous-dev-tools/seed.js](Production/b2b-backend/dangerous-dev-tools/seed.js), [src/modules/vendor/vendor.repository.js](Production/b2b-backend/src/modules/vendor/vendor.repository.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/vendor.isolation.test.js](Production/b2b-backend/tests/integration/vendor.isolation.test.js)
- **Related tests** [tests/integration/vendor.isolation.test.js](Production/b2b-backend/tests/integration/vendor.isolation.test.js)

| Field | Definition and options |
| --- | --- |
| `name` | `{ type: String, required: true, trim: true, index: true, }` |
| `companyId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true, }` |
| `contactPerson` | `{ type: String, trim: true, }` |
| `phone` | `{ type: String, trim: true, index: true, }` |
| `email` | `{ type: String, lowercase: true, trim: true, index: true, }` |
| `status` | `{ type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING', index: true, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "name": "Example name",
  "companyId": "507f1f77bcf86cd799439011",
  "contactPerson": "Example contactPerson",
  "phone": "9999990000",
  "email": "example@example.invalid",
  "status": "PENDING"
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },

    contactPerson: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      index: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
    },

    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
  },
  { timestamps: true }
)
```

### Warehouse

- **Definition** [src/modules/warehouse/warehouse.model.js:3](Production/b2b-backend/src/modules/warehouse/warehouse.model.js#L3)
- **Registration and collection** `Warehouse → warehouses`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/deleteRequest/deleteRequest.service.js](Production/b2b-backend/src/modules/deleteRequest/deleteRequest.service.js), [src/modules/inventory/inventory.service.js](Production/b2b-backend/src/modules/inventory/inventory.service.js), [src/modules/logistics/logistics.controller.js](Production/b2b-backend/src/modules/logistics/logistics.controller.js), [src/modules/logistics/logistics.service.js](Production/b2b-backend/src/modules/logistics/logistics.service.js), [src/modules/order/order.service.js](Production/b2b-backend/src/modules/order/order.service.js), [src/modules/return/return.service.js](Production/b2b-backend/src/modules/return/return.service.js), [src/modules/warehouse/warehouse.repository.js](Production/b2b-backend/src/modules/warehouse/warehouse.repository.js), [tests/helpers/integrationFixtures.js](Production/b2b-backend/tests/helpers/integrationFixtures.js), [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/warehouse.transfer.test.js](Production/b2b-backend/tests/integration/warehouse.transfer.test.js)
- **Related tests** [tests/integration/inventory.integration.test.js](Production/b2b-backend/tests/integration/inventory.integration.test.js), [tests/integration/logistics.rejectAssignment.test.js](Production/b2b-backend/tests/integration/logistics.rejectAssignment.test.js), [tests/integration/order.integration.test.js](Production/b2b-backend/tests/integration/order.integration.test.js), [tests/integration/return.integration.test.js](Production/b2b-backend/tests/integration/return.integration.test.js), [tests/integration/warehouse.transfer.test.js](Production/b2b-backend/tests/integration/warehouse.transfer.test.js), [tests/unit/warehouse.validation.test.js](Production/b2b-backend/tests/unit/warehouse.validation.test.js)

| Field | Definition and options |
| --- | --- |
| `name` | `{ type: String, required: true, trim: true, index: true, }` |
| `location` | `{ address: { type: String, trim: true }, city: { type: String, trim: true, index: true }, state: { type: String, trim: true }, country: { type: String, trim: true }, pincode: { type: String, trim: true, index: true }, coordinates: { latitude: { type: Number, min: -90, max: 90 }, longitude: { type: Number, min: -180, max: 180 }, }, }` |
| `isActive` | `{ type: Boolean, default: true, index: true, }` |
| `isDeliveryOrigin` | `{ type: Boolean, default: false, index: true }` |
| `capacity` | `{ type: Number, required: true, default: 1000, min: 0, }` |
| `currentLoad` | `{ type: Number, default: 0, min: 0, }` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "name": "Example name",
  "location": {
    "address": "Example address",
    "city": "Example city",
    "state": "Example state",
    "country": "Example country",
    "pincode": "Example pincode"
  },
  "isActive": true,
  "isDeliveryOrigin": false,
  "capacity": 1000,
  "currentLoad": 0
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    location: {
      address: { type: String, trim: true },
      city: { type: String, trim: true, index: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true },
      pincode: { type: String, trim: true, index: true },
      coordinates: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
      },
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isDeliveryOrigin: { type: Boolean, default: false, index: true },

    capacity: {
      type: Number,
      required: true,
      default: 1000,
      min: 0,
    },

    currentLoad: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
)
```

### Wishlist

- **Definition** [src/modules/wishlist/wishlist.model.js:3](Production/b2b-backend/src/modules/wishlist/wishlist.model.js#L3)
- **Registration and collection** `Wishlist → wishlists`
- **Purpose** Persistent document used by the model consumers listed below.
- **Model options** `{ timestamps: true }`
- **Consumers** [dangerous-dev-tools/resetDatabase.js](Production/b2b-backend/dangerous-dev-tools/resetDatabase.js), [scripts/db/seed-qa.js](Production/b2b-backend/scripts/db/seed-qa.js), [src/modules/wishlist/wishlist.repository.js](Production/b2b-backend/src/modules/wishlist/wishlist.repository.js), [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js)
- **Related tests** [tests/integration/product.integration.test.js](Production/b2b-backend/tests/integration/product.integration.test.js)

| Field | Definition and options |
| --- | --- |
| `userId` | `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, // 🔥 one wishlist per user }` |
| `items` | `[ { productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, }, }, ]` |

Synthetic document field excerpt. Use validators and references above when building a valid fixture.

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "items": []
}
```

Exact schema expression at source, with credential-like literals masked if encountered.

```javascript
new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // 🔥 one wishlist per user
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
      },
    ],
  },
  { timestamps: true }
)
```

### State and contract constants

These values are source definitions. An enum describes possible persisted values. Services and transition maps govern which writes are valid.

#### src/constants/cacheKeys.js

[src/constants/cacheKeys.js:1](Production/b2b-backend/src/constants/cacheKeys.js#L1)

```javascript
CACHE_KEYS = {
  USERS: 'users',
  PRODUCTS: 'products',
  ORDERS: 'orders',
  INVENTORY: 'inventory',

  // 🔥 future usage
  ANALYTICS: 'analytics',
}
```

#### src/constants/catalogScope.js

[src/constants/catalogScope.js:1](Production/b2b-backend/src/constants/catalogScope.js#L1)

```javascript
CATALOG_SCOPE = {
  CUSTOMER: 'CUSTOMER',
  SUPPLIER_ONLY: 'SUPPLIER_ONLY',
}
```

```javascript
CUSTOMER_CATALOG_SCOPE_FILTER = {
  catalogScope: { $ne: CATALOG_SCOPE.SUPPLIER_ONLY },
}
```

#### src/constants/creditStatus.js

[src/constants/creditStatus.js:1](Production/b2b-backend/src/constants/creditStatus.js#L1)

```javascript
CREDIT_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  BLOCKED: 'BLOCKED',
}
```

#### src/constants/deliveryOfferStatus.js

[src/constants/deliveryOfferStatus.js:1](Production/b2b-backend/src/constants/deliveryOfferStatus.js#L1)

```javascript
DELIVERY_OFFER_STATUS = {
  OFFERED: 'OFFERED',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
  SUPERSEDED: 'SUPERSEDED',
}
```

```javascript
DELIVERY_REJECTION_REASONS = [
  'AMOUNT_TOO_LOW',
  'DISTANCE_TOO_FAR',
  'UNAVAILABLE',
  'VEHICLE_ISSUE',
  'OTHER',
]
```

#### src/constants/deliveryStatus.js

[src/constants/deliveryStatus.js:1](Production/b2b-backend/src/constants/deliveryStatus.js#L1)

```javascript
DELIVERY_STATUS = {
  PENDING: 'PENDING',
  ASSIGNED: 'ASSIGNED',
  ACCEPTED: 'ACCEPTED',
  PICKED: 'PICKED',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  FAILED: 'FAILED',
  /** Assignment was rejected by the delivery partner; order remains valid and unassigned */
  REJECTED: 'REJECTED',
}
```

#### src/constants/errorMessages.js

[src/constants/errorMessages.js:1](Production/b2b-backend/src/constants/errorMessages.js#L1)

```javascript
ERROR_MESSAGES = {
  USER_NOT_FOUND: 'User not found',
  PRODUCT_NOT_FOUND: 'Product not found',
  ORDER_NOT_FOUND: 'Order not found',

  INVALID_CREDENTIALS: 'Invalid credentials',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Forbidden',

  VALIDATION_ERROR: 'Validation error',
  SERVER_ERROR: 'Internal server error',

  INSUFFICIENT_STOCK: 'Insufficient stock',
  INVALID_PAYMENT: 'Payment failed',
}
```

#### src/constants/featureFlags.js

[src/constants/featureFlags.js:1](Production/b2b-backend/src/constants/featureFlags.js#L1)

```javascript
FEATURES = {
  CACHE: 'ENABLE_CACHE',
  NOTIFICATIONS: 'ENABLE_NOTIFICATIONS',
  ANALYTICS: 'ENABLE_ANALYTICS',
  AUDIT: 'ENABLE_AUDIT',
}
```

#### src/constants/fileTypes.js

[src/constants/fileTypes.js:1](Production/b2b-backend/src/constants/fileTypes.js#L1)

```javascript
FILE_TYPES = {
  IMAGE: ['jpg', 'jpeg', 'png'],
  PDF: ['pdf'],
  DOCUMENT: ['doc', 'docx'],
}
```

#### src/constants/httpStatus.js

[src/constants/httpStatus.js:1](Production/b2b-backend/src/constants/httpStatus.js#L1)

```javascript
HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
}
```

#### src/constants/notificationTypes.js

[src/constants/notificationTypes.js:1](Production/b2b-backend/src/constants/notificationTypes.js#L1)

```javascript
NOTIFICATION_TYPES = {
  ORDER_CREATED: 'ORDER_CREATED',
  ORDER_SHIPPED: 'ORDER_SHIPPED',
  ORDER_DELIVERED: 'ORDER_DELIVERED',
  DELIVERY_ASSIGNED: 'DELIVERY_ASSIGNED',
  DELIVERY_ACCEPTED: 'DELIVERY_ACCEPTED',
  DELIVERY_PICKED_UP: 'DELIVERY_PICKED_UP',
  DELIVERY_OUT_FOR_DELIVERY: 'DELIVERY_OUT_FOR_DELIVERY',
  DELIVERY_COMPLETED: 'DELIVERY_COMPLETED',

  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  PAYMENT_FAILED: 'PAYMENT_FAILED',

  PROMOTION: 'PROMOTION',
}
```

#### src/constants/orderStatus.js

[src/constants/orderStatus.js:1](Production/b2b-backend/src/constants/orderStatus.js#L1)

```javascript
ORDER_STATUS = {
  CREATED: 'CREATED',
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  PACKED: 'PACKED',
  READY_TO_DISPATCH: 'READY_TO_DISPATCH',
  SHIPPED: 'SHIPPED',
  ASSIGNED: 'ASSIGNED',
  ACCEPTED: 'ACCEPTED',
  OUT_FOR_PICKUP: 'OUT_FOR_PICKUP',
  PICKED_UP: 'PICKED_UP',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  RETURNED: 'RETURNED',
  REFUNDED: 'REFUNDED',
  FAILED: 'FAILED',
  DELIVERY_FAILED: 'DELIVERY_FAILED',
  CUSTOMER_UNAVAILABLE: 'CUSTOMER_UNAVAILABLE',
  REJECTED: 'REJECTED',
}
```

#### src/constants/paymentProofStatus.js

[src/constants/paymentProofStatus.js:1](Production/b2b-backend/src/constants/paymentProofStatus.js#L1)

```javascript
PAYMENT_PROOF_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
}
```

#### src/constants/paymentStatus.js

[src/constants/paymentStatus.js:1](Production/b2b-backend/src/constants/paymentStatus.js#L1)

```javascript
PAYMENT_STATUS = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  REJECTED: 'REJECTED',
  REFUNDED: 'REFUNDED',
}
```

#### src/constants/permissions.js

[src/constants/permissions.js:1](Production/b2b-backend/src/constants/permissions.js#L1)

```javascript
PERMISSIONS = {
  // User Management
  USERS_CREATE: 'users:create',
  USERS_READ: 'users:read',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',
  USERS_LIST: 'users:list',

  // Product Management
  PRODUCTS_CREATE: 'products:create',
  PRODUCTS_READ: 'products:read',
  PRODUCTS_UPDATE: 'products:update',
  PRODUCTS_DELETE: 'products:delete',
  PRODUCTS_LIST: 'products:list',
  PRODUCTS_APPROVE: 'products:approve',

  // Category Management
  CATEGORIES_CREATE: 'categories:create',
  CATEGORIES_READ: 'categories:read',
  CATEGORIES_UPDATE: 'categories:update',
  CATEGORIES_DELETE: 'categories:delete',
  CATEGORIES_LIST: 'categories:list',

  // Order Management
  ORDERS_CREATE: 'orders:create',
  ORDERS_READ: 'orders:read',
  ORDERS_UPDATE: 'orders:update',
  ORDERS_DELETE: 'orders:delete',
  ORDERS_LIST: 'orders:list',
  ORDERS_CANCEL: 'orders:cancel',
  ORDERS_APPROVE: 'orders:approve',

  // Payment Management
  PAYMENTS_CREATE: 'payments:create',
  PAYMENTS_READ: 'payments:read',
  PAYMENTS_UPDATE: 'payments:update',
  PAYMENTS_LIST: 'payments:list',
  PAYMENTS_REFUND: 'payments:refund',
  PAYMENTS_RECONCILE: 'payments:reconcile',

  // Vendor Management
  VENDORS_CREATE: 'vendors:create',
  VENDORS_READ: 'vendors:read',
  VENDORS_UPDATE: 'vendors:update',
  VENDORS_DELETE: 'vendors:delete',
  VENDORS_LIST: 'vendors:list',
  VENDORS_APPROVE: 'vendors:approve',

  // Inventory Management
  INVENTORY_CREATE: 'inventory:create',
  INVENTORY_READ: 'inventory:read',
  INVENTORY_UPDATE: 'inventory:update',
  INVENTORY_DELETE: 'inventory:delete',
  INVENTORY_LIST: 'inventory:list',

  // Analytics & Reports
  ANALYTICS_VIEW: 'analytics:view',
  REPORTS_GENERATE: 'reports:generate',
  REPORTS_EXPORT: 'reports:export',

  // Settings & Configuration
  SETTINGS_READ: 'settings:read',
  SETTINGS_UPDATE: 'settings:update',
  FEATURE_FLAGS_MANAGE: 'feature_flags:manage',

  // Audit Logs
  AUDIT_LOGS_READ: 'audit_logs:read',
  AUDIT_LOGS_EXPORT: 'audit_logs:export',

  // Credit Management
  CREDITS_CREATE: 'credits:create',
  CREDITS_READ: 'credits:read',
  CREDITS_UPDATE: 'credits:update',
  CREDITS_APPROVE: 'credits:approve',

  // Delivery Management
  DELIVERIES_CREATE: 'deliveries:create',
  DELIVERIES_READ: 'deliveries:read',
  DELIVERIES_UPDATE: 'deliveries:update',
  DELIVERIES_ASSIGN: 'deliveries:assign',

  // Notification Management
  NOTIFICATIONS_SEND: 'notifications:send',
  NOTIFICATIONS_READ: 'notifications:read',

  // Admin Operations
  ADMIN_ACCESS: 'admin:access',
  ADMIN_IMPERSONATE: 'admin:impersonate',
  SYSTEM_CONFIGURE: 'system:configure',
}
```

```javascript
ROLE_PERMISSIONS = {
  SUPER_ADMIN: Object.values(PERMISSIONS), // All permissions

  ADMIN: [
    // Users
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.USERS_LIST,

    // Products
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_UPDATE,
    PERMISSIONS.PRODUCTS_LIST,
    PERMISSIONS.PRODUCTS_APPROVE,

    // Categories
    PERMISSIONS.CATEGORIES_CREATE,
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.CATEGORIES_UPDATE,
    PERMISSIONS.CATEGORIES_LIST,

    // Orders
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.ORDERS_LIST,
    PERMISSIONS.ORDERS_CANCEL,
    PERMISSIONS.ORDERS_APPROVE,

    // Payments
    PERMISSIONS.PAYMENTS_READ,
    PERMISSIONS.PAYMENTS_LIST,
    PERMISSIONS.PAYMENTS_REFUND,
    PERMISSIONS.PAYMENTS_RECONCILE,

    // Vendors
    PERMISSIONS.VENDORS_READ,
    PERMISSIONS.VENDORS_UPDATE,
    PERMISSIONS.VENDORS_LIST,
    PERMISSIONS.VENDORS_APPROVE,

    // Inventory
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_UPDATE,
    PERMISSIONS.INVENTORY_LIST,

    // Analytics
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_GENERATE,
    PERMISSIONS.REPORTS_EXPORT,

    // Settings
    PERMISSIONS.SETTINGS_READ,
    PERMISSIONS.SETTINGS_UPDATE,
    PERMISSIONS.FEATURE_FLAGS_MANAGE,

    // Audit
    PERMISSIONS.AUDIT_LOGS_READ,
    PERMISSIONS.AUDIT_LOGS_EXPORT,

    // Credits
    PERMISSIONS.CREDITS_READ,
    PERMISSIONS.CREDITS_UPDATE,
    PERMISSIONS.CREDITS_APPROVE,

    // Deliveries
    PERMISSIONS.DELIVERIES_READ,
    PERMISSIONS.DELIVERIES_UPDATE,
    PERMISSIONS.DELIVERIES_ASSIGN,

    // Notifications
    PERMISSIONS.NOTIFICATIONS_SEND,
    PERMISSIONS.NOTIFICATIONS_READ,

    // Admin
    PERMISSIONS.ADMIN_ACCESS,
  ],

  VENDOR: [
    // Own products only
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_UPDATE,
    PERMISSIONS.PRODUCTS_LIST,

    // Own inventory only
    PERMISSIONS.INVENTORY_CREATE,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_UPDATE,
    PERMISSIONS.INVENTORY_LIST,

    // Orders related to vendor
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.ORDERS_LIST,

    // Payments for vendor
    PERMISSIONS.PAYMENTS_READ,
    PERMISSIONS.PAYMENTS_LIST,

    // Analytics for own data
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_GENERATE,

    // Notifications
    PERMISSIONS.NOTIFICATIONS_READ,

    // Deliveries
    PERMISSIONS.DELIVERIES_READ,
    PERMISSIONS.DELIVERIES_UPDATE,
  ],

  B2B_CUSTOMER: [
    // Products
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_LIST,

    // Categories
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.CATEGORIES_LIST,

    // Own orders
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_LIST,
    PERMISSIONS.ORDERS_CANCEL,

    // Own payments
    PERMISSIONS.PAYMENTS_CREATE,
    PERMISSIONS.PAYMENTS_READ,
    PERMISSIONS.PAYMENTS_LIST,

    // Own credits
    PERMISSIONS.CREDITS_READ,

    // Deliveries
    PERMISSIONS.DELIVERIES_READ,

    // Notifications
    PERMISSIONS.NOTIFICATIONS_READ,
  ],

  B2C_CUSTOMER: [
    // Products
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_LIST,

    // Categories
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.CATEGORIES_LIST,

    // Own orders
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_LIST,
    PERMISSIONS.ORDERS_CANCEL,

    // Own payments
    PERMISSIONS.PAYMENTS_CREATE,
    PERMISSIONS.PAYMENTS_READ,
    PERMISSIONS.PAYMENTS_LIST,

    // Deliveries
    PERMISSIONS.DELIVERIES_READ,

    // Notifications
    PERMISSIONS.NOTIFICATIONS_READ,
  ],

  DELIVERY_PARTNER: [
    // Deliveries
    PERMISSIONS.DELIVERIES_READ,
    PERMISSIONS.DELIVERIES_UPDATE,
    PERMISSIONS.DELIVERIES_LIST,

    // Orders (read-only for delivery info)
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_LIST,

    // Notifications
    PERMISSIONS.NOTIFICATIONS_READ,
  ],

  // Phase 1.1: role foundation only. No Admin/Vendor/Delivery permissions.
  SUPPLIER: [],
}
```

#### src/constants/procurementDemand.js

[src/constants/procurementDemand.js:1](Production/b2b-backend/src/constants/procurementDemand.js#L1)

```javascript
PROCUREMENT_DEMAND_EXCLUDED_STATUSES = [
  ORDER_STATUS.CREATED,
  ORDER_STATUS.PENDING_PAYMENT,
  ORDER_STATUS.FAILED,
  ORDER_STATUS.CANCELLED,
  ORDER_STATUS.REJECTED,
  ORDER_STATUS.RETURNED,
  ORDER_STATUS.REFUNDED,
]
```

#### src/constants/procurementPlanStatus.js

[src/constants/procurementPlanStatus.js:1](Production/b2b-backend/src/constants/procurementPlanStatus.js#L1)

```javascript
PROCUREMENT_PLAN_STATUS = {
  DRAFT: 'DRAFT',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
}
```

```javascript
ACTIVE_PROCUREMENT_PLAN_STATUSES = [
  PROCUREMENT_PLAN_STATUS.DRAFT,
  PROCUREMENT_PLAN_STATUS.CONFIRMED,
]
```

#### src/constants/purchaseRequestStatus.js

[src/constants/purchaseRequestStatus.js:1](Production/b2b-backend/src/constants/purchaseRequestStatus.js#L1)

```javascript
PURCHASE_REQUEST_STATUS = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  ACKNOWLEDGED: 'ACKNOWLEDGED',
  PARTIALLY_FULFILLED: 'PARTIALLY_FULFILLED',
  FULFILLED: 'FULFILLED',
  CANCELLED: 'CANCELLED',
}
```

```javascript
EDITABLE_PURCHASE_REQUEST_STATUSES = [
  PURCHASE_REQUEST_STATUS.DRAFT,
]
```

```javascript
CANCELLABLE_PURCHASE_REQUEST_STATUSES = [
  PURCHASE_REQUEST_STATUS.DRAFT,
  PURCHASE_REQUEST_STATUS.SUBMITTED,
  PURCHASE_REQUEST_STATUS.ACKNOWLEDGED,
]
```

```javascript
RECEIVABLE_PURCHASE_REQUEST_STATUSES = [
  PURCHASE_REQUEST_STATUS.ACKNOWLEDGED,
  PURCHASE_REQUEST_STATUS.PARTIALLY_FULFILLED,
]
```

```javascript
TERMINAL_PURCHASE_REQUEST_STATUSES = [
  PURCHASE_REQUEST_STATUS.FULFILLED,
  PURCHASE_REQUEST_STATUS.CANCELLED,
]
```

#### src/constants/queueNames.js

[src/constants/queueNames.js:1](Production/b2b-backend/src/constants/queueNames.js#L1)

```javascript
QUEUE_NAMES = {
  EMAIL: 'emailQueue',
  NOTIFICATION: 'notificationQueue',

  // 🔥 already aligned with your structure
  AUDIT: 'auditQueue',
  INVENTORY: 'inventoryQueue',
  WEBHOOK: 'webhookQueue',
}
```

#### src/constants/roles.js

[src/constants/roles.js:1](Production/b2b-backend/src/constants/roles.js#L1)

```javascript
ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  VENDOR: 'VENDOR',
  B2B_CUSTOMER: 'B2B_CUSTOMER',
  B2C_CUSTOMER: 'B2C_CUSTOMER',
  DELIVERY_PARTNER: 'DELIVERY_PARTNER',
  SUPPLIER: 'SUPPLIER',
  INTERNAL_STAFF: 'INTERNAL_STAFF',
}
```

#### src/constants/supplierCategoryStatus.js

[src/constants/supplierCategoryStatus.js:1](Production/b2b-backend/src/constants/supplierCategoryStatus.js#L1)

```javascript
SUPPLIER_CATEGORY_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
}
```

#### src/constants/supplierOrderStatus.js

[src/constants/supplierOrderStatus.js:1](Production/b2b-backend/src/constants/supplierOrderStatus.js#L1)

```javascript
SUPPLIER_ORDER_STATUS = {
  PENDING: 'PENDING',
  ASSIGNED: 'ASSIGNED',
  SENT: 'SENT',
  ACKNOWLEDGED: 'ACKNOWLEDGED',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  READY: 'READY',
  COLLECTED: 'COLLECTED',
  RECEIVED_AT_WAREHOUSE: 'RECEIVED_AT_WAREHOUSE',
  CANCELLED: 'CANCELLED',
  REJECTED: 'REJECTED',
}
```

```javascript
SUPPLIER_ORDER_TRANSITIONS = {
  PENDING: ['ASSIGNED', 'CANCELLED'],
  ASSIGNED: ['SENT', 'CANCELLED', 'REJECTED'],
  SENT: ['ACKNOWLEDGED', 'REJECTED', 'CANCELLED'],
  ACKNOWLEDGED: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'REJECTED', 'CANCELLED'],
  PROCESSING: ['READY', 'REJECTED', 'CANCELLED'],
  READY: ['COLLECTED', 'CANCELLED'],
  COLLECTED: ['RECEIVED_AT_WAREHOUSE'],
  RECEIVED_AT_WAREHOUSE: [],
  CANCELLED: [],
  REJECTED: [],
}
```

#### src/constants/supplierProductStatus.js

[src/constants/supplierProductStatus.js:1](Production/b2b-backend/src/constants/supplierProductStatus.js#L1)

```javascript
SUPPLIER_PRODUCT_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
}
```

#### src/constants/supplierStatus.js

[src/constants/supplierStatus.js:1](Production/b2b-backend/src/constants/supplierStatus.js#L1)

```javascript
SUPPLIER_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
}
```

```javascript
SUPPLIER_STATUS_TRANSITIONS = {
  [SUPPLIER_STATUS.PENDING]: [SUPPLIER_STATUS.APPROVED],
  [SUPPLIER_STATUS.APPROVED]: [SUPPLIER_STATUS.ACTIVE],
  [SUPPLIER_STATUS.ACTIVE]: [SUPPLIER_STATUS.INACTIVE],
  [SUPPLIER_STATUS.INACTIVE]: [SUPPLIER_STATUS.ACTIVE],
}
```

#### src/constants/userStatus.js

[src/constants/userStatus.js:1](Production/b2b-backend/src/constants/userStatus.js#L1)

```javascript
USER_STATUS = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
  REJECTED: 'REJECTED',
}
```

#### src/constants/vendorStatus.js

[src/constants/vendorStatus.js:1](Production/b2b-backend/src/constants/vendorStatus.js#L1)

```javascript
VENDOR_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
}
```

### Exact lifecycle transition definitions

This inventory copies the source maps and guards that control transitions. Field enums and historical states are covered in the schema dossiers above. Multiple maps apply to order status, logistics and related records.

#### transitions

[src/modules/order/order.workflow.js:4](Production/b2b-backend/src/modules/order/order.workflow.js#L4)

```javascript
transitions = {
  [ORDER_STATUS.CREATED]: [
    ORDER_STATUS.PENDING_PAYMENT,
    ORDER_STATUS.PENDING,
    ORDER_STATUS.CONFIRMED,
    ORDER_STATUS.FAILED,
    ORDER_STATUS.CANCELLED,
  ],
  [ORDER_STATUS.PENDING_PAYMENT]: [
    ORDER_STATUS.CONFIRMED,
    ORDER_STATUS.FAILED,
    ORDER_STATUS.CANCELLED,
  ],
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.PROCESSING, ORDER_STATUS.PACKED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.PACKED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PACKED]: [ORDER_STATUS.READY_TO_DISPATCH, ORDER_STATUS.ASSIGNED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.READY_TO_DISPATCH]: [ORDER_STATUS.SHIPPED, ORDER_STATUS.ASSIGNED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.SHIPPED]: [ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.ASSIGNED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.ASSIGNED]: [ORDER_STATUS.ACCEPTED, ORDER_STATUS.CANCELLED, ORDER_STATUS.DELIVERY_FAILED],
  [ORDER_STATUS.ACCEPTED]: [ORDER_STATUS.OUT_FOR_PICKUP, ORDER_STATUS.PICKED_UP, ORDER_STATUS.CANCELLED, ORDER_STATUS.DELIVERY_FAILED],
  [ORDER_STATUS.OUT_FOR_PICKUP]: [ORDER_STATUS.PICKED_UP, ORDER_STATUS.CANCELLED, ORDER_STATUS.CUSTOMER_UNAVAILABLE],
  [ORDER_STATUS.PICKED_UP]: [ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.CANCELLED, ORDER_STATUS.DELIVERY_FAILED],
  [ORDER_STATUS.OUT_FOR_DELIVERY]: [
    ORDER_STATUS.DELIVERED,
    ORDER_STATUS.CANCELLED,
    ORDER_STATUS.DELIVERY_FAILED,
    ORDER_STATUS.CUSTOMER_UNAVAILABLE,
    ORDER_STATUS.REJECTED,
  ],
  [ORDER_STATUS.DELIVERED]: [ORDER_STATUS.COMPLETED, ORDER_STATUS.RETURNED],
  [ORDER_STATUS.COMPLETED]: [ORDER_STATUS.RETURNED],
  [ORDER_STATUS.RETURNED]: [ORDER_STATUS.REFUNDED],
  [ORDER_STATUS.DELIVERY_FAILED]: [ORDER_STATUS.ASSIGNED, ORDER_STATUS.CANCELLED, ORDER_STATUS.RETURNED],
  [ORDER_STATUS.CUSTOMER_UNAVAILABLE]: [ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERY_FAILED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.REJECTED]: [ORDER_STATUS.RETURNED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.CANCELLED]: [],
  [ORDER_STATUS.FAILED]: [],
  [ORDER_STATUS.REFUNDED]: [],
}
```

#### LOGISTICS_TRANSITIONS

[src/modules/logistics/logistics.service.js:22](Production/b2b-backend/src/modules/logistics/logistics.service.js#L22)

```javascript
LOGISTICS_TRANSITIONS = {
  [DELIVERY_STATUS.PENDING]: [DELIVERY_STATUS.ASSIGNED],
  [DELIVERY_STATUS.ASSIGNED]: [DELIVERY_STATUS.ACCEPTED],
  [DELIVERY_STATUS.ACCEPTED]: [DELIVERY_STATUS.PICKED],
  [DELIVERY_STATUS.PICKED]: [DELIVERY_STATUS.OUT_FOR_DELIVERY],
  [DELIVERY_STATUS.OUT_FOR_DELIVERY]: [DELIVERY_STATUS.DELIVERED],
  [DELIVERY_STATUS.DELIVERED]: [DELIVERY_STATUS.COMPLETED],
}
```

#### RETURN_STATUS

[src/modules/return/return.model.js:3](Production/b2b-backend/src/modules/return/return.model.js#L3)

```javascript
RETURN_STATUS = Object.freeze({
  REQUESTED: 'REQUESTED', APPROVED: 'APPROVED', PICKUP_ASSIGNED: 'PICKUP_ASSIGNED', PICKED_UP: 'PICKED_UP',
  RECEIVED: 'RECEIVED', INSPECTING: 'INSPECTING', RESOLUTION_PENDING: 'RESOLUTION_PENDING',
  REFUND_PENDING: 'REFUND_PENDING', REFUNDED: 'REFUNDED', REPLACEMENT_PENDING: 'REPLACEMENT_PENDING',
  REPLACEMENT_CREATED: 'REPLACEMENT_CREATED', REPLACEMENT_SHIPPED: 'REPLACEMENT_SHIPPED',
  REPLACEMENT_DELIVERED: 'REPLACEMENT_DELIVERED', REJECTED: 'REJECTED', CANCELLED: 'CANCELLED', FAILED: 'FAILED',
})
```

#### SUPPLIER_ORDER_TRANSITIONS

[src/constants/supplierOrderStatus.js:15](Production/b2b-backend/src/constants/supplierOrderStatus.js#L15)

```javascript
SUPPLIER_ORDER_TRANSITIONS = {
  PENDING: ['ASSIGNED', 'CANCELLED'],
  ASSIGNED: ['SENT', 'CANCELLED', 'REJECTED'],
  SENT: ['ACKNOWLEDGED', 'REJECTED', 'CANCELLED'],
  ACKNOWLEDGED: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'REJECTED', 'CANCELLED'],
  PROCESSING: ['READY', 'REJECTED', 'CANCELLED'],
  READY: ['COLLECTED', 'CANCELLED'],
  COLLECTED: ['RECEIVED_AT_WAREHOUSE'],
  RECEIVED_AT_WAREHOUSE: [],
  CANCELLED: [],
  REJECTED: [],
}
```

#### SUPPLIER_STATUS_TRANSITIONS

[src/constants/supplierStatus.js:8](Production/b2b-backend/src/constants/supplierStatus.js#L8)

```javascript
SUPPLIER_STATUS_TRANSITIONS = {
  [SUPPLIER_STATUS.PENDING]: [SUPPLIER_STATUS.APPROVED],
  [SUPPLIER_STATUS.APPROVED]: [SUPPLIER_STATUS.ACTIVE],
  [SUPPLIER_STATUS.ACTIVE]: [SUPPLIER_STATUS.INACTIVE],
  [SUPPLIER_STATUS.INACTIVE]: [SUPPLIER_STATUS.ACTIVE],
}
```

#### Return action state guards

- `action → requireStatus(request, [RETURN_STATUS.REQUESTED])` · [src/modules/return/return.service.js:100](Production/b2b-backend/src/modules/return/return.service.js#L100)
- `action → requireStatus(request, [RETURN_STATUS.REQUESTED])` · [src/modules/return/return.service.js:104](Production/b2b-backend/src/modules/return/return.service.js#L104)
- `action → requireStatus(request, [RETURN_STATUS.REQUESTED])` · [src/modules/return/return.service.js:121](Production/b2b-backend/src/modules/return/return.service.js#L121)
- `action → requireStatus(request, [RETURN_STATUS.APPROVED, RETURN_STATUS.PICKUP_ASSIGNED, RETURN_STATUS.PICKED_UP])` · [src/modules/return/return.service.js:125](Production/b2b-backend/src/modules/return/return.service.js#L125)
- `action → requireStatus(request, [RETURN_STATUS.RECEIVED])` · [src/modules/return/return.service.js:131](Production/b2b-backend/src/modules/return/return.service.js#L131)
- `action → requireStatus(request, [RETURN_STATUS.RESOLUTION_PENDING, RETURN_STATUS.REFUND_PENDING])` · [src/modules/return/return.service.js:139](Production/b2b-backend/src/modules/return/return.service.js#L139)
- `action → requireStatus(request, [RETURN_STATUS.RESOLUTION_PENDING, RETURN_STATUS.REPLACEMENT_PENDING])` · [src/modules/return/return.service.js:151](Production/b2b-backend/src/modules/return/return.service.js#L151)


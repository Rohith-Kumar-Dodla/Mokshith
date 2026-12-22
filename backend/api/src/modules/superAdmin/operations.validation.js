import Joi from 'joi';

const date = Joi.string().isoDate();
export const platformConfigSchema = Joi.object({
  body: Joi.object({
    maintenanceMode: Joi.boolean(),
    allowRegistration: Joi.boolean().strict(),
    enableCOD: Joi.boolean().strict(),
    maintenanceMessage: Joi.string().trim().min(1).max(1000),
    supportPhone: Joi.string().trim().pattern(/^\+?[\d() .-]{7,30}$/).custom((value, helpers) => {
      const length = value.replace(/\D/g, '').length;
      return length >= 7 && length <= 15 ? value : helpers.error('string.pattern.base', { name: 'support phone' });
    }).allow(''),
    supportEmail: Joi.string().trim().email({ tlds: { allow: false } }).max(254).allow(''),
  }).min(1).required(),
});
export const transactionQuerySchema = Joi.object({
  query: Joi.object({
    scope: Joi.string().valid('all'),
    startDate: date,
    endDate: date,
    method: Joi.string().max(30),
    status: Joi.string().max(30),
    customer: Joi.string().max(120),
    supplier: Joi.string().hex().length(24),
    requestId: Joi.string().hex().length(24),
    requestSearch: Joi.string().trim().allow('').max(120),
    requestStage: Joi.string().valid('pending', 'accepted', 'exceptions'),
    receiving: Joi.string().valid('awaiting', 'partial', 'complete'),
    includeSupplierReceiving: Joi.boolean(),
    groupSuppliers: Joi.boolean(),
    verifiedOnly: Joi.boolean(),
    order: Joi.string().hex().length(24),
    type: Joi.string().valid('customer', 'supplier').default('customer'),
    includeCodCollections: Joi.boolean(),
    combineCodCollections: Joi.boolean(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),
});

const documentTypes = ['GST_CERTIFICATE', 'PAN', 'COMPANY_REGISTRATION', 'BUSINESS_LICENSE', 'TRADE_LICENSE', 'AGREEMENT', 'INSURANCE', 'BANK_DOCUMENT', 'COMPLIANCE_DOCUMENT', 'OTHER'];
const documentName = Joi.string().trim().min(1).max(160);
const documentDescription = Joi.string().trim().max(1000).allow('');
export const createDocumentSchema = Joi.object({ body: Joi.object({
  name: documentName.required(), description: documentDescription,
  type: Joi.string().valid(...documentTypes).default('OTHER'),
  documentNumber: Joi.string().trim().max(100).allow(''),
  notes: Joi.string().trim().max(500).allow(''), issuedDate: date, expiryDate: date,
}).required() });
export const updateDocumentSchema = Joi.object({
  params: Joi.object({ id: Joi.string().hex().length(24).required() }),
  body: Joi.object({ name: documentName.required(), description: documentDescription }).required(),
});

export const documentQuerySchema = Joi.object({
  query: Joi.object({
    search: Joi.string().allow('').max(120),
    type: Joi.string().max(40),
    expiry: Joi.string().valid('all', 'none', 'active', 'expiring', 'expired').default('all'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),
});

export const internalStaffSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().required(),
    mobile: Joi.string().trim().min(7).max(20).required(),
    internalRole: Joi.string().valid('EXECUTIVE', 'SWEEPER', 'CLEANING_STAFF', 'ACCOUNTANT', 'STORE_STAFF', 'WAREHOUSE_STAFF', 'SECURITY', 'OTHER').required(),
    customInternalRole: Joi.string().trim().max(100).when('internalRole', { is: 'OTHER', then: Joi.required(), otherwise: Joi.forbidden() }),
    department: Joi.string().trim().max(100).allow(''),
    joiningDate: Joi.date().iso().allow(null, ''),
    notes: Joi.string().trim().max(500).allow(''),
    status: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE'),
  }),
});

export const internalStaffUpdateSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100),
    email: Joi.string().email(),
    mobile: Joi.string().trim().min(7).max(20),
    internalRole: Joi.string().valid('EXECUTIVE', 'SWEEPER', 'CLEANING_STAFF', 'ACCOUNTANT', 'STORE_STAFF', 'WAREHOUSE_STAFF', 'SECURITY', 'OTHER'),
    customInternalRole: Joi.string().trim().max(100).when('internalRole', { is: 'OTHER', then: Joi.required(), otherwise: Joi.forbidden() }),
    department: Joi.string().trim().max(100).allow(''),
    joiningDate: Joi.date().iso().allow(null, ''),
    notes: Joi.string().trim().max(500).allow(''),
    status: Joi.string().valid('ACTIVE', 'INACTIVE'),
  }).min(1),
});

export const reportQuerySchema = Joi.object({
  query: Joi.object({
    startDate: date,
    endDate: date,
    product: Joi.string().hex().length(24),
    supplier: Joi.string().hex().length(24),
    paymentMethod: Joi.string().max(30),
    orderStatus: Joi.string().max(40),
  }),
});

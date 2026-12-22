import Joi from 'joi';

export const deleteProductSchema = Joi.object({
  params: Joi.object({ id: Joi.string().hex().length(24).required() }),
  query: Joi.object({ permanent: Joi.string().valid('true'), version: Joi.string().isoDate() }).unknown(true),
});

export const createProductSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().required(),
    sku: Joi.string().trim().max(80).optional(),
    description: Joi.string().allow('').optional(),
    price: Joi.number().greater(0).required(),
    stock: Joi.number().min(0).optional(),
    categoryId: Joi.string().hex().length(24).required(),
    vendorId: Joi.string().optional(),
    companyId: Joi.string().optional(),
    moq: Joi.number().min(1).optional(),
    gst: Joi.number().min(0).max(100).precision(2).optional(),
    isActive: Joi.any().optional(),
    image: Joi.any().optional(),
    imageUrl: Joi.string().optional(),
    bulkPricing: Joi.array().items(
      Joi.object({
        minQuantity: Joi.number().integer().min(1).required(),
        price: Joi.number().greater(0).required(),
      })
    ).optional(),
    variants: Joi.array().items(
      Joi.object({
        name: Joi.string().required(),
        value: Joi.string().required(),
        additionalPrice: Joi.number().optional(),
        stock: Joi.number().optional()
      })
    ).optional()
  }),
});

export const updateProductSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().required(),
  }),
  body: Joi.object({
    name: Joi.string().trim().optional(),
    sku: Joi.string().trim().max(80).optional(),
    description: Joi.string().allow('').optional(),
    price: Joi.number().greater(0).optional(),
    stock: Joi.number().min(0).optional(),
    categoryId: Joi.string().hex().length(24).optional(),
    moq: Joi.number().min(1).optional(),
    gst: Joi.number().min(0).max(100).precision(2).optional(),
    isActive: Joi.boolean().optional(),
    image: Joi.any().optional(),
    imageUrl: Joi.string().allow('').optional(),
    bulkPricing: Joi.array().items(
      Joi.object({
        minQuantity: Joi.number().integer().min(1).required(),
        price: Joi.number().greater(0).required(),
      })
    ).optional(),
    variants: Joi.array().items(
      Joi.object({
        name: Joi.string().required(),
        value: Joi.string().required(),
        additionalPrice: Joi.number().optional(),
        stock: Joi.number().optional()
      })
    ).optional()
  }),
});

export const updateStockSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().required(),
  }),
  body: Joi.object({
    stock: Joi.number().integer().min(0).required(),
  }).required(),
});

export const updateStatusSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().required(),
  }),
  body: Joi.object({
    isActive: Joi.boolean().required(),
  }).required(),
});

const Joi = require('joi');

const productFields = {
    name: Joi.string().trim().min(2).max(100),

    description: Joi.string().trim().max(500),

    sku: Joi.string().trim().uppercase().min(2).max(50),

    barcode: Joi.string().trim().min(1).max(100),

    category: Joi.string().hex().length(24),

    unit: Joi.string().valid('pcs', 'kg', 'g', 'l', 'ml', 'box'),

    costPrice: Joi.number().min(0),

    sellingPrice: Joi.number().min(0),

    gstRate: Joi.number().valid(0, 5, 12, 18, 28),

    hsnCode: Joi.string().trim().max(20),

    reorderLevel: Joi.number().min(0),
};

const createProductSchema = Joi.object({
    ...productFields,
    name: productFields.name.required(),
    sku: productFields.sku.required(),
    costPrice: productFields.costPrice.required(),
    sellingPrice: productFields.sellingPrice.required(),
}).unknown(false);

const updateProductSchema = Joi.object(productFields).min(1).unknown(false);

const validateCreateProduct = (data) => {
    return createProductSchema.validate(data, {
        abortEarly: false,
        convert: true,
    });
};

const validateUpdateProduct = (data) => {
    return updateProductSchema.validate(data, {
        abortEarly: false,
        convert: true,
    });
};

const productQuerySchema = Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),

    search: Joi.string().trim().max(100),

    category: Joi.string().hex().length(24),

    lowStock: Joi.string().valid('true', 'false'),

    sort: Joi.string().valid(
        'name',
        '-name',
        'sku',
        '-sku',
        'sellingPrice',
        '-sellingPrice',
        'stock',
        '-stock',
        'createdAt',
        '-createdAt',
        'updatedAt',
        '-updatedAt',
    ),
}).unknown(false);

const validateProductQuery = (data) => {
    return productQuerySchema.validate(data, {
        abortEarly: false,
        convert: true,
    });
};

module.exports = {
    validateCreateProduct,
    validateUpdateProduct,
    validateProductQuery,
};

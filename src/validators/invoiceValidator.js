const Joi = require('joi');

const invoiceSchema = Joi.object({
    customerId: Joi.string().hex().length(24).allow(null).optional(),

    items: Joi.array()
        .items(
            Joi.object({
                productId: Joi.string().hex().length(24).required(),

                quantity: Joi.number().integer().min(1).required(),

                discount: Joi.number().min(0).default(0),
            }).unknown(false),
        )
        .min(1)
        .required(),

    amountPaid: Joi.number().min(0).default(0),
}).unknown(false);

const validateInvoice = (data) => {
    return invoiceSchema.validate(data, {
        abortEarly: false,
        convert: true,
    });
};

module.exports = validateInvoice;

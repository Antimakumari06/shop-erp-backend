const Counter = require('../models/Counter');

// Generate unique invoice number
const generateInvoiceNumber = async (session) => {
    const counter = await Counter.findByIdAndUpdate(
        'invoice',
        { $inc: { sequence: 1 } },
        {
            returnDocument: 'after',
            upsert: true,
            setDefaultsOnInsert: true,
            session,
        },
    );

    const invoiceNumber = `INV-${String(counter.sequence).padStart(4, '0')}`;

    return invoiceNumber;
};

module.exports = generateInvoiceNumber;

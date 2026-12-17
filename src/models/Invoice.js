const mongoose = require('mongoose');

// Invoice ke andar har product ki details
const invoiceItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        sku: {
            type: String,
            trim: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
        },
        returnedQuantity: {
            type: Number,
            default: 0,
            min: 0,
        },
        unitPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        costPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        gstRate: {
            type: Number,
            enum: [0, 5, 12, 18, 28],
            default: 0,
        },
        discount: {
            type: Number,
            default: 0,
            min: 0,
        },
        taxableAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        gstAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        lineTotal: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: false },
);

// Main Invoice Schema
const invoiceSchema = new mongoose.Schema(
    {
        invoiceNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            default: null,
        },
        items: {
            type: [invoiceItemSchema],
            required: true,
            validate: {
                validator: (value) => value.length > 0,
                message: 'Invoice must contain at least one product',
            },
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },
        totalDiscount: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalGST: {
            type: Number,
            default: 0,
            min: 0,
        },
        grandTotal: {
            type: Number,
            required: true,
            min: 0,
        },
        amountPaid: {
            type: Number,
            default: 0,
            min: 0,
        },
        balanceDue: {
            type: Number,
            default: 0,
            min: 0,
        },
        paymentStatus: {
            type: String,
            enum: ['paid', 'partial', 'unpaid'],
            default: 'unpaid',
        },
        status: {
            type: String,
            enum: ['completed', 'partially_returned', 'returned', 'cancelled'],
            default: 'completed',
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    { timestamps: true },
);

// Indexes for faster searching
invoiceSchema.index({ createdAt: -1 });
invoiceSchema.index({ customer: 1, createdAt: -1 });

const Invoice = mongoose.model('Invoice', invoiceSchema);

module.exports = Invoice;

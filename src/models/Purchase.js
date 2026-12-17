const mongoose = require('mongoose');

// Purchase ke andar products ki details
const purchaseItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true,
        },

        name: {
            type: String,
            required: true,
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
        },

        costPrice: {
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
    {
        _id: false,
    },
);

// Main Purchase Schema
const purchaseSchema = new mongoose.Schema(
    {
        supplier: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Supplier',
            required: true,
        },

        items: {
            type: [purchaseItemSchema],
            validate: (value) => value.length > 0,
        },

        totalAmount: {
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

        status: {
            type: String,
            enum: ['completed', 'cancelled'],
            default: 'completed',
        },

        purchasedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    },
);

const Purchase = mongoose.model('Purchase', purchaseSchema);

module.exports = Purchase;

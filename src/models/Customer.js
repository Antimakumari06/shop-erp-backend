const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        phone: {
            type: String,
            required: true,
            unique: true,
            match: /^[6-9]\d{9}$/,
        },

        email: {
            type: String,
            lowercase: true,
            trim: true,
        },

        address: String,

        gstin: String,

        totalSpent: {
            type: Number,
            default: 0,
        },

        dueAmount: {
            type: Number,
            default: 0,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    },
);

const Customer = mongoose.model('Customer', customerSchema);

module.exports = Customer;

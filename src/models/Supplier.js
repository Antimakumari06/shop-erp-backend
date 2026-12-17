const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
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
        },

        email: {
            type: String,
            lowercase: true,
            trim: true,
        },

        address: {
            type: String,
            trim: true,
        },

        gstin: {
            type: String,
            trim: true,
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

const Supplier = mongoose.model('Supplier', supplierSchema);

module.exports = Supplier;

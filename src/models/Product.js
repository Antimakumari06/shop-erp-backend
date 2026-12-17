const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        sku: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
        },
        barcode: {
            type: String,
            unique: true,
            sparse: true,
        },
        description: {
            type: String,
            trim: true,
            maxlength: 500,
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
        },
        unit: {
            type: String,
            enum: ['pcs', 'kg', 'g', 'l', 'ml', 'box'],
            default: 'pcs',
        },
        costPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        sellingPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        gstRate: {
            type: Number,
            enum: [0, 5, 12, 18, 28],
            default: 0,
        },
        hsnCode: String,
        stock: {
            type: Number,
            default: 0,
            min: 0,
        },
        reorderLevel: {
            type: Number,
            default: 5,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

productSchema.index({ name: 'text', sku: 1 });

module.exports = mongoose.model('Product', productSchema);

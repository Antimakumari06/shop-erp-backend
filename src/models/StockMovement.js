const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true,
        },

        type: {
            type: String,
            enum: ['purchase', 'sale', 'return', 'adjustment', 'damage'],
            required: true,
        },

        quantity: {
            type: Number,
            required: true,
        },

        balanceAfter: Number,

        refModel: {
            type: String,
            enum: ['Invoice', 'Purchase', null],
        },

        refId: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: 'refModel',
        },

        note: String,

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    {
        timestamps: true,
    },
);

const StockMovement = mongoose.model('StockMovement', stockMovementSchema);

module.exports = StockMovement;

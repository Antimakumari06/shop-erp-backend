const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            default: null,
        },
        invoice: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Invoice',
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0.01,
        },
        paymentMode: {
            type: String,
            enum: ['cash', 'upi', 'card'],
            required: true,
        },
        note: {
            type: String,
            trim: true,
        },
        receivedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    { timestamps: true },
);

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;

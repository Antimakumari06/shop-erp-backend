const mongoose = require('mongoose');

const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');

const roundMoney = (amount) =>
    Math.round((amount + Number.EPSILON) * 100) / 100;

// COLLECT PAYMENT
const createPayment = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const { invoiceId, amount, paymentMode, note } = req.body;

        // Step 1: Basic validation
        if (!invoiceId || !mongoose.Types.ObjectId.isValid(invoiceId)) {
            return res.status(400).json({
                success: false,
                message: 'Valid invoiceId is required',
                data: null,
                meta: null,
            });
        }

        if (
            typeof amount !== 'number' ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Amount must be greater than zero',
                data: null,
                meta: null,
            });
        }

        if (!['cash', 'upi', 'card'].includes(paymentMode)) {
            return res.status(400).json({
                success: false,
                message: 'Payment mode must be cash, upi or card',
                data: null,
                meta: null,
            });
        }

        const paymentAmount = roundMoney(amount);

        if (paymentAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment amount',
                data: null,
                meta: null,
            });
        }

        let createdPayment;
        let updatedInvoice;

        // Step 2: Start transaction
        await session.withTransaction(async () => {
            const invoice = await Invoice.findOne({
                _id: invoiceId,
                status: 'completed',
            }).session(session);

            if (!invoice) {
                const error = new Error('Invoice not found');
                error.statusCode = 404;
                throw error;
            }

            if (paymentAmount > invoice.balanceDue) {
                const error = new Error(
                    'Payment cannot exceed remaining balance',
                );
                error.statusCode = 400;
                throw error;
            }

            const newBalanceDue = roundMoney(
                invoice.balanceDue - paymentAmount,
            );

            let paymentStatus = 'partial';

            if (newBalanceDue === 0) {
                paymentStatus = 'paid';
            }

            // Update invoice only once
            updatedInvoice = await Invoice.findOneAndUpdate(
                {
                    _id: invoiceId,
                    status: 'completed',
                    balanceDue: { $gte: paymentAmount },
                },
                {
                    $inc: {
                        amountPaid: paymentAmount,
                        balanceDue: -paymentAmount,
                    },
                    $set: {
                        paymentStatus,
                    },
                },
                {
                    returnDocument: 'after',
                    session,
                },
            );

            if (!updatedInvoice) {
                const error = new Error(
                    'Payment could not be processed. Please try again.',
                );
                error.statusCode = 400;
                throw error;
            }

            // Step 4: Update customer due amount
            if (invoice.customer) {
                await Customer.updateOne(
                    { _id: invoice.customer },
                    {
                        $inc: {
                            dueAmount: -paymentAmount,
                        },
                    },
                    { session },
                );
            }

            // Step 5: Save payment record
            const payments = await Payment.create(
                [
                    {
                        customer: invoice.customer || null,
                        invoice: invoice._id,
                        amount: paymentAmount,
                        paymentMode,
                        note,
                        receivedBy: req.user.id,
                    },
                ],
                { session },
            );

            createdPayment = payments[0];
        });

        // Step 6: Send response
        return res.status(201).json({
            success: true,
            message: 'Payment collected successfully',
            data: {
                payment: createdPayment,
                invoice: updatedInvoice,
            },
            meta: null,
        });
    } catch (error) {
        next(error);
    } finally {
        await session.endSession();
    }
};

// GET PAYMENT HISTORY
const getPayments = async (req, res, next) => {
    try {
        const { customer } = req.query;

        const filter = {};

        if (customer) {
            if (!mongoose.Types.ObjectId.isValid(customer)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid customer ID',
                    data: null,
                    meta: null,
                });
            }

            filter.customer = customer;
        }

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 20),
        );

        const skip = (page - 1) * limit;

        const [payments, total] = await Promise.all([
            Payment.find(filter)
                .populate('customer', 'name phone')
                .populate('invoice', 'invoiceNumber grandTotal')
                .populate('receivedBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Payment.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            message: 'Payments fetched successfully',
            data: payments,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPayment,
    getPayments,
};

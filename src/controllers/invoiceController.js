const mongoose = require('mongoose');

const Invoice = require('../models/Invoice');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Payment = require('../models/Payment');
const StockMovement = require('../models/StockMovement');

const validateInvoice = require('../validators/invoiceValidator');
const generateInvoiceNumber = require('../services/invoiceNumberService');

const roundMoney = (amount) =>
    Math.round((amount + Number.EPSILON) * 100) / 100;

// CREATE INVOICE / GENERATE BILL
const createInvoice = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        // Step 1: Validate request data
        const { error, value } = validateInvoice(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details.map((item) => item.message).join(', '),
                data: null,
                meta: null,
            });
        }

        const { customerId, items, amountPaid = 0 } = value;

        if (amountPaid < 0) {
            return res.status(400).json({
                success: false,
                message: 'Amount paid cannot be negative',
                data: null,
                meta: null,
            });
        }

        let createdInvoice;

        // Step 2: Start MongoDB transaction
        await session.withTransaction(async () => {
            let customer = null;

            // Step 3: Check customer if customerId is provided
            if (customerId) {
                customer = await Customer.findOne({
                    _id: customerId,
                    isActive: true,
                }).session(session);

                if (!customer) {
                    const error = new Error('Customer not found');
                    error.statusCode = 404;
                    throw error;
                }
            }

            const invoiceItems = [];
            const stockMovements = [];

            let subtotal = 0;
            let totalDiscount = 0;
            let totalGST = 0;

            // Step 4: Fetch products and calculate bill
            for (const item of items) {
                const product = await Product.findOne({
                    _id: item.productId,
                    isActive: true,
                }).session(session);

                if (!product) {
                    const error = new Error(
                        `Product not found: ${item.productId}`,
                    );
                    error.statusCode = 404;
                    throw error;
                }

                const quantity = item.quantity;
                const unitPrice = product.sellingPrice;
                const costPrice = product.costPrice;
                const gstRate = product.gstRate || 0;
                const discount = roundMoney(item.discount || 0);

                const grossAmount = roundMoney(unitPrice * quantity);

                if (discount > grossAmount) {
                    const error = new Error(
                        `Discount cannot exceed product amount: ${product.name}`,
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const taxableAmount = roundMoney(grossAmount - discount);

                const gstAmount = roundMoney((taxableAmount * gstRate) / 100);

                const lineTotal = roundMoney(taxableAmount + gstAmount);

                subtotal = roundMoney(subtotal + grossAmount);
                totalDiscount = roundMoney(totalDiscount + discount);
                totalGST = roundMoney(totalGST + gstAmount);

                invoiceItems.push({
                    product: product._id,
                    name: product.name,
                    sku: product.sku,
                    quantity,
                    unitPrice,
                    costPrice,
                    gstRate,
                    discount,
                    taxableAmount,
                    gstAmount,
                    lineTotal,
                });

                // Step 5: Reduce stock only if enough stock exists
                const updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: product._id,
                        isActive: true,
                        stock: { $gte: quantity },
                    },
                    {
                        $inc: { stock: -quantity },
                    },
                    {
                        returnDocument: 'after',
                        session,
                    },
                );

                if (!updatedProduct) {
                    const error = new Error(
                        `Insufficient stock for product: ${product.name}`,
                    );
                    error.statusCode = 400;
                    throw error;
                }

                // Step 6: Prepare stock movement
                stockMovements.push({
                    product: product._id,
                    type: 'sale',
                    quantity: -quantity,
                    balanceAfter: updatedProduct.stock,
                    refModel: 'Invoice',
                    note: 'Stock reduced after invoice generation',
                    createdBy: req.user.id,
                });
            }

            // Step 7: Calculate final bill
            const grandTotal = roundMoney(subtotal - totalDiscount + totalGST);

            if (amountPaid > grandTotal) {
                const error = new Error(
                    'Amount paid cannot exceed invoice total',
                );
                error.statusCode = 400;
                throw error;
            }

            const balanceDue = roundMoney(grandTotal - amountPaid);

            let paymentStatus = 'unpaid';

            if (balanceDue === 0) {
                paymentStatus = 'paid';
            } else if (amountPaid > 0) {
                paymentStatus = 'partial';
            }

            // Step 8: Generate unique invoice number
            const invoiceNumber = await generateInvoiceNumber(session);

            // Step 9: Save invoice
            const invoices = await Invoice.create(
                [
                    {
                        invoiceNumber,
                        customer: customer ? customer._id : null,
                        items: invoiceItems,
                        subtotal,
                        totalDiscount,
                        totalGST,
                        grandTotal,
                        amountPaid,
                        balanceDue,
                        paymentStatus,
                        status: 'completed',
                        createdBy: req.user.id,
                    },
                ],
                { session },
            );

            createdInvoice = invoices[0];

            // Step 10: Save stock movements
            for (const movement of stockMovements) {
                movement.refId = createdInvoice._id;
            }

            await StockMovement.insertMany(stockMovements, {
                session,
            });

            // Step 11: Update customer spending and due amount
            if (customer) {
                await Customer.updateOne(
                    { _id: customer._id },
                    {
                        $inc: {
                            totalSpent: grandTotal,
                            dueAmount: balanceDue,
                        },
                    },
                    { session },
                );
            }

            // Step 12: Save payment if customer paid something
            if (amountPaid > 0) {
                await Payment.create(
                    [
                        {
                            customer: customer ? customer._id : null,
                            invoice: createdInvoice._id,
                            amount: amountPaid,
                            paymentMode: 'cash',
                            receivedBy: req.user.id,
                        },
                    ],
                    { session },
                );
            }
        });

        // Step 13: Send successful response
        return res.status(201).json({
            success: true,
            message: 'Invoice created successfully',
            data: createdInvoice,
            meta: null,
        });
    } catch (error) {
        next(error);
    } finally {
        await session.endSession();
    }
};

const getInvoices = async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit) || 20),
        );
        const skip = (page - 1) * limit;

        const filter = {};

        // Date filter
        if (req.query.from || req.query.to) {
            filter.createdAt = {};

            if (req.query.from) {
                filter.createdAt.$gte = new Date(req.query.from);
            }

            if (req.query.to) {
                const endDate = new Date(req.query.to);

                if (/^\d{4}-\d{2}-\d{2}$/.test(req.query.to)) {
                    endDate.setHours(23, 59, 59, 999);
                }

                filter.createdAt.$lte = endDate;
            }
        }

        // Customer filter
        if (req.query.customer) {
            filter.customer = req.query.customer;
        }

        // Status filter
        if (req.query.status) {
            filter.status = req.query.status;
        }

        const [invoices, total] = await Promise.all([
            Invoice.find(filter)
                .populate('customer', 'name phone')
                .populate('createdBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Invoice.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            message: 'Invoices fetched successfully',
            data: invoices,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

const getInvoiceById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid invoice ID',
            });
        }

        const invoice = await Invoice.findById(id)
            .populate('customer', 'name phone email')
            .populate('createdBy', 'name email');

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: 'Invoice not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Invoice fetched successfully',
            data: invoice,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

const cancelInvoice = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid invoice ID',
            });
        }

        let cancelledInvoice;

        await session.withTransaction(async () => {
            const invoice = await Invoice.findOne({
                _id: id,
                status: 'completed',
            }).session(session);

            if (!invoice) {
                const error = new Error(
                    'Invoice not found or already cancelled',
                );
                error.statusCode = 404;
                throw error;
            }

            // Received payment ko refund kiye bina cancel nahi karenge
            if (invoice.amountPaid > 0) {
                const error = new Error(
                    'Cannot cancel invoice with received payment. Refund must be processed first.',
                );
                error.statusCode = 400;
                throw error;
            }

            const stockMovements = [];

            // Restore sold products to stock
            for (const item of invoice.items) {
                const product = await Product.findByIdAndUpdate(
                    item.product,
                    {
                        $inc: { stock: item.quantity },
                    },
                    {
                        returnDocument: 'after',
                        session,
                    },
                );

                if (!product) {
                    const error = new Error(`Product not found: ${item.name}`);
                    error.statusCode = 404;
                    throw error;
                }

                stockMovements.push({
                    product: product._id,
                    type: 'return',
                    quantity: item.quantity,
                    balanceAfter: product.stock,
                    refModel: 'Invoice',
                    refId: invoice._id,
                    note: 'Stock restored after invoice cancellation',
                    createdBy: req.user.id,
                });
            }

            // Save stock movement records
            await StockMovement.insertMany(stockMovements, {
                session,
            });

            // Update customer account
            if (invoice.customer) {
                await Customer.updateOne(
                    { _id: invoice.customer },
                    {
                        $inc: {
                            totalSpent: -invoice.grandTotal,
                            dueAmount: -invoice.balanceDue,
                        },
                    },
                    { session },
                );
            }

            // Mark invoice as cancelled
            invoice.status = 'cancelled';
            await invoice.save({ session });

            cancelledInvoice = invoice;
        });

        return res.status(200).json({
            success: true,
            message: 'Invoice cancelled successfully',
            data: cancelledInvoice,
            meta: null,
        });
    } catch (error) {
        next(error);
    } finally {
        await session.endSession();
    }
};

const returnInvoice = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const { id } = req.params;
        const { items } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid invoice ID',
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide products to return',
            });
        }

        let returnAmount = 0;
        let refundAmount = 0;

        await session.withTransaction(async () => {
            returnAmount = 0;
            refundAmount = 0;

            const invoice = await Invoice.findById(id).session(session);

            if (!invoice) {
                const error = new Error('Invoice not found');
                error.statusCode = 404;
                throw error;
            }

            if (!['completed', 'partially_returned'].includes(invoice.status)) {
                const error = new Error('This invoice cannot be returned');
                error.statusCode = 400;
                throw error;
            }

            const oldBalanceDue = invoice.balanceDue;

            let returnedSubtotal = 0;
            let returnedDiscount = 0;
            let returnedGST = 0;

            for (const item of items) {
                const { productId, quantity } = item;

                if (
                    !mongoose.Types.ObjectId.isValid(productId) ||
                    !Number.isInteger(quantity) ||
                    quantity <= 0
                ) {
                    const error = new Error(
                        'Invalid product ID or return quantity',
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const invoiceItem = invoice.items.find(
                    (entry) => entry.product.toString() === productId,
                );

                if (!invoiceItem) {
                    const error = new Error(
                        'Product not found in this invoice',
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const alreadyReturned = invoiceItem.returnedQuantity || 0;
                const remainingQuantity =
                    invoiceItem.quantity - alreadyReturned;

                if (quantity > remainingQuantity) {
                    const error = new Error(
                        `Only ${remainingQuantity} quantity can be returned`,
                    );
                    error.statusCode = 400;
                    throw error;
                }

                // Original per-unit discount
                const unitDiscount =
                    invoiceItem.discount / invoiceItem.quantity;

                // Calculate per-unit amounts from original selling price
                const unitTaxable = roundMoney(
                    invoiceItem.unitPrice - unitDiscount,
                );

                const unitGST = roundMoney(
                    (unitTaxable * invoiceItem.gstRate) / 100,
                );

                const unitLineTotal = roundMoney(unitTaxable + unitGST);

                const itemReturnAmount = roundMoney(unitLineTotal * quantity);

                returnAmount += itemReturnAmount;

                returnedSubtotal += roundMoney(
                    invoiceItem.unitPrice * quantity,
                );

                returnedDiscount += roundMoney(unitDiscount * quantity);

                returnedGST += roundMoney(unitGST * quantity);

                // Update returned quantity
                invoiceItem.returnedQuantity = alreadyReturned + quantity;

                const remainingAfterReturn =
                    invoiceItem.quantity - invoiceItem.returnedQuantity;

                // Update remaining item amounts
                invoiceItem.taxableAmount = roundMoney(
                    unitTaxable * remainingAfterReturn,
                );

                invoiceItem.gstAmount = roundMoney(
                    unitGST * remainingAfterReturn,
                );

                invoiceItem.lineTotal = roundMoney(
                    unitLineTotal * remainingAfterReturn,
                );

                // Restore product stock
                const product = await Product.findByIdAndUpdate(
                    productId,
                    { $inc: { stock: quantity } },
                    { new: true, session },
                );

                if (!product) {
                    const error = new Error('Product not found');
                    error.statusCode = 404;
                    throw error;
                }

                // Record stock movement
                await StockMovement.create(
                    [
                        {
                            product: productId,
                            type: 'return',
                            quantity,
                            balanceAfter: product.stock,
                            refModel: 'Invoice',
                            refId: invoice._id,
                            note: `Product returned against invoice ${invoice.invoiceNumber}`,
                            createdBy: req.user.id,
                        },
                    ],
                    { session },
                );
            }

            returnAmount = roundMoney(returnAmount);

            // Update invoice totals
            invoice.subtotal = roundMoney(invoice.subtotal - returnedSubtotal);

            invoice.totalDiscount = roundMoney(
                invoice.totalDiscount - returnedDiscount,
            );

            invoice.totalGST = roundMoney(invoice.totalGST - returnedGST);

            invoice.grandTotal = roundMoney(invoice.grandTotal - returnAmount);

            // Remaining amount customer has to pay
            invoice.balanceDue = roundMoney(
                Math.max(0, invoice.grandTotal - invoice.amountPaid),
            );

            // Calculate refundable amount
            refundAmount = roundMoney(
                Math.max(0, invoice.amountPaid - invoice.grandTotal),
            );

            invoice.paymentStatus =
                invoice.balanceDue === 0
                    ? 'paid'
                    : invoice.amountPaid > 0
                      ? 'partial'
                      : 'unpaid';

            const allReturned = invoice.items.every(
                (entry) => (entry.returnedQuantity || 0) >= entry.quantity,
            );

            invoice.status = allReturned ? 'returned' : 'partially_returned';

            await invoice.save({ session });

            // Update customer account
            if (invoice.customer) {
                await Customer.findByIdAndUpdate(
                    invoice.customer,
                    {
                        $inc: {
                            totalSpent: -returnAmount,
                            dueAmount: -(oldBalanceDue - invoice.balanceDue),
                        },
                    },
                    { session },
                );
            }
        });

        const updatedInvoice = await Invoice.findById(id).session(session);

        return res.status(200).json({
            success: true,
            message: 'Product return processed successfully',
            returnAmount,
            refundAmount,
            note: 'Refund amount is calculated only. Actual money refund is not recorded.',
            invoice: updatedInvoice,
        });
    } catch (error) {
        next(error);
    } finally {
        await session.endSession();
    }
};

module.exports = {
    createInvoice,
    getInvoices,
    getInvoiceById,
    cancelInvoice,
    returnInvoice,
};

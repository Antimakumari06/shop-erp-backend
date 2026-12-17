const mongoose = require('mongoose');

const Purchase = require('../models/Purchase');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');

// CREATE PURCHASE
const createPurchase = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const { supplierId, items, amountPaid = 0 } = req.body;

        if (!supplierId || !mongoose.Types.ObjectId.isValid(supplierId)) {
            return res.status(400).json({
                success: false,
                message: 'Valid supplier ID is required',
                data: null,
                meta: null,
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one purchase item is required',
                data: null,
                meta: null,
            });
        }

        if (!Number.isFinite(amountPaid) || amountPaid < 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid amount paid',
                data: null,
                meta: null,
            });
        }

        let purchase;

        await session.withTransaction(async () => {
            const supplier = await Supplier.findOne({
                _id: supplierId,
                isActive: true,
            }).session(session);

            if (!supplier) {
                const error = new Error('Active supplier not found');
                error.statusCode = 404;
                throw error;
            }

            const purchaseItems = [];
            const stockMovements = [];
            let totalAmount = 0;

            for (const item of items) {
                const { productId, quantity, costPrice } = item;

                if (
                    !productId ||
                    !mongoose.Types.ObjectId.isValid(productId) ||
                    !Number.isInteger(quantity) ||
                    quantity <= 0
                ) {
                    const error = new Error('Invalid product ID or quantity');
                    error.statusCode = 400;
                    throw error;
                }

                const product = await Product.findOne({
                    _id: productId,
                    isActive: true,
                }).session(session);

                if (!product) {
                    const error = new Error('Active product not found');
                    error.statusCode = 404;
                    throw error;
                }

                const purchaseCost =
                    costPrice === undefined ? product.costPrice : costPrice;

                if (!Number.isFinite(purchaseCost) || purchaseCost < 0) {
                    const error = new Error('Invalid purchase cost price');
                    error.statusCode = 400;
                    throw error;
                }

                const lineTotal = Number((quantity * purchaseCost).toFixed(2));

                const updatedProduct = await Product.findOneAndUpdate(
                    { _id: product._id, isActive: true },
                    { $inc: { stock: quantity } },
                    { new: true, session },
                );

                if (!updatedProduct) {
                    const error = new Error('Product stock update failed');
                    error.statusCode = 400;
                    throw error;
                }

                purchaseItems.push({
                    product: product._id,
                    name: product.name,
                    quantity,
                    costPrice: purchaseCost,
                    lineTotal,
                });

                stockMovements.push({
                    product: product._id,
                    type: 'purchase',
                    quantity,
                    balanceAfter: updatedProduct.stock,
                    refModel: 'Purchase',
                    note: 'Stock added through purchase',
                    createdBy: req.user.id,
                });

                totalAmount += lineTotal;
            }

            totalAmount = Number(totalAmount.toFixed(2));

            if (amountPaid > totalAmount) {
                const error = new Error(
                    'Amount paid cannot exceed total purchase amount',
                );
                error.statusCode = 400;
                throw error;
            }

            const balanceDue = Number((totalAmount - amountPaid).toFixed(2));

            [purchase] = await Purchase.create(
                [
                    {
                        supplier: supplierId,
                        items: purchaseItems,
                        totalAmount,
                        amountPaid,
                        balanceDue,
                        purchasedBy: req.user.id,
                    },
                ],
                { session },
            );

            await StockMovement.insertMany(
                stockMovements.map((movement) => ({
                    ...movement,
                    refId: purchase._id,
                })),
                { session },
            );
        });

        return res.status(201).json({
            success: true,
            message: 'Purchase created successfully',
            data: purchase,
            meta: null,
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
                data: null,
                meta: null,
            });
        }

        next(error);
    } finally {
        await session.endSession();
    }
};

// GET ALL PURCHASES
const getPurchases = async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 20),
        );

        const skip = (page - 1) * limit;

        const [purchases, total] = await Promise.all([
            Purchase.find()
                .populate('supplier', 'name phone')
                .populate('purchasedBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Purchase.countDocuments(),
        ]);

        return res.status(200).json({
            success: true,
            message: 'Purchases fetched successfully',
            data: purchases,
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
    createPurchase,
    getPurchases,
};

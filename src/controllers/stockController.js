const mongoose = require('mongoose');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');

// 1. Manual Stock Adjustment
const adjustStock = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const { productId, quantity, type, note } = req.body;

        if (
            !productId ||
            quantity === undefined ||
            !Number.isFinite(quantity) ||
            quantity === 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide productId and a non-zero quantity',
                data: null,
                meta: null,
            });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID',
                data: null,
                meta: null,
            });
        }

        if (type && !['adjustment', 'damage'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Type must be adjustment or damage',
                data: null,
                meta: null,
            });
        }

        let updatedProduct;

        await session.withTransaction(async () => {
            const filter = {
                _id: productId,
                isActive: true,
            };

            if (quantity < 0) {
                filter.stock = { $gte: Math.abs(quantity) };
            }

            updatedProduct = await Product.findOneAndUpdate(
                filter,
                { $inc: { stock: quantity } },
                { new: true, runValidators: true, session },
            );

            if (!updatedProduct) {
                throw new Error('Product not found or insufficient stock');
            }

            await StockMovement.create(
                [
                    {
                        product: updatedProduct._id,
                        type: type || 'adjustment',
                        quantity,
                        balanceAfter: updatedProduct.stock,
                        note,
                        createdBy: req.user.id,
                    },
                ],
                { session },
            );
        });

        return res.status(200).json({
            success: true,
            message: 'Stock adjusted successfully',
            data: updatedProduct,
            meta: null,
        });
    } catch (error) {
        if (error.message === 'Product not found or insufficient stock') {
            return res.status(400).json({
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

// 2. Get Stock Movements
const getStockMovements = async (req, res, next) => {
    try {
        const { product } = req.query;

        const filter = {};

        if (product) {
            if (!mongoose.Types.ObjectId.isValid(product)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product ID',
                    data: null,
                    meta: null,
                });
            }

            filter.product = product;
        }

        const movements = await StockMovement.find(filter)
            .populate('product', 'name sku')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: 'Stock movements fetched successfully',
            data: movements,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 3. Get Low Stock Products
const getLowStockProducts = async (req, res, next) => {
    try {
        const products = await Product.find({
            isActive: true,
            $expr: { $lte: ['$stock', '$reorderLevel'] },
        }).sort({ stock: 1 });

        return res.status(200).json({
            success: true,
            message: 'Low stock products fetched successfully',
            data: products,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    adjustStock,
    getStockMovements,
    getLowStockProducts,
};

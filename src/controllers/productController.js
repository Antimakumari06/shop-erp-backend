const Product = require('../models/Product');
const mongoose = require('mongoose');

// 1. Create Product
const createProduct = async (req, res, next) => {
    try {
        const {
            name,
            sku,
            barcode,
            description,
            category,
            unit,
            costPrice,
            sellingPrice,
            gstRate,
            hsnCode,
            reorderLevel,
        } = req.body;

        if (
            !name ||
            !sku ||
            costPrice === undefined ||
            sellingPrice === undefined
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'Please provide name, SKU, cost price and selling price',
                data: null,
                meta: null,
            });
        }

        const product = await Product.create({
            name,
            sku,
            barcode,
            description,
            category,
            unit,
            costPrice,
            sellingPrice,
            gstRate,
            hsnCode,
            reorderLevel,
        });

        return res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 2. Get All Products (Pagination, Search and Filter)
const getProducts = async (req, res, next) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 20, 1),
            100,
        );

        const skip = (page - 1) * limit;

        const filter = { isActive: true };

        // Search by product name or SKU
        if (req.query.search) {
            const search = String(req.query.search).trim();

            // Escape special Regex characters
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            if (escapedSearch) {
                filter.$or = [
                    { name: { $regex: escapedSearch, $options: 'i' } },
                    { sku: { $regex: escapedSearch, $options: 'i' } },
                ];
            }
        }

        // Filter by category
        if (req.query.category) {
            filter.category = req.query.category;
        }

        // Filter low-stock products
        if (req.query.lowStock === 'true') {
            filter.$expr = {
                $lte: ['$stock', '$reorderLevel'],
            };
        }

        // Sorting
        const allowedSortFields = [
            'name',
            'sku',
            'sellingPrice',
            'stock',
            'createdAt',
            'updatedAt',
        ];

        let sort = { createdAt: -1 };

        if (req.query.sort) {
            const sortField = req.query.sort.replace(/^-/, '');

            if (allowedSortFields.includes(sortField)) {
                sort = {
                    [sortField]: req.query.sort.startsWith('-') ? -1 : 1,
                };
            }
        }

        const [products, total] = await Promise.all([
            Product.find(filter)
                .populate('category', 'name')
                .sort(sort)
                .skip(skip)
                .limit(limit),

            Product.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            message: 'Products fetched successfully',
            data: products,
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

// 3. Get Single Product By ID
const getProductById = async (req, res, next) => {
    try {
        // Check whether ID is a valid MongoDB ObjectId
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID',
                data: null,
                meta: null,
            });
        }

        const product = await Product.findOne({
            _id: req.params.id,
            isActive: true,
        }).populate('category', 'name');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
                data: null,
                meta: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product fetched successfully',
            data: product,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 4. Get Product By Barcode
const getProductByBarcode = async (req, res, next) => {
    try {
        const product = await Product.findOne({
            barcode: req.params.code,
            isActive: true,
        }).populate('category', 'name');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found with this barcode',
                data: null,
                meta: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product fetched successfully',
            data: product,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 5. Update Product (Stock cannot be updated here)
const updateProduct = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID',
                data: null,
                meta: null,
            });
        }
        const allowedFields = [
            'name',
            'sku',
            'barcode',
            'description',
            'category',
            'unit',
            'costPrice',
            'sellingPrice',
            'gstRate',
            'hsnCode',
            'reorderLevel',
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid product details provided for update',
                data: null,
                meta: null,
            });
        }

        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, isActive: true },
            { $set: updates },
            { new: true, runValidators: true },
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
                data: null,
                meta: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: product,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 6. Soft Delete Product
const deleteProduct = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID',
                data: null,
                meta: null,
            });
        }
        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, isActive: true },
            { $set: { isActive: false } },
            { new: true },
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
                data: null,
                meta: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product deactivated successfully',
            data: product,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    getProductByBarcode,
    updateProduct,
    deleteProduct,
};

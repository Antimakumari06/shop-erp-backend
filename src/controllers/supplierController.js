const Supplier = require('../models/Supplier');

// CREATE SUPPLIER
const createSupplier = async (req, res, next) => {
    try {
        const { name, phone, email, address, gstin } = req.body;

        if (!name || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Supplier name and phone are required',
                data: null,
                meta: null,
            });
        }

        const existingSupplier = await Supplier.findOne({ phone });

        if (existingSupplier) {
            return res.status(409).json({
                success: false,
                message: 'Supplier with this phone already exists',
                data: null,
                meta: null,
            });
        }

        const supplier = await Supplier.create({
            name,
            phone,
            email,
            address,
            gstin,
        });

        return res.status(201).json({
            success: true,
            message: 'Supplier created successfully',
            data: supplier,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// GET ALL SUPPLIERS
const getSuppliers = async (req, res, next) => {
    try {
        const suppliers = await Supplier.find({ isActive: true }).sort({
            createdAt: -1,
        });

        return res.status(200).json({
            success: true,
            message: 'Suppliers fetched successfully',
            data: suppliers,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// GET SINGLE SUPPLIER
const getSupplierById = async (req, res, next) => {
    try {
        const supplier = await Supplier.findOne({
            _id: req.params.id,
            isActive: true,
        });

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier not found',
                data: null,
                meta: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Supplier fetched successfully',
            data: supplier,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE SUPPLIER
const updateSupplier = async (req, res, next) => {
    try {
        const allowedFields = ['name', 'phone', 'email', 'address', 'gstin'];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        const supplier = await Supplier.findOneAndUpdate(
            { _id: req.params.id, isActive: true },
            { $set: updateData },
            { new: true, runValidators: true },
        );

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier not found',
                data: null,
                meta: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Supplier updated successfully',
            data: supplier,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// DELETE SUPPLIER (SOFT DELETE)
const deleteSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.findOneAndUpdate(
            { _id: req.params.id, isActive: true },
            { $set: { isActive: false } },
            { new: true },
        );

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier not found',
                data: null,
                meta: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Supplier deactivated successfully',
            data: supplier,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createSupplier,
    getSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier,
};

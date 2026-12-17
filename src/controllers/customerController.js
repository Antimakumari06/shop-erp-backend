const mongoose = require('mongoose');
const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');

// 1. CREATE CUSTOMER
const createCustomer = async (req, res, next) => {
    try {
        const { name, phone, email, address } = req.body;

        if (!name || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Customer name and phone are required',
                data: null,
                meta: null,
            });
        }

        const existingCustomer = await Customer.findOne({ phone });

        if (existingCustomer) {
            return res.status(409).json({
                success: false,
                message: 'Customer with this phone already exists',
                data: null,
                meta: null,
            });
        }

        const customer = await Customer.create({
            name,
            phone,
            email,
            address,
        });

        return res.status(201).json({
            success: true,
            message: 'Customer created successfully',
            data: customer,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 2. GET ALL ACTIVE CUSTOMERS + SEARCH
const getCustomers = async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 20),
        );

        const skip = (page - 1) * limit;
        const { search } = req.query;

        const filter = { isActive: true };

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
            ];
        }

        const [customers, total] = await Promise.all([
            Customer.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Customer.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            message: 'Customers fetched successfully',
            data: customers,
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

// 3. GET ACTIVE CUSTOMER BY ID + TOTAL SPENT + TOTAL DUE
const getCustomerById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID',
                data: null,
                meta: null,
            });
        }

        const customer = await Customer.findOne({
            _id: id,
            isActive: true,
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found',
                data: null,
                meta: null,
            });
        }

        // Calculate total spent and total due
        const invoiceSummary = await Invoice.aggregate([
            {
                $match: {
                    customer: new mongoose.Types.ObjectId(id),
                    status: { $ne: 'cancelled' },
                },
            },
            {
                $group: {
                    _id: null,
                    totalSpent: { $sum: '$grandTotal' },
                    totalDue: { $sum: '$balanceDue' },
                },
            },
        ]);

        const summary = invoiceSummary[0] || {
            totalSpent: 0,
            totalDue: 0,
        };

        return res.status(200).json({
            success: true,
            message: 'Customer details fetched successfully',
            data: {
                ...customer.toObject(),
                totalSpent: summary.totalSpent,
                totalDue: summary.totalDue,
            },
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 4. UPDATE ACTIVE CUSTOMER
const updateCustomer = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID',
                data: null,
                meta: null,
            });
        }

        const allowedFields = ['name', 'phone', 'email', 'address'];
        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields provided for update',
                data: null,
                meta: null,
            });
        }

        const customer = await Customer.findOneAndUpdate(
            { _id: id, isActive: true },
            updateData,
            {
                returnDocument: 'after',
                runValidators: true,
            },
        );

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Active customer not found',
                data: null,
                meta: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer updated successfully',
            data: customer,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 5. GET CUSTOMER INVOICE HISTORY
const getCustomerInvoices = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID',
            });
        }

        const customer = await Customer.findById(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found',
            });
        }

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

        const skip = (page - 1) * limit;

        const invoices = await Invoice.find({ customer: id })
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Invoice.countDocuments({
            customer: id,
        });

        return res.status(200).json({
            success: true,
            message: 'Customer invoices fetched successfully',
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

module.exports = {
    createCustomer,
    getCustomers,
    getCustomerById,
    updateCustomer,
    getCustomerInvoices,
};

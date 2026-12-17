const Invoice = require('../models/Invoice');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

// Date range helper
const getDateRange = (from, to) => {
    const startDate = from ? new Date(from) : new Date(0);
    const endDate = to ? new Date(to) : new Date();

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        throw new Error('Invalid date format');
    }

    if (startDate > endDate) {
        throw new Error('From date cannot be after to date');
    }

    // To date ko poore din tak include karna
    if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
        endDate.setHours(23, 59, 59, 999);
    }

    return { $gte: startDate, $lte: endDate };
};

// 1. DASHBOARD REPORT
const getDashboard = async (req, res, next) => {
    try {
        const now = new Date();
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);

        const [sales, billCount, lowStockCount] = await Promise.all([
            Invoice.aggregate([
                {
                    $match: {
                        status: 'completed',
                        createdAt: { $gte: startOfDay, $lte: endOfDay },
                    },
                },
                {
                    $group: {
                        _id: null,
                        totalSales: { $sum: '$grandTotal' },
                    },
                },
            ]),

            Invoice.countDocuments({
                status: 'completed',
                createdAt: { $gte: startOfDay, $lte: endOfDay },
            }),

            Product.countDocuments({
                isActive: true,
                $expr: { $lte: ['$stock', '$reorderLevel'] },
            }),
        ]);

        return res.status(200).json({
            success: true,
            message: 'Dashboard report fetched successfully',
            data: {
                todaySales: sales[0]?.totalSales || 0,
                todayBillCount: billCount,
                lowStockCount,
            },
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 2. SALES REPORT
const getSalesReport = async (req, res, next) => {
    try {
        const { from, to, groupBy = 'day' } = req.query;

        if (!['day', 'month', 'year'].includes(groupBy)) {
            return res.status(400).json({
                success: false,
                message: 'groupBy must be day, month or year',
                data: null,
                meta: null,
            });
        }

        const dateRange = getDateRange(from, to);

        const format = {
            day: '%Y-%m-%d',
            month: '%Y-%m',
            year: '%Y',
        }[groupBy];

        const report = await Invoice.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: dateRange,
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format,
                            date: '$createdAt',
                            timezone: 'Asia/Kolkata',
                        },
                    },
                    totalSales: { $sum: '$grandTotal' },
                    totalBills: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        return res.status(200).json({
            success: true,
            message: 'Sales report fetched successfully',
            data: report,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 3. PROFIT REPORT
const getProfitReport = async (req, res, next) => {
    try {
        const dateRange = getDateRange(req.query.from, req.query.to);

        const report = await Invoice.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: dateRange,
                },
            },
            { $unwind: '$items' },
            {
                $group: {
                    _id: null,
                    totalSales: { $sum: '$items.taxableAmount' },
                    totalCost: {
                        $sum: {
                            $multiply: ['$items.costPrice', '$items.quantity'],
                        },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    totalSales: 1,
                    totalCost: 1,
                    grossProfit: {
                        $subtract: ['$totalSales', '$totalCost'],
                    },
                },
            },
        ]);

        return res.status(200).json({
            success: true,
            message: 'Profit report fetched successfully',
            data: report[0] || {
                totalSales: 0,
                totalCost: 0,
                grossProfit: 0,
            },
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 4. TOP PRODUCTS REPORT
const getTopProducts = async (req, res, next) => {
    try {
        const dateRange = getDateRange(req.query.from, req.query.to);

        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 10),
        );

        const report = await Invoice.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: dateRange,
                },
            },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.product',
                    productName: { $first: '$items.name' },
                    totalQuantity: { $sum: '$items.quantity' },
                    totalSales: { $sum: '$items.lineTotal' },
                },
            },
            { $sort: { totalQuantity: -1 } },
            { $limit: limit },
        ]);

        return res.status(200).json({
            success: true,
            message: 'Top products report fetched successfully',
            data: report,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 5. CUSTOMER DUES REPORT
const getDuesReport = async (req, res, next) => {
    try {
        const customers = await Customer.find({
            isActive: true,
            dueAmount: { $gt: 0 },
        })
            .select('name phone totalSpent dueAmount')
            .sort({ dueAmount: -1 });

        const totalDue = customers.reduce(
            (total, customer) => total + customer.dueAmount,
            0,
        );

        return res.status(200).json({
            success: true,
            message: 'Customer dues report fetched successfully',
            data: {
                customers,
                totalDue: Math.round((totalDue + Number.EPSILON) * 100) / 100,
            },
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

// 6. GST REPORT
const getGSTReport = async (req, res, next) => {
    try {
        const { month } = req.query;

        if (!month || !/^\d{4}-\d{2}$/.test(month)) {
            return res.status(400).json({
                success: false,
                message: 'Month is required in YYYY-MM format',
                data: null,
                meta: null,
            });
        }

        const [year, monthNumber] = month.split('-').map(Number);

        if (monthNumber < 1 || monthNumber > 12) {
            return res.status(400).json({
                success: false,
                message: 'Invalid month',
                data: null,
                meta: null,
            });
        }

        const startDate = new Date(year, monthNumber - 1, 1);
        const endDate = new Date(year, monthNumber, 1);

        const report = await Invoice.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate,
                    },
                },
            },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.gstRate',
                    taxableAmount: { $sum: '$items.taxableAmount' },
                    gstAmount: { $sum: '$items.gstAmount' },
                },
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id: 0,
                    gstRate: '$_id',
                    taxableAmount: 1,
                    gstAmount: 1,
                },
            },
        ]);

        return res.status(200).json({
            success: true,
            message: 'GST report fetched successfully',
            data: report,
            meta: null,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboard,
    getSalesReport,
    getProfitReport,
    getTopProducts,
    getDuesReport,
    getGSTReport,
};

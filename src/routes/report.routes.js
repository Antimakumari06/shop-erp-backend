const express = require('express');

const {
    getDashboard,
    getSalesReport,
    getProfitReport,
    getTopProducts,
    getDuesReport,
    getGSTReport,
} = require('../controllers/reportController');

const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');

const router = express.Router();

// All report routes require login
router.use(authMiddleware);

// Dashboard - Admin and Manager
router.get('/dashboard', authorizeRoles('admin', 'manager'), getDashboard);

// Sales report - Admin and Manager
router.get('/sales', authorizeRoles('admin', 'manager'), getSalesReport);

// Profit report - Admin only
router.get('/profit', authorizeRoles('admin'), getProfitReport);

// Top products - Admin and Manager
router.get('/top-products', authorizeRoles('admin', 'manager'), getTopProducts);

// Customer dues - Admin and Manager
router.get('/dues', authorizeRoles('admin', 'manager'), getDuesReport);

// GST report - Admin only
router.get('/gst', authorizeRoles('admin'), getGSTReport);

module.exports = router;

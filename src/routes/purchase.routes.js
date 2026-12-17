const express = require('express');

const {
    createPurchase,
    getPurchases,
} = require('../controllers/purchaseController');

const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');

const router = express.Router();

// All purchase routes require login
router.use(authMiddleware);

// Create purchase - Admin and Manager
router.post('/', authorizeRoles('admin', 'manager'), createPurchase);

// Get purchase history - Admin and Manager
router.get('/', authorizeRoles('admin', 'manager'), getPurchases);

module.exports = router;

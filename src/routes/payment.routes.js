const express = require('express');

const {
    createPayment,
    getPayments,
} = require('../controllers/paymentController');

const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');

const router = express.Router();

// All payment routes require login
router.use(authMiddleware);

// Collect payment - All logged-in users
router.post('/', createPayment);

// Get payment history - Admin and Manager
router.get('/', authorizeRoles('admin', 'manager'), getPayments);

module.exports = router;

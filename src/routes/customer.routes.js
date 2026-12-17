const express = require('express');

const {
    createCustomer,
    getCustomers,
    getCustomerById,
    updateCustomer,
    getCustomerInvoices,
} = require('../controllers/customerController');

const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// All customer routes require login
router.use(authMiddleware);

// Create customer - All logged-in users
router.post('/', createCustomer);

// Get all customers - All logged-in users
router.get('/', getCustomers);

// Get customer by ID - All logged-in users
router.get('/:id', getCustomerById);

router.get('/:id/invoices', getCustomerInvoices);

// Update customer - Manager and Admin
router.patch(
    '/:id',
    require('../middlewares/roleMiddleware')('admin', 'manager'),
    updateCustomer,
);

module.exports = router;

const express = require('express');

const {
    createInvoice,
    getInvoices,
    getInvoiceById,
    cancelInvoice,
    returnInvoice,
} = require('../controllers/invoiceController');

const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');
const validateInvoice = require('../validators/invoiceValidator');

const router = express.Router();

router.use(authMiddleware);

// Invoice Validation Middleware
const invoiceValidationMiddleware = (req, res, next) => {
    const { error, value } = validateInvoice(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Invoice validation failed',
            errors: error.details.map((detail) => detail.message),
        });
    }

    req.body = value;
    next();
};

// Create invoice - All logged-in users
router.post('/', invoiceValidationMiddleware, createInvoice);

// Get all invoices - All logged-in users
router.get('/', getInvoices);

// Get invoice by ID - All logged-in users
router.get('/:id', getInvoiceById);

// Cancel invoice - Manager and Admin
router.post('/:id/cancel', authorizeRoles('admin', 'manager'), cancelInvoice);

// Return invoice - Manager and Admin
router.post('/:id/return', authorizeRoles('admin', 'manager'), returnInvoice);

module.exports = router;

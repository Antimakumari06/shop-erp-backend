const express = require('express');
const router = express.Router();

const {
    createSupplier,
    getSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier,
} = require('../controllers/supplierController');

const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');

router.use(authMiddleware);

// Admin and Manager can create suppliers
router.post('/', authorizeRoles('admin', 'manager'), createSupplier);

// Admin and Manager can view suppliers
router.get('/', authorizeRoles('admin', 'manager'), getSuppliers);

// Admin and Manager can view single supplier
router.get('/:id', authorizeRoles('admin', 'manager'), getSupplierById);

// Admin and Manager can update suppliers
router.patch('/:id', authorizeRoles('admin', 'manager'), updateSupplier);

// Only Admin can delete suppliers
router.delete('/:id', authorizeRoles('admin'), deleteSupplier);

module.exports = router;

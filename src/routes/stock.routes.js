const express = require('express');
const router = express.Router();

const {
    adjustStock,
    getStockMovements,
    getLowStockProducts,
} = require('../controllers/stockController');

const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');

// All stock routes require login
router.use(authMiddleware);

// Manual stock adjustment - Manager and Admin
router.post('/adjust', authorizeRoles('admin', 'manager'), adjustStock);

// Stock movement history - Manager and Admin
router.get('/movements', authorizeRoles('admin', 'manager'), getStockMovements);

// Low stock products - Manager and Admin
router.get('/low', authorizeRoles('admin', 'manager'), getLowStockProducts);

module.exports = router;

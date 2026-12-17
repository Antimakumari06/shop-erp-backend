const express = require('express');
const router = express.Router();

const {
    createProduct,
    getProducts,
    getProductById,
    getProductByBarcode,
    updateProduct,
    deleteProduct,
} = require('../controllers/productController');

const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');

const {
    validateCreateProduct,
    validateUpdateProduct,
    validateProductQuery,
} = require('../validators/productValidator');

router.use(authMiddleware);

// Create product validation
const createProductValidation = (req, res, next) => {
    const { error, value } = validateCreateProduct(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Product validation failed',
            errors: error.details.map((detail) => detail.message),
        });
    }

    req.body = value;
    next();
};

// Update product validation
const updateProductValidation = (req, res, next) => {
    const { error, value } = validateUpdateProduct(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Product validation failed',
            errors: error.details.map((detail) => detail.message),
        });
    }

    req.body = value;
    next();
};

// Product query validation
const productQueryValidation = (req, res, next) => {
    const { error, value } = validateProductQuery(req.query);

    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Product query validation failed',
            errors: error.details.map((detail) => detail.message),
        });
    }

    req.query = value;
    next();
};

// Add product - Manager and Admin
router.post(
    '/',
    authorizeRoles('admin', 'manager'),
    createProductValidation,
    createProduct,
);

// Get all products - All logged-in users
router.get('/', productQueryValidation, getProducts);

// Barcode route - Keep before /:id
router.get('/barcode/:code', getProductByBarcode);

// Get single product - All logged-in users
router.get('/:id', getProductById);

// Update product - Manager and Admin
router.patch(
    '/:id',
    authorizeRoles('admin', 'manager'),
    updateProductValidation,
    updateProduct,
);

// Delete product - Admin only
router.delete('/:id', authorizeRoles('admin'), deleteProduct);

module.exports = router;

const express = require('express');
const authMiddleware = require('./middlewares/authMiddleware');
const errorHandler = require('./middlewares/errorHandler');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const stockRoutes = require('./routes/stock.routes');
const supplierRoutes = require('./routes/supplier.routes');
const purchaseRoutes = require('./routes/purchase.routes');
const customerRoutes = require('./routes/customer.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const paymentRoutes = require('./routes/payment.routes');
const reportRoutes = require('./routes/report.routes');

const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./docs/swagger');

const app = express();

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.',
    },
});

// Middlewares
app.use(helmet());
app.use('/api/v1', limiter);
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Home API
app.get('/', (req, res) => {
    res.send('Shop ERP Backend is running!');
});

// Health Check API
app.get('/api/v1/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
    });
});

// Protected Test API
app.get('/api/v1/protected', authMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        message: 'You have accessed a protected route',
        user: req.user,
    });
});

// Auth Routes
app.use('/api/v1/auth', authRoutes);

// Product Routes
app.use('/api/v1/products', productRoutes);

// Stock Routes
app.use('/api/v1/stock', stockRoutes);

// Supplier Routes
app.use('/api/v1/suppliers', supplierRoutes);

// Purchase Routes
app.use('/api/v1/purchases', purchaseRoutes);

// Customer Routes
app.use('/api/v1/customers', customerRoutes);

// Invoice Routes
app.use('/api/v1/invoices', invoiceRoutes);

// Payment Routes
app.use('/api/v1/payments', paymentRoutes);

// Report Routes
app.use('/api/v1/reports', reportRoutes);

// Error testing API
app.get('/error-test', (req, res, next) => {
    const error = new Error('This is a test error');
    error.statusCode = 400;
    next(error);
});

// Error handler should be last
app.use(errorHandler);

module.exports = app;

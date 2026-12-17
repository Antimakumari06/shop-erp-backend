const express = require('express');
const rateLimit = require('express-rate-limit');

// Import controllers
const { registerUser, loginUser } = require('../controllers/authController');

const router = express.Router();

// Login Rate Limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Please try again after 15 minutes.',
    },
});

// Register API
router.post('/register', registerUser);

// Login API
router.post('/login', loginLimiter, loginUser);

module.exports = router;

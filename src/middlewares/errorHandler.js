const logger = require('../utils/logger');

const errorHandler = (err, req, res, _next) => {
    logger.error(err.stack || err.message);

    // Duplicate value error (MongoDB)
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    if (err.code === 11000) {
        statusCode = 409;
        message = 'Duplicate value already exists';
    }

    res.status(statusCode).json({
        success: false,
        message,
    });
};

module.exports = errorHandler;

const swaggerDocument = {
    openapi: '3.0.0',

    info: {
        title: 'Shop ERP Backend API',
        version: '1.0.0',
        description: 'API documentation for Shop ERP Backend',
    },

    servers: [
        {
            url: 'http://localhost:5000',
            description: 'Local Development Server',
        },
    ],

    paths: {
        // ================= AUTH APIs =================

        '/api/v1/auth/register': {
            post: {
                tags: ['Authentication'],
                summary: 'Register a new user',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['name', 'email', 'password'],
                                properties: {
                                    name: {
                                        type: 'string',
                                        example: 'Test User',
                                    },
                                    email: {
                                        type: 'string',
                                        example: 'testuser@gmail.com',
                                    },
                                    password: {
                                        type: 'string',
                                        example: '123456',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: { description: 'User registered successfully' },
                    400: { description: 'Invalid input' },
                },
            },
        },

        '/api/v1/auth/login': {
            post: {
                tags: ['Authentication'],
                summary: 'Login user',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password'],
                                properties: {
                                    email: {
                                        type: 'string',
                                        example: 'testuser@gmail.com',
                                    },
                                    password: {
                                        type: 'string',
                                        example: '123456',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: 'Login successful' },
                    401: { description: 'Invalid credentials' },
                },
            },
        },

        // ================= PRODUCT APIs =================

        '/api/v1/products': {
            get: {
                tags: ['Products'],
                summary: 'Get all products',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: 'Products fetched successfully' },
                    401: { description: 'Unauthorized' },
                },
            },

            post: {
                tags: ['Products'],
                summary: 'Create a product (Admin/Manager)',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    name: { type: 'string', example: 'Laptop' },
                                    sku: { type: 'string', example: 'LAP001' },
                                    price: { type: 'number', example: 50000 },
                                    stock: { type: 'number', example: 10 },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: { description: 'Product created' },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden' },
                },
            },
        },

        '/api/v1/products/barcode/{code}': {
            get: {
                tags: ['Products'],
                summary: 'Get product by barcode',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'code',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: { description: 'Product found' },
                    404: { description: 'Product not found' },
                },
            },
        },

        '/api/v1/products/{id}': {
            get: {
                tags: ['Products'],
                summary: 'Get product by ID',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: { description: 'Product found' },
                    404: { description: 'Product not found' },
                },
            },

            patch: {
                tags: ['Products'],
                summary: 'Update product (Admin/Manager)',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: { description: 'Product updated' },
                    403: { description: 'Forbidden' },
                },
            },

            delete: {
                tags: ['Products'],
                summary: 'Delete product (Admin only)',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: { description: 'Product deleted' },
                    403: { description: 'Forbidden' },
                },
            },
        },

        // ================= STOCK APIs =================

        '/api/v1/stock/adjust': {
            post: {
                tags: ['Stock'],
                summary: 'Manual stock adjustment (Admin/Manager)',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                additionalProperties: true,
                            },
                        },
                    },
                },
                responses: {
                    200: { description: 'Stock adjusted successfully' },
                    400: { description: 'Invalid stock adjustment' },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden' },
                },
            },
        },

        '/api/v1/stock/movements': {
            get: {
                tags: ['Stock'],
                summary: 'Get stock movement history (Admin/Manager)',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: {
                        description: 'Stock movements fetched successfully',
                    },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden' },
                },
            },
        },

        '/api/v1/stock/low': {
            get: {
                tags: ['Stock'],
                summary: 'Get low stock products (Admin/Manager)',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: {
                        description: 'Low stock products fetched successfully',
                    },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden' },
                },
            },
        },

        // ================= SUPPLIER APIs =================

        '/api/v1/suppliers': {
            get: {
                tags: ['Suppliers'],
                summary: 'Get all active suppliers',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: 'Suppliers fetched successfully' },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden' },
                },
            },

            post: {
                tags: ['Suppliers'],
                summary: 'Create a supplier',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['name', 'phone'],
                                properties: {
                                    name: {
                                        type: 'string',
                                        example: 'ABC Traders',
                                    },
                                    phone: {
                                        type: 'string',
                                        example: '9876543210',
                                    },
                                    email: {
                                        type: 'string',
                                        example: 'abc@gmail.com',
                                    },
                                    address: {
                                        type: 'string',
                                        example: 'Delhi, India',
                                    },
                                    gstin: {
                                        type: 'string',
                                        example: '07ABCDE1234F1Z5',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: { description: 'Supplier created successfully' },
                    400: { description: 'Name and phone are required' },
                    409: { description: 'Supplier phone already exists' },
                },
            },
        },

        '/api/v1/suppliers/{id}': {
            get: {
                tags: ['Suppliers'],
                summary: 'Get supplier by ID',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: { description: 'Supplier fetched successfully' },
                    404: { description: 'Supplier not found' },
                },
            },

            patch: {
                tags: ['Suppliers'],
                summary: 'Update supplier',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    name: {
                                        type: 'string',
                                        example: 'ABC Traders Updated',
                                    },
                                    phone: {
                                        type: 'string',
                                        example: '9876543211',
                                    },
                                    email: {
                                        type: 'string',
                                        example: 'new@gmail.com',
                                    },
                                    address: {
                                        type: 'string',
                                        example: 'Mumbai, India',
                                    },
                                    gstin: {
                                        type: 'string',
                                        example: '07ABCDE1234F1Z5',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: 'Supplier updated successfully' },
                    404: { description: 'Supplier not found' },
                },
            },

            delete: {
                tags: ['Suppliers'],
                summary: 'Deactivate supplier (soft delete)',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: { description: 'Supplier deactivated successfully' },
                    404: { description: 'Supplier not found' },
                },
            },
        },

        // ================= PURCHASE APIs =================

        '/api/v1/purchases': {
            get: {
                tags: ['Purchases'],
                summary: 'Get purchase history (Admin/Manager)',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'page',
                        in: 'query',
                        required: false,
                        schema: {
                            type: 'integer',
                            example: 1,
                        },
                    },
                    {
                        name: 'limit',
                        in: 'query',
                        required: false,
                        schema: {
                            type: 'integer',
                            example: 20,
                        },
                    },
                ],
                responses: {
                    200: {
                        description: 'Purchases fetched successfully',
                    },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden' },
                },
            },

            post: {
                tags: ['Purchases'],
                summary: 'Create a purchase (Admin/Manager)',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['supplierId', 'items'],
                                properties: {
                                    supplierId: {
                                        type: 'string',
                                        example: '65f123456789abcdef123456',
                                    },
                                    items: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            required: ['productId', 'quantity'],
                                            properties: {
                                                productId: {
                                                    type: 'string',
                                                    example:
                                                        '65f123456789abcdef123457',
                                                },
                                                quantity: {
                                                    type: 'integer',
                                                    example: 10,
                                                },
                                                costPrice: {
                                                    type: 'number',
                                                    example: 500,
                                                },
                                            },
                                        },
                                    },
                                    amountPaid: {
                                        type: 'number',
                                        example: 2000,
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: {
                        description: 'Purchase created successfully',
                    },
                    400: {
                        description: 'Invalid purchase details',
                    },
                    404: {
                        description: 'Supplier or product not found',
                    },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden' },
                },
            },
        },

        // ================= CUSTOMER APIs =================

        '/api/v1/customers': {
            get: {
                tags: ['Customers'],
                summary: 'Get all active customers with search and pagination',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'search',
                        in: 'query',
                        required: false,
                        schema: {
                            type: 'string',
                            example: 'Rahul',
                        },
                    },
                    {
                        name: 'page',
                        in: 'query',
                        required: false,
                        schema: {
                            type: 'integer',
                            example: 1,
                        },
                    },
                    {
                        name: 'limit',
                        in: 'query',
                        required: false,
                        schema: {
                            type: 'integer',
                            example: 20,
                        },
                    },
                ],
                responses: {
                    200: {
                        description: 'Customers fetched successfully',
                    },
                    401: { description: 'Unauthorized' },
                },
            },

            post: {
                tags: ['Customers'],
                summary: 'Create a new customer',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['name', 'phone'],
                                properties: {
                                    name: {
                                        type: 'string',
                                        example: 'Rahul Kumar',
                                    },
                                    phone: {
                                        type: 'string',
                                        example: '9876543210',
                                    },
                                    email: {
                                        type: 'string',
                                        example: 'rahul@gmail.com',
                                    },
                                    address: {
                                        type: 'string',
                                        example: 'Faridabad, Haryana, India',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: {
                        description: 'Customer created successfully',
                    },
                    400: {
                        description: 'Customer name and phone are required',
                    },
                    409: {
                        description: 'Customer with this phone already exists',
                    },
                    401: { description: 'Unauthorized' },
                },
            },
        },

        '/api/v1/customers/{id}': {
            get: {
                tags: ['Customers'],
                summary: 'Get customer details with total spent and total due',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string',
                            example: '6b1ccfb5bbeae309e710c139',
                        },
                    },
                ],
                responses: {
                    200: {
                        description:
                            'Customer details fetched successfully, including totalSpent and totalDue',
                    },
                    400: { description: 'Invalid customer ID' },
                    401: { description: 'Unauthorized' },
                    404: { description: 'Customer not found' },
                },
            },

            patch: {
                tags: ['Customers'],
                summary: 'Update customer details (Admin/Manager)',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string',
                            example: '6b1ccfb5bbeae309e710c139',
                        },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    name: {
                                        type: 'string',
                                        example: 'Rahul Kumar Updated',
                                    },
                                    phone: {
                                        type: 'string',
                                        example: '9876543211',
                                    },
                                    email: {
                                        type: 'string',
                                        example: 'rahulnew@gmail.com',
                                    },
                                    address: {
                                        type: 'string',
                                        example: 'Delhi, India',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: {
                        description: 'Customer updated successfully',
                    },
                    400: {
                        description: 'Invalid ID or no valid fields provided',
                    },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden - Admin or Manager only' },
                    404: { description: 'Active customer not found' },
                },
            },
        },

        '/api/v1/customers/{id}/invoices': {
            get: {
                tags: ['Customers'],
                summary: 'Get customer invoice history',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string',
                            example: '6b1ccfb5bbeae309e710c139',
                        },
                    },
                    {
                        name: 'page',
                        in: 'query',
                        required: false,
                        schema: {
                            type: 'integer',
                            example: 1,
                        },
                    },
                    {
                        name: 'limit',
                        in: 'query',
                        required: false,
                        schema: {
                            type: 'integer',
                            example: 10,
                        },
                    },
                ],
                responses: {
                    200: {
                        description: 'Customer invoices fetched successfully',
                    },
                    400: { description: 'Invalid customer ID' },
                    401: { description: 'Unauthorized' },
                    404: { description: 'Customer not found' },
                },
            },
        },

        // ================= INVOICE APIs =================

        '/api/v1/invoices': {
            get: {
                summary: 'Get all invoices',
                tags: ['Invoices'],
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'query',
                        name: 'page',
                        schema: { type: 'integer', example: 1 },
                    },
                    {
                        in: 'query',
                        name: 'limit',
                        schema: { type: 'integer', example: 20 },
                    },
                    {
                        in: 'query',
                        name: 'from',
                        schema: { type: 'string', format: 'date' },
                        description: 'Filter invoices from date',
                    },
                    {
                        in: 'query',
                        name: 'to',
                        schema: { type: 'string', format: 'date' },
                        description: 'Filter invoices up to date',
                    },
                    {
                        in: 'query',
                        name: 'customer',
                        schema: { type: 'string' },
                        description: 'Filter by customer ID',
                    },
                    {
                        in: 'query',
                        name: 'status',
                        schema: { type: 'string' },
                        description: 'Filter by invoice status',
                    },
                ],
                responses: {
                    200: { description: 'Invoices fetched successfully' },
                    401: { description: 'Unauthorized' },
                },
            },

            post: {
                summary: 'Create a new invoice',
                tags: ['Invoices'],
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['items'],
                                properties: {
                                    customerId: {
                                        type: 'string',
                                        example: '6b1ccfb5bbeae309e710c139',
                                    },
                                    items: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            required: ['productId', 'quantity'],
                                            properties: {
                                                productId: {
                                                    type: 'string',
                                                    example:
                                                        '6b1c33da883824f7d870581b',
                                                },
                                                quantity: {
                                                    type: 'integer',
                                                    example: 1,
                                                },
                                                discount: {
                                                    type: 'number',
                                                    example: 0,
                                                },
                                            },
                                        },
                                    },
                                    amountPaid: {
                                        type: 'number',
                                        example: 500,
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: { description: 'Invoice created successfully' },
                    400: { description: 'Invalid data or insufficient stock' },
                    404: { description: 'Customer or product not found' },
                    401: { description: 'Unauthorized' },
                },
            },
        },

        '/api/v1/invoices/{id}': {
            get: {
                summary: 'Get invoice by ID',
                tags: ['Invoices'],
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'path',
                        name: 'id',
                        required: true,
                        schema: { type: 'string' },
                        description: 'Invoice ID',
                    },
                ],
                responses: {
                    200: { description: 'Invoice fetched successfully' },
                    400: { description: 'Invalid invoice ID' },
                    404: { description: 'Invoice not found' },
                },
            },
        },

        '/api/v1/invoices/{id}/cancel': {
            post: {
                summary: 'Cancel an invoice',
                tags: ['Invoices'],
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'path',
                        name: 'id',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: { description: 'Invoice cancelled successfully' },
                    400: {
                        description:
                            'Invoice cannot be cancelled or payment received',
                    },
                    404: {
                        description: 'Invoice not found or already cancelled',
                    },
                    403: { description: 'Forbidden - Admin or Manager only' },
                },
            },
        },

        '/api/v1/invoices/{id}/return': {
            post: {
                summary: 'Return products from an invoice',
                tags: ['Invoices'],
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'path',
                        name: 'id',
                        required: true,
                        schema: { type: 'string' },
                        description: 'Invoice ID',
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['items'],
                                properties: {
                                    items: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            required: ['productId', 'quantity'],
                                            properties: {
                                                productId: {
                                                    type: 'string',
                                                    example:
                                                        '6b1c33da883824f7d870581b',
                                                },
                                                quantity: {
                                                    type: 'integer',
                                                    example: 1,
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: {
                        description: 'Product return processed successfully',
                    },
                    400: { description: 'Invalid return data or quantity' },
                    404: { description: 'Invoice or product not found' },
                    403: { description: 'Forbidden - Admin or Manager only' },
                },
            },
        },

        // =========================
        // PAYMENT APIs
        // =========================

        '/api/v1/payments': {
            post: {
                tags: ['Payments'],
                summary: 'Collect payment',
                description:
                    'Collect payment against a completed invoice. All logged-in users can collect payment.',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: [
                                    'invoiceId',
                                    'amount',
                                    'paymentMode',
                                ],
                                properties: {
                                    invoiceId: {
                                        type: 'string',
                                        example: '6b21675db2ca60f23c5a078a',
                                    },
                                    amount: {
                                        type: 'number',
                                        example: 200,
                                    },
                                    paymentMode: {
                                        type: 'string',
                                        enum: ['cash', 'upi', 'card'],
                                        example: 'cash',
                                    },
                                    note: {
                                        type: 'string',
                                        example: 'Cash payment received',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: {
                        description: 'Payment collected successfully',
                    },
                    400: {
                        description:
                            'Invalid payment data or amount exceeds balance',
                    },
                    404: {
                        description: 'Invoice not found',
                    },
                    401: {
                        description: 'Unauthorized',
                    },
                },
            },

            get: {
                tags: ['Payments'],
                summary: 'Get payment history',
                description:
                    'Get payment history with pagination and optional customer filter. Admin and Manager only.',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'query',
                        name: 'customer',
                        schema: {
                            type: 'string',
                        },
                        description: 'Filter payments by customer ID',
                    },
                    {
                        in: 'query',
                        name: 'page',
                        schema: {
                            type: 'integer',
                            default: 1,
                        },
                        description: 'Page number',
                    },
                    {
                        in: 'query',
                        name: 'limit',
                        schema: {
                            type: 'integer',
                            default: 20,
                            maximum: 100,
                        },
                        description: 'Number of records per page',
                    },
                ],
                responses: {
                    200: {
                        description: 'Payments fetched successfully',
                    },
                    400: {
                        description: 'Invalid customer ID',
                    },
                    401: {
                        description: 'Unauthorized',
                    },
                    403: {
                        description: 'Forbidden - Admin or Manager only',
                    },
                },
            },
        },

        // =========================
        // REPORT APIs
        // =========================

        '/api/v1/reports/dashboard': {
            get: {
                tags: ['Reports'],
                summary: 'Get dashboard report',
                description:
                    'Get today sales, bill count and low stock count. Admin and Manager only.',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: {
                        description: 'Dashboard report fetched successfully',
                    },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden - Admin or Manager only' },
                },
            },
        },

        '/api/v1/reports/sales': {
            get: {
                tags: ['Reports'],
                summary: 'Get sales report',
                description: 'Get sales report grouped by day, month or year.',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'query',
                        name: 'from',
                        schema: { type: 'string', format: 'date' },
                        description: 'Start date (YYYY-MM-DD)',
                    },
                    {
                        in: 'query',
                        name: 'to',
                        schema: { type: 'string', format: 'date' },
                        description: 'End date (YYYY-MM-DD)',
                    },
                    {
                        in: 'query',
                        name: 'groupBy',
                        schema: {
                            type: 'string',
                            enum: ['day', 'month', 'year'],
                            default: 'day',
                        },
                        description: 'Group sales by day, month or year',
                    },
                ],
                responses: {
                    200: { description: 'Sales report fetched successfully' },
                    400: { description: 'Invalid date or groupBy value' },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden - Admin or Manager only' },
                },
            },
        },

        '/api/v1/reports/profit': {
            get: {
                tags: ['Reports'],
                summary: 'Get profit report',
                description:
                    'Get total sales, total cost and gross profit. Admin only.',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'query',
                        name: 'from',
                        schema: { type: 'string', format: 'date' },
                        description: 'Start date (YYYY-MM-DD)',
                    },
                    {
                        in: 'query',
                        name: 'to',
                        schema: { type: 'string', format: 'date' },
                        description: 'End date (YYYY-MM-DD)',
                    },
                ],
                responses: {
                    200: { description: 'Profit report fetched successfully' },
                    400: { description: 'Invalid date range' },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden - Admin only' },
                },
            },
        },

        '/api/v1/reports/top-products': {
            get: {
                tags: ['Reports'],
                summary: 'Get top products report',
                description:
                    'Get best-selling products based on quantity sold.',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'query',
                        name: 'from',
                        schema: { type: 'string', format: 'date' },
                        description: 'Start date (YYYY-MM-DD)',
                    },
                    {
                        in: 'query',
                        name: 'to',
                        schema: { type: 'string', format: 'date' },
                        description: 'End date (YYYY-MM-DD)',
                    },
                    {
                        in: 'query',
                        name: 'limit',
                        schema: {
                            type: 'integer',
                            default: 10,
                            minimum: 1,
                            maximum: 100,
                        },
                        description: 'Maximum number of products',
                    },
                ],
                responses: {
                    200: {
                        description: 'Top products report fetched successfully',
                    },
                    400: { description: 'Invalid date range' },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden - Admin or Manager only' },
                },
            },
        },

        '/api/v1/reports/dues': {
            get: {
                tags: ['Reports'],
                summary: 'Get customer dues report',
                description:
                    'Get customers with pending dues and total due amount.',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: {
                        description:
                            'Customer dues report fetched successfully',
                    },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden - Admin or Manager only' },
                },
            },
        },

        '/api/v1/reports/gst': {
            get: {
                tags: ['Reports'],
                summary: 'Get GST report',
                description:
                    'Get GST summary grouped by GST rate for a selected month. Admin only.',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        in: 'query',
                        name: 'month',
                        required: true,
                        schema: {
                            type: 'string',
                            pattern: '^\\d{4}-\\d{2}$',
                            example: '2026-12',
                        },
                        description: 'Month in YYYY-MM format',
                    },
                ],
                responses: {
                    200: { description: 'GST report fetched successfully' },
                    400: { description: 'Month is required or invalid' },
                    401: { description: 'Unauthorized' },
                    403: { description: 'Forbidden - Admin only' },
                },
            },
        },
    },

    // ================= JWT AUTHENTICATION =================

    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            },
        },
    },
};

module.exports = swaggerDocument;

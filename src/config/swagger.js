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
            description: 'Local development server',
        },
    ],

    paths: {
        '/api/v1/auth/register': {
            post: {
                summary: 'Register a new user',
                description: 'Create a new user account',
                tags: ['Authentication'],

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
                    201: {
                        description: 'User registered successfully',
                    },
                    400: {
                        description: 'Missing fields or user already exists',
                    },
                },
            },
        },

        '/api/v1/auth/login': {
            post: {
                summary: 'Login user',
                description: 'Login and receive JWT token',
                tags: ['Authentication'],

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
                    200: {
                        description: 'Login successful. JWT token returned',
                    },
                    400: {
                        description: 'Missing email or password',
                    },
                    401: {
                        description: 'Invalid email or password',
                    },
                },
            },
        },
    },
};

module.exports = swaggerDocument;

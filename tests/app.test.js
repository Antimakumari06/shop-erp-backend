const request = require('supertest');
const app = require('../src/app');

describe('Shop ERP API Tests', () => {
    test('Home API should return success message', async () => {
        const response = await request(app).get('/');

        expect(response.statusCode).toBe(200);
        expect(response.text).toBe('Shop ERP Backend is running!');
    });

    test('Protected API should reject request without token', async () => {
        const response = await request(app).get('/api/v1/protected');

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            'Access denied. No token provided'
        );
    });
});
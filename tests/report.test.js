const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');

describe('Report API Role Authorization Tests', () => {
    test('Cashier should not access dashboard report', async () => {
        const user = await User.create({
            name: 'Cashier Test',
            email: 'cashier@example.com',
            password: 'test123456',
            role: 'cashier',
        });

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' },
        );

        const response = await request(app)
            .get('/api/v1/reports/dashboard')
            .set('Authorization', `Bearer ${token}`);

        expect(response.statusCode).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            'You are not authorized to perform this action',
        );
    });
});

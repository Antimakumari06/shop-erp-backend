const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');

const User = require('../src/models/User');
const Customer = require('../src/models/Customer');

// TEST 7: Duplicate Customer Phone
// Purpose: Same phone number se dobara customer create nahi hona chahiye.

describe('Customer API Tests', () => {
    test('Should reject duplicate phone with 409 Conflict', async () => {
        // Step 1: Create cashier user
        const user = await User.create({
            name: 'Customer Test Cashier',
            email: 'customer-test-cashier@example.com',
            password: 'password123',
            role: 'cashier',
        });

        // Step 2: Generate JWT token
        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role,
            },
            process.env.JWT_SECRET,
        );

        // Step 3: Create first customer
        await Customer.create({
            name: 'Rahul Sharma',
            phone: '9876543210',
        });

        // Step 4: Try creating another customer with same phone
        const response = await request(app)
            .post('/api/v1/customers')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'Amit Sharma',
                phone: '9876543210',
            });

        // Step 5: Check API response
        expect(response.statusCode).toBe(409);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            'Customer with this phone already exists',
        );

        // Step 6: Verify only one customer exists
        const customerCount = await Customer.countDocuments({
            phone: '9876543210',
        });

        expect(customerCount).toBe(1);
    });
});

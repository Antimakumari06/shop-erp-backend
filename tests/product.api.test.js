
const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');

const User = require('../src/models/User');
const Product = require('../src/models/Product');

// TEST 6: Duplicate SKU
// Purpose: Same SKU se dobara product create nahi hona chahiye.

describe('Product API Tests', () => {
    test('Should reject duplicate SKU with 409 Conflict', async () => {

        // Step 1: Create manager user
        const user = await User.create({
            name: 'Product Test Manager',
            email: 'product-test-manager@example.com',
            password: 'password123',
            role: 'manager',
        });

        // Step 2: Generate JWT token
        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role,
            },
            process.env.JWT_SECRET
        );

        // Step 3: Create first product
        await Product.create({
            name: 'Test Laptop',
            sku: 'LAPTOP001',
            costPrice: 40000,
            sellingPrice: 50000,
        });

        // Step 4: Try creating another product with same SKU
        const response = await request(app)
            .post('/api/v1/products')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'Another Laptop',
                sku: 'LAPTOP001',
                costPrice: 45000,
                sellingPrice: 55000,
            });

        // Step 5: Check response
        expect(response.statusCode).toBe(409);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            'Duplicate value already exists'
        );

        // Step 6: Verify only one product exists
        const productCount = await Product.countDocuments({
            sku: 'LAPTOP001',
        });

        expect(productCount).toBe(1);
    });
});

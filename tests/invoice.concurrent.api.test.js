const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');

const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Invoice = require('../src/models/Invoice');

describe('Concurrent Invoice API Tests', () => {
    test('Should prevent negative stock during concurrent invoices', async () => {
        // Step 1: Create manager user
        const user = await User.create({
            name: 'Concurrent Test Manager',
            email: 'concurrent-manager@example.com',
            password: 'password123',
            role: 'manager',
        });

        // Step 2: Generate JWT token
        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role,
            },
            process.env.JWT_SECRET,
        );

        // Step 3: Create product with stock 5
        const product = await Product.create({
            name: 'Concurrent Test Laptop',
            sku: 'CONCURRENT-LAPTOP-001',
            costPrice: 40000,
            sellingPrice: 50000,
            stock: 5,
        });

        // Step 4: Prepare two invoice requests
        const invoiceData = {
            items: [
                {
                    productId: product._id.toString(),
                    quantity: 4,
                    discount: 0,
                },
            ],
            amountPaid: 0,
        };

        // Step 5: Send both requests simultaneously
        const [responseA, responseB] = await Promise.all([
            request(app)
                .post('/api/v1/invoices')
                .set('Authorization', `Bearer ${token}`)
                .send(invoiceData),

            request(app)
                .post('/api/v1/invoices')
                .set('Authorization', `Bearer ${token}`)
                .send(invoiceData),
        ]);

        // Step 6: Check that only one invoice succeeds
        const responses = [responseA, responseB];

        const successfulResponses = responses.filter(
            (response) => response.statusCode === 201,
        );

        const failedResponses = responses.filter(
            (response) => response.statusCode === 400,
        );

        expect(successfulResponses).toHaveLength(1);
        expect(failedResponses).toHaveLength(1);

        // Step 7: Verify final stock is never negative
        const updatedProduct = await Product.findById(product._id);

        expect(updatedProduct.stock).toBe(1);
        expect(updatedProduct.stock).toBeGreaterThanOrEqual(0);

        // Step 8: Verify only one invoice was created
        const invoiceCount = await Invoice.countDocuments({
            'items.product': product._id,
        });

        expect(invoiceCount).toBe(1);
    });
});

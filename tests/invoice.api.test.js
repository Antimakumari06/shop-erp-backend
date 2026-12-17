const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Invoice = require('../src/models/Invoice');
const StockMovement = require('../src/models/StockMovement');

describe('Invoice API Tests', () => {
    // TEST 1: Insufficient stock rollback
    test('Should reject insufficient stock and rollback all stock changes', async () => {
        // Create cashier user
        const user = await User.create({
            name: 'Invoice Test Cashier',
            email: 'invoice-cashier@example.com',
            password: 'test123456',
            role: 'cashier',
        });

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' },
        );

        // Create first product
        const productA = await Product.create({
            name: 'Test Product A',
            sku: 'TEST-PRODUCT-A',
            costPrice: 100,
            sellingPrice: 150,
            stock: 10,
        });

        // Create second product
        const productB = await Product.create({
            name: 'Test Product B',
            sku: 'TEST-PRODUCT-B',
            costPrice: 200,
            sellingPrice: 250,
            stock: 5,
        });

        const invoiceCountBefore = await Invoice.countDocuments();
        const movementCountBefore = await StockMovement.countDocuments();

        // Send invoice request
        const response = await request(app)
            .post('/api/v1/invoices')
            .set('Authorization', `Bearer ${token}`)
            .send({
                items: [
                    {
                        productId: productA._id.toString(),
                        quantity: 2,
                    },
                    {
                        productId: productB._id.toString(),
                        quantity: 10,
                    },
                ],
            });

        // Check response
        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);

        // Check stock rollback
        const updatedProductA = await Product.findById(productA._id);
        const updatedProductB = await Product.findById(productB._id);

        expect(updatedProductA.stock).toBe(10);
        expect(updatedProductB.stock).toBe(5);

        // Check invoice and stock movement
        expect(await Invoice.countDocuments()).toBe(invoiceCountBefore);

        expect(await StockMovement.countDocuments()).toBe(movementCountBefore);
    });

    // TEST 2: Successful invoice creation
    test('Should create invoice, reduce stock and create stock movement', async () => {
        // Create cashier user
        const user = await User.create({
            name: 'Success Invoice Cashier',
            email: 'invoice-success-cashier@example.com',
            password: 'test123456',
            role: 'cashier',
        });

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' },
        );

        // Create product
        const product = await Product.create({
            name: 'Success Product A',
            sku: 'SUCCESS-PRODUCT-A',
            costPrice: 100,
            sellingPrice: 150,
            gstRate: 0,
            stock: 10,
        });

        const invoiceCountBefore = await Invoice.countDocuments();
        const movementCountBefore = await StockMovement.countDocuments();

        // Send invoice request
        const response = await request(app)
            .post('/api/v1/invoices')
            .set('Authorization', `Bearer ${token}`)
            .send({
                items: [
                    {
                        productId: product._id.toString(),
                        quantity: 2,
                    },
                ],
            });

        // Check API response
        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);

        // Check updated stock
        const updatedProduct = await Product.findById(product._id);

        expect(updatedProduct.stock).toBe(8);

        // Check invoice saved in database
        const invoice = await Invoice.findById(response.body.data._id);

        expect(invoice).not.toBeNull();
        expect(invoice.items.length).toBe(1);
        expect(invoice.grandTotal).toBe(300);

        // Check stock movement
        const movement = await StockMovement.findOne({
            refId: invoice._id,
        });

        expect(movement).not.toBeNull();
        expect(movement.type).toBe('sale');
        expect(movement.quantity).toBe(-2);
        expect(movement.balanceAfter).toBe(8);

        // Check database counts
        expect(await Invoice.countDocuments()).toBe(invoiceCountBefore + 1);

        expect(await StockMovement.countDocuments()).toBe(
            movementCountBefore + 1,
        );
    });
});

// TEST 3: GST and Grand Total Calculation Test
test('Should calculate GST and grand total correctly', async () => {
    // Step 1: Create cashier user
    const user = await User.create({
        name: 'GST Test Cashier',
        email: 'gst-test-cashier@example.com',
        password: 'test123456',
        role: 'cashier',
    });

    // Step 2: Generate JWT token
    const token = jwt.sign(
        {
            id: user._id,
            role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' },
    );

    // Step 3: Create product with 18% GST
    const product = await Product.create({
        name: 'GST Test Product',
        sku: 'GST-TEST-PRODUCT',
        costPrice: 800,
        sellingPrice: 1000,
        gstRate: 18,
        stock: 10,
    });

    // Step 4: Create invoice
    const response = await request(app)
        .post('/api/v1/invoices')
        .set('Authorization', `Bearer ${token}`)
        .send({
            items: [
                {
                    productId: product._id.toString(),
                    quantity: 2,
                },
            ],
        });

    // Step 5: Check API response
    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);

    // Step 6: Find invoice in database
    const invoice = await Invoice.findById(response.body.data._id);

    // Step 7: Check calculations
    expect(invoice.subtotal).toBe(2000);
    expect(invoice.totalGST).toBe(360);
    expect(invoice.grandTotal).toBe(2360);
});

// TEST 4: Cancel invoice and restore stock
test('Should cancel invoice and restore product stock', async () => {
    // Step 1: Create manager user
    const manager = await User.create({
        name: 'Invoice Manager',
        email: 'invoice-manager@example.com',
        password: 'password123',
        role: 'manager',
    });

    // Step 2: Generate manager authentication token
    const token = jwt.sign(
        { id: manager._id.toString(), role: manager.role },
        process.env.JWT_SECRET,
    );

    // Step 3: Create product with 10 stock
    const product = await Product.create({
        name: 'Cancel Test Product',
        sku: 'CANCEL-TEST-PRODUCT',
        costPrice: 50,
        sellingPrice: 100,
        gstRate: 0,
        stock: 10,
    });

    // Step 4: Create invoice by selling 2 products
    const invoiceResponse = await request(app)
        .post('/api/v1/invoices')
        .set('Authorization', `Bearer ${token}`)
        .send({
            items: [
                {
                    productId: product._id.toString(),
                    quantity: 2,
                },
            ],
        });

    // Step 5: Check invoice creation
    expect(invoiceResponse.statusCode).toBe(201);

    const invoiceId = invoiceResponse.body.data._id;

    // Step 6: Check stock after sale (10 - 2 = 8)
    let updatedProduct = await Product.findById(product._id);
    expect(updatedProduct.stock).toBe(8);

    // Step 7: Cancel the invoice
    const cancelResponse = await request(app)
        .post(`/api/v1/invoices/${invoiceId}/cancel`)
        .set('Authorization', `Bearer ${token}`);

    // Step 8: Check cancellation response
    expect(cancelResponse.statusCode).toBe(200);
    expect(cancelResponse.body.success).toBe(true);

    // Step 9: Check restored stock (8 + 2 = 10)
    updatedProduct = await Product.findById(product._id);
    expect(updatedProduct.stock).toBe(10);

    // Step 10: Check invoice status
    const cancelledInvoice = await Invoice.findById(invoiceId);
    expect(cancelledInvoice.status).toBe('cancelled');

    // Step 11: Check return stock movement
    const returnMovement = await StockMovement.findOne({
        product: product._id,
        refId: invoiceId,
        type: 'return',
    });

    expect(returnMovement).not.toBeNull();
    expect(returnMovement.quantity).toBe(2);
    expect(returnMovement.balanceAfter).toBe(10);
});

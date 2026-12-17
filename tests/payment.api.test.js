const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');

const User = require('../src/models/User');
const Invoice = require('../src/models/Invoice');
const Payment = require('../src/models/Payment');
const Customer = require('../src/models/Customer');

describe('Payment API Tests', () => {
    // TEST 1: Reject payment greater than remaining due
    test('Should reject payment greater than remaining due', async () => {
        const user = await User.create({
            name: 'Payment Test Cashier',
            email: 'payment-api-cashier@example.com',
            password: 'password123',
            role: 'cashier',
        });

        const token = jwt.sign(
            { id: user._id.toString(), role: user.role },
            process.env.JWT_SECRET,
        );

        const invoice = await Invoice.create({
            invoiceNumber: 'INV-OVERPAY-001',
            items: [
                {
                    product: '507f1f77bcf86cd799439011',
                    name: 'Test Laptop',
                    quantity: 1,
                    unitPrice: 1000,
                    costPrice: 500,
                    gstRate: 0,
                    taxableAmount: 1000,
                    gstAmount: 0,
                    lineTotal: 1000,
                },
            ],
            subtotal: 1000,
            totalDiscount: 0,
            totalGST: 0,
            grandTotal: 1000,
            amountPaid: 500,
            balanceDue: 500,
            paymentStatus: 'partial',
            createdBy: user._id,
        });

        const response = await request(app)
            .post('/api/v1/payments')
            .set('Authorization', `Bearer ${token}`)
            .send({
                invoiceId: invoice._id.toString(),
                amount: 700,
                paymentMode: 'cash',
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            'Payment cannot exceed remaining balance',
        );

        const updatedInvoice = await Invoice.findById(invoice._id);
        expect(updatedInvoice.amountPaid).toBe(500);
        expect(updatedInvoice.balanceDue).toBe(500);

        const paymentCount = await Payment.countDocuments({
            invoice: invoice._id,
        });
        expect(paymentCount).toBe(0);
    });

    // TEST 2: Successful payment
    test('Should successfully collect payment and update invoice balance', async () => {
        const user = await User.create({
            name: 'Successful Payment Cashier',
            email: 'successful-payment@example.com',
            password: 'password123',
            role: 'cashier',
        });

        const token = jwt.sign(
            { id: user._id.toString(), role: user.role },
            process.env.JWT_SECRET,
        );

        const invoice = await Invoice.create({
            invoiceNumber: 'INV-SUCCESS-001',
            items: [
                {
                    product: '507f1f77bcf86cd799439011',
                    name: 'Payment Test Laptop',
                    quantity: 1,
                    unitPrice: 500,
                    costPrice: 300,
                    gstRate: 0,
                    taxableAmount: 500,
                    gstAmount: 0,
                    lineTotal: 500,
                },
            ],
            subtotal: 500,
            totalDiscount: 0,
            totalGST: 0,
            grandTotal: 500,
            amountPaid: 0,
            balanceDue: 500,
            paymentStatus: 'unpaid',
            createdBy: user._id,
        });

        const response = await request(app)
            .post('/api/v1/payments')
            .set('Authorization', `Bearer ${token}`)
            .send({
                invoiceId: invoice._id.toString(),
                amount: 200,
                paymentMode: 'cash',
                note: 'Test payment',
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);

        const updatedInvoice = await Invoice.findById(invoice._id);
        expect(updatedInvoice.amountPaid).toBe(200);
        expect(updatedInvoice.balanceDue).toBe(300);
        expect(updatedInvoice.paymentStatus).toBe('partial');

        const payment = await Payment.findOne({
            invoice: invoice._id,
        });

        expect(payment).not.toBeNull();
        expect(payment.amount).toBe(200);
        expect(payment.paymentMode).toBe('cash');
    });

    // TEST 3: Customer due amount update
    test('Should decrease customer due amount after successful payment', async () => {
        const user = await User.create({
            name: 'Customer Due Test Cashier',
            email: 'customer-due-test@example.com',
            password: 'password123',
            role: 'cashier',
        });

        const token = jwt.sign(
            { id: user._id.toString(), role: user.role },
            process.env.JWT_SECRET,
        );

        const customer = await Customer.create({
            name: 'Payment Test Customer',
            phone: '9876543210',
            dueAmount: 500,
        });

        const invoice = await Invoice.create({
            invoiceNumber: 'INV-CUSTOMER-DUE-001',
            customer: customer._id,
            items: [
                {
                    product: '507f1f77bcf86cd799439011',
                    name: 'Customer Due Test Laptop',
                    quantity: 1,
                    unitPrice: 500,
                    costPrice: 300,
                    gstRate: 0,
                    taxableAmount: 500,
                    gstAmount: 0,
                    lineTotal: 500,
                },
            ],
            subtotal: 500,
            totalDiscount: 0,
            totalGST: 0,
            grandTotal: 500,
            amountPaid: 0,
            balanceDue: 500,
            paymentStatus: 'unpaid',
            createdBy: user._id,
        });

        const response = await request(app)
            .post('/api/v1/payments')
            .set('Authorization', `Bearer ${token}`)
            .send({
                invoiceId: invoice._id.toString(),
                amount: 200,
                paymentMode: 'cash',
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);

        const updatedCustomer = await Customer.findById(customer._id);
        expect(updatedCustomer.dueAmount).toBe(300);

        const updatedInvoice = await Invoice.findById(invoice._id);
        expect(updatedInvoice.amountPaid).toBe(200);
        expect(updatedInvoice.balanceDue).toBe(300);
    });
});

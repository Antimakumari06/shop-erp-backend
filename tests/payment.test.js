const Payment = require('../src/models/Payment');
const Invoice = require('../src/models/Invoice');
const Customer = require('../src/models/Customer');
const User = require('../src/models/User');

describe('Payment Model Tests', () => {
    test('Should create and save a new payment', async () => {
        const user = await User.create({
            name: 'Cashier',
            email: 'paymentcashier@example.com',
            password: 'test123456',
        });

        const customer = await Customer.create({
            name: 'Rahul Sharma',
            phone: '9876543210',
        });

        const invoice = await Invoice.create({
            invoiceNumber: 'INV-PAY001',
            items: [
                {
                    product: '507f1f77bcf86cd799439011',
                    name: 'Laptop',
                    quantity: 1,
                    unitPrice: 40000,
                    costPrice: 30000,
                    gstRate: 0,
                    taxableAmount: 40000,
                    gstAmount: 0,
                    lineTotal: 40000,
                },
            ],
            subtotal: 40000,
            totalDiscount: 0,
            totalGST: 0,
            grandTotal: 40000,
            createdBy: user._id,
        });

        const payment = await Payment.create({
            invoice: invoice._id,
            customer: customer._id,
            amount: 20000,
            paymentMode: 'cash',
            receivedBy: user._id,
        });

        expect(payment.amount).toBe(20000);
        expect(payment.paymentMode).toBe('cash');
        expect(payment.invoice.toString()).toBe(invoice._id.toString());
        expect(payment.customer.toString()).toBe(customer._id.toString());
    });

    test('Should not save payment without required fields', async () => {
        await expect(
            Payment.create({
                amount: 1000,
            }),
        ).rejects.toThrow();
    });
});

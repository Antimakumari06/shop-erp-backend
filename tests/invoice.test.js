const Invoice = require('../src/models/Invoice');
const User = require('../src/models/User');

describe('Invoice Model Tests', () => {
    test('Should create and save a new invoice', async () => {
        const user = await User.create({
            name: 'Cashier',
            email: 'cashier@example.com',
            password: 'test123456',
        });

        const invoice = await Invoice.create({
            invoiceNumber: 'INV001',
            items: [
                {
                    product: '507f1f77bcf86cd799439011',
                    name: 'Laptop',
                    quantity: 1,
                    unitPrice: 40000,
                    costPrice: 30000,
                    gstRate: 18,
                    taxableAmount: 40000,
                    gstAmount: 7200,
                    lineTotal: 47200,
                },
            ],
            subtotal: 40000,
            totalDiscount: 0,
            totalGST: 7200,
            grandTotal: 47200,
            createdBy: user._id,
        });

        expect(invoice.invoiceNumber).toBe('INV001');
        expect(invoice.items.length).toBe(1);
        expect(invoice.grandTotal).toBe(47200);
        expect(invoice.paymentStatus).toBe('unpaid');
        expect(invoice.status).toBe('completed');
    });

    test('Should not save invoice without required fields', async () => {
        await expect(
            Invoice.create({
                grandTotal: 5000,
            }),
        ).rejects.toThrow();
    });
});

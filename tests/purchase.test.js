const Purchase = require('../src/models/Purchase');
const Supplier = require('../src/models/Supplier');
const User = require('../src/models/User');

describe('Purchase Model Tests', () => {
    test('Should create and save a new purchase', async () => {
        const supplier = await Supplier.create({
            name: 'ABC Electronics',
            phone: '9876543210',
        });

        const user = await User.create({
            name: 'Manager',
            email: 'manager@example.com',
            password: 'test123456',
            role: 'manager',
        });

        const purchase = await Purchase.create({
            supplier: supplier._id,
            items: [
                {
                    product: '507f1f77bcf86cd799439011',
                    name: 'Laptop',
                    quantity: 2,
                    costPrice: 30000,
                    lineTotal: 60000,
                },
            ],
            totalAmount: 60000,
            amountPaid: 40000,
            balanceDue: 20000,
            purchasedBy: user._id,
        });

        expect(purchase.totalAmount).toBe(60000);
        expect(purchase.amountPaid).toBe(40000);
        expect(purchase.balanceDue).toBe(20000);
        expect(purchase.items.length).toBe(1);
        expect(purchase.status).toBe('completed');
    });

    test('Should not save purchase without required fields', async () => {
        await expect(
            Purchase.create({
                totalAmount: 5000,
            }),
        ).rejects.toThrow();
    });
});

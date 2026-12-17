const Customer = require('../src/models/Customer');

describe('Customer Model Tests', () => {
    test('Should create and save a new customer', async () => {
        const customer = await Customer.create({
            name: 'Rahul Sharma',
            phone: '9876543210',
            email: 'rahul@example.com',
            address: 'Delhi',
        });

        expect(customer.name).toBe('Rahul Sharma');
        expect(customer.phone).toBe('9876543210');
        expect(customer.email).toBe('rahul@example.com');
        expect(customer.totalSpent).toBe(0);
        expect(customer.dueAmount).toBe(0);
        expect(customer.isActive).toBe(true);
    });

    test('Should not save customer without required fields', async () => {
        await expect(
            Customer.create({
                name: 'Amit Sharma',
            }),
        ).rejects.toThrow();
    });

    test('Should not accept invalid phone number', async () => {
        await expect(
            Customer.create({
                name: 'Amit Sharma',
                phone: '12345',
            }),
        ).rejects.toThrow();
    });
});

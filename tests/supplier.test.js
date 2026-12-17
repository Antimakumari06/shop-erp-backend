const Supplier = require('../src/models/Supplier');

describe('Supplier Model Tests', () => {
    test('Should create and save a new supplier', async () => {
        const supplier = await Supplier.create({
            name: 'ABC Electronics',
            phone: '9876543210',
            email: 'abc@example.com',
            address: 'Delhi',
        });

        expect(supplier.name).toBe('ABC Electronics');
        expect(supplier.phone).toBe('9876543210');
        expect(supplier.email).toBe('abc@example.com');
        expect(supplier.isActive).toBe(true);
    });

    test('Should not save supplier without required fields', async () => {
        await expect(
            Supplier.create({
                name: 'XYZ Electronics',
            }),
        ).rejects.toThrow();
    });
});

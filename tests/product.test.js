const Product = require('../src/models/Product');
const Category = require('../src/models/Category');

describe('Product Model Tests', () => {
    test('Should create and save a new product', async () => {
        const category = await Category.create({
            name: 'Electronics',
        });

        const product = await Product.create({
            name: 'Laptop',
            sku: 'LAP001',
            category: category._id,
            costPrice: 30000,
            sellingPrice: 40000,
        });

        expect(product.name).toBe('Laptop');
        expect(product.sku).toBe('LAP001');
        expect(product.costPrice).toBe(30000);
        expect(product.sellingPrice).toBe(40000);
        expect(product.stock).toBe(0);
        expect(product.isActive).toBe(true);
    });

    test('Should not save product without required fields', async () => {
        await expect(
            Product.create({
                name: 'Mobile',
            }),
        ).rejects.toThrow();
    });
});

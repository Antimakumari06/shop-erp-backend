const StockMovement = require('../src/models/StockMovement');
const Product = require('../src/models/Product');
const Category = require('../src/models/Category');

describe('StockMovement Model Tests', () => {
    test('Should create and save a stock movement', async () => {
        const category = await Category.create({
            name: 'Electronics',
        });

        const product = await Product.create({
            name: 'Laptop',
            sku: 'LAP002',
            category: category._id,
            costPrice: 30000,
            sellingPrice: 40000,
        });

        const movement = await StockMovement.create({
            product: product._id,
            type: 'purchase',
            quantity: 10,
            balanceAfter: 10,
            note: 'Purchased 10 laptops',
        });

        expect(movement.type).toBe('purchase');
        expect(movement.quantity).toBe(10);
        expect(movement.balanceAfter).toBe(10);
        expect(movement.product.toString()).toBe(product._id.toString());
    });

    test('Should not save stock movement without required fields', async () => {
        await expect(
            StockMovement.create({
                quantity: 5,
            }),
        ).rejects.toThrow();
    });
});

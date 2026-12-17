const Category = require('../src/models/Category');

describe('Category Model Tests', () => {
    test('Should create and save a new category', async () => {
        const category = await Category.create({
            name: 'Electronics',
            description: 'Electronic products',
        });

        expect(category.name).toBe('Electronics');
        expect(category.description).toBe('Electronic products');
        expect(category.isActive).toBe(true);
    });

    test('Should not save category without name', async () => {
        await expect(
            Category.create({
                description: 'No category name',
            }),
        ).rejects.toThrow();
    });
});

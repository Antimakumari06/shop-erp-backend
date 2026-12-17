const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

describe('User Model Tests', () => {
    test('Should create and save a new user', async () => {
        const user = await User.create({
            name: 'Test User',
            email: 'testuser@example.com',
            password: 'test123456',
        });

        expect(user.name).toBe('Test User');

        expect(user.email).toBe('testuser@example.com');

        expect(user.role).toBe('cashier');

        expect(user.isActive).toBe(true);
        expect(user.password).not.toBe('test123456');

        const isPasswordCorrect = await bcrypt.compare(
            'test123456',
            user.password,
        );

        expect(isPasswordCorrect).toBe(true);
    });
});

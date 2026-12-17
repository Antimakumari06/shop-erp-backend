module.exports = {
    testEnvironment: 'node',
    testMatch: ['**/tests/**/*.test.js'],
    clearMocks: true,
    testTimeout: 120000,
    setupFilesAfterEnv: ['<rootDir>/tests/setup.js']
};
module.exports = [
    {
        files: ['src/**/*.js', 'tests/**/*.js'],

        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'commonjs',

            globals: {
                require: 'readonly',
                module: 'readonly',
                process: 'readonly',
                console: 'readonly',
                __dirname: 'readonly',
                beforeAll: 'readonly',
                afterAll: 'readonly',
                describe: 'readonly',
                test: 'readonly',
                expect: 'readonly'
            }
        },

        rules: {
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-undef': 'error',
    'semi': ['error', 'always'],
    'quotes': ['error', 'single']
}
    }
];
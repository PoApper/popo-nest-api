module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  settings: {},
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  rules: {
    'prettier/prettier': ['error', { endOfLine: 'auto' }],
    '@typescript-eslint/no-explicit-any': 'warn',
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'moment',
            message:
              'Use src/common/time so the service time zone is explicit.',
          },
          {
            name: 'moment-timezone',
            message:
              'Use src/common/time so the service time zone is explicit.',
          },
        ],
      },
    ],
  },
  overrides: [
    {
      files: ['src/common/time.ts', '**/*.spec.ts'],
      rules: { 'no-restricted-imports': 'off' },
    },
  ],
  ignorePatterns: [
    'eslint.config.mjs',
    'node_modules',
    'dist',
    'coverage',
    'src/database/migrations/**',
    'src/database/data-source.*.ts',
  ],
};

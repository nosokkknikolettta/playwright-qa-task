import js from '@eslint/js';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    languageOptions: { parserOptions: { projectService: true } },
    // A missing await is the most common source of flaky Playwright tests.
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      // Playwright fixtures without dependencies must be declared as `async ({}, use)`.
      'no-empty-pattern': ['error', { allowObjectPatternsAsParameters: true }],
    },
  },
  { files: ['tests/**/*.ts'], ...playwright.configs['flat/recommended'] },
);

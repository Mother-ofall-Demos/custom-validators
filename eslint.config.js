import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';
import { fileURLToPath } from 'node:url';
import tseslint from 'typescript-eslint';
import { createRepositoryPlugin } from './eslint/repository-plugin.js';

const repository = createRepositoryPlugin(fileURLToPath(new URL('.', import.meta.url)));

export default defineConfig([
    globalIgnores(['**/node_modules/**', 'dist/**', 'coverage/**', '.vitest/**', '.husky/_/**']),
    {
        files: ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'],
        extends: [js.configs.recommended],
        languageOptions: {
            globals: globals.node,
        },
        linterOptions: {
            reportUnusedDisableDirectives: 'error',
        },
        rules: {
            eqeqeq: ['error', 'always'],
            'no-var': 'error',
            'prefer-const': 'error',
        },
    },
    {
        files: ['**/*.{ts,mts,cts,tsx}'],
        extends: [tseslint.configs.recommended],
        rules: {
            '@typescript-eslint/consistent-type-imports': 'error',
            '@typescript-eslint/no-unused-vars': [
                'error',
                { args: 'all', argsIgnorePattern: '^_', caughtErrors: 'all' },
            ],
        },
    },
    {
        files: ['src/**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'],
        plugins: { repository },
        rules: {
            'repository/source-file-naming': 'error',
            'repository/colocated-unit-test': 'error',
        },
    },
    {
        files: ['index.ts', 'src/**/*.ts'],
        ignores: ['**/*.unit.test.ts'],
        rules: {
            '@typescript-eslint/explicit-function-return-type': [
                'error',
                { allowExpressions: true },
            ],
            '@typescript-eslint/explicit-module-boundary-types': 'error',
            'func-style': ['error', 'declaration'],
            'no-restricted-syntax': [
                'error',
                {
                    selector: 'ExportDefaultDeclaration',
                    message: 'Use named exports for library code.',
                },
                {
                    selector: 'TSEnumDeclaration',
                    message: 'Use a literal object with as const and a derived type.',
                },
            ],
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            regex: '^\\.\\.?/(?!.*\\.ts$)',
                            message: 'Use an explicit .ts extension for relative source imports.',
                        },
                    ],
                },
            ],
        },
    },
    prettier,
]);

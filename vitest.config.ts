import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        globals: false,
        include: ['src/**/*.unit.test.ts'],
        clearMocks: true,
        restoreMocks: true,
        unstubEnvs: true,
        unstubGlobals: true,
        coverage: {
            provider: 'v8',
            include: ['index.ts', 'src/**/*.ts'],
            exclude: ['**/*.{test,spec}.ts', '**/*.d.ts'],
            reporter: ['text', 'html', 'lcov'],
            thresholds: {
                perFile: true,
                functions: 100,
                branches: 100,
                lines: 100,
                statements: 100,
            },
        },
    },
});

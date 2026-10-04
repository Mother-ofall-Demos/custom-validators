# custom-validators

A lightweight library of reusable validation checks and checksum algorithms for JavaScript and
TypeScript applications.

## Development

Use the Node.js version in `.nvmrc` (`nvm use`), then install dependencies with `npm ci`.
Development requires Node.js 22.12 or later in the 22.x release line, or Node.js 24.x.

## Unit tests

Place every implementation and its unit test together inside `src/`. Only files matching
`src/**/*.unit.test.ts` are discovered by Vitest, including files in nested directories:

```text
src/
    validators/
        is-valid-luhn.ts
        is-valid-luhn.unit.test.ts
```

Import test APIs explicitly from `vitest`. Import the function from its neighboring source file;
the TypeScript configuration supports `.ts` import extensions. For example, once
`isValidLuhn` is implemented with a string input and boolean result:

```ts
import { describe, expect, it } from 'vitest';
import { isValidLuhn } from './is-valid-luhn.ts';

describe('isValidLuhn', () => {
    it.each([
        { input: '79927398713', expected: true },
        { input: '79927398714', expected: false },
        { input: '', expected: false },
    ])('returns $expected for "$input"', ({ input, expected }) => {
        expect(isValidLuhn(input)).toBe(expected);
    });
});
```

Choose independently verified examples for the algorithm being implemented. Cover valid inputs,
invalid inputs, boundary values, and any documented errors. Test observable behavior and keep each
test independent. Use table-driven tests (`it.each`) when cases share the same assertion, and await
asynchronous results when needed.

Tests run in Node.js, without global test APIs. Mock call history, spies, and stubbed environment
variables and globals are cleaned up automatically between tests. Tests that use fake timers should
restore real timers with `afterEach(() => vi.useRealTimers())`. Avoid concurrent tests that share
mocks or mutable state.

Add a root `test/` directory only when shared fixtures or test helpers are needed. Import those
helpers from the colocated unit tests. If global initialization becomes necessary, add a setup file
there and register it using Vitest's `test.setupFiles` option. Unit test suites stay in `src/`.

| Command                                    | Purpose                                |
| ------------------------------------------ | -------------------------------------- |
| `npm test`                                 | Run unit tests once                    |
| `npm run test:watch`                       | Watch for changes and rerun tests      |
| `npm run test:coverage`                    | Run tests and enforce coverage         |
| `npm test -- src/validators/is-valid-luhn` | Run tests whose paths match the filter |
| `npm run tsc`                              | Type-check source, tests, and config   |
| `npm run format`                           | Check formatting                       |

Vitest transforms TypeScript for execution; `npm run tsc` performs the separate type check.
The pre-push hook runs formatting, type checking, and tests with coverage.

V8 coverage includes every implementation under `src/`, including files that tests have not imported.
Test files and type declaration files are excluded. Each source file must reach 100% function,
branch, line, and statement coverage. Coverage does not replace assertions about correct behavior.
Reports are generated in `coverage/`, including `coverage/index.html` and `coverage/lcov.info`, and
are ignored by Git.

A sanity test in `src/index.unit.test.ts` verifies that the library entry point loads successfully.
There are no validator implementations yet; add a colocated unit test suite for each new implementation.
Test commands deliberately fail when no tests are found, so missing or incorrectly named suites
cannot silently pass.

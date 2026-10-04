# custom-validators

A lightweight library of reusable validation checks and checksum algorithms for JavaScript and
TypeScript applications.

## Usage

### `isInteger(value: unknown): boolean`

Checks whether a value is a finite, whole-number primitive without coercing it. Accepts any input
and returns a boolean. It does not narrow the input's type, because a rejected value can still
be a number, such as `3.14`.

```ts
import { isInteger } from 'custom-validators';

isInteger(42); // true
isInteger(-7); // true
isInteger(0); // true (also accepts -0)
isInteger(3.14); // false
isInteger('42'); // false
isInteger(NaN); // false
isInteger(Infinity); // false
```

Non-number inputs, including bigints and boxed numbers, return `false`. This follows
`Number.isInteger` semantics and does not guarantee safe-integer precision. Integers outside
the safe range can pass, and floating-point rounding may already have occurred before the check.
Use `Number.isSafeInteger` when safe-integer precision is required.

### `isCorrectCreditCardNumber(cardNumber: string): boolean`

Checks whether a card number contains exactly 16 ASCII digits and satisfies the Luhn checksum.
All ASCII spaces (` `) and hyphens (`-`) are removed before checking, so grouped numbers are
accepted. Other characters, including tabs, newlines, and Unicode digits, return `false`.

```ts
import { isCorrectCreditCardNumber } from 'custom-validators';

isCorrectCreditCardNumber('4111111111111111'); // true
isCorrectCreditCardNumber('4111 1111 1111 1111'); // true
isCorrectCreditCardNumber('5555-5555-5555-4444'); // true
isCorrectCreditCardNumber('4111111111111112'); // false (incorrect checksum)
isCorrectCreditCardNumber('378282246310005'); // false (15 digits)
isCorrectCreditCardNumber('411111111111111a'); // false (contains a letter)
isCorrectCreditCardNumber(''); // false
```

The input must be a string. Card numbers with any digit count other than 16 return `false`, even
if they have a valid Luhn checksum. This validates format and checksum only; it does not confirm
that a card was issued or is usable. For example, `'0000000000000000'` passes the checksum.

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

V8 coverage includes `index.ts` and every implementation under `src/`, including files that tests
have not imported.
Test files and type declaration files are excluded. Each source file must reach 100% function,
branch, line, and statement coverage. Coverage does not replace assertions about correct behavior.
Reports are generated in `coverage/`, including `coverage/index.html` and `coverage/lcov.info`, and
are ignored by Git.

A sanity test in `src/index.unit.test.ts` verifies the library's public `isInteger` export.
Add a colocated unit test suite for each new implementation.
Test commands deliberately fail when no tests are found, so missing or incorrectly named suites
cannot silently pass.

## Package build

`npm run build` clears `dist/`, then emits JavaScript and TypeScript declarations there. Relative `.ts` imports
are rewritten to `.js` imports for the published JavaScript. Export public validators from the root
`index.ts` entry point. Unit tests, test configuration, and development tooling are excluded from
the package; only `dist/`, `package.json`, the README, and the license are published.

`npm pack` and local `npm publish` automatically run the build through `prepack`.

The package ships `.d.ts` declarations for the entry point and source modules alongside their
JavaScript. Both `types` and `exports.types` in `package.json` expose `dist/index.d.ts` to TypeScript
consumers, so a separate `@types` package is unnecessary. Re-export public interfaces and type
aliases from the root `index.ts` using `export type`; consumers can then import them with
`import type` from `custom-validators`. Types are erased from the JavaScript output and retained
in the declarations.

## GitHub Actions

The `CI` workflow runs on pull requests, branch pushes, merge queue requests, and manual dispatch.
It runs the same checks on Node.js 22.12.0 (the minimum supported version) and the version in
`.nvmrc`:

- `npm run format`
- `npm run tsc`
- `npm run test:coverage`, with 100% functions, branches, lines, and statements for each source file
- `npm run build`, followed by installing the package tarball in a clean consumer directory and
  checking its JavaScript `import` and `require` entry points and TypeScript declarations

Coverage reports are available as workflow artifacts for 14 days, including when coverage fails.
The workflow cancels outdated CI runs and gives fork pull requests only read access. The reusable
`checks.yml` workflow also runs before every release. Release builds use fresh npm downloads.

### Require passing checks before merging

After the first CI run, create a GitHub branch ruleset for the default branch (`develop` currently)
and any other protected branches. Enable **Require status checks to pass**, select **Required
checks** from the CI workflow, and enable **Require branches to be up to date before merging**
or use a merge queue. Avoid bypass permissions if every merge must pass checks.

`Required checks` fails when any check fails, is skipped, or is cancelled. Workflow files provide
the status check; the repository ruleset makes that check mandatory for merging.

Dependabot opens weekly update PRs for npm dependencies and GitHub Actions. Vitest and its coverage
provider are grouped so their versions can be updated together. Actions are pinned to commit SHAs;
Dependabot keeps those pins current.

### Configure publishing

The `Release` workflow publishes the public package to npm, then creates a GitHub release with
generated notes and the published tarball. Configure authentication before pushing a release tag.

For an existing npm package, configure a GitHub Actions trusted publisher in the package's npm
settings with these exact values:

| Setting           | Value                |
| ----------------- | -------------------- |
| Organization/user | `Mother-ofall-Demos` |
| Repository        | `custom-validators`  |
| Workflow filename | `release.yml`        |
| Environment       | `npm`                |
| Allowed actions   | Allow `npm publish`  |

Create the `npm` environment under GitHub repository settings. Deployment protection rules can
be added there if releases need approval. The workflow uses npm's OIDC trusted publishing and
automatically generated provenance; no npm token is required once trusted publishing is configured.
See [npm's trusted publishing instructions](https://docs.npmjs.com/trusted-publishers/).

For the first publication of a new package, or when trusted publishing is unavailable, add a
granular npm token with publish access as the `NPM_TOKEN` secret in the `npm` environment. The token
must support noninteractive publishing under your npm account's authentication settings. After
the first publication, configure the trusted publisher and remove the token secret.

The publishing job checks that `.nvmrc` supplies npm 11.5.1 or later in the supported npm 11 release
line. All build, test, and package installation steps run in jobs without publishing permissions;
the publishing job downloads the verified tarball and disables lifecycle scripts.

### Publish a version

Update the version and lockfile on a branch, for example:

```sh
npm version 0.0.2 --no-git-tag-version
```

Commit the version changes and merge through a passing PR. From the updated default branch, create
and push the matching tag:

```sh
git switch develop
git pull --ff-only
git tag 0.0.2
git push origin 0.0.2
```

The existing `0.0.1` package version can be released by tagging its merged commit `0.0.1`.
Tags use stable `MAJOR.MINOR.PATCH` versions without a prefix. The release workflow rejects tags
that do not match both package versions in `package-lock.json` and `package.json`, tags with leading
zeros or prerelease suffixes, and commits that have not been merged into the repository's default
branch. Any failed check prevents publishing.

Only tag pushes trigger publishing; creating a GitHub release from the UI does not trigger it.
Each npm version can be published once. If publishing succeeds but GitHub release creation fails,
rerun only the failed GitHub release job rather than trying to publish the npm version again.

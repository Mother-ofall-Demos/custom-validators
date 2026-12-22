# Contributing

This guide summarizes the repository's existing development conventions. Read
[AGENTS.md](../AGENTS.md) for the full instructions, especially the validator contracts that
changes must preserve.

## Report an issue

Use the [issue tracker](https://github.com/Mother-ofall-Demos/custom-validators/issues).
For a bug, include the function, a minimal input that reproduces the problem, expected and actual
results, package version, and Node.js version. Use synthetic data for identity, financial, and
other personal identifiers.

For a proposed validator or coverage change, describe its intended input contract and limitations.
Include authoritative sources for country-specific formats, checksum rules, or registry data.

## Set up a local checkout

If you do not have write access, fork the repository on GitHub and clone your fork. Otherwise,
clone the repository directly:

```sh
git clone https://github.com/Mother-ofall-Demos/custom-validators.git
cd custom-validators
```

Create every contribution branch from an up-to-date `develop` branch. If you use a fork,
sync its `develop` branch with `Mother-ofall-Demos/custom-validators` before starting.
Run commands from the repository root. With nvm installed:

```sh
git switch develop
git pull --ff-only origin develop
git switch -c feat/your-change-name
nvm use
npm ci
```

The branch name above is an example; use `feat/`, `chore/`, or `fix/` as appropriate. Use npm and the committed `package-lock.json`. The supported
Node.js and npm ranges are defined in `package.json`; `.nvmrc` selects the development version.
`npm ci` also prepares Husky's Git hooks. You do not need npm publishing credentials to develop
or submit a contribution.

## Make changes

Read the relevant implementation, colocated tests, and API documentation before editing.
Keep changes focused and preserve existing behavior unless the proposed change explicitly
addresses that behavior.

| Content                                   | Location                                              |
| ----------------------------------------- | ----------------------------------------------------- |
| Public exports                            | `index.ts`                                            |
| Validators                                | `src/validators/<name>/<name>.validator.ts`           |
| Validator tests                           | `src/validators/<name>/<name>.validator.unit.test.ts` |
| Shared internal algorithms                | `src/utilities/<name>/<name>.utility.ts`              |
| Utility tests                             | `src/utilities/<name>/<name>.utility.unit.test.ts`    |
| Runtime constants and their derived types | `src/enums/<name>.enum.ts`                            |
| Independent types and interfaces          | `src/types/<name>.type.ts`                            |
| API reference                             | `docs/API.md`                                         |

Use kebab-case for validator and utility directory/file names. Do not edit or commit generated
`dist/`, `coverage/`, or `node_modules/` contents.

Follow the existing TypeScript style:

- Use named function declarations and exports, with explicit production parameter and return types.
- Use relative ESM imports with explicit `.ts` extensions; use type-only imports and exports
  where appropriate.
- Preserve strict TypeScript checks and use literal constant objects rather than TypeScript enums.
- Keep validators deterministic, without I/O, shared mutable state, or mutation of caller inputs.
- Preserve identifier leading zeros and avoid whole-number conversions that lose precision.
- Let Prettier apply formatting rules; use ESLint for code and source-layout checks.

ESLint uses `eslint.config.js` and recommended JavaScript/TypeScript rules. The local rules in
`eslint/repository-plugin.js` enforce kebab-case source filenames and the exact paths in the table
above. Validator and utility filenames must match their containing directory and have a matching
`.unit.test.ts` file alongside them. Tests must also have the corresponding implementation file;
`.test.ts`, `.spec.ts`, and tests in a nested directory do not satisfy this rule. Enum and type
modules use `.enum.ts` and `.type.ts` respectively, without required test siblings.

Run `npm run lint` to check the repository or `npm run lint:fix` to apply available fixes. Naming
and missing-sibling errors require creating or moving the appropriate files. Avoid ESLint's
file-content cache because sibling changes must be checked on every run. File presence does not
verify the assertions or replace the coverage requirements. When changing the local lint rules,
add regression cases to `eslint/repository-plugin.unit.test.js`; `npm run test:lint` runs these
tooling tests with Node.js's built-in runner.

ESLint 10 and its parser dependencies require Node.js 22.13+ or 24+; use the development version
in `.nvmrc` for lint commands. CI runs linting and lint-rule tests on that version. The Node.js
22.12.0 job retains the existing library compatibility checks, and consumer engines are unchanged.
The `typescript` dependency aliases Microsoft's TypeScript 6 compatibility package for
typescript-eslint's parser API, while `@typescript/native` aliases TypeScript 7.0.2 and supplies
`tsc` for builds and type checking. Keep these aliases until
typescript-eslint supports the TypeScript 7 API. Linting uses syntax rules; `npm run tsc` remains
the type-checking step.

Add or update JSDoc for each new or changed named production function, including internal helpers.
Describe accepted formats, normalization, parameters, return values, exceptions, examples, and
limitations. Follow the detailed documentation requirements in [AGENTS.md](../AGENTS.md).

Update [docs/API.md](../docs/API.md) when documented behavior changes or exports/utilities are
added. Update the README when consumer usage changes. Keep the corresponding VAT, passport,
national ID, or driving licence guide and its source/coverage information aligned when changing
those profiles. Checksums and formats do not establish issuance, ownership, or real-world existence,
and do not verify digital signatures. Document JWT validation as a format check without signature
or claim verification.

## Test and validate

Colocate unit tests with the implementation. Vitest discovers only `src/**/*.unit.test.ts`;
import test APIs explicitly from `vitest`. For a bug fix, add a regression case demonstrating
the defect. Verify expected results independently of the implementation.

Cover valid and invalid inputs, boundaries, normalization, leading zeros, unsupported runtime
inputs, and exceptions where applicable. Keep tests deterministic and cover public entry-point
exports when changing the API. Coverage requires **100% functions, branches, lines, and statements
for each source file**; do not lower thresholds or exclude code to bypass failures.

During development, you can run a focused suite or watch mode:

```sh
npm test -- src/validators/is-valid-iban
npm run test:watch
```

Before submitting code changes, run:

```sh
npm run format
npm run lint
npm run test:lint
npm run tsc
npm run test:coverage
npm run build
```

To format only changed files, pass their paths to the installed formatter, for example:

```sh
npm exec -- prettier .github/CONTRIBUTING.md --write
```

For documentation-only changes, check formatting and affected examples and links. Review any
formatter diff for unrelated edits.

The pre-push hook runs formatting, linting, lint-rule tests, type checking, and coverage.
CI runs formatting, type checking, coverage, and builds on Node.js 22.12.0 and the version in
`.nvmrc`, with linting and lint-rule tests on the latter, then installs a packed tarball in a clean
consumer to verify JavaScript import, Node.js require, and TypeScript entry points.

## Submit a pull request

Commit your changes and push your contribution branch to your fork or the repository you have
write access to. Open a pull request against `Mother-ofall-Demos/custom-validators`'s `develop`
branch.

Explain the problem and resulting behavior, link any related issue, and state which checks you
ran and their results. Include relevant sources and limitations for algorithm or coverage changes.
Keep tests, documentation, examples, and implementation consistent. If dependencies changed,
include the synchronized `package-lock.json`.

Check the pull request's CI results and address failures. Keep ordinary contributions separate
from version bumps, release tags, and publishing. Maintainer deployment steps are documented in
[DEPLOYMENT.md](DEPLOYMENT.md).

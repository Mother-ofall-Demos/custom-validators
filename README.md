# @mother-ofall-demos/custom-validators

A TypeScript library of synchronous validation checks and checksum algorithms for JavaScript
and TypeScript applications. It ships as an ESM package with built-in TypeScript declarations.

The library covers:

- Numbers, decimal precision, dates, and date ranges.
- Email addresses, usernames, password policies, and Unicode text checks.
- URLs, hostnames, IP addresses, and other network formats.
- Financial, identity, and product identifiers, including IBANs, VAT numbers, and barcodes.
- Structured text formats and checksum checks, including JSON, SemVer, Luhn, and modulus checks.

Each function follows its own documented input rules. Format and checksum checks do not establish
that an identifier is issued, an account exists, or a resource is reachable. See the
[API reference](docs/API.md) for exact behavior and limitations.

## Installation

The package is hosted on GitHub Packages with restricted access. Your GitHub account must have
permission to read it. Supported Node.js versions are 22.12 or later within 22.x, and 24.x;
supported npm versions are 10.x and 11.x.

Add the following to the consuming project's `.npmrc`:

```ini
@mother-ofall-demos:registry=https://npm.pkg.github.com
```

Authenticate with your GitHub username and a personal access token (classic) with `read:packages`
as the password:

```sh
npm login --scope=@mother-ofall-demos --auth-type=legacy --registry=https://npm.pkg.github.com
```

Then install the library in your project:

```sh
npm install @mother-ofall-demos/custom-validators
```

Keep credentials in your user npm configuration, outside the project repository. The scoped
registry setting lets other dependencies continue to use npm's public registry.

## Usage

Import the functions you need from the package entry point. The same named imports work in
JavaScript and TypeScript; no separate `@types` package is needed.

```ts
import {
    isValidIban,
    isValidUrl,
    isValidUsername,
    isUnicodeNormalized,
    hasConfusableCharacters,
    type UsernameOptions,
} from '@mother-ofall-demos/custom-validators';

isValidIban('GB82 WEST 1234 5698 7654 32'); // true
isValidUrl('https://example.com/products'); // true
isValidUrl('example.com'); // false: absolute HTTP(S) URL required

const usernameOptions: UsernameOptions = { minLength: 4, maxLength: 20, allowedSymbols: '_-' };
isValidUsername('demo_user', usernameOptions); // true
isValidUsername('demo user', usernameOptions); // false

isUnicodeNormalized('e\u0301'); // false: NFC is the default
isUnicodeNormalized('e\u0301', 'NFD'); // true
hasConfusableCharacters('p\u0430ypal'); // true: Cyrillic a
hasConfusableCharacters('paypal'); // false
```

## API documentation

The [full API reference](docs/API.md) lists all public functions, constants, and types, with
signatures, options, normalization rules, return values, exceptions, and examples.

For country-specific coverage and scheme limitations, see the
[VAT](docs/VAT.md), [passport](docs/PASSPORTS.md), [national ID](docs/NATIONAL-IDS.md), and
[driving licence](docs/DRIVER-LICENSES.md) guides.

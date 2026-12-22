# @mother-ofall-demos/custom-validators

A TypeScript library of synchronous validation checks and checksum algorithms for JavaScript
and TypeScript applications. It ships as an ESM package with built-in TypeScript declarations.

The library covers:

- Numbers, decimal precision, dates, and date ranges.
- Email addresses, usernames, password policies, and Unicode text checks.
- URLs, hostnames, IP addresses, and other network formats.
- Financial, identity, and product identifiers, including IBANs, VAT numbers, and barcodes.
- Structured text formats and checksum checks, including JSON, SemVer, Luhn, and modulus checks.

String validators trim surrounding whitespace and reject non-string inputs without coercion.
Passwords and the Unicode normalization/confusable checks preserve exact content. Case and
separator handling remain specific to each format; numeric validators keep their numeric inputs.
See [invalid and empty inputs](docs/API.md#invalid-and-empty-inputs) for explicit `null`,
`undefined`, non-string and empty-value results, including empty base64 and coordinate coercion.
A passing result means only that the documented checks passed. Syntax and checksum checks do not establish ownership, real-world
existence, issuance or reachability, and do not verify digital signatures. In particular,
`isValidJwt` checks token format without verifying its signature or claims. See the
[API reference](docs/API.md) for exact behavior and limitations.

## Installation

The package targets the public npm registry. Once published, anyone can install it without
GitHub credentials. Supported Node.js versions are 22.12 or later within 22.x, and 24.x;
supported npm versions are 10.x and 11.x.

```sh
npm install @mother-ofall-demos/custom-validators
```

## Usage

Import the functions you need from the package entry point. The same named imports work in
JavaScript and TypeScript; no separate `@types` package is needed.

```ts
import {
    isValidIban,
    isValidJwt,
    isValidUrl,
    isValidUsername,
    isUnicodeNormalized,
    hasConfusableCharacters,
    type UsernameOptions,
} from '@mother-ofall-demos/custom-validators';

isValidIban('GB82 WEST 1234 5698 7654 32'); // true
isValidIban('\t GB82 WEST 1234 5698 7654 32 \n'); // true: surrounding whitespace is trimmed
isValidUrl('https://example.com/products'); // true
isValidUrl('example.com'); // false: absolute HTTP(S) URL required

isValidJwt('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.AA'); // true: signature is not verified
isValidJwt('eyJhbGciOiJIUzI1NiJ9.e30.'); // false: required signature segment is empty

const usernameOptions: UsernameOptions = { minLength: 4, maxLength: 20, allowedSymbols: '_-' };
isValidUsername('demo_user', usernameOptions); // true
isValidUsername(' demo_user ', usernameOptions); // true: checks the trimmed username
isValidUsername('demo user', usernameOptions); // false

isUnicodeNormalized('e\u0301'); // false: NFC is the default
isUnicodeNormalized('e\u0301', 'NFD'); // true
hasConfusableCharacters('p\u0430ypal'); // true: Cyrillic a
hasConfusableCharacters('paypal'); // false
```

Validators return validation results, not normalized strings. Apply the same `.trim()` when
storing or using accepted input. Trimming includes tabs, line terminators, nonbreaking spaces
and byte-order marks; it preserves interior whitespace and leading zeros. Existing format rules
still apply, such as ASCII space/hyphen removal for IBANs and card numbers. Password policies,
`isUnicodeNormalized` and `hasConfusableCharacters` inspect the exact supplied content.

This changes earlier behavior for padded strings and non-string runtime arguments. See the
[shared normalization rules](docs/API.md#shared-input-normalization) for details.

## API documentation

The [full API reference](docs/API.md) lists all public functions, constants, and types, with
signatures, options, normalization rules, return values, exceptions, and examples.

For country-specific coverage and scheme limitations, see the
[VAT](docs/VAT.md), [passport](docs/PASSPORTS.md), [national ID](docs/NATIONAL-IDS.md), and
[driving licence](docs/DRIVER-LICENSES.md) guides.

## Deployment

See the [GitHub deployment instructions](.github/DEPLOYMENT.md) for npm trusted publishing
setup, version preparation, release tags, verification, and failure recovery.

## Contributing

See the [contribution instructions](.github/CONTRIBUTING.md) for local setup, coding conventions,
testing requirements, and submitting pull requests.

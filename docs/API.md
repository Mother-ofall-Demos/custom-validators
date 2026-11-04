# API reference

This reference describes the functions and related exports implemented in
`@mother-ofall-demos/custom-validators`. All functions are synchronous.

## Public exports

Import public validators, constants, and types from the package entry point:

```ts
import {
    isInteger,
    isValidCreditCardNumber,
    isValidIban,
    isValidIbanCountryCode,
    IBAN_CODE_LENGTHS,
    type IbanCode,
} from '@mother-ofall-demos/custom-validators';
```

| Export                                                | Purpose                                              |
| ----------------------------------------------------- | ---------------------------------------------------- |
| [`isInteger`](#isinteger)                             | Check whether a value is an integer number.          |
| [`isValidCreditCardNumber`](#isvalidcreditcardnumber) | Check a 16-digit card number using Luhn.             |
| [`isValidIban`](#isvalidiban)                         | Check an IBAN's format, length, and mod-97 checksum. |
| [`isValidIbanCountryCode`](#isvalidibancountrycode)   | Look up an uppercase IBAN country code.              |
| [`IBAN_CODE_LENGTHS`](#iban_code_lengths)             | Look up supported IBAN codes and their lengths.      |
| [`IbanCode`](#ibancode)                               | TypeScript union of the supported IBAN codes.        |

The [internal utilities](#internal-utilities) are implementation helpers and are not exported
from the package entry point. The package's export map does not expose utility subpaths.

Only `isInteger` accepts `unknown`. Functions with `string` parameters expect strings and do
not provide runtime type validation; passing other types may throw. Check the type of unknown
input before calling a string validator:

```ts
const input: unknown = 'DE89370400440532013000';
const valid = typeof input === 'string' && isValidIban(input); // true
```

## isInteger

```ts
function isInteger(value: unknown): boolean;
```

Checks whether a value is a finite, whole-number primitive, following `Number.isInteger`
semantics without coercion.

| Parameter | Type      | Description         |
| --------- | --------- | ------------------- |
| `value`   | `unknown` | The value to check. |

**Returns:** `true` for integer numbers, including `0` and `-0`; otherwise, `false`.

```ts
isInteger(42); // true
isInteger(-7); // true
isInteger(3.0); // true
isInteger(-0); // true
isInteger(3.14); // false
isInteger('42'); // false
isInteger(42n); // false
isInteger(new Number(42)); // false
isInteger(NaN); // false
isInteger(Infinity); // false
isInteger(null); // false
```

This function returns a boolean rather than a TypeScript type predicate, so it does not narrow
the input's type. A rejected value can still be a number, such as `3.14`.

The result does not guarantee safe-integer precision. Integers outside the safe range can
return `true`, and floating-point rounding may already have occurred before the call. Use
`Number.isSafeInteger` when safe-integer precision is required.

[Source](../src/validators/is-integer/is-integer.ts)

## isValidCreditCardNumber

```ts
function isValidCreditCardNumber(cardNumber: string): boolean;
```

Checks whether a string contains exactly 16 ASCII digits and satisfies the Luhn checksum.

| Parameter    | Type     | Description                                               |
| ------------ | -------- | --------------------------------------------------------- |
| `cardNumber` | `string` | The card number, optionally containing spaces or hyphens. |

**Returns:** `true` when the normalized number has exactly 16 digits and passes the checksum;
otherwise, `false`.

All ASCII spaces (` `) and hyphens (`-`) are removed, including leading, trailing, and repeated
separators. Every remaining character must be an ASCII digit (`0`–`9`). Tabs, newlines,
nonbreaking spaces, Unicode dashes, and Unicode digits are rejected.

```ts
isValidCreditCardNumber('4111111111111111'); // true
isValidCreditCardNumber('4111 1111 1111 1111'); // true
isValidCreditCardNumber('5555-5555-5555-4444'); // true
isValidCreditCardNumber(' --4111111111111111-- '); // true
isValidCreditCardNumber('4111111111111112'); // false: incorrect checksum
isValidCreditCardNumber('378282246310005'); // false: 15 digits
isValidCreditCardNumber('411111111111111a'); // false: contains a letter
isValidCreditCardNumber('4111111111111111\t'); // false: contains a tab
isValidCreditCardNumber(''); // false
isValidCreditCardNumber('0000000000000000'); // true: satisfies Luhn
```

Numbers with any digit count other than 16 are rejected even if their checksum is valid.
The function does not check issuer prefixes, card issuance, expiration, or usability.

[Source](../src/validators/is-valid-credit-card-number/is-valid-credit-card-number.ts)

## isValidIban

```ts
function isValidIban(iban: string): boolean;
```

Checks an International Bank Account Number using the library's supported code lengths and
the mod-97 checksum.

| Parameter | Type     | Description                                                            |
| --------- | -------- | ---------------------------------------------------------------------- |
| `iban`    | `string` | The IBAN, optionally containing spaces, hyphens, or lowercase letters. |

**Returns:** `true` when all the following checks pass; otherwise, `false`:

1. Remove every ASCII space (` `) and hyphen (`-`). At least four characters must remain.
2. Look up the first two characters, uppercased, in `IBAN_CODE_LENGTHS`.
3. Require the normalized length to match the configured length for that code.
4. Require ASCII letters or digits throughout, with two numeric check digits in positions 3–4.
5. Move the first four characters to the end, uppercase letters, convert `A`–`Z` to `10`–`35`,
   and require the resulting numeric string's remainder modulo 97 to equal `1`.

ASCII letters are case-insensitive. Spaces and hyphens are ignored anywhere, including inside
the country code and check digits. Other characters, including tabs, newlines, nonbreaking
spaces, Unicode dashes, and non-ASCII letters or digits, are rejected.

```ts
isValidIban('DE89370400440532013000'); // true
isValidIban('DE89 3704 0044 0532 0130 00'); // true
isValidIban('DE89-3704-0044-0532-0130-00'); // true
isValidIban('gb82west12345698765432'); // true
isValidIban('D-E 8-9 370400440532013000'); // true
isValidIban('DE89370400440532013001'); // false: incorrect checksum
isValidIban('DE8937040044053201300'); // false: incorrect length
isValidIban('ZZ89370400440532013000'); // false: unsupported code
isValidIban('DEAB370400440532013000'); // false: nonnumeric check digits
isValidIban('DE89370400440532013000\n'); // false: contains a newline
isValidIban(''); // false
```

Supported codes and lengths come from the bundled `IBAN_CODE_LENGTHS` object. The validator
does not enforce country-specific bank/account character patterns or domestic checksums, and
does not confirm that a bank account exists.

[Source](../src/validators/is-valid-iban/is-valid-iban.ts)

## isValidIbanCountryCode

```ts
function isValidIbanCountryCode(countryCode: string): boolean;
```

Looks up a country code in `IBAN_CODE_LENGTHS`. Callers should supply a two-letter uppercase
ASCII code. The lookup is case-sensitive and does not trim whitespace, remove separators,
or convert lowercase letters.

| Parameter     | Type     | Description                                 |
| ------------- | -------- | ------------------------------------------- |
| `countryCode` | `string` | The uppercase IBAN country code to look up. |

**Returns:** `true` if the string names an own or inherited property of `IBAN_CODE_LENGTHS`;
otherwise, `false`.

```ts
isValidIbanCountryCode('DE'); // true
isValidIbanCountryCode('GB'); // true
isValidIbanCountryCode('de'); // false: case-sensitive
isValidIbanCountryCode(' DE '); // false: whitespace is not removed
isValidIbanCountryCode('D-E'); // false: hyphens are not removed
isValidIbanCountryCode('ZZ'); // false: unsupported code
isValidIbanCountryCode(''); // false
isValidIbanCountryCode('toString'); // true: inherited property
```

The function uses JavaScript's `in` operator, which also finds inherited properties such as
`toString`, `constructor`, and `__proto__`. It does not enforce the two-letter code format.
It does not validate a complete IBAN's length or checksum, or confirm that an account exists.
Use `isValidIban` to check a complete IBAN; that validator normalizes its input before calling
this function.

[Source](../src/validators/is-valid-iban-country-code/is-valid-iban-country-code.ts)

## IBAN_CODE_LENGTHS

An object mapping each supported uppercase IBAN code to its required total length, including
the country code and two check digits. `isValidIbanCountryCode` uses this object for its lookup,
and `isValidIban` uses it to check support and normalized length.

```ts
IBAN_CODE_LENGTHS.DE; // 22
IBAN_CODE_LENGTHS.GB; // 22
IBAN_CODE_LENGTHS.GR; // 27
IBAN_CODE_LENGTHS.NO; // 15

Object.keys(IBAN_CODE_LENGTHS); // All supported codes
```

The declaration uses `as const`, preserving readonly properties and literal lengths in
TypeScript. Treat the object as read-only; it is not frozen at runtime.

The complete mapping is maintained in the [source](../src/enums/iban-code-lengths.type.ts).

## IbanCode

```ts
type IbanCode = keyof typeof IBAN_CODE_LENGTHS;
```

A TypeScript union of the uppercase keys in `IBAN_CODE_LENGTHS`. This type is erased at runtime
and does not validate arbitrary strings.

```ts
const code: IbanCode = 'GR';
const expectedLength = IBAN_CODE_LENGTHS[code]; // 27

// const unsupportedCode: IbanCode = 'ZZ'; // TypeScript error
```

[Source](../src/enums/iban-code-lengths.type.ts)

## Internal utilities

These functions support the validators inside this repository. Import them directly from their
source files when working on the library, as shown below. They are not public package APIs.

### mod97

```ts
function mod97(input: string): number;
```

Computes the remainder of a decimal integer string divided by 97 without converting the whole
string to a JavaScript number. It initializes the remainder from the first two digits, then
processes up to seven more digits at a time to keep intermediate numbers within the safe range.

| Parameter | Type     | Description                                       |
| --------- | -------- | ------------------------------------------------- |
| `input`   | `string` | A nonempty string of ASCII digits, of any length. |

**Returns:** An integer from `0` to `96` for a valid digit string. Leading zeros are supported.
An empty string returns `NaN`.

```ts
// Repository-root example; adjust the relative path for other source locations.
import { mod97 } from './src/utilities/mod-97/mod-97.utility.ts';

mod97('123456789'); // 39
mod97('987654321'); // 30
mod97('97'); // 0
mod97('00097'); // 0
mod97('9007199254740993'); // 33
mod97('370400440532013000131489'); // 1
mod97(''); // NaN
```

The helper does not validate or normalize input. Letters, signs, separators, and other
nondigit characters are outside its input contract: `parseInt` can partially parse a fragment
or produce `NaN`. Validate inputs before calling it. `isValidIban` performs its own checks and
letter conversion before using this helper.

[Source](../src/utilities/mod-97/mod-97.utility.ts)

### removeCharacterFromStringUtility

```ts
function removeCharacterFromStringUtility(input: string, charactersToRemove: string[]): string;
```

Removes every match of each regular expression pattern from a string. Patterns are applied
in array order with the global (`g`) flag and case-sensitive matching.

| Parameter            | Type       | Description                                  |
| -------------------- | ---------- | -------------------------------------------- |
| `input`              | `string`   | The string to process.                       |
| `charactersToRemove` | `string[]` | Regular expression source strings to remove. |

**Returns:** The string after every pattern has been applied. An empty pattern list leaves the
input unchanged. The supplied array is not modified.

**Throws:** `SyntaxError` if a pattern is not a valid regular expression, even when the input
is empty or an earlier pattern has removed all characters.

```ts
// Repository-root example; adjust the relative path for other source locations.
import { removeCharacterFromStringUtility } from './src/utilities/remove-character-from-strings/remove-character-from-strings.utility.ts';

removeCharacterFromStringUtility('4111 1111-1111', [' ', '-']); // '411111111111'
removeCharacterFromStringUtility('a1b2c3', ['[0-9]']); // 'abc'
removeCharacterFromStringUtility('a.b.c', ['\\.']); // 'abc'
removeCharacterFromStringUtility('a.b', ['.']); // '' (a regex wildcard)
removeCharacterFromStringUtility('aAbAa', ['a']); // 'AbA' (case-sensitive)
removeCharacterFromStringUtility('a-b', []); // 'a-b'
removeCharacterFromStringUtility('a-b', ['-', 'ab']); // ''
removeCharacterFromStringUtility('a-b', ['ab', '-']); // 'ab'
removeCharacterFromStringUtility('abc', ['[']); // throws SyntaxError
```

Entries are regular expressions, so escape metacharacters when removing them literally. In a
JavaScript string, `'\\.'` represents the regex `\.` and removes literal periods. Later
patterns operate on the previous pattern's result, so changing the order can change the output.

[Source](../src/utilities/remove-character-from-strings/remove-character-from-strings.utility.ts)

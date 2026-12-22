# API reference

This reference describes the functions and related exports implemented in
`@mother-ofall-demos/custom-validators`. All functions are synchronous. The supported consumer
entry point is the package root; source paths shown below are implementation references, not
published import subpaths.
TypeScript declarations are included, and type-only exports have no runtime value.

Use the [public export index](#public-exports) to find functions and constants, and the
[public type index](#public-types) to find every exported option and derived type.
Signatures describe TypeScript inputs; each section separately records runtime input handling.
A passing result means only that the documented checks passed. Syntax and checksum checks do not
establish real-world existence, issuance, ownership, identity, registration, reachability or
authenticity, and do not verify digital signatures. In particular, [`isValidJwt`](#isvalidjwt)
checks token format without verifying its signature or claims.

Runtime constant objects, registries, and types derived from those objects are defined together
in `src/enums/*.enum.ts`. Independent type aliases and interfaces are defined in
`src/types/*.type.ts`. Executable helpers live in
`src/utilities/`. Public imports continue to use the package entry point.

## Shared input normalization

String-valued validators trim leading and trailing ECMAScript whitespace with
`String.prototype.trim()`, including tabs, line terminators, nonbreaking spaces and byte-order
marks. This includes identifier country/jurisdiction codes, card-expiry reference strings and
all date-range bounds. Empty strings retain each validator's format rule: for example, base64
accepts the empty encoding, while identifiers reject empty input. Date validators also accept
valid Date instances. Unsupported runtime types are rejected without coercion, including boxed
strings and objects with string-like methods.

`meetsPasswordPolicy`, `isUnicodeNormalized` and `hasConfusableCharacters` assess exact content
and do not trim. Numeric validators retain their documented numeric contracts. Configuration tokens such
as units, normalization forms, option values and symbol lists remain exact. Case folding,
separator handling and Unicode conversion remain format-specific; no global interior
whitespace removal, case folding, Unicode normalization, transliteration or decoding occurs.

These rules change acceptance of padded values and replace legacy coercion or non-string
exceptions with rejection. Validators return results rather than normalized values. Consumers
that store, compare, decode or verify input must apply the same trimming explicitly.

## Invalid and empty inputs

For primary data arguments, the following results assume that other required arguments and
options are valid. Non-string runtime inputs include numbers, booleans, bigints, symbols,
arrays, plain objects, functions and boxed strings; string validators do not coerce them.

| Function group                                     | `null`, `undefined` and unsupported runtime types | Empty string `''` or whitespace-only string                                                          |
| -------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Other boolean string/date validators               | `false`                                           | `false` after trimming.                                                                              |
| `isValidBase64`                                    | `false`                                           | `true`: the empty encoding represents zero bytes.                                                    |
| `isUnicodeNormalized`                              | `false`                                           | Empty input passes for a supported form; whitespace must already be in that form, without trimming.  |
| `hasConfusableCharacters`                          | `false`                                           | Empty input returns `false`; whitespace is checked against the bundled confusables without trimming. |
| `meetsPasswordPolicy`                              | `false`                                           | `false` for empty input with the default policy; whitespace counts toward length.                    |
| `detectCardBrand`, `getNationalIdCoverage`         | `undefined`                                       | `undefined`.                                                                                         |
| Numeric validators other than `isValidCoordinates` | `false` for non-number data arguments             | `false` without conversion to a number.                                                              |

`meetsPasswordPolicy('', { minLength: 0 })` passes; other configured requirements still apply.
Whitespace-only passwords can pass when their exact code-point length and other requirements
satisfy the policy. `isValidJson('null')` passes, while a runtime `null` value returns `false`.
For Unicode normalization, `isUnicodeNormalized('\u00a0', 'NFKC')` returns `false` because a
nonbreaking space normalizes to an ASCII space; `isUnicodeNormalized('')` returns `true`.
`hasConfusableCharacters('\u00a0')` returns `true`, while ASCII spaces return `false`.

`isValidCoordinates` preserves JavaScript relational coercion: `null`, empty strings and
whitespace-only strings compare as zero and can pass in either position. `undefined` fails;
an evaluated Symbol throws `TypeError`, and errors from conversion hooks propagate. See its
[runtime contract](#isvalidcoordinates) for the other accepted non-number values.

Required country/jurisdiction arguments reject `null`, `undefined`, non-strings and empty
strings. Optional arguments use their documented defaults when omitted or `undefined`; this
includes the current card-expiry reference date. Undefined date-range bounds leave that side
open, whereas `null` and empty bounds fail. Null, array and non-object options fail; omitted
required decimal-precision options fail. Unsupported port range selectors can throw, as
documented under [`isValidPort`](#isvalidport).

## Public exports

The package exports 71 functions, 9 runtime constants and 20 types. Import them from the
package entry point:

```ts
import {
    isInteger,
    isSafeInteger,
    isMultipleOf,
    hasValidDecimalPrecision,
    type DecimalPrecisionOptions,
    isValidPercentage,
    type PercentOptions,
    isValidLuhn,
    isValidMod97,
    isValidMod11,
    isValidCreditCardNumber,
    detectCardBrand,
    type CardBrand,
    isValidCardExpiry,
    isValidIsoDate,
    isValidDateRange,
    type DateRangeOptions,
    isValidUnixTimestamp,
    type UnixTimestampUnit,
    isLeapYear,
    isValidIban,
    isValidIbanCountryCode,
    isValidBic,
    isValidVat,
    VAT_COUNTRIES,
    type VatCountry,
    VAT_PREFIXES,
    type VatPrefix,
    VAT_ALGORITHM_GROUPS,
    type VatAlgorithmGroup,
    VAT_COUNTRY_ALGORITHMS,
    type VatCountryAlgorithm,
    isValidGreekAfm,
    isValidGreekAmka,
    isValidUsSsn,
    isValidPassportNumber,
    isValidDriverLicenseNumber,
    type DriverLicenseJurisdiction,
    isValidNationalId,
    getNationalIdCoverage,
    type NationalIdCoverage,
    PASSPORT_COUNTRIES,
    type PassportCountry,
    PASSPORT_NUMBER_FORMATS,
    type PassportNumberFormat,
    isValidIsin,
    isValidCusip,
    isValidSedol,
    isValidIsbn10,
    isValidIsbn13,
    isValidIssn,
    isValidEan8,
    isValidEan13,
    isValidUpcA,
    isValidGtin,
    isValidAbaRouting,
    isValidImei,
    isValidVin,
    isValidLei,
    isValidIPv4,
    isValidIPv6,
    isValidPrivateIp,
    isValidPublicIp,
    isValidMacAddress,
    isValidCidr,
    isValidDomainName,
    isValidDomainNameExtension,
    isValidPort,
    isValidUrl,
    isValidCorsOrigin,
    hasConfusableCharacters,
    isUnicodeNormalized,
    type UnicodeNormalizationForm,
    isValidSlug,
    isValidUuid,
    isValidHostname,
    isValidEmail,
    isDisposableEmail,
    isValidUsername,
    type UsernameOptions,
    meetsPasswordPolicy,
    type PasswordPolicy,
    isValidPhone,
    isValidE164,
    isValidHexColor,
    isValidSemver,
    isValidCronExpression,
    isValidJson,
    isValidBase64,
    isValidJwt,
    isValidHex,
    type HexOptions,
    isValidCoordinates,
    DOMAIN_NAMES_EXTENSIONS,
    type DomainNamesExtensions,
    isValidCurrencyCode,
    CURRENCY_CODES,
    type CurrencyCode,
    IBAN_CODE_LENGTHS,
    type IbanCode,
} from '@mother-ofall-demos/custom-validators';
```

| Export                                                                                        | Purpose                                                         |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| [`isInteger`](#isinteger)                                                                     | Check whether a value is an integer number.                     |
| [`isSafeInteger`](#issafeinteger)                                                             | Check whether a value is an integer in the safe range.          |
| [`isMultipleOf`](#ismultipleof)                                                               | Check exact decimal divisibility with a nonzero divisor.        |
| [`hasValidDecimalPrecision`, `DecimalPrecisionOptions`](#hasvaliddecimalprecision)            | Check maximum integer and fraction digits of a finite number.   |
| [`isValidPercentage`, `PercentOptions`](#isvalidpercentage)                                   | Check a numeric percentage against configurable bounds.         |
| [`isValidLuhn`](#isvalidluhn)                                                                 | Check a decimal Luhn checksum.                                  |
| [`isValidMod97`](#isvalidmod97)                                                               | Check a decimal modulo-97 remainder of one.                     |
| [`isValidMod11`](#isvalidmod11)                                                               | Check decimal whole-number divisibility by 11.                  |
| [`isValidCreditCardNumber`](#isvalidcreditcardnumber)                                         | Check a 16-digit card number using Luhn.                        |
| [`detectCardBrand`, `CardBrand`](#detectcardbrand)                                            | Identify a card brand from supported IIN/BIN prefixes.          |
| [`isValidCardExpiry`](#isvalidcardexpiry)                                                     | Check a card expiry against an inclusive reference month.       |
| [`isValidIsoDate`](#isvalidisodate)                                                           | Check calendar dates and timezone-qualified ISO timestamps.     |
| [`isValidDateRange`, `DateRangeOptions`](#isvaliddaterange)                                   | Check a date against inclusive or exclusive bounds.             |
| [`isValidUnixTimestamp`, `UnixTimestampUnit`](#isvalidunixtimestamp)                          | Check a whole Unix timestamp in seconds or milliseconds.        |
| [`isLeapYear`](#isleapyear)                                                                   | Check Gregorian leap-year rules for a four-digit year string.   |
| [`isValidIban`](#isvalidiban)                                                                 | Check an IBAN's format, length, and mod-97 checksum.            |
| [`isValidIbanCountryCode`](#isvalidibancountrycode)                                           | Look up an uppercase IBAN country code.                         |
| [`isValidBic`](#isvalidbic)                                                                   | Check a BIC's structure using supported IBAN codes.             |
| [`isValidVat`](#isvalidvat)                                                                   | Check recognized VAT formats and national checksums.            |
| [`isValidGreekAfm`](#isvalidgreekafm)                                                         | Check a Greek AFM's format and checksum.                        |
| [`isValidGreekAmka`](#isvalidgreekamka)                                                       | Check an AMKA's format, DDMMYY date, and Luhn checksum.         |
| [`isValidUsSsn`](#isvalidusssn)                                                               | Trim and check a hyphenated US SSN's implemented rules.         |
| [`isValidNationalId`, `getNationalIdCoverage`, `NationalIdCoverage`](#national-id-validation) | Check selected national ID schemes and look up coverage.        |
| [`isValidPassportNumber`](#isvalidpassportnumber)                                             | Check a passport's national format or broad fallback.           |
| [`isValidDriverLicenseNumber`, `DriverLicenseJurisdiction`](#isvaliddriverlicensenumber)      | Check a selected issuing jurisdiction's licence-number profile. |
| [`PASSPORT_COUNTRIES`, `PassportCountry`](#passport-countries)                                | Country/territory inventory and its code union.                 |
| [`PASSPORT_NUMBER_FORMATS`, `PassportNumberFormat`](#passport-number-formats)                 | National profiles, evidence, scope, and sources.                |
| [`isValidIsin`](#isvalidisin)                                                                 | Check an ISIN's format and expanded Luhn checksum.              |
| [`isValidCusip`](#isvalidcusip)                                                               | Check a CUSIP's implemented format and checksum.                |
| [`isValidSedol`](#isvalidsedol)                                                               | Check the implemented SEDOL format and checksum.                |
| [`isValidIsbn10`](#isvalidisbn10)                                                             | Check ISBN-10 format and its modulo-11 checksum.                |
| [`isValidIsbn13`](#isvalidisbn13)                                                             | Check ISBN-13 format and its modulo-10 checksum.                |
| [`isValidIssn`](#isvalidissn)                                                                 | Check a hyphenated ISSN's format and modulo-11 checksum.        |
| [`isValidEan8`](#isvalidean8)                                                                 | Check eight ASCII digits and the GS1 modulo-10 checksum.        |
| [`isValidEan13`](#isvalidean13)                                                               | Check thirteen ASCII digits and the GS1 modulo-10 checksum.     |
| [`isValidUpcA`](#isvalidupca)                                                                 | Check twelve ASCII digits and the GS1 modulo-10 checksum.       |
| [`isValidGtin`](#isvalidgtin)                                                                 | Strip non-ASCII-digit characters and check a GTIN checksum.     |
| [`isValidAbaRouting`](#isvalidabarouting)                                                     | Check nine routing-number digits and a 3-7-1 checksum.          |
| [`isValidImei`](#isvalidimei)                                                                 | Check 15 ASCII digits and a Luhn checksum.                      |
| [`isValidVin`](#isvalidvin)                                                                   | Check a 17-character VIN and its modulo-11 checksum.            |
| [`isValidLei`](#isvalidlei)                                                                   | Check a 20-character LEI and its modulo-97 checksum.            |
| [`isValidIPv4`](#isvalidipv4)                                                                 | Check four numeric address parts in the range 0–255.            |
| [`isValidIPv6`](#isvalidipv6)                                                                 | Check full, compressed, mixed, and scoped IPv6 address syntax.  |
| [`isValidPrivateIp`](#isvalidprivateip)                                                       | Match RFC 1918 IPv4 and RFC 4193 unique-local IPv6 ranges.      |
| [`isValidPublicIp`](#isvalidpublicip)                                                         | Exclude non-global and special-purpose IP address space.        |
| [`isValidMacAddress`](#isvalidmacaddress)                                                     | Check a 48-bit MAC address in a supported notation.             |
| [`isValidCidr`](#isvalidcidr)                                                                 | Check an IP address and its decimal prefix length.              |
| [`isValidDomainName`](#isvaliddomainname)                                                     | Check ASCII hostname syntax and a bundled top-level extension.  |
| [`isValidDomainNameExtension`](#isvaliddomainnameextension)                                   | Look up an exact lowercase top-level extension.                 |
| [`isValidPort`](#isvalidport)                                                                 | Check an integer port number against an inclusive range.        |
| [`isValidUrl`](#isvalidurl)                                                                   | Check an absolute HTTP(S) URL and its hostname syntax.          |
| [`isValidCorsOrigin`](#isvalidcorsorigin)                                                     | Check an HTTP(S) origin with a host and optional port.          |
| [`hasConfusableCharacters`](#hasconfusablecharacters)                                         | Detect bundled non-ASCII lookalikes of printable ASCII text.    |
| [`isUnicodeNormalized`, `UnicodeNormalizationForm`](#isunicodenormalized)                     | Check NFC, NFD, NFKC or NFKD normalization.                     |
| [`isValidSlug`](#isvalidslug)                                                                 | Check a slug of ASCII letters, digits and hyphens.              |
| [`isValidUuid`](#isvaliduuid)                                                                 | Check UUID format, version 1–5 and supported variant fields.    |
| [`isValidHostname`](#isvalidhostname)                                                         | Check the implemented single-label ASCII hostname format.       |
| [`isValidEmail`](#isvalidemail)                                                               | Search for the implemented ASCII email pattern.                 |
| [`isDisposableEmail`](#isdisposableemail)                                                     | Check a mail domain against the bundled disposable-domain list. |
| [`isValidUsername`, `UsernameOptions`](#isvalidusername)                                      | Check a username's length and configurable ASCII symbols.       |
| [`meetsPasswordPolicy`, `PasswordPolicy`](#meetspasswordpolicy)                               | Check configurable password length and pattern requirements.    |
| [`isValidPhone`](#isvalidphone)                                                               | Check 2–15 ASCII digits with an optional leading plus.          |
| [`isValidE164`](#isvalide164)                                                                 | Check E.164-style phone number syntax with an optional `+`.     |
| [`isValidHexColor`](#isvalidhexcolor)                                                         | Check #RGB or #RRGGBB hexadecimal color syntax.                 |
| [`isValidSemver`](#isvalidsemver)                                                             | Check SemVer syntax, including prerelease and build metadata.   |
| [`isValidCronExpression`](#isvalidcronexpression)                                             | Check five-field crontab schedule syntax and field bounds.      |
| [`isValidJson`](#isvalidjson)                                                                 | Check that a string is one complete, valid JSON text.           |
| [`isValidBase64`](#isvalidbase64)                                                             | Check padded base64 text in the standard RFC 4648 alphabet.     |
| [`isValidJwt`](#isvalidjwt)                                                                   | Check the three-part compact JWT format.                        |
| [`isValidHex`, `HexOptions`](#isvalidhex)                                                     | Check hexadecimal digits, length and prefix policy.             |
| [`isValidCoordinates`](#isvalidcoordinates)                                                   | Check inclusive latitude and longitude ranges in degrees.       |
| [`DOMAIN_NAMES_EXTENSIONS`](#domain_names_extensions)                                         | Bundled lowercase top-level extensions, including xn-- forms.   |
| [`DomainNamesExtensions`](#domainnamesextensions)                                             | Element type of the bundled extension array.                    |
| [`isValidCurrencyCode`](#isvalidcurrencycode)                                                 | Look up a bundled currency code without regard to case.         |
| [`CURRENCY_CODES`](#currency_codes)                                                           | Bundled list of uppercase currency codes.                       |
| [`CurrencyCode`](#currencycode)                                                               | TypeScript union of the bundled uppercase codes.                |
| [`IBAN_CODE_LENGTHS`](#iban_code_lengths)                                                     | Look up supported IBAN codes and their lengths.                 |
| [`IbanCode`](#ibancode)                                                                       | TypeScript union of the supported IBAN codes.                   |
| [`VAT_COUNTRIES`, `VatCountry`](#vat-registries)                                              | Worldwide inventory and its country-code union.                 |
| [`VAT_PREFIXES`, `VatPrefix`](#vat-registries)                                                | Recognized jurisdiction prefixes and their union.               |
| [`VAT_ALGORITHM_GROUPS`, `VatAlgorithmGroup`](#vat-registries)                                | Selected mathematical families and their union.                 |
| [`VAT_COUNTRY_ALGORITHMS`, `VatCountryAlgorithm`](#vat-registries)                            | Exact country-to-family mapping and key union.                  |

The [internal utilities](#internal-utilities) are implementation helpers and are not exported
from the package entry point. The package's export map does not expose utility subpaths.

`isInteger` and `isSafeInteger` accept `unknown`. Other TypeScript signatures describe the
intended input types; runtime rejection results, empty values and coercion exceptions follow
the [invalid and empty input rules](#invalid-and-empty-inputs). `isValidCardExpiry` and
`isValidDateRange` accept strings or Dates.

Option objects are read through ordinary property access. Getters can execute and their errors
can propagate as specified in each function's section. These APIs do not promise to accept
arbitrary proxies or objects with overridden methods without exceptions.
Check the type of unknown input before calling a string validator:

```ts
const input: unknown = 'DE89370400440532013000';
const valid = typeof input === 'string' && isValidIban(input); // true
```

## Public types

All 20 types below are exported from the package root. Use `import type` or inline `type`
specifiers. The linked contracts include complete definitions, accepted values, defaults and
validation rules. Object types describe configuration or metadata; they do not themselves
validate values. Readonly annotations are compile-time constraints and do not freeze objects.

| Type                                                                     | Meaning and contract                                                  | Definition source                                         |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------- | --------------------------------------------------------- |
| [`CardBrand`](#detectcardbrand)                                          | Supported lowercase card-brand literals.                              | [Source](../src/enums/card-brand-prefix-ranges.enum.ts)   |
| [`IbanCode`](#ibancode)                                                  | Keys of the bundled IBAN length mapping.                              | [Source](../src/enums/iban-code-lengths.enum.ts)          |
| [`VatCountry`](#vat_countries-and-vatcountry)                            | Country keys in the VAT inventory.                                    | [Source](../src/enums/vat-countries.enum.ts)              |
| [`VatPrefix`](#vat_prefixes-and-vatprefix)                               | Recognized VAT prefix literals.                                       | [Source](../src/enums/vat-prefixes.enum.ts)               |
| [`VatAlgorithmGroup`](#vat_algorithm_groups-and-vatalgorithmgroup)       | VAT mathematical and classification family names.                     | [Source](../src/enums/vat-algorithm-groups.enum.ts)       |
| [`VatCountryAlgorithm`](#vat_country_algorithms-and-vatcountryalgorithm) | Country keys of the inverse VAT mapping, not family names.            | [Source](../src/enums/vat-country-algorithms.enum.ts)     |
| [`CurrencyCode`](#currencycode)                                          | Uppercase literals in the bundled currency tuple.                     | [Source](../src/enums/currency-codes.enum.ts)             |
| [`PassportCountry`](#passport-countries)                                 | Passport country keys, including XK.                                  | [Source](../src/enums/passport-countries.enum.ts)         |
| [`PassportNumberFormat`](#passport-number-formats)                       | Readonly profile pattern, scope, evidence category and source URLs.   | [Source](../src/types/passport-number-formats.type.ts)    |
| [`NationalIdCoverage`](#national-id-validation)                          | Coverage status union; complete status meanings are documented below. | [Source](../src/types/national-id-coverage.type.ts)       |
| [`DriverLicenseJurisdiction`](#isvaliddriverlicensenumber)               | Implemented national or qualified jurisdiction keys.                  | [Source](../src/enums/driver-license-rules.enum.ts)       |
| [`DomainNamesExtensions`](#domainnamesextensions)                        | Exact lowercase literals in the bundled TLD tuple.                    | [Source](../src/enums/domain-names-extensions.enum.ts)    |
| [`PercentOptions`](#isvalidpercentage)                                   | Optional numeric bounds and endpoint flags.                           | [Source](../src/types/percent-options.type.ts)            |
| [`DecimalPrecisionOptions`](#hasvaliddecimalprecision)                   | Independent maximum integer and fraction digit counts.                | [Source](../src/types/decimal-precision-options.type.ts)  |
| [`DateRangeOptions`](#isvaliddaterange)                                  | Date or string bounds and endpoint flags.                             | [Source](../src/types/date-range-options.type.ts)         |
| [`UnixTimestampUnit`](#isvalidunixtimestamp)                             | The exact literals seconds and milliseconds.                          | [Source](../src/types/unix-timestamp-unit.type.ts)        |
| [`UsernameOptions`](#isvalidusername)                                    | Length bounds and a replacement set of permitted symbols.             | [Source](../src/types/username-options.type.ts)           |
| [`PasswordPolicy`](#meetspasswordpolicy)                                 | Code-point lengths, ASCII class minimums and RegExp requirements.     | [Source](../src/types/password-policy.type.ts)            |
| [`HexOptions`](#isvalidhex)                                              | Digit-count bounds and hexadecimal prefix policy.                     | [Source](../src/types/hex-options.type.ts)                |
| [`UnicodeNormalizationForm`](#isunicodenormalized)                       | The exact literals NFC, NFD, NFKC and NFKD.                           | [Source](../src/types/unicode-normalization-form.type.ts) |

```ts
import { isValidUsername, type UsernameOptions } from '@mother-ofall-demos/custom-validators';

const options: UsernameOptions = { minLength: 4, maxLength: 20, allowedSymbols: '_-' };
isValidUsername('demo_user', options); // true
isValidUsername('demo user', options); // false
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
[`isSafeInteger`](#issafeinteger) when the safe-integer range is required.

[Source](../src/validators/is-integer/is-integer.validator.ts)

## isSafeInteger

```ts
function isSafeInteger(value: unknown): boolean;
```

Checks whether a value is a safe integer number primitive, following `Number.isSafeInteger`
semantics without coercion or normalization.

| Parameter | Type      | Description         |
| --------- | --------- | ------------------- |
| `value`   | `unknown` | The value to check. |

**Returns:** `true` for integer number primitives between `Number.MIN_SAFE_INTEGER`
(−9,007,199,254,740,991) and `Number.MAX_SAFE_INTEGER` (9,007,199,254,740,991), inclusive,
including `0` and `-0`; otherwise, `false`. Fractions, unsafe integers, `NaN`, infinities,
strings, bigints, boxed numbers, and other non-number values return `false` without coercion.

```ts
isSafeInteger(42); // true
isSafeInteger(-7); // true
isSafeInteger(3.0); // true
isSafeInteger(-0); // true
isSafeInteger(Number.MIN_SAFE_INTEGER); // true
isSafeInteger(Number.MAX_SAFE_INTEGER); // true
isSafeInteger(Number.MIN_SAFE_INTEGER - 1); // false
isSafeInteger(Number.MAX_SAFE_INTEGER + 1); // false
isSafeInteger(3.14); // false
isSafeInteger('42'); // false
isSafeInteger(42n); // false
isSafeInteger(new Number(42)); // false
isSafeInteger(NaN); // false
isSafeInteger(Infinity); // false
isSafeInteger(null); // false
```

The result is a plain boolean rather than a TypeScript type predicate. Rejection does not
prove that a value is not a number. The check uses the represented value and cannot detect
rounding that happened before the call; for example, `1 + Number.EPSILON / 2` rounds to `1`
and passes.

[Source](../src/validators/is-safe-integer/is-safe-integer.validator.ts)

## isMultipleOf

```ts
function isMultipleOf(value: number, multiple: number): boolean;
```

Checks whether a finite number is an exact integer multiple of a finite, nonzero divisor.
Positive, negative and fractional arguments are supported. Each number is interpreted as the
exact decimal value of its shortest `Number.prototype.toString()` spelling, including scientific
notation. Coefficients are scaled to a common power of ten and compared with BigInt arithmetic;
there is no floating-point remainder, quotient rounding, or tolerance.

| Parameter  | Type     | Description                                             |
| ---------- | -------- | ------------------------------------------------------- |
| `value`    | `number` | Finite numeric value whose divisibility is checked.     |
| `multiple` | `number` | Finite, nonzero divisor; may be negative or fractional. |

**Returns:** a plain boolean: `true` when the exact decimal quotient is an integer; otherwise,
`false`. Both `0` and `-0` values pass for every finite nonzero divisor. A divisor of `0` or `-0`
always fails, including `(0, 0)`. NaN, infinities, and non-number runtime inputs in either
position fail without coercion, including numeric strings, bigints, boxed numbers, symbols,
and missing arguments. No exceptions are intentionally thrown for invalid inputs.

This decimal policy makes `(0.3, 0.1)` and `(1, 0.1)` pass despite binary floating-point
remainders. It does not repair earlier arithmetic: `0.1 + 0.2` arrives as
`0.30000000000000004` and is not an exact multiple of `0.1`. Numbers just above or below a
multiple are rejected. All finite magnitudes are supported, including scientific notation,
subnormal values and ratios whose JavaScript quotient would overflow or underflow.

There is no safe-integer restriction, but precision may already have been lost before the call.
The shortest decimal spelling of an unsafe integer can differ from its exact stored binary
integer. For example, `1000000000000000100` is spelled as written but its stored integer is
`1000000000000000128n`. This validator uses decimal `1000000000000000100`, so it is a multiple
of `100`, but not of `16`. It consistently checks the decimal spelling rather than the exact
binary expansion, source literal, or intended value. Strings and BigInt inputs are unsupported.

```ts
isMultipleOf(6, -3); // true
isMultipleOf(-6, -3); // true
isMultipleOf(7, 3); // false
isMultipleOf(0.3, 0.1); // true
isMultipleOf(1, 0.1); // true
isMultipleOf(0.1 + 0.2, 0.1); // false
isMultipleOf(0, -3); // true
isMultipleOf(-0, 0.1); // true
isMultipleOf(0, 0); // false
isMultipleOf(6, -0); // false
isMultipleOf(0, Infinity); // false
isMultipleOf(NaN, 1); // false
isMultipleOf(1e-323, Number.MIN_VALUE); // true: 1e-323 / 5e-324 = 2
isMultipleOf(1e-308, 1e308); // false: no quotient underflow to zero
isMultipleOf(1e308, 1e-308); // true: no quotient overflow
```

[Source](../src/validators/is-multiple-of/is-multiple-of.validator.ts)

## hasValidDecimalPrecision

```ts
type DecimalPrecisionOptions = {
    readonly maxIntegerDigits?: number;
    readonly maxFractionDigits?: number;
};
function hasValidDecimalPrecision(value: number, options: DecimalPrecisionOptions): boolean;
```

Checks that a finite number has at most the configured number of digits before and after the
decimal point. Digits are counted from the number's shortest `Number.prototype.toString()`
spelling, decomposed into an exact decimal coefficient and exponent with the internal
[`numberToDecimalParts`](#numbertodecimalparts) utility. There is no scaling by powers of ten,
floating-point remainder, `toFixed` rounding, logarithm or tolerance.

| Parameter                   | Type                      | Description                                            |
| --------------------------- | ------------------------- | ------------------------------------------------------ |
| `value`                     | `number`                  | Finite number whose decimal digits are counted.        |
| `options`                   | `DecimalPrecisionOptions` | Digit limits; required, but every field is optional.   |
| `options.maxIntegerDigits`  | `number`                  | Maximum digits before the point; defaults to no limit. |
| `options.maxFractionDigits` | `number`                  | Maximum digits after the point; defaults to no limit.  |

Integer digits are the digits of the absolute integer part without leading zeros, so `0.5`
has none and `-123.4` has three. Fraction digits are the digits after the decimal point; a
number's shortest spelling never has trailing fraction zeros. The sign is not counted. Both
`0` and `-0` have no digits and pass every limit, including zero limits. A `maxIntegerDigits`
of `0` therefore accepts exactly the magnitudes below one.

Each missing or explicitly `undefined` limit is unlimited, as is `Infinity`. Other limits must
be non-negative safe integers; `-0` is accepted as zero. Each limit applies independently. A
SQL `NUMERIC(p, s)` or `DECIMAL(p, s)` column corresponds to
`{ maxIntegerDigits: p - s, maxFractionDigits: s }`. Other option properties are ignored, and
neither the value nor the options are mutated, including frozen objects.

**Returns:** a plain boolean: `true` when both digit counts are within their limits; otherwise,
`false`. NaN, infinities and non-number runtime values, including numeric strings, bigints and
boxed numbers, fail without coercion or calls to conversion hooks. Negative, fractional, NaN,
unsafe and non-number limits fail rather than being coerced or defaulted. Runtime options must
be a non-null object other than an array; missing options, primitives and functions fail. No
exceptions are intentionally thrown for invalid inputs.

**Throws:** errors from getters or proxies invoked while reading option properties propagate.

The decimal spelling avoids the common floating-point traps:

| Value    | Trap avoided                                                     | Counted digits         |
| -------- | ---------------------------------------------------------------- | ---------------------- |
| `1.005`  | `1.005 * 1000` is `1004.9999999999999`, not an integer.          | 1 integer, 3 fraction  |
| `0.07`   | `0.07 * 100` is `7.000000000000001`, not an integer.             | 0 integer, 2 fraction  |
| `0.1`    | The stored binary value has 55 fraction digits.                  | 0 integer, 1 fraction  |
| `1e-7`   | `String(1e-7)` is `'1e-7'`, which has no decimal point to split. | 0 integer, 7 fraction  |
| `1.5e-7` | Scientific notation shifts the coefficient's digits.             | 0 integer, 8 fraction  |
| `1e21`   | `String(1e21)` is `'1e+21'`, five characters long.               | 22 integer, 0 fraction |

All finite magnitudes are supported, from `Number.MIN_VALUE` (324 fraction digits) to
`Number.MAX_VALUE` (309 integer digits), without building large intermediate values.
Rounding before the call is not repaired: `0.1 + 0.2` arrives as `0.30000000000000004`, with
17 fraction digits, so round values with your own business rules first. The decimal spelling
of a large number can differ from its exact binary value: `1e23` is stored as
`99999999999999991611392`, which has 23 digits, but its decimal spelling `1e+23` counts 24.
This checks digit counts only, not ranges, divisibility or rounding behaviour; combine it with
[`isValidPercentage`](#isvalidpercentage) or [`isMultipleOf`](#ismultipleof) where needed.
Strings, including decimal strings that exceed double precision, are unsupported.

```ts
import {
    hasValidDecimalPrecision,
    type DecimalPrecisionOptions,
} from '@mother-ofall-demos/custom-validators';

const numeric5x2: DecimalPrecisionOptions = { maxIntegerDigits: 3, maxFractionDigits: 2 };
hasValidDecimalPrecision(999.99, numeric5x2); // true
hasValidDecimalPrecision(-999.99, numeric5x2); // true: the sign is not counted
hasValidDecimalPrecision(1000, numeric5x2); // false: four integer digits
hasValidDecimalPrecision(0.001, numeric5x2); // false: three fraction digits

hasValidDecimalPrecision(1.005, { maxFractionDigits: 3 }); // true
hasValidDecimalPrecision(0.07, { maxFractionDigits: 2 }); // true
hasValidDecimalPrecision(1e-7, { maxFractionDigits: 6 }); // false: 0.0000001
hasValidDecimalPrecision(1e21, { maxIntegerDigits: 21 }); // false: 22 integer digits
hasValidDecimalPrecision(0.5, { maxIntegerDigits: 0 }); // true: no integer digits
hasValidDecimalPrecision(0, { maxIntegerDigits: 0, maxFractionDigits: 0 }); // true
hasValidDecimalPrecision(0.1 + 0.2, { maxFractionDigits: 2 }); // false: 17 fraction digits
hasValidDecimalPrecision(Number.MAX_VALUE, {}); // true: no limits
hasValidDecimalPrecision(NaN, {}); // false
hasValidDecimalPrecision(1.5, { maxFractionDigits: -1 }); // false: malformed limit
```

[Source](../src/validators/has-valid-decimal-precision/has-valid-decimal-precision.validator.ts),
[options type](../src/types/decimal-precision-options.type.ts).

## isValidPercentage

```ts
type PercentOptions = {
    readonly min?: number;
    readonly max?: number;
    readonly minInclusive?: boolean;
    readonly maxInclusive?: boolean;
};
function isValidPercentage(value: number, options?: PercentOptions): boolean;
```

Checks a finite numeric percentage against configurable lower and upper bounds. The default
range is 0–100, including both endpoints. Decimals, `0`, and `-0` are supported.

| Parameter              | Type             | Description                                             |
| ---------------------- | ---------------- | ------------------------------------------------------- |
| `value`                | `number`         | Numeric percentage, without parsing or scaling.         |
| `options`              | `PercentOptions` | Optional range configuration; defaults to `{}`.         |
| `options.min`          | `number`         | Finite lower bound; defaults to `0`.                    |
| `options.max`          | `number`         | Finite upper bound, at least `min`; defaults to `100`.  |
| `options.minInclusive` | `boolean`        | Whether to include the lower bound; defaults to `true`. |
| `options.maxInclusive` | `boolean`        | Whether to include the upper bound; defaults to `true`. |

Each missing or explicitly `undefined` field uses its default independently. Custom bounds
may be negative or greater than 100, including ranges entirely outside 0–100. Equal bounds
accept only that number when both endpoints are inclusive; otherwise the range is empty.
Other option properties are ignored. The function does not mutate options, including frozen
objects; readonly TypeScript properties do not freeze an object at runtime.

**Returns:** a plain boolean: `true` when the finite numeric value satisfies both bounds;
otherwise `false`. NaN, infinities, reversed bounds, nonnumeric bounds and nonboolean inclusion
flags fail. Non-number runtime values, including numeric strings, percent-suffixed strings,
bigints and boxed numbers, fail without coercion. Runtime options must be a non-null object
other than an array; primitive values and functions fail. No exceptions are intentionally
thrown for invalid inputs.

**Throws:** errors from getters or proxies invoked while reading option properties propagate.

Comparisons use JavaScript numbers as represented, with no rounding, tolerance, safe-integer
restriction, normalization, or percent-sign removal. `0.5` means 0.5%, rather than 50%.
Floating-point rounding may already have occurred before the call; for example, `0.1 + 0.2`
exceeds `0.3`. This checks numeric range membership only, without imposing domain-specific
percentage rules.

```ts
import { isValidPercentage, type PercentOptions } from '@mother-ofall-demos/custom-validators';

isValidPercentage(25.5); // true
isValidPercentage(0); // true
isValidPercentage(100); // true
isValidPercentage(100.01); // false
isValidPercentage(NaN); // false
isValidPercentage(Infinity); // false
isValidPercentage(0, { minInclusive: false }); // false
isValidPercentage(100, { maxInclusive: false }); // false
isValidPercentage(0.5, { max: 1 }); // true: custom 0–1 range, without scaling
isValidPercentage(-25, { min: -50, max: 50 }); // true
isValidPercentage(150, { max: 200 }); // true
isValidPercentage(25, { min: 25, max: 25 }); // true: inclusive singleton
isValidPercentage(25, { min: 25, max: 25, maxInclusive: false }); // false: empty range
isValidPercentage(50, { min: 75, max: 25 }); // false: reversed bounds
isValidPercentage(0.1 + 0.2, { max: 0.3 }); // false: no rounding or tolerance

const openRange: PercentOptions = { min: 10, max: 90, minInclusive: false, maxInclusive: false };
isValidPercentage(50, openRange); // true
isValidPercentage(10, openRange); // false
```

[Source](../src/validators/is-valid-percent/is-valid-percent.validator.ts),
[options type](../src/types/percent-options.type.ts).

## isValidLuhn

```ts
function isValidLuhn(input: string): boolean;
```

Delegates to the shared decimal luhnChecksum after trimming. Requires nonempty ASCII digits of
any length, including the final control digit; zero and all-zero strings pass. Leading zeros and
arbitrary lengths are supported without whole-number conversion. Interior whitespace, separators
and Unicode digits fail. Checks mathematical consistency without identifier-specific structure
or issuance checks; generalized alphabet utilities remain internal.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

A public decimal Luhn checksum primitive that delegates to the existing
[`luhnChecksum`](#luhnchecksum-and-luhncheckdigit) utility with its default decimal alphabet.

| Parameter | Type     | Description                                                           |
| --------- | -------- | --------------------------------------------------------------------- |
| `input`   | `string` | Complete nonempty ASCII digit string including its final check digit. |

The rightmost digit has weight one; weights then alternate two and one moving left. Decimal
digits of doubled products are summed, and the complete total must be divisible by ten.
Only a zero utility remainder passes; nonzero remainders and `NaN` return `false`.

There is no fixed digit count, minimum payload size or prefix requirement. A single `0`
and all-zero strings pass the mathematical check. Leading zeros and the original input are
preserved. The algorithm works per digit without whole-number conversion, so the input is
not limited to safe-integer precision and has no imposed length cap.

This primitive checks mathematical consistency only. Identifier-specific structure, issuance,
ownership and usability are outside its scope. The underlying numeric utilities remain internal
package helpers.

```ts
import { isValidLuhn } from '@mother-ofall-demos/custom-validators';

isValidLuhn('79927398713'); // true
isValidLuhn('039337423'); // true
isValidLuhn('4111111111111111'); // true
isValidLuhn('378282246310005'); // true: no fixed digit count
isValidLuhn('00079927398713'); // true: leading zeros
isValidLuhn('0'); // true: single zero
isValidLuhn('0000'); // true: synthetic checksum example
isValidLuhn('79927398714'); // false: checksum
isValidLuhn('1'); // false: checksum
isValidLuhn('7992739871a'); // false: nondecimal character
isValidLuhn('7992 7398 713'); // false: spaces are not removed
isValidLuhn('7992-7398-713'); // false: hyphens are not removed
isValidLuhn('７9927398713'); // false: non-ASCII digit
isValidLuhn(''); // false
```

[Source](../src/validators/is-valid-luhn/is-valid-luhn.validator.ts)

## isValidMod97

```ts
function isValidMod97(input: string): boolean;
```

Validates nonempty ASCII digits after trimming before delegating to mod97 and requiring
remainder one. Zero and multiples of 97 fail. Leading zeros, arbitrary lengths and values beyond
safe-integer precision are supported without whole-number conversion. Interior whitespace,
separators, letters, rearrangement and Unicode conversion are unsupported. Callers prepare their
scheme's decimal sequence; passing establishes only mathematical consistency.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

A public checksum primitive that delegates to the existing [`mod97`](#mod97) utility after
validating the input. The passing condition is **remainder 1**, matching the library's IBAN
and LEI checks. Values divisible by 97, including zero, return `false`.

| Parameter | Type     | Description                                                 |
| --------- | -------- | ----------------------------------------------------------- |
| `input`   | `string` | Complete, already-prepared nonempty ASCII decimal sequence. |

There is no identifier length or check-digit width requirement. A single `1` passes, and
leading zeros are preserved. The utility processes digit chunks without whole-number
conversion, so the input has no safe-integer bound or imposed length cap.

```ts
import { isValidMod97 } from '@mother-ofall-demos/custom-validators';

isValidMod97('1'); // true
isValidMod97('01'); // true: leading zero
isValidMod97('98'); // true
isValidMod97('00098'); // true: leading zeros
isValidMod97('195'); // true
isValidMod97('370400440532013000131489'); // true: prepared decimal sequence
isValidMod97('0'); // false: remainder zero
isValidMod97('97'); // false: remainder zero
isValidMod97('9007199254740993'); // false: exact remainder is 33
isValidMod97('1a'); // false: partial parsing is not allowed
isValidMod97('1 '); // true (surrounding whitespace is trimmed)
isValidMod97('DE89370400440532013000'); // false: no scheme conversion
isValidMod97('000-98'); // false: hyphen is not removed
isValidMod97(''); // false
```

[Source](../src/validators/is-valid-mod97/is-valid-mod97.validator.ts)

## isValidMod11

```ts
function isValidMod11(input: string): boolean;
```

Delegates to decimalModulus(input, 11) after trimming and requires remainder zero. Requires
nonempty ASCII decimal digits; zero and all-zero strings pass. Leading zeros and arbitrary
lengths are preserved without whole-number conversion. Interior whitespace, separators, letters
and Unicode digits fail. This is unweighted whole-number divisibility; weighted schemes, X
controls and hybrid MOD 11,10 are separate. Does not establish identifier structure or issuance.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

A public whole-number divisibility primitive that delegates to
[`decimalModulus`](#decimalmodulus) with divisor `11`. The passing condition is
**remainder 0**, including zero and all-zero strings.

| Parameter | Type     | Description                                              |
| --------- | -------- | -------------------------------------------------------- |
| `input`   | `string` | Complete nonempty ASCII decimal integer string to check. |

There is no identifier length or check-digit width requirement. Leading zeros and the
original input are preserved. The utility processes digits individually without whole-number
conversion, so the input has no safe-integer bound or imposed length cap.

This rule is unweighted decimal divisibility. Positional weights, complements, letter-valued
check characters and hybrid MOD 11,10 algorithms are not applied. Identifier-specific checks
such as [`isValidIsbn10`](#isvalidisbn10) retain their own rules. Passing establishes only
mathematical divisibility, without checking identifier structure, issuance or usability.

```ts
import { isValidMod11 } from '@mother-ofall-demos/custom-validators';

isValidMod11('11'); // true
isValidMod11('00022'); // true: leading zeros
isValidMod11('121'); // true
isValidMod11('0'); // true
isValidMod11('0000'); // true: all-zero string
isValidMod11('12345678900987654321'); // true: exact large integer
isValidMod11('1'); // false
isValidMod11('12'); // false: nonzero remainder
isValidMod11('0306406152'); // false: ISBN checksum rules are different
isValidMod11('123456789X'); // false: X is not supported
isValidMod11('00-22'); // false: hyphen is not removed
isValidMod11('22 '); // true (surrounding whitespace is trimmed)
isValidMod11(''); // false
```

[Source](../src/validators/is-valid-mod11/is-valid-mod11.validator.ts)

## isValidCreditCardNumber

```ts
function isValidCreditCardNumber(cardNumber: string): boolean;
```

After trimming, removes every ASCII space and hyphen and requires exactly sixteen ASCII decimal
digits with a matching Luhn checksum. Leading zeros and sixteen zeros are supported. Interior
tabs, newlines, nonbreaking spaces and Unicode dashes or digits fail. Other digit counts fail
even with a valid checksum. Does not check brand, issuance, expiry, ownership or usability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether a string contains exactly 16 ASCII digits and satisfies the Luhn checksum.

| Parameter    | Type     | Description                                               |
| ------------ | -------- | --------------------------------------------------------- |
| `cardNumber` | `string` | The card number, optionally containing spaces or hyphens. |

All ASCII spaces (` `) and hyphens (`-`) are removed, including leading, trailing, and repeated
separators. After surrounding whitespace has been trimmed, every remaining character must be
an ASCII digit (`0`–`9`). Interior tabs, newlines and nonbreaking spaces, as well as Unicode
dashes and digits, are rejected.

```ts
isValidCreditCardNumber('4111111111111111'); // true
isValidCreditCardNumber('4111 1111 1111 1111'); // true
isValidCreditCardNumber('5555-5555-5555-4444'); // true
isValidCreditCardNumber(' --4111111111111111-- '); // true
isValidCreditCardNumber('4111111111111112'); // false: incorrect checksum
isValidCreditCardNumber('378282246310005'); // false: 15 digits
isValidCreditCardNumber('411111111111111a'); // false: contains a letter
isValidCreditCardNumber('4111111111111111\t'); // true (surrounding whitespace is trimmed)
isValidCreditCardNumber(''); // false
isValidCreditCardNumber('0000000000000000'); // true: satisfies Luhn
```

Numbers with any digit count other than 16 are rejected even if their checksum is valid.
The function does not check issuer prefixes, card issuance, expiration, or usability.

[Source](../src/validators/is-valid-credit-card-number/is-valid-credit-card-number.validator.ts)

## detectCardBrand

```ts
type CardBrand =
    'visa' | 'mastercard' | 'amex' | 'discover' | 'diners-club' | 'jcb' | 'unionpay' | 'maestro';

function detectCardBrand(cardNumber: string): CardBrand | undefined;
```

Matches complete leading digit prefixes against the bundled IIN/BIN ranges. After trimming,
removes every ASCII space and hyphen and requires ASCII digits throughout. Leading zeros are
preserved, and short prefixes can match when enough digits are present for a rule. Returns
undefined for malformed, incomplete or unsupported inputs. This identifies a brand prefix
without a length or Luhn check, issuer lookup or routing decision.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter    | Type     | Description                                                                    |
| ------------ | -------- | ------------------------------------------------------------------------------ |
| `cardNumber` | `string` | Complete number or leading digit prefix; ASCII spaces and hyphens are removed. |

| Brand         | Leading digits, with inclusive ranges                                                                    | Source                                                                                           |
| ------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `visa`        | `4`                                                                                                      | [Visa card input](https://design.visa.com/patterns/card-input/#recognizing-the-network)          |
| `mastercard`  | `51`–`55`, `2221`–`2720`                                                                                 | [Mastercard Rules §3.17][card-mastercard]                                                        |
| `amex`        | `34`, `37`                                                                                               | [Visa card input](https://design.visa.com/patterns/card-input/#recognizing-the-network)          |
| `discover`    | `6011`, `644`–`658`                                                                                      | [Discover Global Network IIN summary][card-discover]                                             |
| `diners-club` | `300`–`305`, `3095`, `36`, `38`–`39`                                                                     | [Discover Global Network IIN summary][card-discover]                                             |
| `jcb`         | `1800`, `2131`, `3088`–`3094`, `3096`–`3102`, `3112`–`3120`, `3158`–`3159`, `3337`–`3349`, `3528`–`3589` | [Discover Global Network IIN summary][card-discover], [Worldpay card input rules][card-worldpay] |
| `unionpay`    | `62`, `81`                                                                                               | [UnionPay brand guide][card-unionpay]                                                            |
| `maestro`     | `6390`, `67`                                                                                             | [Mastercard Rules §3.17][card-mastercard]                                                        |

The table gives one brand for each supported prefix. In particular, Discover's published
routing table labels `622126` and related ranges as UnionPay, so those prefixes return
`unionpay`. A full number follows the same prefix rules as a short input. The detector skips
account-number length, Luhn checksum and issuer lookup. Prefix matches cannot determine
whether a card was issued or which network will route a co-badged card.

```ts
import { detectCardBrand, type CardBrand } from '@mother-ofall-demos/custom-validators';

const brand: CardBrand | undefined = detectCardBrand('4111 1111 1111 1112'); // 'visa'
detectCardBrand('2221'); // 'mastercard'
detectCardBrand('37'); // 'amex'
detectCardBrand('3095'); // 'diners-club'
detectCardBrand('622126'); // 'unionpay'
detectCardBrand('222'); // undefined (incomplete prefix)
detectCardBrand('4111 **** 1111'); // undefined (masked digits)
```

[Source](../src/validators/detect-card-brand/detect-card-brand.validator.ts) ·
[Prefix table](../src/enums/card-brand-prefix-ranges.enum.ts)

[card-mastercard]: https://www.mastercard.com/content/dam/mccom/shared/business/support/rules-pdfs/mastercard-rules.pdf#page=80
[card-discover]: https://www.discoverglobalnetwork.com/content/dam/discover/en_us/dgn/docs/IPP-VAR-Enabler-Compliance.pdf#page=1
[card-worldpay]: https://docs.worldpay-bsh.securedataplatform.com/access/products/checkout/ios/card-validator
[card-unionpay]: https://m.unionpayintl.com/sg/mediaCenter/brandCenter/brandCarrier/

## isValidCardExpiry

```ts
function isValidCardExpiry(expiry: string | Date, referenceDate?: string | Date): boolean;
```

Accepts ASCII MM/YY, MM/YYYY, YYYY-MM or YYYY-MM-DD strings after trimming, and valid Dates.
Rejects impossible calendar dates without rollover and interprets two-digit years as 2000–2099.
Comparison includes the entire expiry month; Dates use the host's local calendar month. Both
string arguments are trimmed. The reference defaults to a new current Date on each call; supply
it explicitly for reproducibility. Checks expiry-month comparison without issuance or account
verification.

Uses the [shared input normalization rules](#shared-input-normalization); unsupported runtime types
are rejected without coercion.

Checks whether the expiry's calendar month is the reference month or later. The expiry month
is inclusive: a card expiring in November passes through November's final millisecond and
fails when the reference reaches December. Valid day and time components do not change the
comparison; supplied calendar dates must still exist.

| Parameter       | Type             | Description                                                  |
| --------------- | ---------------- | ------------------------------------------------------------ |
| `expiry`        | `string \| Date` | Expiry month or date in a supported format.                  |
| `referenceDate` | `string \| Date` | Optional reference date; defaults to the current local date. |

Both arguments accept the same formats:

| Input        | Interpretation                                                             |
| ------------ | -------------------------------------------------------------------------- |
| `MM/YY`      | Two-digit month and year; `00`–`99` mean 2000–2099 with no sliding window. |
| `MM/YYYY`    | Two-digit month and four-digit year.                                       |
| `YYYY-MM`    | Four-digit year and two-digit month.                                       |
| `YYYY-MM-DD` | Exact Gregorian calendar date, including leap-year checks.                 |
| Valid `Date` | Uses the host's local year and month; leaves the Date unchanged.           |

**Returns:** `true` when both inputs are valid and the expiry month is not earlier than the
reference month; otherwise, `false`. Empty strings, invalid Dates, unsupported formats, and
unsupported runtime types return `false`. The result is a plain boolean.

The omitted or explicitly `undefined` reference is created with `new Date()` on each call.
Supply a reference for reproducible results; Date inputs and the default reference depend
on the host's local time zone. The validator does not mutate either argument or set a
maximum future expiry. This check does not establish card issuance, active status, or
payment eligibility.

```ts
import { isValidCardExpiry } from '@mother-ofall-demos/custom-validators';

isValidCardExpiry('11/30', '2030-11-30'); // true: expiry month is inclusive
isValidCardExpiry('11/2030', '2030-12-01'); // false: expired
isValidCardExpiry('2030-12', '2030-11-01'); // true
isValidCardExpiry('2030-11-01', '2030-11-30'); // true: day does not affect comparison
isValidCardExpiry('01/69', '2069-01-31'); // true: two-digit year means 2069
isValidCardExpiry('2032-02-29', '2032-02-01'); // true: leap day
isValidCardExpiry('2030-02-30', '2030-01-01'); // false: impossible date
isValidCardExpiry(' 11/30 ', '2030-11-01'); // true (surrounding whitespace is trimmed)
isValidCardExpiry('invalid', '2030-11-01'); // false
isValidCardExpiry('11/30', 'invalid'); // false: invalid reference
isValidCardExpiry(new Date(NaN), '2030-11-01'); // false

const expiry = new Date(2030, 10, 1); // November in the host's local time zone
const reference = new Date(2030, 10, 30, 23, 59, 59, 999);
isValidCardExpiry(expiry, reference); // true

// Uses the current local month; the result depends on when it is called.
isValidCardExpiry('11/30');
```

Calendar-date validation reuses the internal `isValidDateParts` helper described under
[date-parts utility](#isvaliddateparts).

[Source](../src/validators/is-valid-card-expiry/is-valid-card-expiry.validator.ts)

## isValidIsoDate

```ts
function isValidIsoDate(value: string): boolean;
```

Accepts exact ASCII YYYY-MM-DD dates or YYYY-MM-DDTHH:mm:ss[.digits](Z|+HH:mm|-HH:mm) timestamps
after trimming, with lowercase t/z also supported. Years are 0000–9999 with Gregorian leap
rules; hours and offset hours are 00–23 and minutes/seconds are 00–59. Fractions have one or
more digits without conversion, rounding or a cap. No UTC conversion, clock lookup or zone
resolution occurs. Other ISO forms, leap seconds, 24:00, interior whitespace and rollover dates
fail. Checks calendar and syntax only.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a strict ISO calendar-date or timezone-qualified timestamp profile.

| Parameter | Type     | Description                                                      |
| --------- | -------- | ---------------------------------------------------------------- |
| `value`   | `string` | Complete calendar date or supported timestamp with a UTC offset. |

Accepts exact ASCII `YYYY-MM-DD` dates and timestamps in
`YYYY-MM-DDTHH:mm:ss[.digits](Z|+HH:mm|-HH:mm)` form. Fractional seconds are optional;
when present, the decimal point must be followed by one or more digits. The `T` and `Z`
markers may also be lowercase. Seconds and a timezone designator are required for timestamps.
The timestamp layout follows [RFC 3339's date/time grammar](https://www.rfc-editor.org/rfc/rfc3339.html#section-5.6),
with leap seconds excluded.

Years must have four digits, from `0000` through `9999`. Gregorian month lengths and leap-year
rules apply throughout that range, including year zero. The shared `isValidDateParts` utility
checks calendar dates without rollover; year zero uses the equivalent year-400 leap pattern.
Hours and offset hours must be `00`–`23`; minutes, seconds and offset minutes must be `00`–`59`.
Both `+00:00` and `-00:00` are accepted.

Checks written fields without converting to UTC, consulting the clock, resolving time zones or
verifying an offset's real-world use. Dates and local times skipped by a particular time zone
can pass when their written fields are valid. Fractional digits are not converted to numbers,
rounded or subject to a length cap. The original input is unchanged.

Partial, basic, week and ordinal dates, signed or expanded years, timezone-free and minute-only
timestamps, comma fractions, leap seconds, `24:00`, named time zones, durations and intervals are
unsupported.

```ts
import { isValidIsoDate } from '@mother-ofall-demos/custom-validators';

isValidIsoDate('2024-02-29'); // true
isValidIsoDate('0000-02-29'); // true: Gregorian leap rules include year zero
isValidIsoDate('2024-02-29T23:59:59Z'); // true
isValidIsoDate('2024-02-29t12:30:45.123456z'); // true: lowercase markers and fractions
isValidIsoDate('2024-02-29T12:30:45+05:30'); // true
isValidIsoDate('2024-02-29T12:30:45-00:00'); // true: offset syntax is accepted
isValidIsoDate('2023-02-29'); // false: not a leap year
isValidIsoDate('2024-04-31'); // false: no date rollover
isValidIsoDate('2024-02-29T24:00:00Z'); // false: hour out of range
isValidIsoDate('2016-12-31T23:59:60Z'); // false: leap seconds unsupported
isValidIsoDate('2024-02-29T12:30:45'); // false: timezone required
isValidIsoDate('2024-02-29T12:30Z'); // false: seconds required
isValidIsoDate('20240229'); // false: basic format unsupported
isValidIsoDate('2024-060'); // false: ordinal format unsupported
isValidIsoDate(' 2024-02-29 '); // true (surrounding whitespace is trimmed)
isValidIsoDate(''); // false
```

[Source](../src/validators/is-valid-iso-date/is-valid-iso-date.validator.ts)

## isValidDateRange

```ts
type DateRangeOptions = {
    readonly min?: string | Date;
    readonly max?: string | Date;
    readonly minInclusive?: boolean;
    readonly maxInclusive?: boolean;
};
function isValidDateRange(value: string | Date, options?: DateRangeOptions): boolean;
```

Accepts valid Dates and isValidIsoDate strings for the value and optional min/max bounds. All
date strings are trimmed before parsing. Date-only strings mean midnight UTC; timestamps apply
their written offsets; Dates use their millisecond time value. Exact comparison preserves every
fractional digit without rounding or host-zone dependence. Inclusive flags default to true;
omitted or undefined bounds leave a side open. Equal bounds pass only with both endpoints
inclusive; reversed bounds fail. Malformed bounds, flags and null/array/non-object options fail
without coercion. Option getter errors propagate. Checks range membership without issuance or
event verification.

Uses the [shared input normalization rules](#shared-input-normalization); unsupported runtime types
are rejected without coercion.

Checks whether a date falls within configurable lower and upper bounds, each of which may be
inclusive or exclusive. Both endpoints are included by default.

| Parameter              | Type               | Description                                            |
| ---------------------- | ------------------ | ------------------------------------------------------ |
| `value`                | `string \| Date`   | Date or ISO date/timestamp string to check.            |
| `options`              | `DateRangeOptions` | Optional range configuration; defaults to `{}`.        |
| `options.min`          | `string \| Date`   | Lower bound; omitted leaves the range open below.      |
| `options.max`          | `string \| Date`   | Upper bound; omitted leaves the range open above.      |
| `options.minInclusive` | `boolean`          | Whether to accept the lower bound; defaults to `true`. |
| `options.maxInclusive` | `boolean`          | Whether to accept the upper bound; defaults to `true`. |

The value and both bounds accept a valid `Date` or a string accepted by
[`isValidIsoDate`](#isvalidisodate): exact ASCII `YYYY-MM-DD` dates and
`YYYY-MM-DDTHH:mm:ss[.digits](Z|+HH:mm|-HH:mm)` timestamps, with years `0000`–`9999`.
Each argument is interpreted as an instant:

| Input        | Instant                                                                  |
| ------------ | ------------------------------------------------------------------------ |
| `YYYY-MM-DD` | Midnight UTC at the start of that day, as in ECMAScript's `Date.parse`.  |
| Timestamp    | The written local time minus its UTC offset; `Z` and `±00:00` are equal. |
| Valid `Date` | Its millisecond time value, including years outside `0000`–`9999`.       |

A date-only bound is therefore an instant, not a whole day. A later timestamp on an inclusive
maximum's day falls outside the range; to cover every instant of a day or month, use the next
day as an exclusive maximum, for example `{ min: '2024-03-01', max: '2024-04-01', maxInclusive: false }`.

Each missing or explicitly `undefined` field uses its default independently. With neither
bound, any supported date passes. Equal bounds accept only that instant when both endpoints
are inclusive; otherwise the range is empty. Reversed bounds always fail. Other option
properties are ignored. The function does not mutate the value, bound Dates or options,
including frozen objects; readonly TypeScript properties do not freeze an object at runtime.

Comparisons are exact. Fractional seconds keep every digit without rounding, conversion or a
length cap, so `.0000001` is later than `.000` and `.5000` equals `.5`. `Date` instances have
millisecond precision. Results do not depend on the clock or the host time zone.

**Returns:** a plain boolean: `true` when the value is a supported date satisfying every
configured bound; otherwise, `false`. Strings rejected by `isValidIsoDate` (including
impossible dates, zone-free timestamps, whitespace and Unicode digits), invalid Dates, epoch
numbers, boxed strings and other runtime types fail without coercion or calls to conversion
hooks. Malformed bounds, including `null`, fail rather than being ignored. Inclusion flags
must be booleans when present, even if their bound is omitted. Runtime options must be a
non-null object other than an array. No exceptions are intentionally thrown for invalid inputs.

**Throws:** errors from getters or proxies invoked while reading option properties propagate.

This checks range membership only. Time zones named by region, daylight-saving rules,
business calendars, durations and interval strings are unsupported.

```ts
import { isValidDateRange, type DateRangeOptions } from '@mother-ofall-demos/custom-validators';

isValidDateRange('2024-03-15', { min: '2024-03-01', max: '2024-03-31' }); // true
isValidDateRange('2024-03-01', { min: '2024-03-01' }); // true: inclusive by default
isValidDateRange('2024-03-01', { min: '2024-03-01', minInclusive: false }); // false
isValidDateRange('2024-03-31', { max: '2024-03-31', maxInclusive: false }); // false
isValidDateRange('2024-03-31T12:00:00Z', { max: '2024-03-31' }); // false: bound is midnight UTC
isValidDateRange('2024-03-01T05:30:00+05:30', { max: '2024-03-01' }); // true: same instant
isValidDateRange('2024-03-01T00:00:00.0000001Z', {
    min: '2024-03-01',
    minInclusive: false,
}); // true: no rounding
isValidDateRange(new Date(Date.UTC(2024, 2, 15)), { min: '2024-03-01' }); // true
isValidDateRange('2024-03-01', { min: '2024-03-01', max: '2024-03-01' }); // true: singleton
isValidDateRange('2024-03-15', { min: '2024-03-31', max: '2024-03-01' }); // false: reversed
isValidDateRange('2024-02-30', { min: '2024-01-01' }); // false: invalid date
isValidDateRange('2024-03-15', { min: '2024-02-30' }); // false: invalid bound
isValidDateRange('2024-03-15T12:00:00', {}); // false: timezone required

const march: DateRangeOptions = { min: '2024-03-01', max: '2024-04-01', maxInclusive: false };
isValidDateRange('2024-03-31T23:59:59.999Z', march); // true
isValidDateRange('2024-04-01', march); // false: exclusive maximum
```

Parsing and exact comparison use the internal
[`dateToInstant` and `compareDateInstants`](#datetoinstant-and-comparedateinstants) utilities.

[Source](../src/validators/is-valid-date-range/is-valid-date-range.validator.ts),
[options type](../src/types/date-range-options.type.ts).

## isValidUnixTimestamp

```ts
type UnixTimestampUnit = 'seconds' | 'milliseconds';
function isValidUnixTimestamp(timestamp: number, unit?: UnixTimestampUnit): boolean;
```

Checks whether a number is a whole Unix timestamp in seconds or milliseconds whose instant a
JavaScript `Date` can represent.

| Parameter   | Type                | Description                                               |
| ----------- | ------------------- | --------------------------------------------------------- |
| `timestamp` | `number`            | Whole number of units since 1970-01-01T00:00:00Z.         |
| `unit`      | `UnixTimestampUnit` | `'seconds'` or `'milliseconds'`; defaults to `'seconds'`. |

| Unit             | Accepted inclusive range     | Earliest and latest instants                                |
| ---------------- | ---------------------------- | ----------------------------------------------------------- |
| `'seconds'`      | `-8.64e12` through `8.64e12` | `-271821-04-20T00:00:00Z` through `+275760-09-13T00:00:00Z` |
| `'milliseconds'` | `-8.64e15` through `8.64e15` | The same instants, at millisecond resolution.               |

The limits are ECMAScript's time-value range of ±100,000,000 days around the epoch. Both are
safe integers, so every accepted timestamp converts to a `Date` exactly, for example with
`new Date(timestamp * 1000)` for seconds. Negative timestamps before 1970, `0` and `-0` pass;
there is no 32-bit (2038) limit. Like Unix time and `Date`, this ignores leap seconds. An
omitted or explicitly `undefined` unit means seconds.

**Returns:** a plain boolean: `true` when the timestamp is an integer number primitive within
the range for its unit; otherwise, `false`. Fractions fail in both units, so fractional seconds
such as `1709251200.5` must be converted to whole milliseconds or truncated by the caller.
NaN, infinities and out-of-range integers fail. Numeric strings, bigints, boxed numbers, `Date`
objects and other runtime types fail without coercion or calls to conversion hooks. Unsupported
runtime units, including abbreviations such as `'s'` and `'ms'`, other casing, whitespace and
inherited property names such as `'toString'`, return `false` without throwing.

The range cannot detect a unit mix-up. A current millisecond timestamp read as seconds still
passes, as a date in year 56134. Combine this check with
[`isValidDateRange`](#isvaliddaterange) when a plausibility window matters. Passing does not
establish when, or whether, an event occurred.

```ts
import {
    isValidDateRange,
    isValidUnixTimestamp,
    type UnixTimestampUnit,
} from '@mother-ofall-demos/custom-validators';

isValidUnixTimestamp(1709251200); // true: 2024-03-01T00:00:00Z in seconds
isValidUnixTimestamp(1709251200123, 'milliseconds'); // true
isValidUnixTimestamp(Date.now(), 'milliseconds'); // true
isValidUnixTimestamp(-86400); // true: 1969-12-31
isValidUnixTimestamp(2147483648); // true: no 2038 limit
isValidUnixTimestamp(8.64e12); // true: latest second
isValidUnixTimestamp(8.64e12 + 1); // false
isValidUnixTimestamp(8.64e15, 'milliseconds'); // true: latest millisecond
isValidUnixTimestamp(8.64e15, 'seconds'); // false
isValidUnixTimestamp(1709251200.5); // false: integer required
isValidUnixTimestamp(NaN); // false
isValidUnixTimestamp('1709251200' as unknown as number); // false: no coercion
isValidUnixTimestamp(0, 'ms' as UnixTimestampUnit); // false: unsupported unit

const timestamp = 1709251200;
isValidUnixTimestamp(timestamp) &&
    isValidDateRange(new Date(timestamp * 1000), { min: '2000-01-01', max: '2100-01-01' }); // true
```

[Source](../src/validators/is-valid-unix-timestamp/is-valid-unix-timestamp.validator.ts),
[unit type](../src/types/unix-timestamp-unit.type.ts).

## isLeapYear

```ts
function isLeapYear(year: string): boolean;
```

Requires exactly four ASCII decimal digits after trimming, including leading zeros and year 0000. Applies Gregorian divisibility by 4, with century exceptions unless divisible by 400.
Short, signed, expanded and complete date representations are unsupported. This is an arithmetic
calendar check without a clock lookup.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether a four-digit year satisfies the Gregorian leap-year rule.

| Parameter | Type     | Description                                               |
| --------- | -------- | --------------------------------------------------------- |
| `year`    | `string` | Exactly four ASCII decimal digits representing 0000–9999. |

Requires exactly four ASCII digits. Leading zeros are accepted and interpreted in base ten,
without century inference. A year is leap when divisible by four, except century years must
also be divisible by 400. These arithmetic rules apply throughout the supported range, so
`0000` returns `true`. Historical calendar adoption and the current date do not affect the result.

**Returns:** a plain boolean: `true` for a supported year string satisfying the leap-year rule;
otherwise, `false` for string inputs, including an empty string. A correctly formatted
non-leap year also returns `false`.

```ts
import { isLeapYear } from '@mother-ofall-demos/custom-validators';

isLeapYear('2024'); // true
isLeapYear('2000'); // true: century divisible by 400
isLeapYear('1900'); // false: century not divisible by 400
isLeapYear('2023'); // false: not divisible by four
isLeapYear('0096'); // true: leading zeros are decimal
isLeapYear('0100'); // false: year 100, without century inference
isLeapYear('0400'); // true
isLeapYear('0000'); // true: arithmetic rule includes year zero
isLeapYear('9999'); // false
isLeapYear('24'); // false: four digits required
isLeapYear('10000'); // false: expanded year unsupported
isLeapYear(' 2024 '); // true (surrounding whitespace is trimmed)
isLeapYear('２０２４'); // false: non-ASCII digits
isLeapYear(''); // false
```

[Source](../src/validators/is-leap-year/is-leap-year.validator.ts)

## isValidIban

```ts
function isValidIban(iban: string): boolean;
```

After trimming, removes every ASCII space and hyphen. Requires ASCII letters in either case, a
supported country, its configured length and two numeric check digits. Rearranges the first four
characters and expands letters before requiring mod97 remainder one. Leading zeros are preserved
without whole-number conversion. Interior tabs, newlines, nonbreaking spaces and Unicode
dashes/digits fail. Country-specific account patterns and domestic checksums are not enforced.
Does not establish account existence, ownership or usability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks an International Bank Account Number using the library's supported code lengths and
the mod-97 checksum.

| Parameter | Type     | Description                                                            |
| --------- | -------- | ---------------------------------------------------------------------- |
| `iban`    | `string` | The IBAN, optionally containing spaces, hyphens, or lowercase letters. |

**Returns:** `true` for a supported format and matching mod-97 checksum; otherwise, `false`.

ASCII letters are case-insensitive. Spaces and hyphens are ignored anywhere, including inside
the country code and check digits. After outer trimming, interior tabs, newlines and nonbreaking
spaces, Unicode dashes and non-ASCII letters or digits are rejected.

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
isValidIban('DE89370400440532013000\n'); // true (surrounding whitespace is trimmed)
isValidIban(''); // false
```

Supported codes and lengths come from the bundled `IBAN_CODE_LENGTHS` object. The validator
does not enforce country-specific bank/account character patterns or domestic checksums, and
does not confirm that a bank account exists.

[Source](../src/validators/is-valid-iban/is-valid-iban.validator.ts)

## isValidIbanCountryCode

```ts
function isValidIbanCountryCode(countryCode: string): boolean;
```

Performs the existing case-sensitive in lookup in IBAN_CODE_LENGTHS after trimming. Callers
should supply two uppercase ASCII letters; the function does not enforce that format. Inherited
property names such as toString and constructor still return true. Does not validate a complete
IBAN or establish account existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter     | Type     | Description                                 |
| ------------- | -------- | ------------------------------------------- |
| `countryCode` | `string` | The uppercase IBAN country code to look up. |

**Returns:** `true` if the string names an own or inherited property of `IBAN_CODE_LENGTHS`;
otherwise, `false`.

```ts
isValidIbanCountryCode('DE'); // true
isValidIbanCountryCode('GB'); // true
isValidIbanCountryCode('de'); // false: case-sensitive
isValidIbanCountryCode(' DE '); // true (surrounding whitespace is trimmed)
isValidIbanCountryCode('D-E'); // false: hyphens are not removed
isValidIbanCountryCode('ZZ'); // false: unsupported code
isValidIbanCountryCode(''); // false
isValidIbanCountryCode('toString'); // true: inherited property
```

[Source](../src/validators/is-valid-iban-country-code/is-valid-iban-country-code.validator.ts)

## isValidBic

```ts
function isValidBic(bic: string): boolean;
```

Requires 8 or 11 characters after trimming. Bank, location and optional branch codes accept
uppercase ASCII letters and digits, including digits in the bank code. Country support follows
IBAN_CODE_LENGTHS through isValidIbanCountryCode. Lowercase and interior whitespace remain
unsupported. Checks implemented syntax without BIC registration or institution lookup.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether an 8- or 11-character Business Identifier Code matches the library's
implemented format rules.

| Parameter | Type     | Description                                       |
| --------- | -------- | ------------------------------------------------- |
| `bic`     | `string` | The uppercase 8- or 11-character BIC to validate. |

**Returns:** `true` when the total length is 8 or 11 and all components pass these checks;
otherwise, `false`:

| Component             | Positions | Accepted characters or values                         |
| --------------------- | --------- | ----------------------------------------------------- |
| Bank/institution code | 1–4       | Uppercase ASCII letters or digits.                    |
| Country code          | 5–6       | An uppercase country code in `IBAN_CODE_LENGTHS`.     |
| Location code         | 7–8       | Uppercase ASCII letters or digits.                    |
| Optional branch code  | 9–11      | Uppercase ASCII letters or digits, when length is 11. |

```ts
isValidBic('ABCDDE12'); // true: synthetic 8-character code
isValidBic('ABCDDE12XYZ'); // true: optional branch code
isValidBic('1234DE12'); // true: digits are accepted in the bank code
isValidBic('ABCDDE00001'); // true: leading zeros are preserved
isValidBic('abcdde12'); // false: lowercase is not converted
isValidBic('ABCDUS12'); // false: country code is not in the IBAN mapping
isValidBic('ABCD DE12'); // false: spaces are not removed
isValidBic('ABCDDE12X'); // false: length must be 8 or 11
isValidBic('ABCDDE12XY-'); // false: invalid branch character
isValidBic(''); // false
```

Country support is delegated to `isValidIbanCountryCode` and follows the bundled IBAN mapping.
Bank codes may contain digits. These checks do not verify BIC registration, institution
existence, or availability.

[Source](../src/validators/is-valid-bic/is-valid-bic.validator.ts)

## isValidVat

```ts
function isValidVat(vat: string): boolean;
```

Trims the complete VAT identifier, then requires a recognized VAT_PREFIXES prefix, uppercase
ASCII letters/digits, country-specific structure and a verified checksum. Prefixes resolve
longest first; arbitrary ISO codes are not inferred. Interior whitespace, separators, lowercase
and Unicode lookalikes fail. Unverified schemes and variants without a reliable checksum fail;
see docs/VAT.md for country coverage and sources. National rules tested internally do not
authorize new prefixes. Does not establish registration status, activity or ownership.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks the national format and checksum of a strictly formatted, recognized country-prefixed
VAT identifier. All 30 recognized jurisdictions have an implemented checksum strategy;
support varies by identifier variant. See the [support matrix](VAT.md) for every supported
format, mathematical family, and conservative exclusion.

| Parameter | Type     | Description                                                          |
| --------- | -------- | -------------------------------------------------------------------- |
| `vat`     | `string` | Complete uppercase ASCII identifier with a prefix in `VAT_PREFIXES`. |

**Returns:** `true` only when a recognized prefix, supported national structure, and all
implemented checksum conditions pass. Unknown prefixes, unverifiable variants and bad
checksums return `false`. A format match alone never succeeds.

```ts
isValidVat('DE136695976'); // true
isValidVat('FR40303265045'); // true
isValidVat('EL094259216'); // true
isValidVat('XI980780684'); // true
isValidVat('CHE107787577IVA'); // true
isValidVat('DE123456789'); // false: checksum
isValidVat('de136695976'); // false: lowercase
isValidVat('DE136695976\n'); // true (surrounding whitespace is trimmed)
isValidVat('GR094259216'); // false: use EL
isValidVat('NO995525828'); // false: MVA is required
isValidVat('LV32867300679'); // false: no verified personal-code checksum
isValidVat('GBGD100'); // false: short GD/HA codes have no checksum
isValidVat('123456782RT0001'); // false: cannot infer Canada
isValidVat('BR12ABC34501DE35'); // false: BR is not in VAT_PREFIXES
```

The function is synchronous and never calls VIES or a tax authority. Passing does not prove
registration, active status, issuance, or intra-community authorization. The current string-only
signature cannot select most domestic schemes; an explicit-country API would be a separate
future extension. Internal national helpers are not consumer APIs.

[Source](../src/validators/is-valid-vat/is-valid-vat.validator.ts)

## VAT registries

These four runtime objects and four derived types are public exports. They describe the
bundled inventory and classification; membership alone never guarantees validation support.
All are readonly in TypeScript but are not frozen at runtime. Treat their entries and nested
arrays as read-only. No registry is refreshed over the network during validation.

### VAT_COUNTRIES and VatCountry

`VAT_COUNTRIES` maps all 176 inventory country codes to English display labels, including
countries with no implemented local checksum. Keys are uppercase country codes; values are
literal country names. This is a VAT-specific inventory, not the passport country inventory.

```ts
type VatCountry = keyof typeof VAT_COUNTRIES;

VAT_COUNTRIES.DE; // 'Germany'
const country: VatCountry = 'GR';
// const unknownCountry: VatCountry = 'ZZ'; // TypeScript error
```

[Inventory and type source](../src/enums/vat-countries.enum.ts).

### VAT_PREFIXES and VatPrefix

`VAT_PREFIXES` maps the 31 recognized identifier prefix literals to `VatCountry` codes.
The three-letter `CHE` is included alongside two-letter prefixes. `EL` maps to Greece (`GR`),
while `XI` and `GB` both map to `GB`. Country codes `GR`, `CH`, `IM` and `MC` are not recognized
prefixes. Entries select the jurisdiction; they are not aliases to normalize arbitrary input.

```ts
type VatPrefix = keyof typeof VAT_PREFIXES;

const prefix: VatPrefix = 'CHE';
VAT_PREFIXES.CHE; // 'CH'
VAT_PREFIXES.EL; // 'GR'
VAT_PREFIXES.XI; // 'GB'
// const unsupportedPrefix: VatPrefix = 'GR'; // TypeScript error
```

The validator applies additional prefix-specific rules; for example, `XI` accepts only numeric
national identifiers. Consult [`isValidVat`](#isvalidvat) for the complete input contract.

[Prefix mapping and type source](../src/enums/vat-prefixes.enum.ts).

### VAT_ALGORITHM_GROUPS and VatAlgorithmGroup

`VAT_ALGORITHM_GROUPS` partitions the complete inventory into 18 mathematical or classification
families. Each property contains a readonly tuple of `VatCountry` codes. Every country occurs
exactly once. Parameters, scheme variants and actual verification remain country-specific.
`MULTI_VARIANT`, `COUNTRY_SPECIFIC`, `SHARED_JURISDICTION` and `UNVERIFIED` are classification
labels rather than interchangeable checksum implementations.

```ts
type VatAlgorithmGroup = keyof typeof VAT_ALGORITHM_GROUPS;

const group: VatAlgorithmGroup = 'ISO7064_MOD11_10';
VAT_ALGORITHM_GROUPS.ISO7064_MOD11_10; // readonly ['DE', 'HR', 'RS']
```

The [VAT algorithm matrix](VAT.md) explains the classifications, support and limitations;
the [grouping source](../src/enums/vat-algorithm-groups.enum.ts) lists every key and member.

### VAT_COUNTRY_ALGORITHMS and VatCountryAlgorithm

`VAT_COUNTRY_ALGORITHMS` is the inverse country-to-family lookup derived from the groups.
It contains the same 176 country keys as `VAT_COUNTRIES`. Values retain their exact family
literal types, rather than widening to `string` or to all possible family names.

```ts
type VatCountryAlgorithm = keyof typeof VAT_COUNTRY_ALGORITHMS;

const country: VatCountryAlgorithm = 'DE';
const algorithm: 'ISO7064_MOD11_10' = VAT_COUNTRY_ALGORITHMS.DE;
VAT_COUNTRY_ALGORITHMS.AD; // 'UNVERIFIED'
```

Despite its name, `VatCountryAlgorithm` is a union of **country keys**, equivalent to
`VatCountry`; it is not the algorithm-name union. Use `VatAlgorithmGroup` for family names.

The source's mapped type preserves the exact relationship for each country:

```ts
// Declaration shape of the exported inverse lookup.
declare const VAT_COUNTRY_ALGORITHMS: {
    readonly [Country in VatCountry]: {
        [Group in VatAlgorithmGroup]: Country extends (typeof VAT_ALGORITHM_GROUPS)[Group][number]
            ? Group
            : never;
    }[VatAlgorithmGroup];
};
```

[Inverse lookup and type source](../src/enums/vat-country-algorithms.enum.ts).

Arbitrary runtime keys can produce `undefined`; these closed TypeScript unions do not validate
external strings. The internal `VAT_SHARED_JURISDICTIONS` mapping preserves `IM → GB` and
`MC → FR`; it does not authorize those ISO prefixes or establish registration status. The
[mapping filename](../src/enums/vat-shared-juristriction.enum.ts) retains the historical
`juristriction` spelling. See [VAT.md](VAT.md) for all scheme sources and support status.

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

The complete mapping is maintained in the [source](../src/enums/iban-code-lengths.enum.ts).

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

[Source](../src/enums/iban-code-lengths.enum.ts)

## isValidGreekAfm

```ts
function isValidGreekAfm(afm: string): boolean;
```

Accepts nine ASCII digits after trimming, optionally prefixed by EL or GR in either case.
Removes only that recognized prefix and rejects nine zeros. Leading zeros are preserved. Uses
the shared MOD 11 then MOD 10 AFM control. Interior whitespace, separators and Unicode digits
fail. Does not confirm registration, activity or VAT eligibility.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                       |
| --------- | -------- | ----------------------------------------------------------------- |
| `afm`     | `string` | Nine-digit AFM, optionally prefixed with EL or GR in either case. |

Checks a Greek AFM's nine ASCII digits and checksum, optionally accepting `EL` or `GR`
in any letter case. Only a recognized prefix is removed. Whitespace, separators,
non-ASCII digits, unknown prefixes and incorrect lengths are rejected. Leading zeros
are preserved; `000000000` is explicitly rejected.

The first eight digits are weighted by 256, 128, 64, 32, 16, 8, 4 and 2. Their sum
modulo 11, then modulo 10, must equal the final digit.

```ts
isValidGreekAfm('094259216'); // true
isValidGreekAfm('EL094259216'); // true
isValidGreekAfm('gr094259216'); // true
isValidGreekAfm('094259217'); // false: checksum
isValidGreekAfm('XX094259216'); // false: unknown prefix
isValidGreekAfm(' 094259216'); // true (surrounding whitespace is trimmed)
isValidGreekAfm('000000000'); // false
```

Its optional `GR` and case-insensitive prefixes are specific to this AFM function;
`isValidVat` retains its stricter recognized-prefix contract.

[Source](../src/validators/is-valid-greek-afm/is-valid-greek-afm.validator.ts)

## isValidGreekAmka

```ts
function isValidGreekAmka(amka: string): boolean;
```

Requires eleven ASCII decimal digits after trimming: DDMMYY, four serial digits and a final Luhn
digit. Checks the encoded calendar date using a leap-capable 2000–2099 century without age or
century inference. Leading zeros are preserved. Interior whitespace, separators, prefixes and
Unicode digits fail. Does not establish issuance, identity or entitlement.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                           |
| --------- | -------- | ----------------------------------------------------- |
| `amka`    | `string` | Complete eleven-digit AMKA including its check digit. |

The date must exist in the Gregorian calendar. Calendar validation uses `2000 + YY`, allowing
February 29 for `YY=00`; this is a calendar-checking convention and does not infer the person's
birth century. The function does not consult the current date, apply an age or future-date
cutoff, or depend on the host's time zone. It reuses the internal `isValidDateParts` helper.

The complete eleven-digit string must satisfy decimal Luhn. Starting from the right, weights
alternate one and two; products above nine contribute the sum of their decimal digits. The
total must be divisible by ten.

**Returns:** `true` when the length, ASCII digits, calendar date, and checksum pass; otherwise,
`false`. An all-zero string returns `false` because its date is invalid, even though its Luhn
checksum passes. The result is a plain boolean, not a TypeScript type predicate.

```ts
import { isValidGreekAmka } from '@mother-ofall-demos/custom-validators';

isValidGreekAmka('01013099997'); // true: published checksum example
isValidGreekAmka('01013099999'); // false: checksum
isValidGreekAmka('29020000005'); // true: synthetic leap-day example
isValidGreekAmka('29020100003'); // false: February 29 in a non-leap year
isValidGreekAmka('31040100005'); // false: April 31, despite a valid checksum
isValidGreekAmka('00010100006'); // false: day zero, despite a valid checksum
isValidGreekAmka('00000000000'); // false: invalid date
isValidGreekAmka('1013099997'); // false: missing leading zero
isValidGreekAmka('01013099997 '); // true (surrounding whitespace is trimmed)
isValidGreekAmka('GR01013099997'); // false: prefixes are not supported
isValidGreekAmka('０1013099997'); // false: full-width digit
isValidGreekAmka(''); // false
```

This validates local structure and mathematics only. Serial allocation, gender, registration,
active status, and the holder's identity are not checked. A successful result does not
establish that an AMKA was issued or belongs to a particular person.

The [Hellenic Data Protection Authority's description](https://www.dpa.gr/sites/default/files/2019-10/3_12e_14aa_8_2016anonym.pdf)
(page 7, section 4) documents the date/serial/check-character structure. The published positive
fixture appears in [python-stdnum's AMKA examples](https://arthurdejong.org/python-stdnum/doc/1.20/stdnum.gr.amka).
The colocated tests also use synthetic calendar and checksum cases without claiming assignment.

[Source](../src/validators/is-valid-greek-amka/is-valid-greek-amka.validator.ts)

## isValidUsSsn

```ts
function isValidUsSsn(ssn: string): boolean;
```

Trims surrounding whitespace and requires nine ASCII digits in XXX-XX-XXXX format. Rejects first
groups 000, 666 or 900–999, second group 00, final group 0000 and all-identical digits. Leading
zeros are preserved. Interior whitespace, unhyphenated forms, alternative separators and Unicode
digits fail. Does not verify issuance, identity, activity or ownership. Use synthetic data when
testing.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                    |
| --------- | -------- | -------------------------------------------------------------- |
| `ssn`     | `string` | Hyphenated SSN, optionally padded with surrounding whitespace. |

- First group: `001`–`899`, excluding `666`.
- Second group: `01`–`99`.
- Third group: `0001`–`9999`.
- As an extra implementation rule, all nine digits cannot be identical.

```ts
import { isValidUsSsn } from '@mother-ofall-demos/custom-validators';

// Synthetic format examples; passing does not establish issuance.
isValidUsSsn('001-01-0001'); // true
isValidUsSsn(' 001-01-0001 '); // true: surrounding spaces are trimmed
isValidUsSsn('\t001-01-0001\n'); // true: surrounding tabs/newlines are trimmed
isValidUsSsn('\u00a0001-01-0001\ufeff'); // true: surrounding Unicode whitespace is trimmed
isValidUsSsn('001- 01-0001'); // false: internal whitespace remains
isValidUsSsn('\u200b001-01-0001'); // false: zero-width space is not trimmed
isValidUsSsn('000-01-0001'); // false: first group is zero
isValidUsSsn('666-01-0001'); // false: excluded first group
isValidUsSsn('900-01-0001'); // false: first group is 900 or higher
isValidUsSsn('001-00-0001'); // false: second group is zero
isValidUsSsn('001-01-0000'); // false: third group is zero
isValidUsSsn('111-11-1111'); // false: all nine digits are identical
isValidUsSsn('001010001'); // false: hyphens are required
isValidUsSsn(' \t\n '); // false: nothing remains after trimming
```

This checks local structure and exclusions only. No checksum or registry lookup is performed.
Passing does not confirm issuance, historical allocation, the holder's identity, or active
status.

[Source](../src/validators/is-valid-usssn/is-valid-usssn.validator.ts)

## National ID validation

```ts
function isValidNationalId(value: string, countryCode: string): boolean;
function getNationalIdCoverage(countryCode: string): NationalIdCoverage | undefined;
type NationalIdCoverage = 'supported' | 'partial' | 'unsupported' | 'notApplicable';
```

| Parameter     | Type     | Used by             | Description                                                              |
| ------------- | -------- | ------------------- | ------------------------------------------------------------------------ |
| `value`       | `string` | `isValidNationalId` | Identifier using the selected profile's exact characters and separators. |
| `countryCode` | `string` | Both functions      | Exact uppercase assigned ISO alpha-2 code; XK is excluded.               |

**Returns:** `isValidNationalId` returns a plain boolean. `getNationalIdCoverage` returns a
`NationalIdCoverage` literal or `undefined`; neither function narrows its arguments' types.

| Coverage value  | Meaning                                                     | Currently returned for assigned codes? |
| --------------- | ----------------------------------------------------------- | -------------------------------------- |
| `supported`     | Complete verified coverage of applicable schemes.           | No; reserved.                          |
| `partial`       | A verified subset of applicable schemes is implemented.     | Yes.                                   |
| `unsupported`   | No sufficiently verified applicable ruleset is implemented. | Yes.                                   |
| `notApplicable` | Verified absence of an applicable scheme.                   | No; reserved.                          |

Checks documented national personal numbers and identity-card document serials offline.
The registry has profiles for 182 country and territory entries, all classified as partial;
the other 67 assigned ISO codes have no verified profile and are unsupported. Every assigned
code is accounted for. This is not a claim of complete national or worldwide format coverage.

Use an exact uppercase ISO 3166-1 alpha-2 code and the profile's specified character set and
positional separators in the [coverage matrix](NATIONAL-IDS.md). No global trimming, case folding,
punctuation removal or Unicode digit conversion occurs. Digits are ASCII; native Greek and
Mongolian Cyrillic letters are explicitly supported in their profiles. Some documented suffixes
and letters accept both cases. An entire-input match is required, including rejecting a final
newline. Only approved separators are removed inside the relevant checks after format validation.

Non-string runtime arguments, unknown countries and unsupported schemes return `false` without
throwing for ordinary invalid input. `getNationalIdCoverage` returns `partial` or `unsupported`
for assigned codes and `undefined` for unknown codes, including `XK`. The `supported` and
`notApplicable` status values are reserved until complete coverage or absence of an applicable
scheme has been verified. Unsupported means that an applicable trustworthy ruleset was not
established in the reviewed sources, rather than that no identity documents exist.

```ts
isValidNationalId('12345678Z', 'ES'); // true
isValidNationalId('12345678A', 'ES'); // false
isValidNationalId('12345678Z', 'US'); // false: unsupported
getNationalIdCoverage('ES'); // 'partial'
getNationalIdCoverage('US'); // 'unsupported'
getNationalIdCoverage('ZZ'); // undefined
```

A passing result means that the implemented checks pass. These vary by profile: format alone,
format and checksum, and/or encoded fields such as date, century, offsets and serial ranges.
Some countries combine a checksum-based personal number with a format-only card serial.
It does not prove issuance, current status, document expiry, ownership, nationality or identity.
OIB and PEID can also identify entities. No country is inferred from a number, and unrelated
passport, tax, social-security or residence numbers are not automatically substituted.

Greece's police-card serial and Personal Number are distinct profiles. The Personal Number's
embedded AFM is checked; its system-generated prefix control is not verified. Standalone AFM
and AMKA are rejected by this API. Modern Korean RRNs and Denmark's CPR must not universally
be rejected using their historical checksum rules. See the
[country formats, exact check limits, source links and 249-code table](NATIONAL-IDS.md).

[Source](../src/validators/is-valid-national-id/is-valid-national-id.validator.ts)

## isValidDriverLicenseNumber

```ts
function isValidDriverLicenseNumber(value: string, jurisdictionCode: string): boolean;
type DriverLicenseJurisdiction = keyof typeof DRIVER_LICENSE_RULES;
```

Trims the number and jurisdiction code, then selects an exact uppercase implemented national or
qualified jurisdiction. US, CA and AU require state/province/territory codes such as US-CA,
CA-ON and AU-NSW. GB selects DVLA; GB-NIR selects DVA. Numbers retain their profile's character
set, positional separators and padding; no case folding or general separator removal occurs.
Unknown jurisdictions fail. Profiles can be format-only or cover limited generations; encoded
fields and controls are checked only as documented in docs/DRIVER-LICENSES.md. Does not
establish issuance, identity, expiry, revocation or entitlement to drive.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks the explicitly selected licence-number profile synchronously and offline. The registry
contains 99 national and regional profiles, including 51 US jurisdictions (50 states plus DC),
13 Canadian provinces/territories and 8 Australian states/territories. It does not provide
complete worldwide coverage or guarantee every current/historical number format.

| Parameter          | Contract                                                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `value`            | Number using uppercase ASCII letters, ASCII digits and only its profile's listed separators/padding.                       |
| `jurisdictionCode` | Exact uppercase national or qualified issuing code from the [jurisdiction table](DRIVER-LICENSES.md#implemented-profiles). |

US, Canadian and Australian numbers require a qualified code such as `US-CA`, `CA-ON` or
`AU-NSW`; `US`, `CA` and `AU` return `false`. `GB` specifically selects Great Britain DVLA
numbers, while `GB-NIR` selects Northern Ireland DVA numbers. Surrounding whitespace is trimmed;
unlisted codes, aliases and lowercase codes return `false`. There is no jurisdiction inference,
union of regional rules or generic fallback. `DriverLicenseJurisdiction` is the public union
of implemented keys; the parameter remains `string` so dynamic unknown codes can be rejected.

```ts
isValidDriverLicenseNumber('A1234567', 'US-CA'); // true (synthetic)
isValidDriverLicenseNumber('12345678', 'US-CA'); // false
isValidDriverLicenseNumber('12345678', 'US-TX'); // true (synthetic)
isValidDriverLicenseNumber('01234567', 'CA-BC'); // true (synthetic)
isValidDriverLicenseNumber('MORGA657054SM9IJ', 'GB'); // true (DVLA specimen)
isValidDriverLicenseNumber('MORGA652304SM9IJ', 'GB'); // false (30 February)
isValidDriverLicenseNumber('12345678A', 'ES'); // false (DNI checksum)
isValidDriverLicenseNumber('12345678', 'US'); // false (state required)
```

Most profiles check format only. Great Britain additionally checks surname padding and a
possible Gregorian date, including the female month offset; its short year is tested in
2000–2099 without inferring the holder's century or age. Ontario checks its documented final
day range 01–31, without asserting a complete birth-date check. Spain reuses DNI/NIE MOD 23
because DGT explicitly uses these numbers for driving entitlements. German control construction
is unverified here, so incorrect German controls can pass the format-only profile.

Separate card numbers, issue/version numbers and ICBC's appended client check digit are
excluded. Ireland uses the permanent NDLS driver number, not an unverified document serial.
Issuance, expiry, identity, revocation, licence class and entitlement to drive are not checked.
Some non-driver ID cards use the same shapes. Each profile's source, generations, separator
rules, additional checks and outstanding gaps are documented in
[DRIVER-LICENSES.md](DRIVER-LICENSES.md). This includes reference/input profiles from named
technical publishers, which do not establish complete issuer specifications.

The internal `DriverLicenseRule` type records the name, static expression, optional Boolean
check, scope and sources. `DRIVER_LICENSE_RULES` is internal; only the validator and jurisdiction
type are public. Readonly TypeScript definitions do not freeze registry objects at runtime.

[Validator](../src/validators/is-valid-driver-license-number/is-valid-driver-license-number.validator.ts),
[profile registry and jurisdiction type](../src/enums/driver-license-rules.enum.ts),
[rule type](../src/types/driver-license-rule.type.ts).

## isValidPassportNumber

```ts
function isValidPassportNumber(passportNumber: string, countryCode: string): boolean;
```

Trims both arguments and requires a two-letter PASSPORT_COUNTRIES code (ISO alpha-2 plus XK),
accepting ASCII letters in either case. Numbers require ASCII letters/digits; interior
whitespace, punctuation, MRZ fillers and Unicode lookalikes fail. Profiled countries must match
PASSPORT_NUMBER_FORMATS. Other recognized countries use the explicitly requested nonempty
ASCII-alphanumeric fallback without a length limit; this does not establish national-format
validity. Leading zeros are preserved. See docs/PASSPORTS.md for sources, generations and
limitations. Does not check issuance, expiry, identity or checksums.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a passport number for its issuing country/territory. Supply a two-letter
`PASSPORT_COUNTRIES` code (all 249 ISO 3166-1 alpha-2 entries plus `XK`). Country names,
three-letter MRZ/ISO codes, `UK`, and `EL` are unsupported; use `GB` and `GR` respectively.

| Parameter        | Type     | Description                                          |
| ---------------- | -------- | ---------------------------------------------------- |
| `passportNumber` | `string` | Number itself, without an MRZ filler or check digit. |
| `countryCode`    | `string` | Two-letter issuing-country/territory code.           |

**Returns:** `true` when the country is recognized and either its documented national profile
matches or its broad fallback accepts the input. Empty inputs, unknown/malformed countries,
unsupported characters, profile mismatches, and unsupported runtime input types return `false`.
The result is a plain boolean. A profiled-country mismatch does not use the fallback.

**Fallback limitation:** For 234 recognized codes without a national profile, any nonempty
ASCII-alphanumeric number passes, including `'A'` and long strings. No national length or
prefix rule is assumed. This is broad input screening and does not establish national-format
validity. The 16 profiles also have document-generation and source limitations; consult
[`PASSPORT_NUMBER_FORMATS`](#passport-number-formats) and the
[full passport coverage matrix](PASSPORTS.md) before interpreting a successful result.

No checksum, issuance, identity, expiry, revocation, or active-status check is performed. This
does not validate complete MRZ data or the separate MRZ check digit. There is no guarantee that
every historical, diplomatic, emergency, organizational, or other exceptional passport is
accepted. The function performs no I/O and does not depend on the current date.

```ts
import { isValidPassportNumber } from '@mother-ofall-demos/custom-validators';

// Synthetic format examples, not claims about issuance.
isValidPassportNumber('A12345678', 'US'); // true
isValidPassportNumber('123456789', 'GB'); // true
isValidPassportNumber(' ab123456 ', ' ca '); // true: older Canadian shape
isValidPassportNumber('A123456BC', 'CA'); // true: newer Canadian shape
isValidPassportNumber('AB1234567', 'GR'); // true
isValidPassportNumber('M123A4567', 'KR'); // true: next-generation ordinary shape
isValidPassportNumber('123', 'US'); // false: national profile mismatch
isValidPassportNumber('A', 'AF'); // true: broad fallback only
isValidPassportNumber('AB 123456', 'BR'); // false: internal space
isValidPassportNumber('A12345678', 'USA'); // false: use two-letter US
isValidPassportNumber('A12345678', 'ZZ'); // false: unknown code
isValidPassportNumber('', 'US'); // false
```

[Source](../src/validators/is-valid-passport-number/is-valid-passport-number.validator.ts)

## Passport countries

`PASSPORT_COUNTRIES` is an `as const` object containing 249 ISO 3166-1 alpha-2 country/territory
codes and the explicitly added `XK` extension for Kosovo. Values are practical English labels
from the public-domain IANA country inventory. A recognized code does not mean the territory
independently issues passports or has a verified national format. The inventory is separate
from the smaller VAT inventory.

```ts
type PassportCountry = keyof typeof PASSPORT_COUNTRIES;

PASSPORT_COUNTRIES.US; // 'United States'
PASSPORT_COUNTRIES.XK; // 'Kosovo'
const country: PassportCountry = 'CA';
// const unknownCountry: PassportCountry = 'ZZ'; // TypeScript error
```

The type is erased at runtime. Treat the object as read-only; `as const` does not freeze it.
The [coverage reference](PASSPORTS.md) lists all entries and records the inventory source.

[Inventory and country type](../src/enums/passport-countries.enum.ts).

## Passport number formats

`PASSPORT_NUMBER_FORMATS` is a read-only partial mapping from `PassportCountry` to
`PassportNumberFormat`. Presence selects a national profile; absence selects the broad
ASCII-alphanumeric fallback. It contains 16 profiles, not a complete registry of all national
numbering rules. Adding or tightening a profile changes validation behavior for its country.

```ts
type PassportNumberFormat = Readonly<{
    pattern: RegExp;
    scope: string;
    sourceKind: 'authority' | 'reference' | 'mixed';
    sources: readonly string[];
}>;

// The exported mapping has this shape; unprofiled keys can return undefined.
declare const PASSPORT_NUMBER_FORMATS: Readonly<
    Partial<Record<PassportCountry, PassportNumberFormat>>
>;
```

| Metadata field | Description                                                              |
| -------------- | ------------------------------------------------------------------------ |
| `pattern`      | Anchored, case-sensitive RegExp tested against the uppercased number.    |
| `scope`        | Document generations and constraints covered by the profile.             |
| `sourceKind`   | `authority`, `reference`, or `mixed`, identifying the evidence category. |
| `sources`      | URLs of the original authority-authored or technical publications.       |

Reference evidence is a technical publisher's own format description, not issuer confirmation
of complete national rules. Canada combines IRCC's newer format with Microsoft's older
detection grammar. The [profile table and source notes](PASSPORTS.md#profile-details) describe
the remaining profiles, their qualifications, and the date of review.

Treat the mapping, entries, and RegExp objects as read-only. The declaration's readonly typing
does not freeze them at runtime. The package does not fetch updates or perform remote checks.

[Profiles](../src/enums/passport-number-formats.enum.ts),
[profile type](../src/types/passport-number-formats.type.ts).

## isValidIsin

```ts
function isValidIsin(isin: string): boolean;
```

Requires twelve characters after trimming: two uppercase ASCII letters, nine uppercase ASCII
letters/digits and a numeric control digit. Expands letters A=10 through Z=35 before the shared
decimal Luhn checksum. Leading zeros are preserved. Lowercase and interior separators fail.
Prefix membership and the national identifier's own rules are unchecked. Does not establish
issuance or security existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                                  |
| --------- | -------- | ---------------------------------------------------------------------------- |
| `isin`    | `string` | Complete 12-character uppercase identifier, including the final check digit. |

```ts
isValidIsin('US0378331005'); // true
isValidIsin('GB00BYXJL758'); // true
isValidIsin('US0378331006'); // false: checksum
isValidIsin('us0378331005'); // false: lowercase is not converted
isValidIsin('US0378331005\n'); // true (surrounding whitespace is trimmed)
isValidIsin('ZZ0000000008'); // true: synthetic checksum example; no prefix lookup
isValidIsin(''); // false
```

The national-numbering and issuance rules described by the
[ISIN registration authority](https://anna-web.org/identifiers/) are broader than this local
format/checksum check. Published positive fixtures come from
[python-stdnum's original ISIN examples](https://arthurdejong.org/python-stdnum/doc/1.20/stdnum.isin)
and [country-spanning regression data](https://github.com/arthurdejong/python-stdnum/blob/master/tests/test_isin.doctest).
Synthetic boundary checks are identified explicitly in the colocated unit tests.

[Source](../src/validators/is-valid-isin/is-valid-isin.validator.ts)

## isValidCusip

```ts
function isValidCusip(cusip: string): boolean;
```

Requires eight uppercase ASCII letters or digits followed by a decimal control digit, nine
characters total after trimming. Uses the CUSIP alternating 1/2 weighted digit sum modulo ten.
Leading zeros are preserved. Lowercase, interior separators and special payload characters *, @
and # are unsupported. Does not check allocation, issuance or security existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                   |
| --------- | -------- | ------------------------------------------------------------- |
| `cusip`   | `string` | Complete nine-character identifier including its check digit. |

The first eight characters are processed individually: digits retain their numeric values,
letters use A=10 through Z=35, and values in positions 2, 4, 6 and 8 are doubled. The decimal
digits of each resulting value are summed. The check digit must make that sum divisible
by ten. This operates on character values, unlike ISIN's Luhn calculation over an expanded
decimal string.

**Returns:** `true` when the implemented structure and checksum pass; otherwise, `false`.
This does not verify issuer/issue assignment, issuance, security existence, or active status.
An all-zero identifier passes the mathematical check; it is not evidence of an issued code.

```ts
import { isValidCusip } from '@mother-ofall-demos/custom-validators';

isValidCusip('037833100'); // true
isValidCusip('17275R102'); // true
isValidCusip('037833101'); // false: checksum
isValidCusip('03783310 '); // false: whitespace cannot replace a zero digit
isValidCusip('17275r102'); // false: lowercase is not converted
isValidCusip('03783*100'); // false: special-character payloads are unsupported
isValidCusip('000000000'); // true: synthetic checksum example, not an issuance claim
isValidCusip(''); // false
```

The [CUSIP Global Services guide](https://www.cusip.com/pdf/news/CUSIP-ACommonLanguageForEfficientMarkets_2022.pdf)
describes the identifier and its issuer/issue/check-digit components. Published fixtures
are cross-checked against the original
[CUSIP calculation examples](https://engee.com/helpcenter/stable/en/interactive-scripts/data_analysis/cusip.html)
and [SIFMA's published identifiers](https://www.sifma.org/wp-content/uploads/2017/10/Reg-SCI-Playbook-2017.pdf.pdf).
Colocated tests explicitly distinguish synthetic arithmetic boundaries from published codes.

[Source](../src/validators/is-valid-cusip/is-valid-cusip.validator.ts)

## isValidSedol

```ts
function isValidSedol(sedol: string): boolean;
```

Requires seven characters after trimming: either six digits or an uppercase consonant followed
by five uppercase consonants/digits, then a numeric control. Uses weights 1, 3, 1, 7, 3, 9, 1
and base-36 character values, requiring a multiple of ten. Leading zeros are preserved.
Lowercase, vowels, interior whitespace and separators fail. Does not establish allocation,
issuance or security existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a SEDOL security identifier's implemented format and checksum.

| Parameter | Type     | Description                                                             |
| --------- | -------- | ----------------------------------------------------------------------- |
| `sedol`   | `string` | Complete seven-character ASCII SEDOL including its numeric check digit. |

Requires exactly seven ASCII characters. Accepts either seven digits, or an uppercase
consonant followed by five digits/consonants and a final numeric check digit. Letters
`A`, `E`, `I`, `O` and `U` are excluded; `Y` is allowed. A numeric first character requires
an entirely numeric payload.

Digits have values `0`–`9`; allowed letters use their base-36 values, such as `B=11`, `Y=34`
and `Z=35`. The complete string receives weights `1, 3, 1, 7, 3, 9, 1`. Weighted products
are summed directly, and the total must be divisible by ten.

**Returns:** a plain boolean: `true` when the implemented format and checksum pass;
otherwise, `false` for string inputs, including an empty string. Allocation, registration
and security existence are not checked. An all-zero identifier passes the checksum without
establishing that it is assigned.

```ts
import { isValidSedol } from '@mother-ofall-demos/custom-validators';

isValidSedol('0263494'); // true: numeric format; leading zero preserved
isValidSedol('2046251'); // true
isValidSedol('B0WNLY7'); // true: uppercase consonants and digits
isValidSedol('Y000006'); // true: Y is allowed; synthetic checksum example
isValidSedol('0000000'); // true: synthetic checksum example
isValidSedol('0263495'); // false: checksum
isValidSedol('B0WNLY8'); // false: checksum
isValidSedol('0B00007'); // false: numeric first character with a later letter
isValidSedol('A000000'); // false: vowel
isValidSedol('b0wnly7'); // false: no case conversion
isValidSedol('B0WNLYX'); // false: numeric check digit required
isValidSedol('026349'); // false: too short
isValidSedol('026-3494'); // false: separators are not removed
isValidSedol(' 0263494 '); // true (surrounding whitespace is trimmed)
isValidSedol('０263494'); // false: non-ASCII digit
isValidSedol(''); // false
```

[Source](../src/validators/is-valid-sedol/is-valid-sedol.validator.ts)

## isValidIsbn10

```ts
function isValidIsbn10(isbn: string): boolean;
```

After trimming, removes every ASCII hyphen and requires ten characters: nine ASCII digits and a
final ASCII digit or uppercase X. Uses descending positional weights modulo eleven. Leading
zeros are preserved. Interior spaces and other separators are not removed; lowercase x and
Unicode digits fail. Does not check ISBN allocation, registration, publication or existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks an ISBN-10's implemented format and modulo-11 checksum.

| Parameter | Type     | Description                                                            |
| --------- | -------- | ---------------------------------------------------------------------- |
| `isbn`    | `string` | Complete ISBN-10 including its check character, with optional hyphens. |

Removes every ASCII hyphen (`-`), wherever it appears, then requires exactly ten characters:
nine ASCII digits followed by an ASCII digit or uppercase `X` representing ten. Separator
positions and counts are not validated, so leading, trailing and repeated hyphens can pass.
The first nine digits receive weights 10 through 2, and the final character receives weight 1.
The weighted total must be divisible by 11.

```ts
import { isValidIsbn10 } from '@mother-ofall-demos/custom-validators';

isValidIsbn10('0306406152'); // true
isValidIsbn10('0-306-40615-2'); // true
isValidIsbn10('0-8044-2957-X'); // true: uppercase X check character
isValidIsbn10('--0306406152--'); // true: hyphen positions are not checked
isValidIsbn10('0000000000'); // true: synthetic checksum example
isValidIsbn10('0306406153'); // false: checksum
isValidIsbn10('080442957x'); // false: no case conversion
isValidIsbn10('0 306 40615 2'); // false: spaces are not removed
isValidIsbn10('030640615'); // false: missing check character
isValidIsbn10('0–306–40615–2'); // false: Unicode separators
isValidIsbn10('０306406152'); // false: non-ASCII digit
isValidIsbn10(' 0306406152 '); // true (surrounding whitespace is trimmed)
isValidIsbn10('9780306406157'); // false: ISBN-13
isValidIsbn10(''); // false
```

[Source](../src/validators/is-valid-isbn10/is-valid-isbn10.validator.ts)

## isValidIsbn13

```ts
function isValidIsbn13(isbn: string): boolean;
```

After trimming, removes every ASCII hyphen and requires thirteen ASCII digits. Uses alternating
payload weights 1 and 3 and the final control digit to require a multiple of ten. Leading zeros
are preserved. Interior spaces and other separators are not removed. Does not require a 978/979
prefix or establish ISBN allocation, registration, publication or existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks an ISBN-13's implemented format and modulo-10 checksum.

| Parameter | Type     | Description                                                        |
| --------- | -------- | ------------------------------------------------------------------ |
| `isbn`    | `string` | Complete ISBN-13 including its check digit, with optional hyphens. |

Removes every ASCII hyphen (`-`), wherever it appears, then requires exactly thirteen ASCII
digits. Separator positions and counts are not validated, so leading, trailing and repeated
hyphens can pass. The first twelve digits receive alternating weights 1 and 3 from the left;
the final check digit receives weight 1. The weighted total must be divisible by ten.

```ts
import { isValidIsbn13 } from '@mother-ofall-demos/custom-validators';

isValidIsbn13('9780306406157'); // true
isValidIsbn13('978-0-306-40615-7'); // true
isValidIsbn13('--9780306406157--'); // true: hyphen positions are not checked
isValidIsbn13('0000000000000'); // true: synthetic checksum example
isValidIsbn13('1234567890128'); // true: synthetic; prefix is not checked
isValidIsbn13('9780306406158'); // false: checksum
isValidIsbn13('978030640615X'); // false: alphabetic check character
isValidIsbn13('978 0 306 40615 7'); // false: spaces are not removed
isValidIsbn13(' 9780306406157 '); // true (surrounding whitespace is trimmed)
isValidIsbn13('978030640615'); // false: missing check digit
isValidIsbn13('978–0–306–40615–7'); // false: Unicode separators
isValidIsbn13('９780306406157'); // false: non-ASCII digit
isValidIsbn13('0306406152'); // false: ISBN-10
isValidIsbn13(''); // false
```

[Source](../src/validators/is-valid-isbn13/is-valid-isbn13.validator.ts)

## isValidIssn

```ts
function isValidIssn(issn: string): boolean;
```

Requires four ASCII digits, one literal hyphen, then three digits and an ASCII digit or
uppercase X after trimming. Uses descending weights 8–2 with the MOD 11 complement; a remainder
of ten maps to X. Leading zeros and all-zero strings are supported. Compact forms, lowercase x,
other separators and Unicode digits fail. Does not check publication registration, assignment or
existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a hyphenated ISSN's ASCII format and modulo-11 checksum.

| Parameter | Type     | Description                                                               |
| --------- | -------- | ------------------------------------------------------------------------- |
| `issn`    | `string` | Complete hyphenated ISSN with seven ASCII digits and its check character. |

Requires four ASCII digits, one ASCII hyphen, three ASCII digits and a final ASCII digit or
uppercase `X` representing ten. The first seven digits receive weights `8, 7, 6, 5, 4, 3, 2`.
The check value is `(11 - (weightedSum % 11)) % 11`, with ten encoded as `X` and zero as `0`.
Equivalently, the weighted total including the final check value with weight `1` must be
divisible by eleven. This follows the [U.S. ISSN Center procedure](https://www.loc.gov/issn/basics/basics-checkdigit.html).

**Returns:** a plain boolean: `true` when the exact format and checksum pass; otherwise,
`false` for string inputs, including an empty string. Assignment, registration and publication
existence are not checked. An all-zero value passes the checksum without establishing that
it is an assigned ISSN.

```ts
import { isValidIssn } from '@mother-ofall-demos/custom-validators';

isValidIssn('0317-8471'); // true
isValidIssn('0268-540X'); // true: uppercase X represents ten
isValidIssn('2049-3630'); // true: zero check digit
isValidIssn('1234-5679'); // true: synthetic checksum example
isValidIssn('0000-0000'); // true: synthetic checksum example
isValidIssn('0317-847X'); // false: checksum
isValidIssn('0268-5401'); // false: checksum
isValidIssn('0268-540x'); // false: uppercase X required
isValidIssn('03178471'); // false: hyphen required
isValidIssn('ISSN 0317-8471'); // false: prefix is not removed
isValidIssn(' 0317-8471 '); // true (surrounding whitespace is trimmed)
isValidIssn('0317–8471'); // false: Unicode separator
isValidIssn('０317-8471'); // false: non-ASCII digit
isValidIssn(''); // false
```

[Source](../src/validators/is-valid-issn/is-valid-issn.validator.ts)

## isValidEan8

```ts
function isValidEan8(ean: string): boolean;
```

Requires exactly eight ASCII decimal digits after trimming, including the control digit. Uses
weightedModulus with weights 3, 1, 3, 1, 3, 1, 3, 1 and requires remainder zero modulo ten.
Leading zeros and all-zero values are supported. Interior separators and Unicode digits fail.
Does not check GS1 allocation, registration, assignment or product existence, or infer other
barcode representations.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks an EAN-8 / GTIN-8 string's exact format and GS1 modulo-10 checksum.

| Parameter | Type     | Description                                                        |
| --------- | -------- | ------------------------------------------------------------------ |
| `ean`     | `string` | Complete eight-digit ASCII EAN-8 string including its check digit. |

Requires exactly eight ASCII digits. The first seven digits receive weights
`3, 1, 3, 1, 3, 1, 3` from the left, and the final check digit receives weight `1`.
The shared `weightedModulus` utility checks that the weighted total is divisible by ten,
following the [GS1 check digit calculation](https://www.gs1kenya.org/check-digit).

```ts
import { isValidEan8 } from '@mother-ofall-demos/custom-validators';

isValidEan8('96385074'); // true
isValidEan8('12345670'); // true: synthetic checksum example
isValidEan8('00000017'); // true: leading zeros
isValidEan8('00000000'); // true: synthetic checksum example
isValidEan8('96385075'); // false: checksum
isValidEan8('12345678'); // false: checksum calculated with reversed weights
isValidEan8('9638507'); // false: missing check digit
isValidEan8('963850740'); // false: too long
isValidEan8('9638-5074'); // false: separators are not removed
isValidEan8(' 96385074 '); // true (surrounding whitespace is trimmed)
isValidEan8('９6385074'); // false: non-ASCII digit
isValidEan8(''); // false
```

[Source](../src/validators/is-valid-ean8/is-valid-ean8.validator.ts)

## isValidEan13

```ts
function isValidEan13(ean13: string): boolean;
```

Requires exactly thirteen ASCII decimal digits after trimming, including the control digit. Uses
alternating payload weights 1 and 3, completing the sum to a multiple of ten. Leading zeros and
all-zero values are preserved. Interior separators and Unicode digits fail. Does not check GS1
prefix allocation, registration, product assignment or existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks an EAN-13 / GTIN-13 string's exact format and GS1 modulo-10 checksum.

| Parameter | Type     | Description                                                            |
| --------- | -------- | ---------------------------------------------------------------------- |
| `ean13`   | `string` | Complete thirteen-digit ASCII EAN-13 string including its check digit. |

Requires exactly thirteen ASCII digits. The first twelve digits receive alternating weights
`1` and `3` from the left. The final digit must equal `(10 - (weightedSum % 10)) % 10`,
following the [GS1 check digit calculation](https://www.gs1kenya.org/check-digit).
Equivalently, the weighted total including the final digit with weight `1` must be divisible
by ten.

**Returns:** a plain boolean: `true` when the exact format and checksum pass; otherwise,
`false` for string inputs, including an empty string. GS1 prefix allocation, registration,
assignment and product existence are not checked. An all-zero value passes the checksum
without establishing that it is an assigned identifier.

```ts
import { isValidEan13 } from '@mother-ofall-demos/custom-validators';

isValidEan13('6291041500213'); // true
isValidEan13('4006381333931'); // true
isValidEan13('0000000000017'); // true: leading zeros; synthetic checksum example
isValidEan13('0000000000000'); // true: synthetic checksum example
isValidEan13('6291041500214'); // false: checksum
isValidEan13('629104150021'); // false: missing check digit
isValidEan13('62910415002130'); // false: too long
isValidEan13('96385074'); // false: EAN-8
isValidEan13('629104-1500213'); // false: hyphens are not removed
isValidEan13('629104 1500213'); // false: spaces are not removed
isValidEan13(' 6291041500213 '); // true (surrounding whitespace is trimmed)
isValidEan13('６291041500213'); // false: non-ASCII digit
isValidEan13('629104150021X'); // false: alphabetic check character
isValidEan13(''); // false
```

[Source](../src/validators/is-valid-ean13/is-valid-ean13.validator.ts)

## isValidUpcA

```ts
function isValidUpcA(upca: string): boolean;
```

Requires exactly twelve ASCII decimal digits after trimming, including the control digit. Uses
payload weights 3 and 1, starting with 3, and completes the sum to a multiple of ten. Leading
zeros and all-zero values pass. Interior separators and Unicode digits fail. Does not expand
UPC-E or establish GS1 allocation, registration, product assignment or existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a UPC-A / GTIN-12 string's exact format and GS1 modulo-10 checksum.

| Parameter | Type     | Description                                                         |
| --------- | -------- | ------------------------------------------------------------------- |
| `upca`    | `string` | Complete twelve-digit ASCII UPC-A string including its check digit. |

Requires exactly twelve ASCII digits. The first eleven digits receive alternating weights
`3` and `1` from the left. The final digit must equal `(10 - (weightedSum % 10)) % 10`.
Equivalently, the weighted total including the final digit with weight `1` must be divisible
by ten.

**Returns:** a plain boolean: `true` when the exact format and checksum pass; otherwise,
`false` for string inputs, including an empty string. GS1 prefix allocation, registration,
assignment and product existence are not checked. An all-zero value passes the checksum
without establishing that it is an assigned identifier.

```ts
import { isValidUpcA } from '@mother-ofall-demos/custom-validators';

isValidUpcA('036000291452'); // true
isValidUpcA('042100005264'); // true
isValidUpcA('000000000017'); // true: leading zeros; synthetic checksum example
isValidUpcA('000000000000'); // true: synthetic checksum example
isValidUpcA('123456789012'); // true: synthetic checksum example
isValidUpcA('036000291453'); // false: checksum
isValidUpcA('03600029145'); // false: missing check digit
isValidUpcA('0360002914520'); // false: too long
isValidUpcA('036000-291452'); // false: hyphens are not removed
isValidUpcA('036000 291452'); // false: spaces are not removed
isValidUpcA(' 036000291452 '); // true (surrounding whitespace is trimmed)
isValidUpcA('03600029145X'); // false: alphabetic check character
isValidUpcA('０36000291452'); // false: non-ASCII digit
isValidUpcA(''); // false
```

[Source](../src/validators/is-valid-upca/is-valid-upca.validator.ts)

## isValidGtin

```ts
function isValidGtin(gtin: string): boolean;
```

After trimming, retains the existing removal of every non-ASCII-digit character, then accepts
digit counts 8, 12, 13 or 14 with a matching alternating 3/1 checksum from the right. This
permissive stripping also removes letters, punctuation and interior whitespace; it does not
convert Unicode digits. Leading zeros are preserved. Does not establish GS1 allocation,
registration, assignment or product existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                 |
| --------- | -------- | ----------------------------------------------------------- |
| `gtin`    | `string` | Candidate text; every non-ASCII-digit character is removed. |

Removes every character outside ASCII `0`–`9`, wherever it occurs, including whitespace,
punctuation, letters and non-ASCII digits. Unicode digits are removed without conversion
to ASCII. Separator and label positions are not validated; ASCII digits within labels remain
part of the candidate. The remaining digit count must be exactly 8, 12, 13 or 14, including
the final check digit.

Payload weights alternate `3` and `1`, starting at the rightmost payload digit. The final
digit must equal `(10 - (weightedSum % 10)) % 10`. Only individual digits are converted to
numbers, preserving leading zeros. The original string is unchanged.

**Returns:** a plain boolean: `true` when the remaining digits have a supported length and
valid GS1 modulo-10 checksum; otherwise, `false` for string inputs, including empty input
or input containing no ASCII digits. GS1 prefix allocation, registration, assignment and
product existence are not checked. All-zero strings of supported lengths pass the checksum
without establishing that they are assigned identifiers.

```ts
import { isValidGtin } from '@mother-ofall-demos/custom-validators';

isValidGtin('96385074'); // true: GTIN-8
isValidGtin('036000291452'); // true: GTIN-12
isValidGtin('4006381333931'); // true: GTIN-13
isValidGtin('10012345678902'); // true: GTIN-14
isValidGtin('00000000000000'); // true: synthetic checksum example
isValidGtin('GTIN: 9638-5074'); // true: letters and separators are removed
isValidGtin('9638\n5074'); // true: line breaks are removed
isValidGtin('abc96385074xyz'); // true: letters are removed
isValidGtin('９96385074'); // true: the extra fullwidth digit is discarded
isValidGtin(' 036000291452 '); // true: spaces are removed
isValidGtin('GTIN-8: 96385074'); // false: the label's ASCII 8 is retained
isValidGtin('96385075'); // false: checksum
isValidGtin('123456789'); // false: unsupported digit count
isValidGtin('９６３８５０７４'); // false: no ASCII digits remain
isValidGtin('letters-only'); // false: no ASCII digits remain
isValidGtin(''); // false
```

[Source](../src/validators/is-valid-gtin/is-valid-gtin.validator.ts)

## isValidAbaRouting

```ts
function isValidAbaRouting(abaNumber: string): boolean;
```

Requires exactly nine ASCII decimal digits after trimming and a remainder of zero for the
repeating 3, 7, 1 weighted sum modulo ten. Leading zeros and all-zero values are supported. Does
not check assigned routing prefixes, registration, account existence or bank activity.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter   | Type     | Description                                  |
| ----------- | -------- | -------------------------------------------- |
| `abaNumber` | `string` | Complete nine-digit routing number to check. |

For digits `d1` through `d9`, the following weighted sum must be divisible by ten:

```text
3 × (d1 + d4 + d7) + 7 × (d2 + d5 + d8) + d3 + d6 + d9
```

**Returns:** `true` when the length, ASCII digits, and checksum pass; otherwise, `false`.
The result is a plain boolean, not a TypeScript type predicate.

```ts
import { isValidAbaRouting } from '@mother-ofall-demos/custom-validators';

isValidAbaRouting('021000021'); // true
isValidAbaRouting('011000015'); // true
isValidAbaRouting('021000022'); // false: checksum
isValidAbaRouting('21000021'); // false: missing leading zero
isValidAbaRouting('021-000-021'); // false: separators are not removed
isValidAbaRouting(' 021000021'); // true (surrounding whitespace is trimmed)
isValidAbaRouting('021000021\n'); // true (surrounding whitespace is trimmed)
isValidAbaRouting('０21000021'); // false: full-width digit
isValidAbaRouting('000000000'); // true: synthetic checksum example
isValidAbaRouting('990000000'); // true: synthetic example; no prefix eligibility check
isValidAbaRouting(''); // false
```

This checks format and checksum only. It does not check prefix eligibility, routing-number
assignment, institution existence, active status, or payment-network eligibility. An all-zero
string and other synthetic checksum-valid values pass; a successful result does not establish
that the routing number can be used for a payment.

[Source](../src/validators/is-valid-aba-routing/is-valid-aba-routing.validator.ts)

## isValidImei

```ts
function isValidImei(imei: string): boolean;
```

Requires exactly fifteen ASCII decimal digits after trimming with a matching Luhn checksum.
Leading zeros and all-zero values are supported. Interior whitespace, separators and Unicode
digits fail. Does not check device allocation, registration, existence or ownership.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                             |
| --------- | -------- | ------------------------------------------------------- |
| `imei`    | `string` | Complete 15-digit identifier including its check digit. |

The shared [Luhn checksum](#luhnchecksum-and-luhncheckdigit) doubles digits in positions
2, 4, 6, 8, 10, 12, and 14, counting from the left. Each product's decimal digits are summed
with the remaining digits, including the check digit; the total must be divisible by ten.

**Returns:** `true` when the format and checksum pass; otherwise, `false`. The result is a
plain boolean. An all-zero identifier passes this mathematical check. Passing does not verify
identifier allocation, device existence, authenticity, or blacklist status.

```ts
import { isValidImei } from '@mother-ofall-demos/custom-validators';

isValidImei('490154203237518'); // true
isValidImei('012345678901237'); // true: leading zero is preserved
isValidImei('490154203237519'); // false: checksum
isValidImei('49015420323751'); // false: 14 digits
isValidImei('4901542032375180'); // false: 16 digits
isValidImei(' 490154203237518 '); // true (surrounding whitespace is trimmed)
isValidImei('49015420-3237518'); // false: separator is not removed
isValidImei('490154203237518\n'); // true (surrounding whitespace is trimmed)
isValidImei('49０154203237518'); // false: full-width digit
isValidImei('000000000000000'); // true: synthetic checksum example
isValidImei(''); // false
```

[Source](../src/validators/is-valid-imei/is-valid-imei.validator.ts)

## isValidVin

```ts
function isValidVin(vin: string): boolean;
```

Requires seventeen characters after trimming, using uppercase VIN letters excluding I, O and Q,
and decimal digits. Uses the positional transliteration/weighted MOD 11 check with X for a
control of ten. Leading zeros are preserved. Interior separators, lowercase and Unicode
lookalikes fail. Does not check regional checksum applicability, allocation, registration,
vehicle existence or ownership.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                                |
| --------- | -------- | -------------------------------------------------------------------------- |
| `vin`     | `string` | Complete 17-character uppercase VIN with its check digit at position nine. |

Letters are converted using the VIN transliteration values; digits retain their numeric values.
Each value is multiplied by its positional weight, counting from the left:

```text
8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2
```

The sum modulo eleven must match the ninth character. Its zero weight excludes the supplied
check digit from the sum. This follows the
[check-digit calculation in 49 CFR 565.15(c)](https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-565/subpart-B/section-565.15).
The function always enforces this convention; VINs that do not follow it are unsupported.

**Returns:** `true` when the required length, characters, and checksum pass; otherwise, `false`.
The result is a plain boolean. An all-zero string passes the checksum. Manufacturer assignments,
model-year codes, plant codes, and serial-number field restrictions are not checked. Passing
does not establish issuance, vehicle existence, authenticity, or history.

```ts
import { isValidVin } from '@mother-ofall-demos/custom-validators';

isValidVin('1G4AH59H45G118341'); // true
isValidVin('1M8GDM9AXKP042788'); // true: X represents remainder ten
isValidVin('01234567890123456'); // true: leading zero is preserved
isValidVin('1M8GDM9A0KP042788'); // false: checksum
isValidVin('1M8GDM9AIKP042788'); // false: I is excluded
isValidVin('1m8gdm9axkp042788'); // false: lowercase is not converted
isValidVin('1M8GDM9AXKP04278'); // false: 16 characters
isValidVin(' 1M8GDM9AXKP042788 '); // true (surrounding whitespace is trimmed)
isValidVin('1M8GDM9AX-KP042788'); // false: separator is not removed
isValidVin('1M8GDM9AXKP042788\n'); // true (surrounding whitespace is trimmed)
isValidVin('１M8GDM9AXKP042788'); // false: full-width digit
isValidVin('00000000000000000'); // true: synthetic checksum example
isValidVin(''); // false
```

[Source](../src/validators/is-valid-vin/is-valid-vin.validator.ts)

## isValidLei

```ts
function isValidLei(lei: string): boolean;
```

Requires twenty characters after trimming: eighteen uppercase ASCII letters/digits and two
decimal control digits. Expands letters A=10 through Z=35 and requires mod97 remainder one.
Leading zeros are preserved without whole-number conversion. Lowercase, interior whitespace and
separators fail. Does not verify allocation, registration, status or entity existence.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                     |
| --------- | -------- | --------------------------------------------------------------- |
| `lei`     | `string` | Complete 20-character uppercase LEI including two check digits. |

Letters are expanded to decimal values A=10 through Z=35 using
[`convertLettersToNumbers`](#convertletterstonumbers). The complete expanded identifier,
without rearranging its characters, must have a remainder of one modulo 97.
The shared [`mod97`](#mod97) utility processes digit chunks to preserve integer precision.

**Returns:** `true` when the required format and checksum remainder pass; otherwise, `false`.
The result is a plain boolean. This does not check issuer-prefix allocation, reserved-position
rules, registration, legal-entity existence, or current status. Synthetic identifiers can pass
this mathematical check; an all-zero string fails because its remainder is zero.

```ts
import { isValidLei } from '@mother-ofall-demos/custom-validators';

isValidLei('506700GE1G29325QX363'); // true
isValidLei('00000000000000000195'); // true: leading zeros are preserved
isValidLei('506700GE1G29325QX364'); // false: checksum
isValidLei('506700ge1g29325qx363'); // false: lowercase is rejected
isValidLei(' 506700GE1G29325QX363 '); // true (surrounding whitespace is trimmed)
isValidLei('506700GE1G-29325QX363'); // false: separator is not removed
isValidLei('506700GE1G29325QX363\n'); // true (surrounding whitespace is trimmed)
isValidLei('５06700GE1G29325QX363'); // false: full-width digit
isValidLei('506700GE1G29325QX36'); // false: 19 characters
isValidLei('506700GE1G29325QX36A'); // false: check digits must be numeric
isValidLei('00000000000000000001'); // true: synthetic checksum example
isValidLei('00000000000000000000'); // false: remainder is zero
isValidLei(''); // false
```

[Source](../src/validators/is-valid-lei/is-valid-lei.validator.ts)

## isValidIPv4

```ts
function isValidIPv4(ip: string): boolean;
```

Trims the whole address, then checks exactly four nonblank dot-separated parts using the
existing Number() conversion and inclusive range 0–255. Parts can retain leading zeros,
surrounding whitespace, signs, numeric-base prefixes and exponent notation. Values need not be
integers after conversion; prior rounding or underflow is not repaired. This permissive profile
is broader than canonical dotted decimal and is not shared by strict private/public IP checks or
embedded IPv4 tails. Does not check assignment or reachability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks the implemented numeric-range rules for four IPv4-style address parts. Splits the
string at ASCII periods (`.`) and requires exactly four parts. Each part must be nonempty,
not consist entirely of JavaScript whitespace, and convert with `Number()` to a value from
0 to 255 inclusive.

| Parameter | Type     | Description                                                 |
| --------- | -------- | ----------------------------------------------------------- |
| `ip`      | `string` | Address string containing four dot-separated numeric parts. |

`Number()` accepts leading zeros, signs such as `+1` and `-0`, hexadecimal/binary/octal
prefixes, and exponent notation. Surrounding whitespace on each part, including JavaScript's
Unicode whitespace characters, is accepted. Part length is not restricted. Integer values
and decimal-only syntax are not required: fractional values expressed in exponent notation
can pass. Floating-point rounding and underflow follow JavaScript numeric conversion.
Non-ASCII digits are rejected. The original string is unchanged.

**Returns:** `true` when exactly four nonblank parts convert to numeric values in the
inclusive range 0–255; otherwise, `false` for string inputs. The result is a plain boolean.
This is not strict IPv4 syntax validation. Network assignment and reachability are not checked.
IPv6, CIDR suffixes, port suffixes, and bracketed addresses are unsupported.

```ts
import { isValidIPv4 } from '@mother-ofall-demos/custom-validators';

isValidIPv4('192.168.1.1'); // true
isValidIPv4('0.255.0.255'); // true: both range boundaries are included
isValidIPv4('001.002.003.004'); // true: leading zeros are accepted
isValidIPv4(' 192 .168.1.1 '); // true: surrounding whitespace is accepted
isValidIPv4('0xC0.0xA8.1.1'); // true: hexadecimal parts are accepted
isValidIPv4('0b11000000.168.1.1'); // true: binary parts are accepted
isValidIPv4('0o300.168.1.1'); // true: octal parts are accepted
isValidIPv4('+1.2.3.4'); // true: a positive sign is accepted
isValidIPv4('1e-1.2.3.4'); // true: fractional values are not rejected
isValidIPv4('256.168.1.1'); // false: out of range
isValidIPv4('-1.2.3.4'); // false: below zero
isValidIPv4('1..3.4'); // false: empty part
isValidIPv4('1. .3.4'); // false: whitespace-only part
isValidIPv4('192.168.1'); // false: only three parts
isValidIPv4('１.2.3.4'); // false: full-width digit
isValidIPv4(''); // false
```

[Source](../src/validators/is-valid-ipv4/is-valid-ipv4.validator.ts)

## isValidIPv6

```ts
function isValidIPv6(ip: string): boolean;
```

Accepts full, compressed and mixed IPv4/IPv6 strings in either hexadecimal case after trimming.
One :: must replace at least one group. Embedded IPv4 octets require ASCII decimal 0–255 without
leading zeros. An optional literal %zone uses [0-9A-Za-z_.:~-]+ without interface lookup,
decoding or scope enforcement. Interior whitespace, bracketed literals, ports, CIDR wrappers and
URLs fail. Checks syntax without assignment, reachability or interface-existence checks.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks IPv6 address syntax, accepting all three address representations in
[RFC 4291 section 2.2](https://www.rfc-editor.org/rfc/rfc4291.html#section-2.2): full hexadecimal,
compressed hexadecimal, and a hexadecimal prefix with a final dotted-decimal IPv4 address.

| Parameter | Type     | Description                                                        |
| --------- | -------- | ------------------------------------------------------------------ |
| `ip`      | `string` | IPv6 address, optionally followed by a literal `%zone` identifier. |

Hexadecimal groups contain 1–4 ASCII digits or letters A–F in either case. Leading zeros and
noncanonical spellings are accepted. Without compression, the address occupies exactly eight
groups. A single `::` must replace at least one zero group and may occur at either end.
An IPv4 tail occupies two groups and must contain four decimal octets from 0 to 255, without
leading zeros, signs, exponent notation, or whitespace. These octet rules follow the
[IPv6/IPv4 grammar in RFC 3986](https://www.rfc-editor.org/rfc/rfc3986.html#section-3.2.2);
the separate `isValidIPv4` function has a more permissive contract.

An optional `%zone` suffix accepts one or more ASCII letters, digits, underscores, periods,
colons, tildes, or hyphens (`[0-9A-Za-z_.:~-]+`). The zone is an opaque local identifier;
percent escapes are not decoded, and interface existence, numeric-index ranges, and address
scope are not checked. [RFC 4007](https://www.rfc-editor.org/rfc/rfc4007.html#section-11.2)
leaves nonnumeric identifiers implementation dependent;
[RFC 9844](https://www.rfc-editor.org/rfc/rfc9844.html#section-6) likewise leaves character
validation to the implementation. Other zone characters are outside this validator's contract.

```ts
import { isValidIPv6 } from '@mother-ofall-demos/custom-validators';

isValidIPv6('2001:0db8:0000:0000:0000:0000:0000:0001'); // true
isValidIPv6('2001:DB8::1'); // true: either hexadecimal case is accepted
isValidIPv6('::'); // true: unspecified address
isValidIPv6('::1'); // true: loopback address
isValidIPv6('2001:db8::'); // true: trailing compression
isValidIPv6('::ffff:192.0.2.1'); // true: mixed IPv4/IPv6
isValidIPv6('1:2:3:4:5:6:192.0.2.1'); // true: uncompressed mixed notation
isValidIPv6('fe80::1%eth0'); // true: literal interface name
isValidIPv6('fe80::1%3'); // true: numeric zone identifier
isValidIPv6('ff02::1%en0'); // true: scoped multicast syntax
isValidIPv6('2001::db8::1'); // false: repeated compression
isValidIPv6('1:2:3:4:5:6:7::8'); // false: compression cannot replace zero groups
isValidIPv6('::ffff:192.0.02.1'); // false: leading zero in an IPv4 octet
isValidIPv6('fe80::1%'); // false: empty zone
isValidIPv6('[::1]'); // false: bracketed literal
isValidIPv6('2001:db8::/32'); // false: CIDR prefix
isValidIPv6(' ::1 '); // true (surrounding whitespace is trimmed)
isValidIPv6(''); // false
```

[Source](../src/validators/is-valid-ipv6/is-valid-ipv6.validator.ts)

## isValidPrivateIp

```ts
function isValidPrivateIp(ip: string): boolean;
```

Trims the literal and checks strict decimal IPv4, or full/compressed/mixed IPv6, for RFC 1918
IPv4 ranges or RFC 4193 fc00::/7. Both fc00::/8 and fd00::/8 are accepted without ULA-allocation
or Global-ID checks. IPv4-mapped IPv6 follows its embedded IPv4 value; other transition forms do
not. Leading-zero octets, interior whitespace, zones and wrappers fail. Loopback, link-local,
CGNAT and other special ranges outside those blocks fail; rejection does not establish public
routability. Does not check assignment or safety.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks the syntax of a bare IP address and its membership in these private-use or unique-local
blocks. Every address within a block, including both endpoints, matches.

| Parameter | Type     | Description                                                       |
| --------- | -------- | ----------------------------------------------------------------- |
| `ip`      | `string` | Bare IPv4 or IPv6 address, without wrappers or a zone identifier. |

| Family | Range            | Inclusive bounds                                   | Definition                                                               |
| ------ | ---------------- | -------------------------------------------------- | ------------------------------------------------------------------------ |
| IPv4   | `10.0.0.0/8`     | `10.0.0.0`–`10.255.255.255`                        | [RFC 1918 §3](https://www.rfc-editor.org/rfc/rfc1918.html#section-3)     |
| IPv4   | `172.16.0.0/12`  | `172.16.0.0`–`172.31.255.255`                      | [RFC 1918 §3](https://www.rfc-editor.org/rfc/rfc1918.html#section-3)     |
| IPv4   | `192.168.0.0/16` | `192.168.0.0`–`192.168.255.255`                    | [RFC 1918 §3](https://www.rfc-editor.org/rfc/rfc1918.html#section-3)     |
| IPv6   | `fc00::/7`       | `fc00::`–`fdff:ffff:ffff:ffff:ffff:ffff:ffff:ffff` | [RFC 4193 §3.1](https://www.rfc-editor.org/rfc/rfc4193.html#section-3.1) |

The IPv6 range includes both `fc00::/8` and `fd00::/8`. RFC 4193 sets the L bit to one for
locally assigned prefixes (`fd00::/8`) and leaves the zero-bit allocation method for future
definition. This validator checks the whole `fc00::/7` range; it does not validate allocation,
Global ID generation, uniqueness or assignment.

IPv4 requires exactly four ASCII decimal octets from 0 to 255, with no leading zeros except
the single digit `0`. Signs, hexadecimal/octal/binary prefixes, exponent notation, shorthand
and integer spellings are rejected. These strict rules are independent of the more permissive
[`isValidIPv4`](#isvalidipv4) contract.

IPv6 accepts full, compressed and mixed IPv4/IPv6 forms in either hexadecimal case, including
leading zeros in hexadecimal groups. Embedded IPv4 octets follow the same strict decimal rules.
As an explicit classification policy, IPv4-mapped IPv6 addresses in `::ffff:0:0/96` are checked
against the embedded IPv4 value, in either dotted or hexadecimal notation. That representation
is defined in [RFC 4291 §2.5.5.2](https://www.rfc-editor.org/rfc/rfc4291.html#section-2.5.5.2).
Other IPv4-containing formats, including compatible addresses, NAT64 and 6to4, do not inherit
the embedded IPv4 classification; their IPv6 prefix determines membership.

**Returns:** a plain boolean: `true` for valid syntax within a supported range; otherwise,
`false`, including malformed strings and non-string runtime inputs. Loopback, unspecified,
link-local, shared CGNAT, documentation, multicast, deprecated site-local and other reserved
addresses outside these blocks return `false`. See the
[IANA IPv4](https://www.iana.org/assignments/iana-ipv4-special-registry/) and
[IPv6](https://www.iana.org/assignments/iana-ipv6-special-registry/) special-purpose registries
for their separate classifications. A `false` result does not establish public routability.
No network lookup is performed, and passing does not establish assignment, ownership,
reachability or access safety. No exceptions are intentionally thrown for invalid input.

```ts
import { isValidPrivateIp } from '@mother-ofall-demos/custom-validators';

isValidPrivateIp('10.0.0.0'); // true: lower endpoint
isValidPrivateIp('10.255.255.255'); // true: upper endpoint
isValidPrivateIp('172.16.0.1'); // true
isValidPrivateIp('172.31.255.255'); // true
isValidPrivateIp('192.168.1.1'); // true
isValidPrivateIp('fc00::'); // true: entire unique-local block is matched
isValidPrivateIp('FD12:3456:789A::1'); // true: either hexadecimal case
isValidPrivateIp('::ffff:192.168.1.1'); // true: mapped private IPv4
isValidPrivateIp('::ffff:c0a8:101'); // true: same mapped value
isValidPrivateIp('172.32.0.1'); // false: outside RFC 1918
isValidPrivateIp('127.0.0.1'); // false: loopback
isValidPrivateIp('100.64.0.1'); // false: shared CGNAT space
isValidPrivateIp('fe80::1'); // false: link-local
isValidPrivateIp('::1'); // false: loopback
isValidPrivateIp('::192.168.1.1'); // false: compatible, not mapped
isValidPrivateIp('192.168.01.1'); // false: leading zero
isValidPrivateIp('fd00::1%eth0'); // false: zone identifier
isValidPrivateIp('192.168.1.1/24'); // false: CIDR suffix
isValidPrivateIp(''); // false
```

[Source](../src/validators/is-valid-private-ip/is-valid-private-ip.validator.ts)

## isValidPublicIp

```ts
function isValidPublicIp(ip: string): boolean;
```

Trims the literal and uses the offline IANA snapshot in public-ip-ranges.enum.ts. IPv4 excludes
all special-purpose parent blocks, multicast and reserved space. IPv6 requires a bundled
regional-registry allocation and excludes special-purpose subranges, even when marked globally
reachable. IPv4-mapped IPv6 follows the embedded IPv4 value; other transition forms do not.
Syntax follows strict ipAddressToInteger rules, without zones or wrappers. Passing establishes
the bundled prefix policy without individual assignment, current routing or reachability checks.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a bare address against the library's bundled public-unicast policy. The registry
snapshot was reviewed on **2026-11-29** and is not refreshed at runtime. Registry changes
require a library update. Both this function and [`isValidPrivateIp`](#isvalidprivateip)
return `false` for many special-purpose addresses.

| Parameter | Type     | Description                                                       |
| --------- | -------- | ----------------------------------------------------------------- |
| `ip`      | `string` | Bare IPv4 or IPv6 address, without wrappers or a zone identifier. |

IPv4 excludes all parent blocks in the
[IANA IPv4 special-purpose registry](https://www.iana.org/assignments/iana-ipv4-special-registry/),
plus multicast (`224.0.0.0/4`) from
[RFC 1112 §4](https://www.rfc-editor.org/rfc/rfc1112.html#section-4).
The full exclusion set is:

| Ranges                                                  | Purpose                                                                |
| ------------------------------------------------------- | ---------------------------------------------------------------------- |
| `0.0.0.0/8`                                             | This network, including the unspecified address.                       |
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`         | Private use.                                                           |
| `100.64.0.0/10`                                         | Shared CGNAT space.                                                    |
| `127.0.0.0/8`                                           | Loopback.                                                              |
| `169.254.0.0/16`                                        | Link-local.                                                            |
| `192.0.0.0/24`                                          | Protocol assignments, including its special-purpose anycast subranges. |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`     | Documentation.                                                         |
| `192.31.196.0/24`, `192.52.193.0/24`, `192.175.48.0/24` | AS112 and AMT services.                                                |
| `192.88.99.0/24`                                        | Deprecated relay anycast and its special-purpose subranges.            |
| `198.18.0.0/15`                                         | Benchmarking.                                                          |
| `224.0.0.0/4`                                           | Multicast.                                                             |
| `240.0.0.0/4`                                           | Reserved, including limited broadcast.                                 |

IPv6 must belong to one of the 34 bundled regional-registry allocations from the
[IANA global-unicast allocation registry](https://www.iana.org/assignments/ipv6-unicast-address-assignments/).
Their complete CIDRs and numeric profiles are in the
[internal range data](../src/enums/public-ip-ranges.enum.ts). Unlisted/reserved space is
excluded, including holes within `2000::/3`, returned 6bone space and future-use blocks.
Inside these allocations, `2001:db8::/32` and `2620:4f:8000::/48` are also excluded.
All other entries in the
[IANA IPv6 special-purpose registry](https://www.iana.org/assignments/iana-ipv6-special-registry/)
already fall outside the accepted allocations. This excludes loopback, unspecified,
unique-local, link-local, multicast, documentation, Teredo, 6to4, translation, discard,
benchmark and special-purpose anycast prefixes.

**Special-purpose policy:** every listed special-purpose block is excluded even if IANA
marks it globally reachable. Examples include `192.0.0.9`, `192.0.0.10`, AS112 services,
AMT and ORCHIDv2. The function implements this exclusion policy independently of IANA's
`Globally Reachable` flag.

**Mapped-address policy:** IPv4-mapped IPv6 (`::ffff:0:0/96`) is treated as a representation
of its embedded IPv4 address, in dotted or hexadecimal form, consistent with `isValidPrivateIp`.
This is a deliberate exception for the representation defined in
[RFC 4291 §2.5.5.2](https://www.rfc-editor.org/rfc/rfc4291.html#section-2.5.5.2): the result
classifies the represented IPv4 address, without claiming that the mapped IPv6 prefix is
itself globally routed. Other embedded-IPv4 formats receive no such exception.

IPv4 requires exactly four ASCII decimal octets from 0 to 255 without leading zeros except
the digit `0`. Signs, numeric-base prefixes, exponent notation, shorthand and integer forms
are rejected. IPv6 supports full, compressed and mixed forms in either hexadecimal case,
with leading zeros allowed only in hexadecimal groups. Embedded IPv4 octets follow the same
strict decimal rules. Syntax uses the shared [`ipAddressToInteger`](#ipaddresstointeger)
helper, independently of the permissive [`isValidIPv4`](#isvalidipv4) contract.

```ts
import { isValidPublicIp } from '@mother-ofall-demos/custom-validators';

isValidPublicIp('8.8.8.8'); // true
isValidPublicIp('2001:4860:4860::8888'); // true
isValidPublicIp('2606:4700:4700::1111'); // true
isValidPublicIp('::ffff:8.8.8.8'); // true: represented public IPv4
isValidPublicIp('::FFFF:808:808'); // true: same represented IPv4
isValidPublicIp('10.0.0.1'); // false: private
isValidPublicIp('100.64.0.1'); // false: shared CGNAT
isValidPublicIp('127.0.0.1'); // false: loopback
isValidPublicIp('169.254.1.1'); // false: link-local
isValidPublicIp('192.0.2.1'); // false: documentation
isValidPublicIp('192.0.0.9'); // false: special-purpose anycast
isValidPublicIp('2001:db8::1'); // false: documentation
isValidPublicIp('64:ff9b::8.8.8.8'); // false: special-purpose translation
isValidPublicIp('3000::1'); // false: reserved allocation
isValidPublicIp('::ffff:192.168.1.1'); // false: represented private IPv4
isValidPublicIp('8.8.08.8'); // false: leading zero
isValidPublicIp('8.8.8.8/32'); // false: CIDR suffix
isValidPublicIp('2001:4860::1%eth0'); // false: zone identifier
isValidPublicIp(''); // false
```

[Source](../src/validators/is-valid-public-ip/is-valid-public-ip.validator.ts)

## isValidMacAddress

```ts
function isValidMacAddress(address: string): boolean;
```

Accepts six hexadecimal octets with consistent colon or hyphen separators, three four-digit
groups separated by dots, or twelve unseparated hexadecimal digits after trimming. Either letter
case is supported. Mixed separators, interior whitespace and 64-bit addresses fail. Checks
syntax without assignment, interface existence or reachability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                   |
| --------- | -------- | ------------------------------------------------------------- |
| `address` | `string` | Complete 48-bit address in one of the notations listed below. |

Checks a 48-bit MAC address as a string. The complete string must match one of these notations.

| Notation                | Layout                                  | Example             |
| ----------------------- | --------------------------------------- | ------------------- |
| Colon-separated octets  | Six groups of two hexadecimal digits    | `02:1a:2b:3c:4d:5e` |
| Hyphen-separated octets | Six groups of two hexadecimal digits    | `02-1a-2b-3c-4d-5e` |
| Dotted groups           | Three groups of four hexadecimal digits | `021a.2b3c.4d5e`    |
| Unseparated digits      | Twelve consecutive hexadecimal digits   | `021a2b3c4d5e`      |

These layouts are documented by Cisco. IEEE describes the underlying 48-bit layout and both
hyphen-separated and unseparated representations. [Cisco Catalyst Center User Guide](https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/m_provision-wireless-devices.html), [IEEE Registration Authority guidelines](https://standards-support.ieee.org/hc/en-us/articles/4888705676564-Guidelines-for-Use-of-Extended-Unique-Identifier-EUI-Organizationally-Unique-Identifier-OUI-and-Company-ID-CID)

The `address` parameter accepts only ASCII hexadecimal digits in either case and the separators
required by its notation. Leading zeros are preserved. Mixed separators, incomplete groups,
whitespace, Unicode lookalikes, prefixes such as `0x`, and 64-bit addresses are rejected.

```ts
import { isValidMacAddress } from '@mother-ofall-demos/custom-validators';

isValidMacAddress('02:1a:2b:3c:4d:5e'); // true
isValidMacAddress('FF-FF-FF-FF-FF-FF'); // true
isValidMacAddress('02:1a-2b:3c:4d:5e'); // false
isValidMacAddress('02:1a:2b:ff:fe:3c:4d:5e'); // false
```

[Source](../src/validators/is-valid-mac-address/is-valid-mac-address.validator.ts)

## isValidCidr

```ts
function isValidCidr(cidr: string): boolean;
```

Requires exactly one ASCII slash with an address and nonempty ASCII decimal prefix. Prefixes
range from 0 to 32 for IPv4 and 0 to 128 for IPv6; leading zeros are accepted. Outer whitespace
is trimmed, while whitespace before the slash is not removed from an IPv6 component. IPv4
retains isValidIPv4's permissive numeric-part rules. IPv6 supports full, compressed and mixed
notation and literal %zone identifiers. Host bits need not be zero. Checks syntax and prefix
length without network alignment, assignment or reachability checks.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks an IP address followed by exactly one ASCII slash (`/`) and a decimal prefix length.

| Parameter | Type     | Description                                                         |
| --------- | -------- | ------------------------------------------------------------------- |
| `cidr`    | `string` | IPv4 or IPv6 address followed by a slash and decimal prefix length. |

The prefix must contain one or more ASCII digits, with a value from 0 to 32 for IPv4 or
0 to 128 for IPv6, inclusive. Leading zeros are accepted. Empty prefixes, signs, fractions,
exponent notation, hexadecimal/binary/octal notation, whitespace, and Unicode digits are
rejected. The bit-count interpretation follows
[IPv4 CIDR notation in RFC 4632 section 3.1](https://www.rfc-editor.org/rfc/rfc4632.html#section-3.1)
and [IPv6 prefix notation in RFC 4291 section 2.3](https://www.rfc-editor.org/rfc/rfc4291.html#section-2.3).

**Returns:** `true` when the address passes its validator and the decimal prefix is in the
address family's range; otherwise, `false` for string inputs. Host bits need not be zero:
this does not check canonical network alignment, assignment, reachability, or interface
existence. Missing or repeated slashes, bracketed literals, and address/port wrappers fail.

```ts
import { isValidCidr } from '@mother-ofall-demos/custom-validators';

isValidCidr('192.0.2.0/24'); // true
isValidCidr('192.0.2.1/24'); // true: host bits need not be zero
isValidCidr('0.0.0.0/0'); // true: minimum prefix length
isValidCidr('192.0.2.1/32'); // true: maximum IPv4 prefix length
isValidCidr('192.0.2.1/024'); // true: leading zeros in the prefix
isValidCidr('001.002.003.004/24'); // true: permissive IPv4 address rules
isValidCidr('2001:db8::/64'); // true
isValidCidr('::1/128'); // true: maximum IPv6 prefix length
isValidCidr('::ffff:192.0.2.1/96'); // true: mixed notation uses the IPv6 range
isValidCidr('fe80::1%eth0/64'); // true: literal IPv6 zone
isValidCidr('192.0.2.1/33'); // false: prefix exceeds the IPv4 range
isValidCidr('::1/129'); // false: prefix exceeds the IPv6 range
isValidCidr('192.0.2.1/'); // false: empty prefix
isValidCidr('192.0.2.1/24.5'); // false: fractional prefix
isValidCidr('192.0.2.1/0x10'); // false: nondecimal prefix
isValidCidr('192.0.2.1/24 '); // true (surrounding whitespace is trimmed)
isValidCidr('192.0.2.1'); // false: missing slash and prefix
isValidCidr('192.0.2.1/24/1'); // false: repeated slash
```

[Source](../src/validators/is-valid-cidr/is-valid-cidr.validator.ts)

## isValidDomainName

```ts
function isValidDomainName(domain: string): boolean;
```

Requires a dotted ASCII domain, with DNS-style labels of 1–63 characters and at most 253 total
characters after trimming. Labels cannot start or end with hyphens; the final extension must
occur in DOMAIN_NAMES_EXTENSIONS, compared in lowercase. ASCII Punycode is accepted as text
without IDNA conversion. Single labels, a trailing root dot, Unicode input and URL wrappers are
unsupported. Does not check DNS, registration, availability, ownership or reachability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks an ASCII domain name's hostname format and its final label against
[`DOMAIN_NAMES_EXTENSIONS`](#domain_names_extensions), without a live registry or DNS lookup.

| Parameter | Type     | Description                                                      |
| --------- | -------- | ---------------------------------------------------------------- |
| `domain`  | `string` | ASCII domain name without a trailing root dot or URL components. |

Requires at least two dot-separated labels and at most 253 ASCII characters overall,
including separators. Each label contains 1–63 ASCII letters, digits, or hyphens and starts
and ends with a letter or digit. Numeric labels and internal consecutive hyphens are accepted.
The final label must be an alphabetic extension of 2–63 characters or an ASCII `xn--` form,
and its lowercase spelling must occur in the bundled list. Matching is case-insensitive;
the original input is unchanged.

The length limits follow [RFC 1035 section 2.3.4](https://www.rfc-editor.org/rfc/rfc1035.html#section-2.3.4).
For this ASCII representation without a trailing root dot, DNS wire encoding adds two octets
to the presentation length, so its 255-octet limit allows at most 253 characters.
Digit-leading labels follow [RFC 1123 section 2.1](https://www.rfc-editor.org/rfc/rfc1123.html#section-2.1).

**Returns:** `true` when the name meets the supported format and length limits and its final
label occurs in the bundled extension list; otherwise, `false` for string inputs. Empty or
single-label names, empty labels, leading/trailing label hyphens, underscores, wildcards,
IP addresses, URLs, email addresses, and port/path wrappers are unsupported. Passing does
not establish registration, availability, ownership, DNS resolution, or reachability.

```ts
import { isValidDomainName } from '@mother-ofall-demos/custom-validators';

isValidDomainName('example.com'); // true
isValidDomainName('WWW.Example.COM'); // true: case-insensitive
isValidDomainName('a-b.example.co.uk'); // true: subdomains are accepted
isValidDomainName('1.com'); // true: labels may start with digits
isValidDomainName('xn--bcher-kva.de'); // true: ASCII internationalized label
isValidDomainName('example.xn--p1ai'); // true: listed xn-- extension
isValidDomainName('xn--a.com'); // true: IDNA validity is not checked
isValidDomainName('example.invalid'); // false: extension is not in the bundled list
isValidDomainName('-example.com'); // false: leading label hyphen
isValidDomainName('example..com'); // false: empty label
isValidDomainName('example.com.'); // false: trailing root dot
isValidDomainName(' example.com'); // true (surrounding whitespace is trimmed)
isValidDomainName('bücher.de'); // false: Unicode is not converted
isValidDomainName('https://example.com'); // false: URL wrapper
isValidDomainName('localhost'); // false: single label
isValidDomainName(''); // false
```

[Source](../src/validators/is-valid-domain-name/is-valid-domain-name.validator.ts)

## isValidDomainNameExtension

```ts
function isValidDomainNameExtension(extension: string): boolean;
```

Performs case-sensitive membership lookup in DOMAIN_NAMES_EXTENSIONS after trimming. A leading
dot is not removed and a suffix is not extracted from a complete domain. Internationalized
extensions must already use their listed ASCII xn-- representation. Does not perform IDNA
validation, registry queries, DNS lookup or availability checks.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether an extension occurs exactly in
[`DOMAIN_NAMES_EXTENSIONS`](#domain_names_extensions).

| Parameter   | Type     | Description                                                |
| ----------- | -------- | ---------------------------------------------------------- |
| `extension` | `string` | Bare lowercase top-level extension, without a leading dot. |

```ts
import { isValidDomainNameExtension } from '@mother-ofall-demos/custom-validators';

isValidDomainNameExtension('com'); // true
isValidDomainNameExtension('org'); // true
isValidDomainNameExtension('uk'); // true
isValidDomainNameExtension('xn--p1ai'); // true: listed ASCII internationalized form
isValidDomainNameExtension('COM'); // false: case-sensitive
isValidDomainNameExtension('.com'); // false: leading dot is not removed
isValidDomainNameExtension(' com '); // true (surrounding whitespace is trimmed)
isValidDomainNameExtension('co.uk'); // false: multiple labels
isValidDomainNameExtension('example.com'); // false: full domain name
isValidDomainNameExtension('рф'); // false: Unicode is not converted
isValidDomainNameExtension('invalid'); // false: not in the bundled list
isValidDomainNameExtension(''); // false
```

[Source](../src/validators/is-valid-domain-name-extension/is-valid-domain-name-extension.validator.ts)

## DOMAIN_NAMES_EXTENSIONS

The bundled array of lowercase top-level extensions used by `isValidDomainName` and
`isValidDomainNameExtension`, without leading dots. It includes alphabetic entries such as
`com`, `org`, and `uk`, and ASCII internationalized entries such as `xn--p1ai`.
This is a static allowlist; validation does
not query the [IANA root zone database](https://www.iana.org/domains/root/db) or establish
the current delegation or registration policy of an extension.

```ts
import { DOMAIN_NAMES_EXTENSIONS } from '@mother-ofall-demos/custom-validators';

DOMAIN_NAMES_EXTENSIONS.includes('com'); // true
DOMAIN_NAMES_EXTENSIONS.includes('xn--p1ai'); // true
DOMAIN_NAMES_EXTENSIONS.includes('COM'); // false: the stored entries are lowercase
DOMAIN_NAMES_EXTENSIONS.includes('.com'); // false: entries have no leading dot
```

Its type is `string[]`; it is mutable and is not frozen at runtime. Treat it as read-only:
changes to its contents affect subsequent validator lookups.

[Source](../src/enums/domain-names-extensions.enum.ts)

## DomainNamesExtensions

```ts
type DomainNamesExtensions = (typeof DOMAIN_NAMES_EXTENSIONS)[number];
```

Element type of `DOMAIN_NAMES_EXTENSIONS`. The array is inferred as `string[]`, so this
alias is `string`, rather than a literal union of supported extensions. Assigning a value
to this type does not establish membership in the bundled list; use `isValidDomainName`
to check a complete domain name.

[Source](../src/enums/domain-names-extensions.enum.ts)

## isValidUrl

```ts
function isValidUrl(url: string): boolean;
```

Accepts absolute HTTP(S) URLs with explicit :// and a nonempty host after trimming. Credentials,
ports, paths, queries and fragments are supported. Rejects interior raw whitespace, C0/C1
controls, backslashes, forbidden ASCII punctuation, lone surrogates and malformed percent
escapes. Native WHATWG parsing handles IDNA, IP syntax, ports and normalization, including
legacy IPv4 forms. DNS-style host labels are checked after IDNA conversion, permitting
single-label hosts and a final root dot without a TLD allowlist. Relative URLs, other schemes
and IPv6 zones fail. Does not establish registration, reachability, ownership, content safety or
canonical spelling.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks an absolute HTTP or HTTPS URL offline. Requires an explicit case-insensitive `http://`
or `https://` prefix and a nonempty authority. Relative references, omitted schemes, extra
leading slashes such as `https:///example.com`, and other schemes are unsupported.

| Parameter | Type     | Description                                                                   |
| --------- | -------- | ----------------------------------------------------------------------------- |
| `url`     | `string` | Complete absolute HTTP(S) URL without raw whitespace or forbidden characters. |

Accepts domains, single-label hosts such as `localhost`, IPv4 and bracketed IPv6, optionally
with credentials, a port, path, query and fragment. IPv6 zone identifiers are unsupported.
Ports follow the built-in parser's decimal 0–65535 range; leading zeros, default ports and
an empty port field (`https://example.com:`) are accepted.

The [WHATWG URL parser](https://url.spec.whatwg.org/#url-parsing), available through the
[built-in URL constructor](https://nodejs.org/api/url.html#new-urlinput-base), handles IP syntax,
IDNA and components. In addition, parsed domain/IPv4 hostnames must have labels of 1–63 ASCII
letters, digits or hyphens, beginning and ending with a letter/digit. The name must contain
at most 253 ASCII characters excluding one optional final root dot. Unicode domains are
checked after IDNA conversion. No bundled TLD list, public-suffix check or DNS query is used;
unlisted extensions and single-label names can pass. The existing `isValidDomainName` validator
has a different TLD/Unicode/single-label contract and is not used for URL hostnames.

Remaining interpretation follows the native parser, including Unicode host mapping,
percent-encoded host characters, dot segments, credentials and legacy IPv4 spellings
(`127.1`, `0x7f000001`, leading-zero octets and single decimal integers). A passing value
need not be a canonical spelling or a conforming RFC URL string. No arbitrary total URL
or path-length cap is added. The caller's input is unchanged.

**Returns:** `true` if the implemented rules pass; otherwise `false`, including for
non-string runtime arguments and native parse failures. Objects are not coerced, and
ordinary invalid input does not throw. Passing does not establish registration,
reachability, ownership or content safety.

```ts
isValidUrl('https://example.com/path?q=hello%20world#section'); // true
isValidUrl('HTTP://EXAMPLE.COM'); // true
isValidUrl('http://localhost:3000'); // true
isValidUrl('https://[2001:db8::1]:8443/'); // true
isValidUrl('https://bücher.de/'); // true
isValidUrl('https://example.test.'); // true: no TLD allowlist; root dot accepted
isValidUrl('https://127.1'); // true: native legacy IPv4 interpretation
isValidUrl('example.com'); // false: scheme required
isValidUrl('ftp://example.com/file'); // false: unsupported scheme
isValidUrl('https://exa_mple.com'); // false: hostname label syntax
isValidUrl('https://example.com/%zz'); // false: malformed escape
isValidUrl('https://example.com:65536'); // false: port out of range
isValidUrl(' https://example.com '); // true (surrounding whitespace is trimmed)
```

[Source](../src/validators/is-valid-url/is-valid-url.validator.ts)

## isValidCorsOrigin

```ts
function isValidCorsOrigin(origin: string): boolean;
```

Accepts an HTTP(S) scheme, host and optional port, using isValidUrl for host syntax after
trimming. Rejects paths (including a trailing slash), queries, fragments, credentials, empty
ports, wildcard patterns, origin lists and the opaque token null. Interior whitespace remains
invalid. Does not check host existence, ownership or reachability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a single HTTP or HTTPS origin in `scheme://host[:port]` form. The scheme is
case-insensitive and requires `://`. Hosts follow the hostname and character rules of
`isValidUrl`, including Unicode domain mapping, single-label hosts such as `localhost`,
IPv4 and bracketed IPv6. An explicit port requires ASCII digits and a value from 0 to
65535 inclusive. Default ports and leading zeros in ports are accepted.

| Parameter | Type     | Description                                     |
| --------- | -------- | ----------------------------------------------- |
| `origin`  | `string` | HTTP(S) scheme, host and optional decimal port. |

A passing value can differ from the serialized form used in CORS headers. For example,
`new URL('https://EXAMPLE.COM:443').origin` produces `https://example.com`.
[WHATWG Fetch Standard](https://fetch.spec.whatwg.org/#cors-protocol-and-credentials)

```ts
isValidCorsOrigin('https://example.com'); // true
isValidCorsOrigin('http://localhost:3000'); // true
isValidCorsOrigin('https://[2001:db8::1]:8443'); // true
isValidCorsOrigin('https://example.com/'); // false
isValidCorsOrigin('https://example.com?'); // false
isValidCorsOrigin('https://example.com:'); // false
isValidCorsOrigin('https://example.com:65536'); // false
```

[Source](../src/validators/is-valid-cors-origin/is-valid-cors-origin.validator.ts)

## hasConfusableCharacters

```ts
function hasConfusableCharacters(value: string): boolean;
```

| Parameter | Type     | Description                                                           |
| --------- | -------- | --------------------------------------------------------------------- |
| `value`   | `string` | Original text to scan for the bundled non-ASCII lookalike characters. |

Scans the original string by Unicode code point and returns `true` when any character
belongs to the bundled ASCII-lookalike inventory. This is a fixed, ASCII-focused heuristic:

- The 1,861 non-ASCII source characters in Unicode 17.0.0 `confusables.txt` whose mapping
  targets consist entirely of printable ASCII (U+0020–U+007E). A target can contain multiple
  characters, such as the `ff` ligature or an ellipsis mapped to three dots.
- All 94 fullwidth ASCII forms U+FF01–U+FF5E, including letters, digits and punctuation.
  Some already occur in the Unicode subset; the union contains 1,916 distinct characters.

There is no requirement for mixed scripts or surrounding Latin text: a single Cyrillic `а`
is flagged. Legitimate text can also match, including Greek and Cyrillic words, curly quotes,
nonbreaking spaces and mathematical symbols. ASCII-only strings, including ASCII lookalikes
such as `I`, `l`, `1`, `0` and `rn`, return `false`. Empty strings and non-string runtime inputs
also return `false`, without coercion. No input validation exception is thrown.

There is no trimming, normalization, case folding, percent decoding, Punycode decoding or
input mutation. Unlisted characters and lone surrogates do not themselves match. This does
not implement full UTS #39 skeleton comparison, script analysis, bidirectional handling or
invisible-character detection, and does not detect every visual similarity. It does not
compare against a protected identifier or establish intent, valid Unicode, uniqueness or
safety. Use the result as a signal suited to the application's language and identifier policy.

```ts
import { hasConfusableCharacters } from '@mother-ofall-demos/custom-validators';

hasConfusableCharacters('p\u0430ypal'); // true: Cyrillic a
hasConfusableCharacters('\u0440\u0430\u0443\u0440\u0430\u04cf'); // true: entirely Cyrillic
hasConfusableCharacters('\uff21dmin'); // true: fullwidth A
hasConfusableCharacters('\u{1d400}dmin'); // true: mathematical bold A
hasConfusableCharacters('\ufb00'); // true: ff ligature
hasConfusableCharacters('paypal'); // false
hasConfusableCharacters('café'); // false
hasConfusableCharacters('pay\u200bpal'); // false: zero width space is outside this policy
hasConfusableCharacters(''); // false
```

The check is synchronous and offline, with no runtime dependency on Unicode property tables
or network services. The internal `ASCII_CONFUSABLE_CHARACTERS` inventory is not exported from
the package entry point. Its Unicode-derived data is distributed under Unicode License V3;
the copyright and full permission notice are retained in the source and emitted module.

**Snapshot and refresh:** [Unicode 17.0.0 confusables data](https://www.unicode.org/Public/17.0.0/security/confusables.txt),
dated 2025-07-22, 05:49:37 GMT. The upstream file's SHA-256 is
`091c7f82fc39ef208faf8f94d29c244de99254675e09de163160c810d13ef22a`.
To refresh, parse the semicolon-delimited source and target fields before each `#` comment,
retain single non-ASCII source code points whose nonempty targets consist entirely of
U+0020–U+007E, union U+FF01–U+FF5E, sort numerically and deduplicate. Emit each source as a
Unicode escape in the inventory string. Update the version, date, upstream digest, counts,
this policy description and the regression test's SHA-256 of the sorted characters encoded
as UTF-8. Review changed characters and boundary cases before updating the snapshot.

[Source](../src/validators/has-confusable-characters/has-confusable-characters.validator.ts) ·
[Inventory and license](../src/enums/ascii-confusable-characters.enum.ts) ·
[Unicode UTS #39](https://www.unicode.org/reports/tr39/)

## isUnicodeNormalized

```ts
type UnicodeNormalizationForm = 'NFC' | 'NFD' | 'NFKC' | 'NFKD';
function isUnicodeNormalized(value: string, form?: UnicodeNormalizationForm): boolean;
```

| Parameter | Type                       | Description                                                   |
| --------- | -------------------------- | ------------------------------------------------------------- |
| `value`   | `string`                   | Original string to compare with its normalization result.     |
| `form`    | `UnicodeNormalizationForm` | Optional exact uppercase normalization form; defaults to NFC. |

Checks whether `value` is unchanged by native `String.prototype.normalize(form)`.
The form defaults to `'NFC'`, including when explicitly `undefined`. NFC and NFD use
canonical composition and decomposition; NFKC and NFKD also apply compatibility mappings.
Forms must match the uppercase names exactly. Unsupported runtime forms and non-string
values return `false` without coercion or a normalization-form exception.

Empty strings pass all four forms. No trimming, case folding or other preprocessing occurs.
The input is not modified. Unicode data follows the JavaScript runtime. Lone surrogates
follow native normalization behavior and may pass: this does not validate well-formed
Unicode, visual equivalence, confusables, identifier safety or language-specific spelling.

```ts
import { isUnicodeNormalized } from '@mother-ofall-demos/custom-validators';

isUnicodeNormalized('\u00e9'); // true: composed NFC
isUnicodeNormalized('e\u0301'); // false
isUnicodeNormalized('e\u0301', 'NFD'); // true: decomposed
isUnicodeNormalized('\ufb00', 'NFC'); // true: ligature preserved
isUnicodeNormalized('\ufb00', 'NFKC'); // false: compatibility mapping to ff
isUnicodeNormalized('', 'NFKD'); // true
```

[Source](../src/validators/is-unicode-normalized/is-unicode-normalized.validator.ts)

## isValidSlug

```ts
function isValidSlug(slug: string): boolean;
```

Requires nonempty ASCII letters in either case, digits and hyphen-minus after trimming. Hyphen
placement is unchecked, so leading, trailing, repeated and hyphen-only inputs pass without a
length cap. Interior whitespace, Unicode, transliteration and percent-encoded forms are
unsupported. Does not check uniqueness, reserved words or route availability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether a string contains only URL slug characters.

| Parameter | Type     | Description                                                       |
| --------- | -------- | ----------------------------------------------------------------- |
| `slug`    | `string` | Candidate slug, without surrounding slashes or the rest of a URL. |

Accepts nonempty strings made solely of ASCII letters `a`–`z` and `A`–`Z`, ASCII digits `0`–`9`
and hyphen-minus (`-`, U+002D). Every character is checked; the order is not.

| Property         | Behavior                                                                 |
| ---------------- | ------------------------------------------------------------------------ |
| Letter case      | Uppercase and mixed case are accepted; no lowercase requirement.         |
| Hyphen placement | Not checked: leading, trailing, consecutive and hyphen-only values pass. |
| Length           | At least one character; no maximum.                                      |
| Digits           | Digit-only values and leading zeros are accepted.                        |

This checks the character set only. It does not generate a slug from a title or check uniqueness,
reserved words, or whether a matching route or resource exists. Callers that require lowercase
or well-placed hyphens should apply those rules separately, for example with
`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`.

```ts
import { isValidSlug } from '@mother-ofall-demos/custom-validators';

isValidSlug('hello-world'); // true
isValidSlug('post-123'); // true
isValidSlug('2024'); // true: digits only
isValidSlug('Hello-World-2024'); // true: uppercase is allowed
isValidSlug('-leading--and-trailing-'); // true: hyphen placement is not checked
isValidSlug('-'); // true: hyphen-only values pass
isValidSlug('hello_world'); // false: underscore
isValidSlug('hello.world'); // false: dot
isValidSlug('blog/hello'); // false: slash
isValidSlug('hello world'); // false: space
isValidSlug(' hello'); // true (surrounding whitespace is trimmed)
isValidSlug('hello%20world'); // false: no percent decoding
isValidSlug('café'); // false: non-ASCII letter
isValidSlug('hello–world'); // false: en dash
isValidSlug(''); // false
```

[Source](../src/validators/is-valid-slug/is-valid-slug.validator.ts)

## isValidPort

```ts
function isValidPort(port: number, type?: 'well_known' | 'registered' | 'dynamic' | 'all'): boolean;
```

Checks whether a number primitive is an integer within the selected inclusive port range.

| Parameter | Type                                                 | Description                                                |
| --------- | ---------------------------------------------------- | ---------------------------------------------------------- |
| `port`    | `number`                                             | Integer numeric port; values are not coerced from strings. |
| `type`    | `'well_known' \| 'registered' \| 'dynamic' \| 'all'` | Exact range selector; defaults to `'all'`.                 |

| Selector       | Inclusive range | Category                   |
| -------------- | --------------- | -------------------------- |
| `'all'`        | 0–65535         | All port numbers.          |
| `'well_known'` | 0–1023          | System / well-known ports. |
| `'registered'` | 1024–49151      | User / registered ports.   |
| `'dynamic'`    | 49152–65535     | Dynamic / private ports.   |

These category boundaries follow the
[IANA service name and port number registry](https://www.iana.org/assignments/service-names-port-numbers).
Port zero is reserved in that registry but is intentionally included in the implemented
`'all'` and `'well_known'` ranges; negative zero also passes those ranges. Passing does not
establish registration, protocol-specific usability, service availability, permission to
bind a socket, or reachability. No registry query or network operation is performed.

**Returns:** `true` when `port` is a number primitive representing an integer in the selected
range; otherwise, `false` for supported selectors. Fractions, `NaN`, infinities, numeric
strings, bigints, booleans, nullish values, boxed numbers, and other non-number runtime
inputs are rejected without coercion. The result is a plain boolean. The optional selector
defaults to `'all'` when omitted or explicitly `undefined`.

**Throws:** `TypeError` when an integer port is supplied with an unsupported runtime selector
whose lookup has no range. Errors from converting a runtime selector to a property key also
propagate. The selector is used directly as a lookup key, without runtime validation,
case folding, or whitespace trimming; supply one of the documented literal strings.

```ts
import { isValidPort } from '@mother-ofall-demos/custom-validators';

isValidPort(80); // true
isValidPort(0); // true: zero is included
isValidPort(65535); // true: upper boundary
isValidPort(-1); // false: below the range
isValidPort(65536); // false: above the range
isValidPort(80.5); // false: integer required
isValidPort(443, 'well_known'); // true
isValidPort(1024, 'well_known'); // false: above the system-port range
isValidPort(1024, 'registered'); // true
isValidPort(49151, 'registered'); // true
isValidPort(49152, 'registered'); // false: above the user-port range
isValidPort(49152, 'dynamic'); // true
isValidPort(80, 'dynamic'); // false: below the dynamic-port range
```

[Source](../src/validators/is-valid-port/is-valid-port.validator.ts)

## isValidUuid

```ts
function isValidUuid(uuid: string): boolean;
```

Requires the 8-4-4-4-12 ASCII hexadecimal representation after trimming, accepting either case,
versions 1–5 and the RFC variant nibble 8, 9, A or B. Nil UUIDs, versions 6–8, braces, URN
prefixes, compact forms and interior whitespace are unsupported. Leading zeros are preserved.
Checks the supported format without uniqueness, randomness, issuance or existence checks.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks the implemented hyphenated UUID format with version and variant restrictions.

| Parameter | Type     | Description                                                     |
| --------- | -------- | --------------------------------------------------------------- |
| `uuid`    | `string` | UUID in the 36-character ASCII hexadecimal `8-4-4-4-12` layout. |

Letters are accepted in either case. The first character of the third group must be
`1`, `2`, `3`, `4` or `5`; the first character of the fourth group must be `8`, `9`,
`a` or `b` (case-insensitive). Other version/variant fields, including versions 6–8,
the nil UUID and the all-`f` value, are rejected.

**Returns:** a plain boolean: `true` when the supported layout and fields match; otherwise,
`false`. This checks format only, without validating version-specific payload rules,
generation quality, uniqueness or the existence of an associated resource.

```ts
import { isValidUuid } from '@mother-ofall-demos/custom-validators';

isValidUuid('12345678-1234-4234-8234-123456789abc'); // true
isValidUuid('12345678-1234-4234-A234-123456789ABC'); // true: case-insensitive
isValidUuid('ffffffff-ffff-5fff-bfff-ffffffffffff'); // true: format only
isValidUuid('12345678-1234-7234-8234-123456789abc'); // false: version 7 unsupported
isValidUuid('12345678-1234-4234-C234-123456789abc'); // false: variant field
isValidUuid('00000000-0000-0000-0000-000000000000'); // false: nil UUID
isValidUuid('12345678123442348234123456789abc'); // false: missing hyphens
isValidUuid('{12345678-1234-4234-8234-123456789abc}'); // false: braces
isValidUuid('urn:uuid:12345678-1234-4234-8234-123456789abc'); // false: URN prefix
isValidUuid(' 12345678-1234-4234-8234-123456789abc '); // true (surrounding whitespace is trimmed)
isValidUuid(''); // false
```

[Source](../src/validators/is-valid-uuid/is-valid-uuid.validator.ts)

## isValidHostname

```ts
function isValidHostname(hostname: string): boolean;
```

Checks a single ASCII hostname label after trimming, with 1–63 letters, digits or hyphens and no
leading/trailing hyphen. The current character check rejects dots, so multi-label names and a
root dot remain unsupported. Numeric labels and ASCII xn-- text can pass without Punycode
decoding or IDNA validation. Underscores, Unicode, wrappers and interior whitespace fail. Does
not check DNS, assignment, ownership or reachability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks the implemented single-label ASCII hostname format.

| Parameter  | Type     | Description                                                                  |
| ---------- | -------- | ---------------------------------------------------------------------------- |
| `hostname` | `string` | Single ASCII hostname label without dots; surrounding whitespace is trimmed. |

Accepts 1–63 ASCII letters, digits or hyphens, with a letter or digit at both ends.
Letters are accepted in either case. Entirely numeric labels, leading zeros and consecutive
internal hyphens can pass. The original input is unchanged.

The current character check rejects every dot, so dotted hostnames, subdomains and trailing
root dots are unsupported. Although the implementation also checks an overall limit of
253 characters, no string longer than 63 characters passes the label check.

**Returns:** a plain boolean: `true` for a string matching the supported format and length
limits; otherwise, `false` for string inputs, including an empty string. No top-level extension
lookup or DNS resolution is performed. Passing does not establish assignment, ownership or
reachability.

```ts
import { isValidHostname } from '@mother-ofall-demos/custom-validators';

isValidHostname('localhost'); // true
isValidHostname('Server-01'); // true: either letter case
isValidHostname('123'); // true: numeric label
isValidHostname('00123'); // true: leading zeros are preserved
isValidHostname('a--b'); // true: internal hyphens
isValidHostname('xn--bcher-kva'); // true: ASCII format only
isValidHostname('a'.repeat(63)); // true: maximum accepted length
isValidHostname('a'.repeat(64)); // false: label too long
isValidHostname('example.com'); // false: dots are rejected
isValidHostname('localhost.'); // false: trailing root dot
isValidHostname('-server'); // false: leading hyphen
isValidHostname('server-'); // false: trailing hyphen
isValidHostname('server_01'); // false: underscore
isValidHostname('bücher'); // false: Unicode is not converted
isValidHostname(' localhost '); // true (surrounding whitespace is trimmed)
isValidHostname(''); // false
```

[Source](../src/validators/is-valid-hostname/is-valid-hostname.validator.ts)

## isValidEmail

```ts
function isValidEmail(email: string): boolean;
```

Applies the existing ASCII email-like pattern with global and multiline flags after trimming.
The pattern is anchored only at a line ending, so unsupported prefixes and other lines can be
ignored. Local-part and domain lengths, dot/hyphen placement and full address syntax receive no
additional checks. This retains the existing substring-search behavior without IDNA conversion,
mailbox existence, ownership or deliverability verification.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Searches text for a match to the implemented ASCII email pattern.

| Parameter | Type     | Description                                               |
| --------- | -------- | --------------------------------------------------------- |
| `email`   | `string` | Text to search using the implemented ASCII email pattern. |

A match has a nonempty local part containing ASCII letters, digits, dots, underscores or
hyphens, followed by `@` and a nonempty domain portion containing ASCII letters, digits,
dots or hyphens. It ends with a dot and 2–50 ASCII letters. Letters are accepted in either
case.

The expression has no start anchor and uses multiline mode. A matching substring at the end
of any line is sufficient; earlier text, unsupported local-part prefixes and unrelated lines
can be ignored. For example, `name+tag@example.com` passes by matching `tag@example.com`.

```ts
import { isValidEmail } from '@mother-ofall-demos/custom-validators';

isValidEmail('user@example.com'); // true
isValidEmail('first.last_01@example-domain.co'); // true
isValidEmail('prefix: user@example.com'); // true: no start anchor
isValidEmail('name+tag@example.com'); // true: matches tag@example.com
isValidEmail('user@example.com\nnot-an-email'); // true: a matching line is sufficient
isValidEmail('user..name@-example..com'); // true: dot/hyphen positions are unchecked
isValidEmail('user@example.' + 'a'.repeat(50)); // true: maximum suffix length
isValidEmail('user@example.' + 'a'.repeat(51)); // false: suffix is too long
isValidEmail('user@example.c'); // false: suffix requires at least two letters
isValidEmail('user@example.123'); // false: suffix requires ASCII letters
isValidEmail('user@localhost'); // false: dot and suffix required
isValidEmail('user@example.com '); // true (surrounding whitespace is trimmed)
isValidEmail('user@bücher.de'); // false: Unicode domain is not converted
isValidEmail(''); // false
```

[Source](../src/validators/is-valid-email/is-valid-email.validator.ts)

## isDisposableEmail

```ts
function isDisposableEmail(email: string): boolean;
```

Checks a bare address with a 1–64 character ASCII dot-atom local part and an ASCII DNS domain
without a trailing dot. Looks up the domain and its parents at label boundaries, ignoring domain
case, in the bundled CC0 snapshot. Performs no IDNA conversion or network lookup; a match does
not establish mailbox existence or deliverability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                                              |
| --------- | -------- | ------------------------------------------------------------------------ |
| `email`   | `string` | Bare local-part@domain address to check against the bundled domain list. |

The lookup lowercases the domain and tests it and its parent domains at label boundaries. For
example, `sub.mailinator.com` matches `mailinator.com`. The same rule works for listed domains
under multi-label suffixes such as `10minutemail.co.uk`. Malformed inputs, non-string inputs and
unmatched domains return `false`. A result describes membership in the bundled dataset. Unlisted
domains can still offer temporary mail. The function performs no DNS or mailbox checks and does
not establish mailbox existence, ownership or deliverability.

The package ships a snapshot of **10,829 domains** from **2026-12-07**, pinned to upstream
revision `353631867792d206c572654b617241d6352ac28b`. Lookups use the bundled data offline.
To refresh it, copy the newline-delimited payload from a newer upstream revision into the
dataset module, keeping the entries lowercase and sorted with no blank lines. Update the
recorded revision, date and count, and run the validator suite. [Upstream snapshot][disposable-snapshot],
[CC0-1.0 license][disposable-license].

```ts
import { isDisposableEmail } from '@mother-ofall-demos/custom-validators';

isDisposableEmail('user@mailinator.com'); // true
isDisposableEmail('user+test@sub.MAILINATOR.COM'); // true
isDisposableEmail('user@sub.10minutemail.co.uk'); // true
isDisposableEmail('user@example.com'); // false
isDisposableEmail('user@mailinator.com.example.com'); // false
isDisposableEmail('mailinator.com'); // false (missing local part)
```

[Source](../src/validators/is-disposable-email/is-disposable-email.validator.ts) ·
[Dataset](../src/enums/disposable-email-domains.enum.ts)

[disposable-snapshot]: https://github.com/disposable-email-domains/disposable-email-domains/blob/353631867792d206c572654b617241d6352ac28b/disposable_email_blocklist.conf
[disposable-license]: https://github.com/disposable-email-domains/disposable-email-domains/blob/353631867792d206c572654b617241d6352ac28b/LICENSE.txt

## isValidUsername

```ts
type UsernameOptions = {
    readonly minLength?: number;
    readonly maxLength?: number;
    readonly allowedSymbols?: string;
};
function isValidUsername(username: string, options?: UsernameOptions): boolean;
```

Trims the username before length and character checks. Always permits ASCII letters in either
case and digits. allowedSymbols lists literal permitted punctuation, replacing the underscore
default; an empty string permits no symbols. Symbols must be among the 32 printable ASCII
punctuation characters. Length defaults to 3–32; minLength must be a positive safe integer and
maxLength a safe integer or Infinity. Reversed bounds fail; symbol placement and composition are
unchecked. Interior spaces and Unicode always fail. Malformed fields and null/array/non-object
options fail without coercion; getter errors propagate. Does not check availability,
case-insensitive uniqueness, reserved names or impersonation.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a username against a configurable length range and a configurable set of permitted
symbols. ASCII letters in either case and ASCII digits are always permitted.

| Parameter                | Type              | Description                                                 |
| ------------------------ | ----------------- | ----------------------------------------------------------- |
| `username`               | `string`          | Candidate username, as entered.                             |
| `options`                | `UsernameOptions` | Optional requirements; defaults to `{}`.                    |
| `options.minLength`      | `number`          | Minimum characters, a positive safe integer; defaults to 3. |
| `options.maxLength`      | `number`          | Maximum characters; defaults to 32. `Infinity` removes it.  |
| `options.allowedSymbols` | `string`          | Symbols permitted besides letters and digits; `'_'`.        |

`allowedSymbols` lists every permitted symbol and replaces the default rather than extending
it: `{ allowedSymbols: '-' }` permits hyphen-minus but no longer permits underscore. Use `''`
for letters and digits only. Each character must be one of the 32 printable ASCII punctuation
characters ``!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~``; order and duplicates do not matter. Symbols are
compared literally, so regular expression metacharacters such as `.`, `]`, `^` and `\` need no
escaping and have no special meaning.

The default permits underscore only because it is accepted almost universally and has no
special meaning in paths, URLs or command-line options. Consider those contexts before
permitting more: `.` allows `..`-style names when the minimum length is short enough, `-`
allows names that look like command-line options, and `/`, `@` or `:` can collide with path,
mention or address syntax.

Symbol placement and composition are not checked. With `allowedSymbols: '._-'`, the usernames
`.alice`, `alice.`, `al..ice`, `-rf` and `...` all pass; check placement separately if your
platform restricts it. The 3–32 character default range is a conventional choice rather than
a standard; platforms commonly cap usernames between 15 and 39 characters.

Each missing or explicitly `undefined` field uses its default independently. `minLength` must
be a positive safe integer, so empty usernames always fail. `maxLength` must be a safe integer
or `Infinity`; a maximum below the minimum fails every username. `allowedSymbols` must be a
string. Other option properties are ignored, and neither the username nor the options are
mutated, including frozen objects.

**Returns:** a plain boolean: `true` when the username's length is within the limits and every
character is an ASCII letter, ASCII digit or permitted symbol; otherwise, `false`. Malformed
fields fail rather than being coerced or defaulted, including `0` or fractional lengths,
numeric strings, `null`, arrays of symbols, boxed strings and symbol strings containing
letters, digits, spaces or non-ASCII characters. Runtime options must be non-null objects
other than arrays. Non-string usernames, including boxed strings, fail without coercion or calls
to conversion hooks. No exceptions are intentionally thrown for invalid inputs.

**Throws:** errors from getters or proxies invoked while reading option properties propagate.

This checks syntax only. It does not check availability, case-insensitive uniqueness, reserved
names such as `admin` or `root`, impersonation of other users or offensive content. Usernames
that differ only in case, such as `Alice` and `alice`, both pass; compare a case-folded form when
checking uniqueness.

```ts
import { isValidUsername, type UsernameOptions } from '@mother-ofall-demos/custom-validators';

isValidUsername('alice_99'); // true
isValidUsername('AliceSmith'); // true: either case
isValidUsername('007'); // true: digits only
isValidUsername('al'); // false: fewer than 3 characters
isValidUsername('a'.repeat(33)); // false: more than 32 characters
isValidUsername('alice.smith'); // false: period is not permitted by default
isValidUsername('alice smith'); // false: space
isValidUsername('ålice'); // false: non-ASCII letter
isValidUsername('\u0430dmin'); // false: Cyrillic lookalike letter
isValidUsername('___'); // true: placement and composition are not checked

isValidUsername('alice.smith', { allowedSymbols: '._-' }); // true
isValidUsername('alice_smith', { allowedSymbols: '-' }); // false: the default is replaced
isValidUsername('alice_smith', { allowedSymbols: '' }); // false: letters and digits only
isValidUsername('jo', { minLength: 2 }); // true
isValidUsername('a'.repeat(100), { maxLength: Infinity }); // true
isValidUsername('alice', { allowedSymbols: ' ' }); // false: space is not a symbol
isValidUsername('alice', { minLength: 0 }); // false: malformed minimum
isValidUsername('alice', { minLength: 10, maxLength: 5 }); // false: unsatisfiable

const handle: UsernameOptions = { minLength: 4, maxLength: 15, allowedSymbols: '_' };
isValidUsername('jack_dev', handle); // true
isValidUsername('jack-dev', handle); // false: hyphen-minus is not permitted
```

[Source](../src/validators/is-valid-username/is-valid-username.validator.ts),
[options type](../src/types/username-options.type.ts).

## meetsPasswordPolicy

```ts
type PasswordPolicy = {
    readonly minLength?: number;
    readonly maxLength?: number;
    readonly minLowercase?: number;
    readonly minUppercase?: number;
    readonly minDigits?: number;
    readonly minSymbols?: number;
    readonly patterns?: readonly RegExp[];
};
function meetsPasswordPolicy(password: string, policy?: PasswordPolicy): boolean;
```

Checks a password against configurable length and pattern requirements.

| Parameter             | Type                | Description                                                      |
| --------------------- | ------------------- | ---------------------------------------------------------------- |
| `password`            | `string`            | Candidate password, as entered.                                  |
| `policy`              | `PasswordPolicy`    | Optional requirements; defaults to `{}`.                         |
| `policy.minLength`    | `number`            | Minimum code points; defaults to `8`.                            |
| `policy.maxLength`    | `number`            | Maximum code points; defaults to `64`. `Infinity` removes it.    |
| `policy.minLowercase` | `number`            | Minimum ASCII `a`–`z`; defaults to `0`.                          |
| `policy.minUppercase` | `number`            | Minimum ASCII `A`–`Z`; defaults to `0`.                          |
| `policy.minDigits`    | `number`            | Minimum ASCII `0`–`9`; defaults to `0`.                          |
| `policy.minSymbols`   | `number`            | Minimum printable ASCII punctuation characters; defaults to `0`. |
| `policy.patterns`     | `readonly RegExp[]` | Expressions that must each match; defaults to `[]`.              |

The defaults follow the password verifier requirements in
[NIST SP 800-63B-4, section 3.1.1.2](https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver):
at least 8 characters, a maximum of at least 64 permitted, and no composition rules. Eight is
NIST's minimum when the password is used only as part of multi-factor authentication. NIST
requires at least 15 for single-factor passwords, so set `minLength: 15` for that use. NIST also
says verifiers SHALL NOT require mixtures of character types; the class minimums and patterns
exist for policies that still mandate them and apply only when configured.

Length counts Unicode code points, as NIST requires, rather than UTF-16 code units or
user-perceived characters. An emoji such as `😀` counts once; `e` followed by a combining acute
accent counts twice. Passwords must be well-formed UTF-16, so lone surrogates fail. Spaces,
control characters and all other Unicode characters are accepted and count toward length.

| Class     | Characters counted                                                              |
| --------- | ------------------------------------------------------------------------------- |
| Lowercase | ASCII `a`–`z`.                                                                  |
| Uppercase | ASCII `A`–`Z`.                                                                  |
| Digits    | ASCII `0`–`9`.                                                                  |
| Symbols   | The 32 characters ``!"#$%&'()*+,-./:;<=>?@[\]^_`{\|}~``; space is not included. |

Accented, non-Latin, fullwidth and other non-ASCII characters count toward no class. To require
them, add a pattern such as `/\p{Lu}/u`. Each pattern may match anywhere in the password unless it
is anchored. A fresh copy of every `RegExp` is tested on each call, so global and sticky flags
give repeatable results and the caller's `lastIndex` is never read or written; a sticky pattern
must match at the start. Express forbidden content with a negative lookahead, for example
`/^(?!.*password)/i`. Patterns are trusted: an expression with catastrophic backtracking can be
slow on long input.

Each missing or explicitly `undefined` field uses its default independently. Length and class
minimums must be non-negative safe integers; `-0` is accepted as zero. `maxLength` must be a safe
integer or `Infinity`. `patterns` must be an array of `RegExp` objects. Unsatisfiable policies,
such as a `maxLength` below `minLength` or class minimums totalling more than `maxLength`, fail
every password. Other policy properties are ignored. The password, policy, pattern array and
patterns are not mutated, including frozen objects.

**Returns:** a plain boolean: `true` when the password satisfies every configured requirement;
otherwise, `false`. Malformed fields fail rather than being coerced or defaulted, including
numeric strings, `null`, fractions, `NaN`, negative numbers and pattern strings. Runtime policies
must be non-null objects other than arrays. Non-string passwords, including boxed strings, fail
without coercion or calls to conversion hooks. No exceptions are intentionally thrown for invalid
inputs.

**Throws:** errors from getters or proxies invoked while reading policy properties propagate.

There is no trimming, Unicode normalization or truncation. NIST recommends NFC normalization
before hashing; if your verifier normalizes, normalize before calling so lengths agree. This
checks the configured policy only. It does not compare passwords against breached, common or
context-specific blocklists, which NIST requires separately, and it does not estimate strength.

```ts
import { meetsPasswordPolicy, type PasswordPolicy } from '@mother-ofall-demos/custom-validators';

meetsPasswordPolicy('correct horse battery staple'); // true
meetsPasswordPolicy('aaaaaaaa'); // true: no composition rules by default
meetsPasswordPolicy('short'); // false: fewer than 8 code points
meetsPasswordPolicy('a'.repeat(65)); // false: more than 64 code points
meetsPasswordPolicy('a'.repeat(65), { maxLength: Infinity }); // true
meetsPasswordPolicy('😀😀😀😀😀😀😀😀'); // true: 8 code points
meetsPasswordPolicy('password\ud800'); // false: lone surrogate
meetsPasswordPolicy('long passphrase', { minLength: 15 }); // true: single-factor minimum
meetsPasswordPolicy('passw0rd!', { minUppercase: 1 }); // false
meetsPasswordPolicy('ÉCOLE-2024', { minUppercase: 1 }); // true: C, O, L and E are ASCII
meetsPasswordPolicy('ÉÉÉÉÉÉÉÉ', { minUppercase: 1 }); // false: É is not ASCII
meetsPasswordPolicy('ÉÉÉÉÉÉÉÉ', { patterns: [/\p{Lu}/u] }); // true
meetsPasswordPolicy('pass word', { patterns: [/^\S*$/] }); // false: whitespace
meetsPasswordPolicy('MyPassword123', { patterns: [/^(?!.*password)/i] }); // false
meetsPasswordPolicy('password', { minLength: 10, maxLength: 5 }); // false: unsatisfiable
meetsPasswordPolicy('password', { minLength: '8' } as unknown as PasswordPolicy); // false

const legacyPolicy: PasswordPolicy = {
    minLength: 12,
    minLowercase: 1,
    minUppercase: 1,
    minDigits: 1,
    minSymbols: 1,
};
meetsPasswordPolicy('Tr0ub4dor&3x', legacyPolicy); // true
meetsPasswordPolicy('Tr0ub4dor 3x', legacyPolicy); // false: space is not a symbol
```

[Source](../src/validators/meets-password-policy/meets-password-policy.validator.ts),
[policy type](../src/types/password-policy.type.ts).

## isValidPhone

```ts
function isValidPhone(phone: string): boolean;
```

Requires 2–15 ASCII digits after trimming, with optional leading + and a first digit from 1 to 9. Interior whitespace, hyphens, parentheses, extensions and Unicode digits fail. Does not
convert international dialling prefixes or check calling codes, national rules, allocation,
number existence, ownership or reachability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks the implemented phone-number string format.

| Parameter | Type     | Description                                                            |
| --------- | -------- | ---------------------------------------------------------------------- |
| `phone`   | `string` | Phone-number text with an optional leading plus and 2–15 ASCII digits. |

Requires 2–15 ASCII digits, optionally preceded by a single ASCII plus sign (`+`). The first
digit must be `1`–`9`, including after a plus sign; later digits may be zero. The plus sign
does not count toward the digit limit. The complete string must match.

```ts
import { isValidPhone } from '@mother-ofall-demos/custom-validators';

isValidPhone('+12025550123'); // true: format only
isValidPhone('12025550123'); // true: plus is optional
isValidPhone('10'); // true: minimum digit count; no country rules
isValidPhone('+123456789012345'); // true: maximum of 15 digits
isValidPhone('1'); // false: only one digit
isValidPhone('+1'); // false: only one digit
isValidPhone('0123456789'); // false: leading zero
isValidPhone('+0123456789'); // false: leading zero after plus
isValidPhone('+1234567890123456'); // false: 16 digits
isValidPhone('+1 202 555 0123'); // false: spaces are not removed
isValidPhone('+1-202-555-0123'); // false: hyphens are not removed
isValidPhone(' +12025550123 '); // true (surrounding whitespace is trimmed)
isValidPhone('+１２０２５５５０１２３'); // false: non-ASCII digits
isValidPhone(''); // false
```

[Source](../src/validators/is-valid-phone/is-valid-phone.validator.ts)

## isValidE164

```ts
function isValidE164(value: string): boolean;
```

Requires 2–15 ASCII digits after trimming, optionally preceded by +, with a first digit from 1
to 9. Interior whitespace, separators, extensions and non-ASCII digits fail. Does not check
calling-code assignment, national rules, allocation, existence, ownership or reachability.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether a phone number matches the supported E.164-style format.

| Parameter | Type     | Description                                                      |
| --------- | -------- | ---------------------------------------------------------------- |
| `value`   | `string` | Phone number with 2–15 ASCII digits and an optional leading `+`. |

The first digit must be `1`–`9`. Later digits may be zero. A single leading ASCII `+` is
optional and excluded from the digit count. The entire string must match as supplied.
Interior whitespace, separators, extensions and non-ASCII digits cause the check to fail.

The function returns `true` for a full match and `false` for a mismatch, including an empty
string. The check covers syntax only. Country calling code assignment, national numbering
rules, number allocation, existence, ownership and reachability are outside its scope.

```ts
import { isValidE164 } from '@mother-ofall-demos/custom-validators';

isValidE164('+12025550123'); // true
isValidE164('12025550123'); // true (plus is optional)
isValidE164('10'); // true (minimum digit count)
isValidE164('+123456789012345'); // true (maximum digit count)
isValidE164('+1'); // false (only one digit)
isValidE164('+0123456789'); // false (leading zero)
isValidE164('+1234567890123456'); // false (16 digits)
isValidE164('+1 202 555 0123'); // false (spaces)
isValidE164('+１２０２５５５０１２３'); // false (non-ASCII digits)
isValidE164(''); // false
```

[Source](../src/validators/is-valid-e164/is-valid-e164.validator.ts)

## isValidHexColor

```ts
function isValidHexColor(hexColor: string): boolean;
```

Requires a literal # and exactly three or six ASCII hexadecimal digits after trimming, accepting
either case. Four/eight-digit alpha forms, bare digits, 0x prefixes, named colors and functional
notation are unsupported. Checks syntax without decoding or shorthand expansion.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks a hexadecimal color string in `#RGB` or `#RRGGBB` format.

| Parameter  | Type     | Description                                                                 |
| ---------- | -------- | --------------------------------------------------------------------------- |
| `hexColor` | `string` | Color text with a mandatory hash and three or six ASCII hexadecimal digits. |

Requires a literal ASCII hash (`#`) followed by exactly three or six ASCII hexadecimal
digits: `0`–`9`, `a`–`f` or `A`–`F`. Mixed letter case, leading zeros and all-zero values
are accepted. The complete string must match.

```ts
import { isValidHexColor } from '@mother-ofall-demos/custom-validators';

isValidHexColor('#f00'); // true: three digits
isValidHexColor('#FF0000'); // true: six digits
isValidHexColor('#aBc123'); // true: mixed case
isValidHexColor('#000'); // true: leading zeros are preserved
isValidHexColor('#000000'); // true
isValidHexColor('ff0000'); // false: hash required
isValidHexColor('#abcd'); // false: four-digit alpha form unsupported
isValidHexColor('#11223344'); // false: eight-digit alpha form unsupported
isValidHexColor('#12'); // false: too few digits
isValidHexColor('#12345'); // false: five digits are unsupported
isValidHexColor('#ggg'); // false: non-hexadecimal characters
isValidHexColor(' #fff '); // true (surrounding whitespace is trimmed)
isValidHexColor('#ＦＦＦ'); // false: non-ASCII letters
isValidHexColor(''); // false
```

[Source](../src/validators/is-valid-hex-color/is-valid-hex-color.validator.ts)

## isValidSemver

```ts
function isValidSemver(version: string): boolean;
```

Checks SemVer 2.0.0 syntax after trimming, including optional prerelease and build metadata.
Core numbers and entirely numeric prerelease identifiers reject leading zeros except 0; numeric
build identifiers permit them. Identifiers use nonempty dot-separated ASCII
letters/digits/hyphens. No numeric conversion or length cap occurs. Interior whitespace,
prefixes and version ranges fail. Does not check release existence, precedence or release-policy
compliance.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks complete [SemVer 2.0.0](https://semver.org/spec/v2.0.0.html) syntax.

| Parameter | Type     | Description                                              |
| --------- | -------- | -------------------------------------------------------- |
| `version` | `string` | Exact version with optional prerelease and build fields. |

Requires `major.minor.patch`, optionally followed by `-prerelease`, `+build`, or both in that
order. Core numbers and entirely numeric prerelease identifiers forbid leading zeros except
the digit `0`. Prerelease and build fields are nonempty dot-separated ASCII alphanumeric/hyphen
identifiers. Build identifiers may have leading zeros; nonnumeric prerelease identifiers such
as `01a` and hyphen-only identifiers are allowed.

```ts
import { isValidSemver } from '@mother-ofall-demos/custom-validators';

isValidSemver('1.2.3'); // true
isValidSemver('0.0.0'); // true
isValidSemver('1.2.3-rc.1'); // true
isValidSemver('1.2.3+001'); // true
isValidSemver('1.2.3-rc.1+build.42'); // true
isValidSemver('1.2.3-01a'); // true: nonnumeric identifier
isValidSemver('1.2.3--'); // true: hyphen-only identifier
isValidSemver('01.2.3'); // false: core leading zero
isValidSemver('1.2.3-01'); // false: numeric prerelease leading zero
isValidSemver('1.2.3+build..42'); // false: empty build identifier
isValidSemver('1.2.3+'); // false: missing build identifier
isValidSemver('v1.2.3'); // false: prefix
isValidSemver('^1.2.3'); // false: range
isValidSemver('1.2.3 '); // true (surrounding whitespace is trimmed)
isValidSemver(''); // false
```

[Source](../src/validators/is-valid-semver/is-valid-semver.validator.ts)

## isValidCronExpression

```ts
function isValidCronExpression(expression: string): boolean;
```

Checks five-field crontab syntax in minute, hour, day-of-month, month and weekday order. After
trimming, fields use ASCII spaces or tabs as delimiters. Accepts values, wildcards, lists,
ascending ranges and positive safe-integer steps on wildcards or ranges. Numeric items permit
leading zeros. Three-letter English month and weekday names ignore case; 0 and 7 both mean
Sunday. Interior line breaks and other whitespace, macros, commands and other dialects fail.
Fields are checked independently without finding matching dates.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter    | Type     | Description                                        |
| ------------ | -------- | -------------------------------------------------- |
| `expression` | `string` | Five-field schedule, without a command or comment. |

Checks a five-field schedule using the following subset of crontab syntax.
[Cronie crontab manual](https://github.com/cronie-crond/cronie/blob/master/man/crontab.5)

| Field        | Inclusive values | Names                        |
| ------------ | ---------------- | ---------------------------- |
| Minute       | 0–59             |                              |
| Hour         | 0–23             |                              |
| Day of month | 1–31             |                              |
| Month        | 1–12             | `JAN` through `DEC`          |
| Day of week  | 0–7              | `SUN` through `SAT` in order |

Both 0 and 7 represent Sunday. Month and weekday names are three-letter English
abbreviations matched case-insensitively. A field accepts a comma-separated list of one
or more items. Each item can be a single value, a wildcard (`*`), or an inclusive range
(`start-end`). Range endpoints must be in bounds and in nondecreasing order. Names and
numbers can be mixed where names are supported. A wildcard or range can add a step
(`*/step` or `start-end/step`). A step is a positive safe integer and may exceed the span
of its range. Values and steps use ASCII decimal digits and allow leading zeros.

**Returns:** a plain boolean. Ordinary malformed inputs return `false` without throwing.

Each field is checked independently. A passing expression can have no matching date,
for example when it selects February 31. The function does not calculate execution times.

```ts
import { isValidCronExpression } from '@mother-ofall-demos/custom-validators';

isValidCronExpression('* * * * *'); // true
isValidCronExpression('*/15 8-18/2 * * MON-FRI'); // true
isValidCronExpression('0 9 * JAN,Mar SUN,7'); // true
isValidCronExpression('0 0 31 FEB *'); // true (each field is in bounds)
isValidCronExpression('60 9 * * MON'); // false (minute is out of range)
isValidCronExpression('*/0 * * * *'); // false (step must be positive)
isValidCronExpression('5/15 * * * *'); // false (step requires a wildcard or range)
isValidCronExpression('0 0 * * FRI-MON'); // false (reversed range)
isValidCronExpression('@daily'); // false (macro)
```

[Source](../src/validators/is-valid-cron-expression/is-valid-cron-expression.validator.ts)

## isValidJson

```ts
function isValidJson(value: string): boolean;
```

Checks one complete RFC 8259 JSON text with native JSON.parse and no reviver after trimming. Any
top-level value passes, including scalars and null. Surrounding ECMAScript whitespace, including
a byte-order mark, is removed; only JSON whitespace is accepted between tokens. JSON5/JSONC,
empty strings and multiple values fail. Duplicate keys, numbers outside double range and lone
surrogates can pass. Parses the whole value without a size/depth cap; does not validate schema,
UTF-8 transport, key uniqueness or numeric precision.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether a string is a complete, syntactically valid JSON text, using the platform's
`JSON.parse`. That parser implements the JSON grammar of
[RFC 8259](https://www.rfc-editor.org/rfc/rfc8259) and
[ECMA-404](https://ecma-international.org/publications-and-standards/standards/ecma-404/).

| Parameter | Type     | Description                                       |
| --------- | -------- | ------------------------------------------------- |
| `value`   | `string` | Candidate JSON text, already decoded to a string. |

Any JSON value is accepted at the top level, including strings, numbers, `true`, `false` and
`null`, not only objects and arrays. Exactly one value is permitted. Surrounding ECMAScript whitespace is trimmed first. Between JSON tokens, only space, tab,
line feed and carriage return are allowed; other whitespace still fails there. Empty and
whitespace-only strings fail.

| Category | Accepted                                                             | Rejected                                                         |
| -------- | -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Values   | Objects, arrays, strings, numbers, `true`, `false`, `null`.          | `undefined`, `NaN`, `Infinity`, functions, `True`, `NULL`.       |
| Syntax   | Double-quoted keys and strings, commas between items.                | Comments, trailing commas, single quotes, unquoted keys.         |
| Numbers  | `0`, `-0`, `1.5`, `1e10`, `1E+2`, `-2.5e-3`.                         | `01`, `+1`, `.5`, `1.`, `1e`, `0x1F`, `1_000`, non-ASCII digits. |
| Strings  | Any character except `"`, `\` and U+0000–U+001F, which need escapes. | Raw tabs, line feeds or NUL characters inside strings.           |
| Escapes  | `\" \\ \/ \b \f \n \r \t` and `\uXXXX` in either hex case.           | `\x41`, `\'`, `\u{1F600}`, `\u00e` and other escapes.            |

JSON5 and JSONC extensions are therefore unsupported. Some texts pass because the grammar
permits them, although RFC 8259 discourages them for interoperability: duplicate object keys,
numbers outside the range or precision of a double such as `1e400`, and lone surrogates,
escaped or raw. Check these separately if a consumer will reject them.

The whole value is parsed into memory and then discarded, so time and memory grow with the
input size. There is no size or depth limit; deeply nested values such as 100,000 nested arrays
are accepted without exhausting the stack. Bound the size of untrusted input before calling.
No reviver runs, and `__proto__` keys create ordinary properties on the discarded result rather
than changing prototypes. To use the parsed value, call `JSON.parse` yourself instead of parsing
twice.

This checks syntax only. It does not validate a schema, require a particular top-level type,
check that the transmitted bytes were valid UTF-8 or detect duplicate keys.

```ts
import { isValidJson } from '@mother-ofall-demos/custom-validators';

isValidJson('{"name": "Alice", "tags": ["admin"]}'); // true
isValidJson('[1, 2, 3]'); // true
isValidJson('"text"'); // true: any top-level value
isValidJson('null'); // true
isValidJson(' \n{"a": 1}\r\n'); // true: JSON whitespace around the value
isValidJson('{"a": 1, "a": 2}'); // true: duplicate keys are grammatical
isValidJson('1e400'); // true: no numeric range limit
isValidJson(''); // false
isValidJson('{name: "Alice"}'); // false: unquoted key
isValidJson("{'a': 1}"); // false: single quotes
isValidJson('[1, 2,]'); // false: trailing comma
isValidJson('{"a": 1} // note'); // false: comment
isValidJson('NaN'); // false
isValidJson('01'); // false: leading zero
isValidJson('"a\tb"'); // false: raw tab inside a string
isValidJson('[1] [2]'); // false: two top-level values
isValidJson('﻿{}'); // true (surrounding whitespace is trimmed)
```

Check the type of unknown input before calling, or rely on the runtime check:

```ts
const body: unknown = 123;
isValidJson(body as string); // false: not coerced to "123"
```

[Source](../src/validators/is-valid-json/is-valid-json.validator.ts)

## isValidBase64

```ts
function isValidBase64(value: string): boolean;
```

Checks padded RFC 4648 section 4 base64 using ASCII letters, digits, + and / in whole
four-character quanta, with = or == only at the end. The empty string, including trimmed
whitespace-only input, passes as zero bytes. Interior whitespace, unpadded forms, base64url and
data: prefixes fail. Nonzero padding bits pass; nothing is decoded. The length check stays
outside the regular expression to avoid stack overflow on large strings.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether a string is padded base64 text in the standard alphabet of
[RFC 4648, section 4](https://www.rfc-editor.org/rfc/rfc4648#section-4).

| Parameter | Type     | Description                                                         |
| --------- | -------- | ------------------------------------------------------------------- |
| `value`   | `string` | Candidate base64 text, without line breaks or a `data:` URL prefix. |

The alphabet is ASCII `A`–`Z`, `a`–`z`, `0`–`9`, `+` and `/`. Text is grouped into 4-character
quanta, and only the final quantum may end in `=` or `==` padding. The length must therefore be
a multiple of four, and `=` may appear only at the end. The empty string passes because it is
the encoding of zero bytes, as in the RFC 4648 test vectors; check the length separately if
empty values are not allowed.

| Input                              | Result  | Reason                                                    |
| ---------------------------------- | ------- | --------------------------------------------------------- |
| `Zm9vYmFy`, `Zm9vYg==`, `Zm9vYmE=` | `true`  | Whole quanta with zero, two or one padding characters.    |
| `''`                               | `true`  | Encodes zero bytes.                                       |
| `Zm9vYg`                           | `false` | Unpadded; padding is required.                            |
| `Zm9v-_8=`                         | `false` | URL-safe alphabet from RFC 4648 section 5.                |
| `Zm9v\nYmFy`, `Zm9v YmFy`          | `false` | Whitespace or line breaks, including MIME-style wrapping. |
| `Zm9vYg=`, `Zm9vYmE==`, `A===`     | `false` | Padding does not complete the final quantum.              |
| `Zg==Zg==`, `A=AA`                 | `false` | Padding before the end, including concatenated encodings. |
| `data:text/plain;base64,Zm9v`      | `false` | `data:` URL prefix.                                       |

Passing establishes syntax only. Many ordinary words, such as `test`, `user` and `null`, are
also valid base64, so this cannot tell whether text was intended as base64. The value is not
decoded, so its content, type and decoded size are not checked. Nonzero padding bits are
accepted: `YR==` passes and decodes to the same byte as the canonical `YQ==`, although
[RFC 4648, section 3.5](https://www.rfc-editor.org/rfc/rfc4648#section-3.5) permits decoders to
reject it.

Checking takes linear time and has no size limit. The length is checked separately so that the
regular expression loops over single characters; a pattern repeating 4-character groups needs
stack space for each quantum and throws a `RangeError` for inputs of a few million characters.
Bound the size of untrusted input before decoding it.

```ts
import { isValidBase64 } from '@mother-ofall-demos/custom-validators';

isValidBase64('Zm9vYmFy'); // true: "foobar"
isValidBase64('Zm9vYg=='); // true: "foob"
isValidBase64('Zm9vYmE='); // true: "fooba"
isValidBase64(''); // true: zero bytes
isValidBase64('test'); // true: ordinary words can be valid base64
isValidBase64('YR=='); // true: nonzero padding bits are not checked
isValidBase64('Zm9vYg'); // false: padding is required
isValidBase64('Zm9v-_8='); // false: URL-safe alphabet
isValidBase64('Zm9v\nYmFy'); // false: line break
isValidBase64(' Zm9v'); // true (surrounding whitespace is trimmed)
isValidBase64('Zm9vYg='); // false: incomplete padding
isValidBase64('Zg==Zg=='); // false: padding before the end
isValidBase64('data:text/plain;base64,Zm9v'); // false: data URL prefix
```

[Source](../src/validators/is-valid-base64/is-valid-base64.validator.ts)

## isValidJwt

```ts
function isValidJwt(value: string): boolean;
```

Checks the three-part JWS compact JWT format after trimming the whole token. Segments require
canonical unpadded base64url with zero unused bits and no interior whitespace. The protected
header and claims must decode to UTF-8 JSON objects without a leading byte-order mark. The
header requires visible ASCII alg and permits b64 only as true. The signature is empty exactly
for alg none. Encrypted, nested and detached-payload forms fail. Signature bytes are opaque:
algorithm support, signature verification, claims and authenticity are outside this format
check.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type     | Description                                        |
| --------- | -------- | -------------------------------------------------- |
| `value`   | `string` | Three-part compact token, without a Bearer prefix. |

Checks a compact JWT in the `header.payload.signature` form with a JSON claims object.
Each segment uses canonical unpadded base64url with the ASCII alphabet `A`–`Z`, `a`–`z`,
`0`–`9`, `-` and `_`, complete bytes and zero unused bits. The header and payload must decode
to UTF-8 JSON objects. JSON whitespace inside these objects is allowed, and a leading UTF-8
byte order mark fails. Duplicate members use the last parsed value. [RFC 7515 §3.1][jws-compact],
[RFC 7519 §3][jwt-format], [RFC 4648 §3.5][base64-canonical].

The header must contain an `alg` string of visible ASCII characters. The exact value `none`
requires an empty signature segment, including the final period. Other algorithm labels require
a nonempty signature segment. If `b64` is present, it must be `true`. [RFC 7515 §4.1.1][jws-alg],
[RFC 7519 §6][jwt-unsecured], [RFC 7797 §7][jws-b64].

The signature bytes are opaque. Passing establishes format only. Arbitrary canonical signature
bytes, unsupported algorithm labels and expired claims can pass. The validator has no key or
algorithm allowlist and performs no cryptographic signature or claim verification, including
expiry, issuer and audience checks. A passing result does not establish token authenticity,
ownership or the existence of the claimed subject.

```ts
import { isValidJwt } from '@mother-ofall-demos/custom-validators';

isValidJwt('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.AA'); // true (format only)
isValidJwt('eyJhbGciOiJub25lIn0.e30.'); // true (unsecured JWT)
isValidJwt('eyJhbGciOiJIUzI1NiJ9.e30.'); // false (missing signature)
isValidJwt('eyJhbGciOiJIUzI1NiJ9.W10.AA'); // false (claims are an array)
```

[Source](../src/validators/is-valid-jwt/is-valid-jwt.validator.ts)

[jws-compact]: https://www.rfc-editor.org/rfc/rfc7515.html#section-3.1
[jwt-format]: https://www.rfc-editor.org/rfc/rfc7519.html#section-3
[base64-canonical]: https://www.rfc-editor.org/rfc/rfc4648.html#section-3.5
[jws-alg]: https://www.rfc-editor.org/rfc/rfc7515.html#section-4.1.1
[jwt-unsecured]: https://www.rfc-editor.org/rfc/rfc7519.html#section-6
[jws-b64]: https://www.rfc-editor.org/rfc/rfc7797.html#section-7

## isValidHex

```ts
type HexOptions = {
    readonly minLength?: number;
    readonly maxLength?: number;
    readonly prefix?: 'forbidden' | 'optional' | 'required';
};

function isValidHex(value: string, options?: HexOptions): boolean;
```

Requires nonempty ASCII hexadecimal digits in either case after trimming. The prefix option
defaults to forbidden and permits optional or required for one leading 0x or 0X. Inclusive
minLength/maxLength count digits, including leading zeros and excluding the prefix; defaults are
1 and Infinity. Finite limits must be positive safe integers; reversed bounds fail. Odd and even
lengths are supported. Signs, separators, #, interior whitespace and Unicode digits fail.
Malformed options and null/array/non-object options fail; getter errors propagate. No numeric
conversion or decoding occurs.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

| Parameter | Type         | Description                                                   |
| --------- | ------------ | ------------------------------------------------------------- |
| `value`   | `string`     | Hexadecimal digits, with a prefix only as allowed by options. |
| `options` | `HexOptions` | Optional digit-count and prefix requirements; defaults to {}. |

Checks a nonempty sequence of ASCII digits `0`–`9` and letters `a`–`f` or `A`–`F`. Mixed case,
leading zeros, and odd or even digit counts are accepted. Length bounds count all digits,
excluding a permitted prefix. Both bounds are inclusive. Set them to the same value to require
an exact length. A maximum below the minimum fails every input.

| Option      | Default       | Accepted values and behavior                                                                                             |
| ----------- | ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `minLength` | `1`           | Positive safe integer giving the minimum digit count.                                                                    |
| `maxLength` | `Infinity`    | Positive safe integer giving the maximum digit count, or `Infinity` for no cap.                                          |
| `prefix`    | `'forbidden'` | `'forbidden'` accepts bare digits. `'optional'` also accepts `0x` and `0X`. `'required'` requires one of those prefixes. |

```ts
import { isValidHex, type HexOptions } from '@mother-ofall-demos/custom-validators';

isValidHex('00aF'); // true
isValidHex('f'); // true (one digit)
isValidHex('0xAf'); // false (prefix forbidden by default)
isValidHex('0XAf', { prefix: 'optional' }); // true
isValidHex('0x', { prefix: 'optional' }); // false (no digits)
isValidHex('af\n'); // true (surrounding whitespace is trimmed)
isValidHex('#af'); // false (hash prefix)

const options: HexOptions = { minLength: 2, maxLength: 2, prefix: 'required' };
isValidHex('0xAf', options); // true
isValidHex('0x00Af', options); // false (four digits)
isValidHex('Af', options); // false (prefix missing)
```

[Source](../src/validators/is-valid-hex/is-valid-hex.validator.ts)

## isValidCoordinates

```ts
function isValidCoordinates(latitude: number, longitude: number): boolean;
```

Checks latitude and longitude against inclusive degree ranges, with latitude first.

| Parameter   | Type     | Description                                       |
| ----------- | -------- | ------------------------------------------------- |
| `latitude`  | `number` | Latitude in degrees, from -90 to 90 inclusive.    |
| `longitude` | `number` | Longitude in degrees, from -180 to 180 inclusive. |

Fractional numbers, both endpoints, and positive or negative zero are accepted. Numeric
`NaN` and infinities return `false`. Numbers are compared as represented by JavaScript;
there is no rounding, tolerance, unit conversion, or longitude wrapping. This checks only
the ranges, without identifying a coordinate reference system, verifying geographic
coverage, or establishing the accuracy of a reported location.

**Returns:** `true` when both values pass their inclusive numeric comparisons; otherwise,
`false`. The result is a plain boolean. Input arguments are expected to be numbers, but
runtime types are not checked. JavaScript relational comparisons can accept numeric
strings, empty or whitespace-only strings, `null`, booleans, bigints, boxed numbers, and
objects that convert to in-range numeric values. For example, numeric strings `'45'` and
`'90'` pass when supplied at runtime, and `null` compares as zero. Invalid numeric
conversions that produce `NaN` instead fail the range checks.

**Throws:** `TypeError` if an evaluated runtime input cannot be compared numerically,
such as a Symbol. Errors from custom primitive-conversion methods also propagate.
Comparisons short-circuit: longitude is not evaluated after a failed latitude comparison,
so conversion errors occur only when their comparison is reached.

```ts
import { isValidCoordinates } from '@mother-ofall-demos/custom-validators';

isValidCoordinates(0, 0); // true
isValidCoordinates(45.5, -120.25); // true: fractional degrees
isValidCoordinates(-90, -180); // true: inclusive lower boundaries
isValidCoordinates(90, 180); // true: inclusive upper boundaries
isValidCoordinates(45, 120); // true: latitude first
isValidCoordinates(120, 45); // false: latitude out of range
isValidCoordinates(90.0001, 0); // false
isValidCoordinates(0, -180.0001); // false
isValidCoordinates(0, 360); // false: longitude is not wrapped
isValidCoordinates(NaN, 0); // false
isValidCoordinates(0, Infinity); // false
```

[Source](../src/validators/is-valid-coordinates/is-valid-coordinates.validator.ts)

## isValidCurrencyCode

```ts
function isValidCurrencyCode(code: string): boolean;
```

Trims the code, applies JavaScript toUpperCase() and checks membership in CURRENCY_CODES.
Lowercase, mixed case and Unicode uppercase mappings can match the bundled list; there is no
separate ASCII or length check. Returns a plain boolean because the original string retains its
spelling and whitespace. Does not check a live registry or acceptance by payment services.

Uses the [shared input normalization rules](#shared-input-normalization); non-string inputs
are rejected without coercion.

Checks whether the input, converted with JavaScript's `toUpperCase()`, is an entry in
[`CURRENCY_CODES`](#currency_codes). Lowercase and mixed-case input are accepted. The original
string is unchanged; surrounding whitespace is trimmed for checking and interior separators remain.

| Parameter | Type     | Description                                       |
| --------- | -------- | ------------------------------------------------- |
| `code`    | `string` | Currency-code string to check in any letter case. |

**Returns:** `true` when the uppercased input matches an entry in the bundled list; otherwise,
`false`, including for an empty string or an unlisted code.

JavaScript's Unicode uppercase mappings apply. There is no separate ASCII or length check:
the long s in `'uſd'` becomes ASCII `S`, and the ligature in `'ﬆn'` expands to `ST`, so these
inputs pass. Full-width letters remain non-ASCII after uppercasing and do not match the list.

```ts
import { isValidCurrencyCode } from '@mother-ofall-demos/custom-validators';

isValidCurrencyCode('USD'); // true
isValidCurrencyCode('EUR'); // true
isValidCurrencyCode('usd'); // true
isValidCurrencyCode('UsD'); // true
isValidCurrencyCode('XAU'); // true: also accepts bundled special-purpose codes
isValidCurrencyCode('uſd'); // true: Unicode uppercase mapping produces USD
isValidCurrencyCode('ﬆn'); // true: Unicode uppercase mapping produces STN
isValidCurrencyCode('ＵＳＤ'); // false: full-width letters do not match
isValidCurrencyCode(' USD '); // true (surrounding whitespace is trimmed)
isValidCurrencyCode('U-SD'); // false: separators are not removed
isValidCurrencyCode('840'); // false: numeric codes are not listed
isValidCurrencyCode('ZZZ'); // false: not in the bundled list
isValidCurrencyCode(''); // false
```

This checks the bundled list without querying a live registry. It does not establish current
legal-tender status or acceptance by a payment service.

[Source](../src/validators/is-valid-currency-code/is-valid-currency-code.validator.ts)

## CURRENCY_CODES

The bundled array of uppercase three-letter codes used by `isValidCurrencyCode`. It includes
entries such as `USD`, `EUR`, and `GBP`, along with special-purpose codes such as `XAU`, `XTS`,
and `XXX`. The array determines which uppercased strings the validator accepts.

```ts
import { CURRENCY_CODES } from '@mother-ofall-demos/custom-validators';

CURRENCY_CODES.includes('USD'); // true
CURRENCY_CODES.includes('XAU'); // true
CURRENCY_CODES[0]; // 'AED'
```

The declaration uses `as const`, giving the array readonly tuple typing with literal entries.
Treat it as read-only; it is not frozen at runtime. The list is bundled with the package and
is not refreshed from a registry during validation.

The complete list is maintained in the [source](../src/enums/currency-codes.enum.ts).

## CurrencyCode

```ts
type CurrencyCode = (typeof CURRENCY_CODES)[number];
```

A TypeScript union of the uppercase string literals in `CURRENCY_CODES`. This type is erased
at runtime and does not validate or normalize arbitrary strings. Lowercase strings are not
members of the union, even though `isValidCurrencyCode` accepts them at runtime.

```ts
import { type CurrencyCode } from '@mother-ofall-demos/custom-validators';

const code: CurrencyCode = 'USD';
const specialCode: CurrencyCode = 'XAU';

// const lowercaseCode: CurrencyCode = 'usd'; // TypeScript error
// const unlistedCode: CurrencyCode = 'ZZZ'; // TypeScript error
```

[Source](../src/enums/currency-codes.enum.ts)

## Internal utilities

These functions support the validators inside this repository. Import them directly from their
source files when working on the library, as shown below. They are not public package APIs.

### normalizeString

```ts
function normalizeString(value: unknown): string | null;
```

Returns the input string after ECMAScript `trim()`, or `null` for a non-string value without
coercion or method access. Empty strings are preserved. Case, interior characters, separators
and Unicode spelling are unchanged. This internal helper is shared by string validators.

```ts
normalizeString('\t 00123 \n'); // '00123'
normalizeString(123); // null
```

[Source](../src/utilities/normalize-string/normalize-string.utility.ts)

### isCanonicalBase64Url and parseBase64UrlJsonObject

```ts
function isCanonicalBase64Url(value: string): boolean;
function parseBase64UrlJsonObject(value: string): Record<string, unknown> | undefined;
```

`isCanonicalBase64Url` checks the ASCII URL-safe alphabet, whole bytes and zero unused bits,
with padding and whitespace forbidden. It accepts the empty string as the encoding of zero
bytes. `parseBase64UrlJsonObject` applies that check, decodes UTF-8 and parses a single JSON
object. Malformed input, a leading byte order mark, arrays and scalars return `undefined`.
Both helpers expect a string from the caller without runtime type validation or normalization.

```ts
isCanonicalBase64Url('-_8'); // true
isCanonicalBase64Url('-_9'); // false (nonzero unused bits)
parseBase64UrlJsonObject('e30'); // {}
parseBase64UrlJsonObject('W10'); // undefined (JSON array)
```

[Source](../src/utilities/base64url/base64url.utility.ts)

### numberToDecimalParts

```ts
function numberToDecimalParts(value: number): [coefficient: bigint, exponent: number];
```

Decomposes the shortest decimal `toString()` spelling of a finite number into a signed BigInt
coefficient and an integer base-ten exponent. The returned pair represents
`coefficient * 10 ** exponent` as an exact decimal, including scientific notation. It supports
the entire finite number range; both `0` and `-0` become `[0n, 0]`. Used internally by
`isMultipleOf` to avoid floating-point remainder errors and intermediate overflow or underflow,
and by `hasValidDecimalPrecision` to count integer and fraction digits.

**Preconditions:** `value` must be a finite number. This utility does not validate runtime types
or coerce arbitrary inputs. NaN and infinities cause the BigInt conversion to throw `SyntaxError`.
It uses the decimal spelling, without reconstructing the exact binary expansion or recovering
rounding that happened before the call; unsafe-integer precision is not guaranteed.

```ts
numberToDecimalParts(0.125); // [125n, -3]
numberToDecimalParts(-1.25e21); // [-125n, 19]
numberToDecimalParts(Number.MIN_VALUE); // [5n, -324]
numberToDecimalParts(-0); // [0n, 0]
numberToDecimalParts(Infinity); // throws SyntaxError
```

[Source](../src/utilities/number-to-decimal-parts/number-to-decimal-parts.utility.ts)

### semverIdentifiersChecks

```ts
function semverIdentifiersChecks(identifiers: string, allowNumericLeadingZeros: boolean): boolean;
```

Checks a dot-separated identifier list for a prerelease (`false`) or build field (`true`),
without validating a complete version. `identifiers` excludes the field's `-` or `+` separator;
each item must be nonempty ASCII letters, digits or hyphens. `allowNumericLeadingZeros`
controls whether entirely numeric items may have leading zeros.

Returns `true` for a matching list, otherwise `false`, including unsupported runtime types
for either argument. No trimming, Unicode normalization, numeric conversion or input mutation
occurs. Identifier lengths are not capped. No exceptions are intentionally thrown for invalid
input. This helper remains internal to the package.

```ts
// Repository-root example; adjust the relative path for other source locations.
import { semverIdentifiersChecks } from './src/utilities/semver-identifiers-checks/semver-identifiers-checks.utility.ts';

semverIdentifiersChecks('alpha.1', false); // true
semverIdentifiersChecks('01a.-', false); // true
semverIdentifiersChecks('01', false); // false
semverIdentifiersChecks('001.sha', true); // true
semverIdentifiersChecks('alpha..1', false); // false
```

[Source](../src/utilities/semver-identifiers-checks/semver-identifiers-checks.utility.ts)

### isValidCronFieldItem

```ts
function isValidCronFieldItem(
    item: string,
    min: number,
    max: number,
    names?: readonly string[]
): boolean;
```

Checks one cron field item after the caller has split the field on commas. The caller supplies
inclusive bounds and may supply lowercase names ordered from the minimum value. The helper
uses the same item grammar as [`isValidCronExpression`](#isvalidcronexpression).
It expects a string and throws `TypeError` if a runtime input lacks a callable `indexOf` method.

```ts
isValidCronFieldItem('0-50/10', 0, 59); // true
isValidCronFieldItem('*/0', 0, 59); // false
```

[Source](../src/utilities/is-valid-cron-field-item/is-valid-cron-field-item.utility.ts)

### ipAddressMatchesRanges

```ts
type IpAddressRange = {
    readonly cidr: string;
    readonly network: bigint;
    readonly hostBits: bigint;
};
function ipAddressMatchesRanges(value: bigint, ranges: readonly IpAddressRange[]): boolean;
```

Matches an already-parsed unsigned 32-bit IPv4 or 128-bit IPv6 `value` against numeric CIDR
profiles for the same family. Each profile supplies an aligned network integer and the
nonnegative number of host bits to ignore, within that family's width. The descriptive
`cidr` field is metadata only. These preconditions are not checked; the helper does not parse
or validate IP strings or profile metadata. `BigInt` preserves all address bits.

**Returns:** `true` if any prefix matches, otherwise `false`, including for an empty list.
Neither the list nor its profiles are mutated. The read-only TypeScript type does not freeze
objects at runtime.

**Throws:** `TypeError` if runtime inputs lack array methods or supply incompatible operands
for BigInt shifts. Errors from custom methods or property access also propagate.

```ts
// Repository-root example; adjust the relative path for other source locations.
import { ipAddressMatchesRanges } from './src/utilities/ip-address-matches-ranges/ip-address-matches-ranges.utility.ts';

const ranges = [{ cidr: '10.0.0.0/8', network: 0x0a000000n, hostBits: 24n }];
ipAddressMatchesRanges(0x0a000001n, ranges); // true
ipAddressMatchesRanges(0x0b000001n, ranges); // false
ipAddressMatchesRanges(0n, []); // false
```

The range type, matcher and public-IP policy data remain internal package implementation
details. See the [range type](../src/types/ip-address-range.type.ts),
[policy data](../src/enums/public-ip-ranges.enum.ts), and
[matcher source](../src/utilities/ip-address-matches-ranges/ip-address-matches-ranges.utility.ts).

### ipAddressToInteger

```ts
type ParsedIpAddress = {
    readonly version: 4 | 6;
    readonly value: bigint;
};
function ipAddressToInteger(ip: string): ParsedIpAddress | undefined;
```

Parses a bare IPv4 or IPv6 literal into its family and exact unsigned 32-bit or 128-bit
integer value. `BigInt` avoids precision loss for IPv6. IPv4 requires four ASCII decimal
octets in 0–255 without leading zeros. IPv6 syntax delegates to [`isValidIPv6`](#isvalidipv6),
accepting full, compressed and mixed notation in either hexadecimal case, but this helper
rejects all `%zone` suffixes. IPv4-mapped IPv6 addresses retain version `6`.

The `ip` parameter must be a bare address string. No trimming, Unicode normalization,
coercion or wrapper removal is performed. Brackets, ports, URLs and CIDR suffixes are
unsupported. The input is unchanged.

**Returns:** a fresh object with the family and exact value, or `undefined` for invalid syntax,
unsupported wrappers or non-string runtime inputs. No exceptions are intentionally thrown
for invalid input. Parsing checks syntax only, without checking private-range membership,
assignment, routing or reachability. `ParsedIpAddress` is an internal read-only TypeScript
type; the returned object is not frozen at runtime. Neither the helper nor its type is
exported from the package entry point.

```ts
// Repository-root example; adjust the relative path for other source locations.
import { ipAddressToInteger } from './src/utilities/ip-address-to-integer/ip-address-to-integer.utility.ts';

ipAddressToInteger('192.168.1.1'); // { version: 4, value: 3232235777n }
ipAddressToInteger('::1'); // { version: 6, value: 1n }
ipAddressToInteger('::ffff:192.168.1.1'); // { version: 6, value: 281473913979137n }
ipAddressToInteger('192.168.01.1'); // undefined
ipAddressToInteger('fd00::1%eth0'); // undefined
```

[Source](../src/utilities/ip-address-to-integer/ip-address-to-integer.utility.ts) ·
[Internal type](../src/types/parsed-ip-address.type.ts)

### urlHostnameChecks

```ts
function urlHostnameChecks(hostname: string): boolean;
```

Checks DNS-label structure on a bare ASCII domain or dotted IPv4 text. Callers handle
URL parsing, IP-address syntax and IDNA conversion or validation separately.

Accepts single-label hosts and an optional final root dot. Labels contain 1–63 ASCII letters,
digits or hyphens, without a leading/trailing hyphen. The complete name excluding its root
dot is limited to 253 ASCII characters. Matching is case-insensitive; no TLD allowlist, DNS
lookup or input mutation occurs. Returns `false` for empty or malformed labels and excessive
length. Unsupported runtime types lacking the required string methods can throw `TypeError`.

```ts
urlHostnameChecks('example.test'); // true
urlHostnameChecks('localhost.'); // true
urlHostnameChecks('bad..example'); // false
urlHostnameChecks('-example.com'); // false
```

[Source](../src/utilities/url-hostname-checks/url-hostname-checks.utility.ts)

### convertLettersToNumbers

```ts
function convertLettersToNumbers(input: string): string;
```

Expands every uppercase ASCII letter to its decimal value, with A=10 through Z=35.
Digits and leading zeros are preserved. Lowercase letters, whitespace, punctuation and
Unicode characters are left unchanged. The helper performs no input validation or
normalization, so its output is not necessarily a numeric string. Callers must validate
and uppercase their input when their own contract requires it.

| Parameter | Type     | Description                                              |
| --------- | -------- | -------------------------------------------------------- |
| `input`   | `string` | String whose uppercase ASCII letters should be expanded. |

**Returns:** A string containing the decimal replacements; empty input returns `''`.
Returning a string avoids integer precision limits and preserves leading zeros.
**Throws:** `TypeError` if a runtime non-string input lacks a callable `replace` method.

```ts
convertLettersToNumbers('AZ001'); // '1035001'
convertLettersToNumbers('US0378331005'); // '30280378331005'
convertLettersToNumbers('NL01B02'); // '2321011102'
convertLettersToNumbers('aA-01'); // 'a10-01'
convertLettersToNumbers('Ａ'); // 'Ａ' (full-width letter is unchanged)
convertLettersToNumbers(''); // ''
```

Used by IBAN, ISIN, CUSIP, LEI, and the Dutch VAT MOD 97 checksum. IBAN uppercases the validated,
rearranged identifier before conversion; ISIN, LEI, and Dutch VAT supply validated uppercase
identifiers. CUSIP converts each payload character separately before applying its weights.
Their normalization and validation contracts are preserved. Country-specific
alphabets and substitutions remain part of their respective checksum algorithms.

[Source](../src/utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts)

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
or produce `NaN`. Validate inputs before calling it. `isValidIban` and `isValidLei` perform
their own checks and letter conversion before using this helper.
For a public ASCII-digit checksum check with a remainder-one rule, use
[`isValidMod97`](#isvalidmod97).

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

### weightedModulus

```ts
type WeightedModulusOptions = {
    readonly alphabet?: string;
    readonly digitSum?: boolean;
};
function weightedModulus(
    input: string,
    weights: readonly number[],
    modulus: number,
    options?: WeightedModulusOptions
): number;
```

Computes a weighted sum modulo an integer from 2 to 97. `input` must be nonempty and contain
characters from `options.alphabet` (ASCII decimal digits by default). The alphabet must have
distinct characters; each character's index is its numeric value. `weights` supplies exactly
one safe integer per input character. Negative weights are supported unless `digitSum` is true,
which instead sums the decimal digits of each nonnegative product. Products must be safe integers.
Every addition is reduced modulo the divisor to preserve precision for long inputs.

**Returns:** The nonnegative remainder, or `NaN` for malformed input, mismatched weights,
invalid parameters or unsafe products. Does not normalize or mutate inputs. Country-specific
control positions, mappings, complements, invalid remainders and additional passes are handled
by the calling rule. This one mathematical primitive covers weighted MOD 5/9/10/11/23/31/37
and weighted MOD 89/97 without duplicating implementations.

```ts
weightedModulus('123', [3, 2, 1], 11); // 10
weightedModulus('99', [4, 2], 10, { digitSum: true }); // 8
weightedModulus('', [], 11); // NaN
```

[Source](../src/utilities/weighted-modulus/weighted-modulus.utility.ts),
[options type](../src/types/weighted-modulus-options.type.ts).

### luhnChecksum and luhnCheckDigit

```ts
function luhnChecksum(input: string, alphabet?: string): number;
function luhnCheckDigit(input: string, alphabet?: string): string;
```

`alphabet` defaults to decimal digits. It must contain 2–36 distinct uppercase ASCII
alphanumeric characters in increasing value order. Generalized MOD 36 uses
`0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ`. The rightmost character has factor one; factors
alternate two and one moving left, and products are reduced in the alphabet's base.

`luhnChecksum` expects a nonempty complete identifier and returns its remainder: zero passes,
nonzero fails, and malformed input/alphabet returns `NaN`. `luhnCheckDigit` expects a nonempty
payload without a check character and returns the character to append, or `''` for invalid input.
Neither function normalizes input, checks national structure, or establishes issuance.
For a public decimal boolean check, use [`isValidLuhn`](#isvalidluhn).

```ts
luhnChecksum('79927398713'); // 0
luhnChecksum('79927398714'); // 1
luhnCheckDigit('7992739871'); // '3'
luhnCheckDigit('27AAPFU0939F1Z', '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'); // 'V'
luhnCheckDigit('bad'); // ''
```

[Source](../src/utilities/luhn/luhn.utility.ts)

### iso7064Mod11_10

```ts
function iso7064Mod11_10(input: string): number;
```

Iteratively computes the ISO 7064 hybrid MOD 11,10 residue. `input` includes the check digit
and must be nonempty ASCII decimal digits, without normalization. Leading zeros participate
in the calculation. **Returns:** one for a valid checksum, another residue for a mismatch,
or `NaN` for empty or nondecimal input. National length and structure are caller responsibilities.

```ts
iso7064Mod11_10('794623'); // 1
iso7064Mod11_10('794624'); // 2
iso7064Mod11_10(''); // NaN
```

[Source](../src/utilities/iso-7064-mod-11-10/iso-7064-mod-11-10.utility.ts)

### decimalModulus

```ts
function decimalModulus(input: string, modulus: number): number;
```

Processes a nonempty ASCII decimal integer string digit by digit, without whole-number
conversion or normalization. Supports arbitrary string lengths and leading zeros.
`modulus` must be an integer from 2 to 97. **Returns:** the remainder, or `NaN` for malformed
input or invalid parameters. Supports MOD 89 and whole-number divisibility by 11; existing
`mod97` is reused for country MOD 97 calculations and retains its original contract.
For a public boolean divisibility-by-11 check, use [`isValidMod11`](#isvalidmod11).

```ts
decimalModulus('123456', 89); // 13
decimalModulus('00022', 11) === 0; // true: divisible by 11
decimalModulus('1x', 11); // NaN
```

[Source](../src/utilities/decimal-modulus/decimal-modulus.utility.ts)

### substitutionMod26

```ts
function substitutionMod26(input: string, substitutions: readonly number[]): string;
```

Processes a nonempty ASCII digit payload without its check letter. Even positions (zero-based)
use a substitution table, odd positions use their digit value, and the sum modulo 26 maps to
A–Z. `substitutions` must contain ten nonnegative safe integers. **Returns:** the uppercase
control letter, or `''` for invalid input/parameters. No normalization or mutation is performed.

```ts
substitutionMod26('10259033', [1, 0, 5, 7, 9, 13, 15, 17, 19, 21]); // 'P'
substitutionMod26('x', [1, 0, 5, 7, 9, 13, 15, 17, 19, 21]); // ''
```

[Source](../src/utilities/substitution-mod-26/substitution-mod-26.utility.ts)

### National VAT checksum utilities

The following functions each have signature `(input: string): boolean`. They expect the
already format-checked national portion, including control characters and without a country
prefix. Unlike the public validator, these mathematical helpers do not validate arbitrary
characters or lengths. Passing input outside the listed preconditions is unsupported.
`false` means a mathematical or implemented date/range check failed; `true` never establishes
registration. No normalization, current-clock lookup or network access is performed.

| Function                | Preconditions and calculation                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `bulgarianVatChecksum`  | 9/10 digits; entity fallback, EGN with date, foreigner, or other taxpayer.                                               |
| `czechVatChecksum`      | 8–10 digits; entity, special nine-digit, or ten-digit dated birth number. Historical unchecked birth numbers fail.       |
| `frenchVatChecksum`     | Two numeric/allowed alphabetic key characters and nine digits; TVA key and SIREN Luhn, with Monaco exception.            |
| `irishVatChecksum`      | Format-checked 8/9 characters; weighted MOD 23 and legacy conversion.                                                    |
| `lithuanianVatChecksum` | 9/12 digits, penultimate 1; primary/fallback MOD 11.                                                                     |
| `dutchVatChecksum`      | Nine digits, B and two digits; nonzero payload/establishment, eleven-test or MOD 97.                                     |
| `spanishVatChecksum`    | Format-checked nine-character DNI/NIE/personal/entity NIF; control selection by variant.                                 |
| `brazilianCnpjChecksum` | Twelve ASCII alphanumeric characters and two numeric controls; ASCII-minus-48 and sequential MOD 11; zero payload fails. |
| `ecuadorianRucChecksum` | Thirteen digits; province, establishment and natural/public/juridical checksum selection.                                |
| `newZealandIrdChecksum` | 8/9 digits; range above 10,000,000 and below 200,000,000, primary/fallback MOD 11.                                       |
| `russianInnChecksum`    | 10/12 digits; one company or two personal MOD 11 controls.                                                               |
| `turkishVknChecksum`    | Ten digits; offset/power-of-two transformation with MOD 9/10.                                                            |
| `koreanBrnChecksum`     | Ten digits; weighted MOD 10 with the ninth-position carry. Office/type restrictions belong to the caller.                |
| `britishVatChecksum`    | Format-checked standard/branch VAT or extended GD/HA identifier; MOD 97 and scheme ranges. Short GD/HA identifiers fail. |
| `belarusUnpChecksum`    | Nine-character numeric or Latin-transliterated personal UNP; weighted MOD 11 with the personal-letter mapping.           |
| `mexicanRfcChecksum`    | Complete 12/13-character ASCII RFC; Gregorian date and final MOD 11 control.                                             |
| `singaporeUenChecksum`  | Format-checked ROB, ROC, or other-entity UEN; the applicable weighted MOD 11 control letter.                             |
| `salvadoranNitChecksum` | Fourteen digits starting with 0, 1, or 9; legacy/current weights selected by the serial.                                 |
| `taiwanUbnChecksum`     | Eight digits; MOD 5 digit sum and the seventh-digit-seven carry variant.                                                 |

```ts
brazilianCnpjChecksum('12ABC34501DE35'); // true
brazilianCnpjChecksum('12ABC34501DE36'); // false
```

[Source and individual JSDoc](../src/utilities/vat-checksums/vat-checksums.utility.ts).
See [VAT.md](VAT.md) for all scheme variants and algorithm references.

### VAT rule factories

```ts
function weightedRule(
    format: RegExp,
    weights: readonly number[],
    modulus: number,
    expected?: number
): VatCountryRule;
function checkDigitRule(
    format: RegExp,
    weights: readonly number[],
    modulus: number,
    characters: string,
    options?: WeightedModulusOptions
): VatCountryRule;
```

These internal factories return a format expression and a pure checksum callback.
`weightedRule` compares the weighted residue with `expected`, defaulting to zero.
`checkDigitRule` compares the final character with the residue-indexed `characters` mapping;
`options` defaults to an empty object. Neither factory normalizes or validates its parameters.
Callers must supply anchored formats and enforce them before invoking the callbacks, following
the preconditions of `weightedModulus`. Missing required runtime string operations can throw
`TypeError` when a callback runs.

```ts
weightedRule(/^[0-9]{3}$/, [1, 1, 1], 10).checksum('127'); // true
checkDigitRule(/^[0-9]{3}$/, [1, 1], 10, '0987654321').checksum('128'); // false
```

[Factories](../src/utilities/vat-checksums/vat-checksums.utility.ts),
[rule and strategy types](../src/types/vat-country-rules.type.ts),
[shared checksum parameters](../src/enums/vat-checksum-parameters.enum.ts).

### isValidDateParts

`isValidDateParts(year: number, month: number, day: number): boolean` checks positive integer
Gregorian years and exact month/day parts without rollover or a current-date cutoff. It returns
`false` for invalid dates, including non-leap February 29. Runtime values that cannot be
converted to numbers, such as symbols, cause `TypeError`.

```ts
isValidDateParts(2000, 2, 29); // true
isValidDateParts(1900, 2, 29); // false
```

[Source](../src/utilities/is-valid-date-parts/is-valid-date-parts.utility.ts). The VAT
checksum module also re-exports this helper for existing internal imports.

### dateToInstant and compareDateInstants

```ts
type DateInstant = readonly [milliseconds: number, subMilliseconds: string];
function dateToInstant(value: unknown): DateInstant | null;
function compareDateInstants(left: DateInstant, right: DateInstant): -1 | 0 | 1;
```

`dateToInstant` trims string inputs, then converts a valid `Date` or a string accepted by
`isValidIsoDate` into Unix epoch milliseconds plus any fractional-second digits beyond the millisecond. Date-only strings
mean midnight UTC; timestamps subtract their written offset. Years `0000`–`0099` stay literal
rather than mapping to the 1900s. Extra fractional digits are kept as an ASCII string without
rounding, conversion or trailing-zero removal. Invalid Dates, strings rejected by
`isValidIsoDate` and other runtime types return `null` without coercion.

`compareDateInstants` compares milliseconds, then the remaining digits after right-padding the
shorter string with zeros, so `'5'` equals `'500'`. Its inputs are unchecked preconditions and
must come from `dateToInstant`. Used internally by `isValidDateRange`.

```ts
dateToInstant('2024-03-01'); // [1709251200000, '']
dateToInstant('2024-02-29T12:30:45.1234567+05:30'); // [1709190045123, '4567']
dateToInstant(new Date(Date.UTC(2024, 2, 1))); // [1709251200000, '']
dateToInstant('2024-02-30'); // null
compareDateInstants([1000, '5'], [1000, '500']); // 0
compareDateInstants([1000, '1'], [1000, '09']); // 1
```

[Source](../src/utilities/date-instant/date-instant.utility.ts),
[instant type](../src/types/date-instant.type.ts).

### Driver licence field checks

These internal helpers each have signature `(value: string): boolean`. The caller must first
enforce the selected profile's complete format. They perform no normalization and may throw
`TypeError` if runtime values lack the required string operations. A passing result does not
establish issuance, identity or entitlement to drive.

- `britishDriverLicenseChecks` requires a format-checked sixteen-character uppercase DVLA
  number. It rejects letters following surname padding and checks the split year, month
  (female offset +50) and day as a possible Gregorian date. Short years are tested in
  2000–2099 without a clock lookup or age/century inference. Security characters and names
  remain unchecked.
- `ontarioDriverLicenseChecks` requires a format-checked uppercase letter and fourteen digits.
  It checks only that the final two digits are 01–31. Other date fields, names and controls
  remain unchecked.

```ts
britishDriverLicenseChecks('MORGA657054SM9IJ'); // true
britishDriverLicenseChecks('MORGA652304SM9IJ'); // false
ontarioDriverLicenseChecks('A12345678900101'); // true
ontarioDriverLicenseChecks('A12345678900100'); // false
```

Spain reuses `isSpanishNationalId` from the internal national-ID utilities rather than
duplicating its MOD 23 calculation.
[Source and individual JSDoc](../src/utilities/driver-license-checks/driver-license-checks.utility.ts).

### National ID scheme checks

Country profile checks remain internal. They are named functions returning `boolean` from a
string. The public validator first enforces the country profile's exact format; helpers generally
assume that precondition and do not independently reject every malformed string. Unsupported
runtime values can throw `TypeError` when required string operations are missing. A passing
result only means that the implemented checks pass, never that an identifier was issued.

`isSpanishNationalId`, `isCroatianNationalId`, `isPolishNationalId`, `isSlovenianNationalId` and
`isTurkishNationalId` additionally check their own complete formats. `jmbgNationalIdChecks`
expects a format-checked thirteen-digit value with a country-appropriate area. It shares the
possible-millennium date and MOD 11 calculation across the implemented JMBG profiles.

All other country helpers accept `(value: string): boolean`, except
`birthNumberChecks(value: string, overflowMonth: boolean = false): boolean`. Its second argument
enables the Czech post-2004 overflow-month rules; `czechNationalIdChecks` supplies it explicitly.
Individual JSDoc and the [country profiles](NATIONAL-IDS.md#implemented-profiles) specify the
required shape, exact separators removed, checks and limitations for every function.

**national-id-checks** — Standalone Spanish, Croatian, Polish, Slovenian and Turkish checks, and shared JMBG arithmetic.

Exports: `isSpanishNationalId`, `isCroatianNationalId`, `isTurkishNationalId`, `isPolishNationalId`, `isSlovenianNationalId`, `jmbgNationalIdChecks`.

[Source and individual JSDoc](../src/utilities/national-id-checks/national-id-checks.utility.ts).

**national-id-european-checks** — Century/date/control profiles, legacy exceptions, mixed personal/document schemes and explicitly sourced territorial variants.

Exports: `finnishNationalIdChecks`, `swedishNationalIdChecks`, `danishNationalIdChecks`, `balticNationalIdChecks`, `bulgarianNationalIdChecks`, `dutchNationalIdChecks`, `romanianNationalIdChecks`, `norwegianNationalIdChecks`, `belgianNationalIdChecks`, `portugueseNationalIdChecks`, `birthNumberChecks`, `czechNationalIdChecks`, `icelandicNationalIdChecks`, `latvianNationalIdChecks`, `luxembourgNationalIdChecks`, `hungarianNationalIdChecks`, `greekNationalIdChecks`, `dutchIdentityChecks`, `swissNationalIdChecks`, `caribbeanNetherlandsNationalIdChecks`, `portugueseCivilNumberChecks`.

[Source and individual JSDoc](../src/utilities/national-id-european-checks/national-id-european-checks.utility.ts).

**national-id-asian-checks** — Asian personal-number checksum/date profiles; FIN and bare Hong Kong numbers retain their documented format-only paths.

Exports: `indianNationalIdChecks`, `chineseNationalIdChecks`, `japaneseNationalIdChecks`, `taiwaneseNationalIdChecks`, `indonesianNationalIdChecks`, `malaysianNationalIdChecks`, `thaiNationalIdChecks`, `singaporeanNationalIdChecks`, `israeliNationalIdChecks`, `emiratesNationalIdChecks`, `kazakhstaniNationalIdChecks`, `uzbekistaniNationalIdChecks`, `hongKongNationalIdChecks`, `saudiNationalIdChecks`, `sriLankanNationalIdChecks`, `koreanNationalIdChecks`.

[Source and individual JSDoc](../src/utilities/national-id-asian-checks/national-id-asian-checks.utility.ts).

**national-id-american-checks** — CPF/CIN, RUN, CURP, cédula and their country-specific weighted controls.

Exports: `brazilianNationalIdChecks`, `chileanNationalIdChecks`, `mexicanNationalIdChecks`, `ecuadorianNationalIdChecks`, `uruguayanNationalIdChecks`.

[Source and individual JSDoc](../src/utilities/national-id-american-checks/national-id-american-checks.utility.ts).

**national-id-african-checks** — South African date/Luhn and Egyptian date decoding; allocation and unverified control rules remain outside the checks.

Exports: `southAfricanNationalIdChecks`, `egyptianNationalIdChecks`.

[Source and individual JSDoc](../src/utilities/national-id-african-checks/national-id-african-checks.utility.ts).

**national-id-date-checks** — Shared date layouts and selected date/year-only profiles. Short ambiguous years use a possible 2000–2099 date, with no clock lookup.

Exports: `shortYearFirstDateChecks`, `shortDayFirstDateChecks`, `fullYearFirstDateChecks`, `djiboutianNationalIdChecks`, `senegaleseNationalIdChecks`, `sintMaartenNationalIdChecks`, `saoTomeNationalIdChecks`.

[Source and individual JSDoc](../src/utilities/national-id-date-checks/national-id-date-checks.utility.ts).

The internal `NationalIdRule` type describes an identifier name, a reusable format expression,
an optional Boolean check, the `format`/`checksum`/`semantic` validation category, scope and
source URLs. `semantic` denotes encoded-field checks and may also include a checksum; consult
the exact profile. `NATIONAL_ID_COUNTRY_RULES` holds these definitions and is not a public
package export. Readonly TypeScript properties do not freeze the objects at runtime.

[Rule type](../src/types/national-id-rule.type.ts),
[registry](../src/enums/national-id-country-rules.enum.ts).

### verhoeffChecksum

`verhoeffChecksum(input: string): number` computes the decimal Verhoeff residue from right to
left using the dihedral product and position permutations. It performs no normalization.
It returns zero for a matching checksum, another residue for a mismatch, and `NaN` for empty
or non-ASCII-decimal input. It preserves leading zeros and does not convert the entire input
to a number. Runtime values without the required string operations may throw `TypeError`.

```ts
verhoeffChecksum('2363'); // 0
verhoeffChecksum('2364'); // 1
verhoeffChecksum(''); // NaN
```

This utility is internal and does not validate issuance, identity or country-specific formats.
[Source](../src/utilities/verhoeff/verhoeff.utility.ts).

### greekAfmChecksum

`greekAfmChecksum(value: string): boolean` checks the MOD 11, then MOD 10, AFM control using
descending powers-of-two weights over the first eight digits. The caller must supply nine
ASCII digits and independently handle format, prefixes and reserved zero. In particular,
`000000000` passes this mathematical helper, while `isValidGreekAfm` and the Personal Number
profile reject that placeholder. Missing required runtime string operations can throw `TypeError`.

```ts
greekAfmChecksum('094259216'); // true
greekAfmChecksum('094259217'); // false
greekAfmChecksum('000000000'); // true (caller checks reserved values)
```

The public AFM validator retains its existing input and output contract.
[Source](../src/utilities/greek-afm-checksum/greek-afm-checksum.utility.ts).

### Internal VAT strategy dispatch

`getVatValidationStrategy(country: VatCountry): VatValidationStrategy` returns
`{ status: 'verified', rule }` or `{ status: 'unverified' }`. It resolves IM to GB and MC to FR.
`VAT_COUNTRY_RULES` contains 71 selected national configurations; a configuration's
`format: RegExp` and `checksum: (input: string) => boolean` must both succeed.

`validateVatCountryIdentifier(country: VatCountry, identifier: string): boolean` applies that
internal strategy to its national portion. It rejects non-ASCII, lowercase and separators;
the ASCII ampersand is permitted for RFC. It returns `false` for unverified or malformed
schemes. It is not exported as a consumer country-argument API and does not add VAT prefixes.
Some selected national equivalents are different from VAT registration numbers; consult
the [scheme matrix](VAT.md) before interpreting a result.

The internal `weightedRule` and `checkDigitRule` factories build static configurations for
direct residues or mapped trailing control characters. Named country-specific callbacks
handle the GB, BY, MX, SG, SV and TW exceptions. Input format checking precedes those callbacks;
their JSDoc describes unchecked preconditions and examples.

[Strategy functions](../src/utilities/vat-country-rules/vat-country-rules.utility.ts),
[rule registry](../src/enums/vat-country-rules.enum.ts),
[rule and strategy types](../src/types/vat-country-rules.type.ts).

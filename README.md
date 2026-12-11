# @mother-ofall-demos/custom-validators

A lightweight library of reusable validation checks and checksum algorithms for JavaScript and
TypeScript applications.

## Installation

This private package is hosted in the `mother-ofall-demos` organization on GitHub Packages.
In the consuming project's `.npmrc`, route the organization scope to GitHub Packages:

```ini
@mother-ofall-demos:registry=https://npm.pkg.github.com
```

Authenticate with your GitHub username and a personal access token (classic) with `read:packages`
as the password. Your account must also have access to the package:

```sh
npm login --scope=@mother-ofall-demos --auth-type=legacy --registry=https://npm.pkg.github.com
npm install @mother-ofall-demos/custom-validators
```

Keep credentials in your user npm configuration, outside the repository. Public development
dependencies continue to use npm's public registry.

For installation in another repository's GitHub Actions workflow, grant that repository access
under the package's **Manage Actions access** settings. Configure `actions/setup-node` with
`registry-url: https://npm.pkg.github.com` and `scope: '@mother-ofall-demos'`, give the installing
job `packages: read` permission, and pass `${{ secrets.GITHUB_TOKEN }}` as `NODE_AUTH_TOKEN` to
`npm ci` or `npm install`.

## Usage

See the [API reference](docs/API.md) for all public validators, related exports, and internal
utilities, including parameters, return values, edge cases, and examples.

### `isInteger(value: unknown): boolean`

Checks whether a value is a finite, whole-number primitive without coercing it. Accepts any input
and returns a boolean. It does not narrow the input's type, because a rejected value can still
be a number, such as `3.14`.

```ts
import { isInteger } from '@mother-ofall-demos/custom-validators';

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
Use `isSafeInteger` when the safe-integer range is required.

### `isSafeInteger(value: unknown): boolean`

Checks whether a value is a number primitive representing an integer in the inclusive range
−9,007,199,254,740,991 to 9,007,199,254,740,991, following `Number.isSafeInteger` without coercion.
Both `0` and `-0` pass. Returns a plain boolean without narrowing the input's type.

```ts
import { isSafeInteger } from '@mother-ofall-demos/custom-validators';

isSafeInteger(42); // true
isSafeInteger(-0); // true
isSafeInteger(Number.MIN_SAFE_INTEGER); // true
isSafeInteger(Number.MAX_SAFE_INTEGER); // true
isSafeInteger(Number.MAX_SAFE_INTEGER + 1); // false
isSafeInteger(3.14); // false
isSafeInteger('42'); // false
isSafeInteger(42n); // false
```

NaN, infinities, boxed numbers, and other non-number inputs return `false`. The check uses
the represented value and cannot detect rounding that happened before the call.

### `isMultipleOf(value: number, multiple: number): boolean`

Checks exact decimal divisibility between finite numbers, including negative and fractional
divisors. Uses each number's shortest decimal spelling and integer arithmetic without tolerance.
Both `0` and `-0` are multiples of any finite nonzero divisor. A divisor of `0` or `-0`
always returns `false`, including when the value is zero.

```ts
import { isMultipleOf } from '@mother-ofall-demos/custom-validators';

isMultipleOf(6, -3); // true
isMultipleOf(0.3, 0.1); // true
isMultipleOf(0.1 + 0.2, 0.1); // false: the value is 0.30000000000000004
isMultipleOf(7, 3); // false
isMultipleOf(0, 3); // true
isMultipleOf(0, 0); // false
isMultipleOf(0, Infinity); // false
```

Non-number runtime inputs, NaN and infinities return `false` without coercion. Rounding
before the call cannot be recovered; unsafe integers also use their shortest decimal
spelling, which may differ from the exact stored binary integer. See the
[API reference](docs/API.md#ismultipleof) for the full decimal and precision policy.

### `hasValidDecimalPrecision(value: number, options: DecimalPrecisionOptions): boolean`

Checks that a finite number has at most `maxIntegerDigits` digits before the decimal point and
`maxFractionDigits` after it. Omitted limits are unlimited. Digits are counted from the
number's shortest decimal spelling, without scaling or tolerance, so binary floating-point
artifacts and scientific notation do not distort the count. The sign and leading zeros are not
counted: `0.5` has no integer digits.

```ts
import {
    hasValidDecimalPrecision,
    type DecimalPrecisionOptions,
} from '@mother-ofall-demos/custom-validators';

// Matches a SQL NUMERIC(5, 2) column: 5 - 2 integer digits and 2 fraction digits.
const amount: DecimalPrecisionOptions = { maxIntegerDigits: 3, maxFractionDigits: 2 };
hasValidDecimalPrecision(999.99, amount); // true
hasValidDecimalPrecision(1000, amount); // false
hasValidDecimalPrecision(0.001, amount); // false

hasValidDecimalPrecision(1.005, { maxFractionDigits: 3 }); // true: 1.005 * 1000 is not an integer
hasValidDecimalPrecision(1e-7, { maxFractionDigits: 6 }); // false: String(1e-7) is '1e-7'
hasValidDecimalPrecision(0.1 + 0.2, { maxFractionDigits: 2 }); // false: 0.30000000000000004
```

Limits must be non-negative safe integers or `Infinity`. Non-number values, NaN, infinities and
malformed options return `false` without coercion. Rounding before the call is not repaired.
See the [API reference](docs/API.md#hasvaliddecimalprecision) for the full counting policy.

### `isValidPercentage(value: number, options?: PercentOptions): boolean`

Checks a finite numeric percentage, defaulting to the inclusive range 0–100. Decimals are
accepted. Use `min`, `max`, `minInclusive`, and `maxInclusive` to configure the range and
whether each endpoint is included. Custom ranges may extend below 0 or above 100.

```ts
import { isValidPercentage, type PercentOptions } from '@mother-ofall-demos/custom-validators';

isValidPercentage(25.5); // true
isValidPercentage(100); // true
isValidPercentage(101); // false
isValidPercentage(0, { minInclusive: false }); // false
isValidPercentage(0.5, { max: 1 }); // true: no scaling is performed

const changeRange: PercentOptions = { min: -100, max: 200, maxInclusive: false };
isValidPercentage(-25, changeRange); // true
isValidPercentage(200, changeRange); // false
```

Strings (including `'50%'`), NaN, infinities, malformed options and reversed bounds return
`false` without coercion. Comparisons use represented JavaScript numbers without rounding
or tolerance. See the [API reference](docs/API.md#isValidPercentage) for the full contract.

### `isValidLuhn(input: string): boolean`

Checks a nonempty ASCII digit string, including its final check digit, using the shared decimal
Luhn utility. There is no fixed length or prefix requirement. Leading zeros are preserved;
a single zero and all-zero strings pass. No trimming, separator removal or Unicode conversion
is performed, and non-string runtime inputs return `false` without coercion.

```ts
import { isValidLuhn } from '@mother-ofall-demos/custom-validators';

isValidLuhn('79927398713'); // true
isValidLuhn('378282246310005'); // true: no fixed length
isValidLuhn('0'); // true: synthetic checksum example
isValidLuhn('79927398714'); // false: checksum
isValidLuhn('7992 7398 713'); // false: spaces are not removed
isValidLuhn('7992-7398-713'); // false: hyphens are not removed
isValidLuhn(''); // false
```

Passing checks mathematical consistency, without verifying issuance or usability. See the
[API reference](docs/API.md#isvalidluhn) for the full input contract.

### `isValidMod97(input: string): boolean`

Checks a nonempty ASCII digit string using the existing `mod97` utility. A remainder of **1**
passes, matching the library's IBAN and LEI checks. Zero and multiples of 97 return `false`.
Leading zeros and arbitrarily long digit strings are supported without whole-number conversion.

```ts
import { isValidMod97 } from '@mother-ofall-demos/custom-validators';

isValidMod97('98'); // true: remainder one
isValidMod97('00098'); // true: leading zeros
isValidMod97('370400440532013000131489'); // true: prepared decimal sequence
isValidMod97('97'); // false: remainder zero
isValidMod97('0'); // false
isValidMod97('1a'); // false: invalid character
isValidMod97(''); // false
```

Supply the complete decimal sequence in the order required by your scheme. The primitive does
not rearrange identifiers, convert letters, trim whitespace or remove separators. Non-string
runtime inputs return `false` without coercion. Passing checks only mathematical consistency;
see the [API reference](docs/API.md#isvalidmod97) for the full input contract.

### `isValidMod11(input: string): boolean`

Checks whether a nonempty ASCII decimal string is divisible by 11, using the existing
`decimalModulus` utility. A remainder of **0** passes, including a single zero and all-zero
strings. Leading zeros and arbitrarily long digit strings are supported without whole-number
conversion.

```ts
import { isValidMod11 } from '@mother-ofall-demos/custom-validators';

isValidMod11('11'); // true
isValidMod11('00022'); // true: leading zeros
isValidMod11('121'); // true
isValidMod11('0'); // true
isValidMod11('12'); // false: nonzero remainder
isValidMod11('22X'); // false: decimal digits only
isValidMod11(''); // false
```

This is unweighted whole-number divisibility. Weighted identifier checks, X check characters
and hybrid MOD 11,10 rules require their scheme-specific validators. There is no trimming,
separator removal, Unicode conversion or coercion; non-string runtime inputs return `false`.
See the [API reference](docs/API.md#isvalidmod11) for the full input contract.

### `isValidCreditCardNumber(cardNumber: string): boolean`

Checks whether a card number contains exactly 16 ASCII digits and satisfies the Luhn checksum.
All ASCII spaces (` `) and hyphens (`-`) are removed before checking, so grouped numbers are
accepted. Other characters, including tabs, newlines, and Unicode digits, return `false`.

```ts
import { isValidCreditCardNumber } from '@mother-ofall-demos/custom-validators';

isValidCreditCardNumber('4111111111111111'); // true
isValidCreditCardNumber('4111 1111 1111 1111'); // true
isValidCreditCardNumber('5555-5555-5555-4444'); // true
isValidCreditCardNumber('4111111111111112'); // false (incorrect checksum)
isValidCreditCardNumber('378282246310005'); // false (15 digits)
isValidCreditCardNumber('411111111111111a'); // false (contains a letter)
isValidCreditCardNumber(''); // false
```

The input must be a string. Card numbers with any digit count other than 16 return `false`, even
if they have a valid Luhn checksum. This validates format and checksum only; it does not confirm
that a card was issued or is usable. For example, `'0000000000000000'` passes the checksum.

### `detectCardBrand(cardNumber: string): CardBrand | undefined`

Identifies a payment card brand from its leading digits. It accepts a prefix or a full card
number and removes ASCII spaces and hyphens. The result is a lowercase brand identifier or
`undefined` when the input is malformed or lacks a complete supported prefix.

```ts
import { detectCardBrand } from '@mother-ofall-demos/custom-validators';

detectCardBrand('4111 1111 1111 1112'); // 'visa'
detectCardBrand('2221'); // 'mastercard'
detectCardBrand('622126'); // 'unionpay'
detectCardBrand('222'); // undefined (incomplete prefix)
```

The result is based on the prefix alone, regardless of account-number length or checksum.
See the supported brands and ranges in the [API reference](docs/API.md#detectcardbrand).

### `isValidCardExpiry(expiry: string | Date, referenceDate?: string | Date): boolean`

Checks that an expiry month is the reference month or later, including the entire expiry
month. Both arguments accept a valid `Date` or exact ASCII strings in `MM/YY`, `MM/YYYY`,
`YYYY-MM`, or `YYYY-MM-DD` format. Two-digit years mean 2000–2099. Invalid calendar dates,
whitespace, timestamp strings, and unsupported formats return `false`.

```ts
import { isValidCardExpiry } from '@mother-ofall-demos/custom-validators';

isValidCardExpiry('11/30', '2030-11-30'); // true: expiry month is inclusive
isValidCardExpiry('11/2030', '2030-12-01'); // false: expired
isValidCardExpiry('2030-12-01', '2030-11-01'); // true
isValidCardExpiry('2030-02-30', '2030-01-01'); // false: invalid calendar date
isValidCardExpiry('invalid', '2030-11-01'); // false
```

The reference defaults to the current date on each call. Supply it explicitly for reproducible
results. Date inputs and the default reference use the host's local calendar month; neither
input is mutated. Day.js supplies the current date and reads Date inputs. This does not check
whether a card was issued, remains active, or can be used for payment.

### `isValidIsoDate(value: string): boolean`

Checks exact `YYYY-MM-DD` dates and timestamps with seconds, optional fractional seconds,
and `Z` or a numeric `±HH:mm` offset. Gregorian calendar checks reject date rollover and
invalid leap days. Years `0000`–`9999` are supported; lowercase `t` and `z` are accepted.
Whitespace and non-string runtime inputs are rejected without normalization or coercion.

```ts
import { isValidIsoDate } from '@mother-ofall-demos/custom-validators';

isValidIsoDate('2024-02-29'); // true
isValidIsoDate('2024-02-29T12:30:45.123Z'); // true
isValidIsoDate('2024-02-29T12:30:45+05:30'); // true
isValidIsoDate('2023-02-29'); // false: invalid leap day
isValidIsoDate('2024-02-29T12:30:45'); // false: timezone required
isValidIsoDate('2024-02-29T24:00:00Z'); // false: hour out of range
isValidIsoDate(''); // false
```

This checks written fields without time-zone lookup or conversion to an instant. Other ISO
representations, minute-only timestamps, leap seconds and `24:00` are unsupported. See the
[API reference](docs/API.md#isvalidisodate) for the complete profile and offset ranges.

### `isValidDateRange(value: string | Date, options?: DateRangeOptions): boolean`

Checks whether a date falls within optional `min` and `max` bounds. Both endpoints are
included by default; set `minInclusive` or `maxInclusive` to `false` to exclude one. The value
and bounds accept a valid `Date` or an `isValidIsoDate` string. An omitted bound leaves that
side open.

```ts
import { isValidDateRange, type DateRangeOptions } from '@mother-ofall-demos/custom-validators';

isValidDateRange('2024-03-15', { min: '2024-03-01', max: '2024-03-31' }); // true
isValidDateRange('2024-03-01', { min: '2024-03-01' }); // true: inclusive by default
isValidDateRange('2024-03-01', { min: '2024-03-01', minInclusive: false }); // false
isValidDateRange(new Date(Date.UTC(2024, 2, 15)), { max: '2024-03-31' }); // true
isValidDateRange('2024-03-15', { min: '2024-03-31', max: '2024-03-01' }); // false: reversed

const march: DateRangeOptions = { min: '2024-03-01', max: '2024-04-01', maxInclusive: false };
isValidDateRange('2024-03-31T23:59:59.999Z', march); // true
isValidDateRange('2024-04-01', march); // false: exclusive maximum
```

A date-only string means midnight UTC at the start of that day, so use the next day as an
exclusive maximum to include every timestamp on a final day. Timestamps are compared as exact
instants after applying their offsets, without rounding fractional seconds. Invalid dates,
malformed bounds or flags, and non-string, non-Date runtime inputs return `false` without
coercion. See the [API reference](docs/API.md#isvaliddaterange) for the full contract.

### `isValidUnixTimestamp(timestamp: number, unit?: UnixTimestampUnit): boolean`

Checks a whole Unix timestamp in `'seconds'` (the default) or `'milliseconds'`. The integer
must lie within the range a JavaScript `Date` can represent: ±8.64e12 seconds or ±8.64e15
milliseconds, inclusive. Negative timestamps before 1970 are accepted.

```ts
import { isValidUnixTimestamp } from '@mother-ofall-demos/custom-validators';

isValidUnixTimestamp(1709251200); // true: seconds
isValidUnixTimestamp(Date.now(), 'milliseconds'); // true
isValidUnixTimestamp(-86400); // true: 1969-12-31
isValidUnixTimestamp(8.64e15, 'milliseconds'); // true: latest Date-representable instant
isValidUnixTimestamp(8.64e15, 'seconds'); // false: out of range
isValidUnixTimestamp(1709251200.5); // false: integer required
```

Fractions, NaN, infinities, numeric strings, bigints and other non-number runtime inputs return
`false` without coercion, as do unsupported units such as `'ms'`. The range cannot detect a
millisecond value mistakenly read as seconds; combine it with `isValidDateRange` for a
plausibility window. See the [API reference](docs/API.md#isvalidunixtimestamp) for details.

### `isValidIbanCountryCode(countryCode: string): boolean`

Looks up a two-letter uppercase ASCII IBAN country code in `IBAN_CODE_LENGTHS`. Matching is
case-sensitive; whitespace and separators are not removed.

```ts
import { isValidIbanCountryCode } from '@mother-ofall-demos/custom-validators';

isValidIbanCountryCode('DE'); // true
isValidIbanCountryCode('GB'); // true
isValidIbanCountryCode('de'); // false
isValidIbanCountryCode(' DE '); // false
isValidIbanCountryCode('ZZ'); // false
isValidIbanCountryCode(''); // false
```

The lookup uses `in`, so inherited property names such as `'toString'` also return `true`;
the caller must supply the two-letter code format. This does not check a complete IBAN's
length, checksum, or account existence. Use `isValidIban` to validate a complete IBAN.

### `isValidBic(bic: string): boolean`

Checks an 8- or 11-character Business Identifier Code. Bank, location, and optional branch
components accept uppercase ASCII letters and digits. The country code must be supported
by `IBAN_CODE_LENGTHS`. Lowercase letters, whitespace, and separators are not normalized.

```ts
import { isValidBic } from '@mother-ofall-demos/custom-validators';

isValidBic('ABCDDE12'); // true (synthetic 8-character code)
isValidBic('ABCDDE12XYZ'); // true (optional branch code)
isValidBic('1234DE12'); // true (digits are accepted in the bank code)
isValidBic('abcdde12'); // false
isValidBic('ABCDUS12'); // false (country code is not in the IBAN mapping)
isValidBic('ABCD DE12'); // false (spaces are not removed)
isValidBic('ABCDDE12X'); // false (length must be 8 or 11)
isValidBic(''); // false
```

This checks the implemented format rules only; it does not confirm BIC registration or that
an institution exists or is available. Inputs must be strings; other types may throw.

### `isValidVat(vat: string): boolean`

Checks a recognized country-prefixed VAT number's national structure and checksum, offline.
Input is strict: uppercase ASCII letters and digits only, with no trimming or separator removal.

```ts
import { isValidVat } from '@mother-ofall-demos/custom-validators';

isValidVat('DE136695976'); // true
isValidVat('EL094259216'); // true (Greece)
isValidVat('FR40303265045'); // true
isValidVat('XI980780684'); // true (Northern Ireland scheme)
isValidVat('NO995525828MVA'); // true (suffix required)
isValidVat('CHE107787577IVA'); // true (suffix required)
isValidVat('DE123456789'); // false (checksum)
isValidVat('DE 136695976'); // false (no normalization)
isValidVat('136695976'); // false (no country inference)
isValidVat('BR12ABC34501DE35'); // false (BR is not a recognized prefix)
```

The recognized prefixes cover 30 jurisdictions, including `EL`, `XI`, and `CHE`.
Unknown prefixes, unverified schemes, and variants without a reliable checksum return `false`.
This does not confirm registration, activity, issuance, or eligibility for cross-border trade.
The worldwide `VAT_COUNTRIES` inventory is broader than public validation support.
See the [VAT support matrix and algorithm references](docs/VAT.md) for supported variants,
conservative exclusions, and the additional national schemes tested internally.

### `isValidGreekAfm(afm: string): boolean`

Checks a Greek AFM's nine ASCII digits and checksum. Accepts an optional `EL` or `GR` prefix
in any letter case. Whitespace, separators, unknown prefixes and all-zero AFMs are rejected.

```ts
import { isValidGreekAfm } from '@mother-ofall-demos/custom-validators';

isValidGreekAfm('094259216'); // true
isValidGreekAfm('EL094259216'); // true
isValidGreekAfm('gr094259216'); // true
isValidGreekAfm('094259217'); // false (checksum)
isValidGreekAfm('000000000'); // false
```

This checks mathematical validity, not taxpayer registration, activity, or VAT eligibility.
See the [API reference](docs/API.md#isvalidgreekafm) for the full contract.

### `isValidUsSsn(ssn: string): boolean`

Trims surrounding JavaScript whitespace, then checks the hyphenated `XXX-XX-XXXX` format and
implemented group restrictions. Leading zeros are preserved. Internal whitespace, alternative
separators, non-ASCII digits, zero-valued groups, and all-identical digits are rejected.

```ts
import { isValidUsSsn } from '@mother-ofall-demos/custom-validators';

isValidUsSsn('001-01-0001'); // true: synthetic format example
isValidUsSsn('\t 001-01-0001 \n'); // true: surrounding whitespace is trimmed
isValidUsSsn('001- 01-0001'); // false: internal whitespace remains
isValidUsSsn('666-01-0001'); // false: excluded first group
isValidUsSsn('111-11-1111'); // false: all nine digits are identical
```

The original input is unchanged. This does not verify issuance or identity; non-string runtime
inputs without `trim()` throw `TypeError`. See the [API reference](docs/API.md#isvalidusssn)
for the full group restrictions and whitespace behavior.

### `isValidNationalId(value: string, countryCode: string): boolean`

Checks documented national identifiers offline across 182 country and territory entries.
Profiles cover personal numbers and identity-card serials, with format, checksum and encoded-field
checks where verified. All entries remain partial; 67 ISO entries have no verified profile.
Supply an exact uppercase ISO alpha-2 code and the format documented for that profile.
There is no global trimming, case folding or punctuation removal. Native letters and positional
separators are accepted only where explicitly listed. These checks use only built-ins and internal
utilities.

```ts
import { isValidNationalId, getNationalIdCoverage } from '@mother-ofall-demos/custom-validators';

isValidNationalId('12345678Z', 'ES'); // true
isValidNationalId('12345678A', 'ES'); // false
getNationalIdCoverage('ES'); // 'partial'
getNationalIdCoverage('US'); // 'unsupported'
```

A successful result does not prove issuance, ownership, or identity. See the
[national ID coverage matrix](docs/NATIONAL-IDS.md) for supported profiles, limitations, and
sources, and the [API reference](docs/API.md#national-id-validation) for the full contract.

### `isValidDriverLicenseNumber(value: string, jurisdictionCode: string): boolean`

Checks sourced licence-number profiles for 99 national and regional jurisdictions, including
all US states plus DC, all Canadian provinces/territories and all Australian states/territories.
Supply an exact uppercase jurisdiction code. `US`, `CA` and `AU` alone require a more specific
code; `GB` selects DVLA numbers and `GB-NIR` selects Northern Ireland's DVA numbers.
There is no trimming, case conversion, country inference or generic fallback.

```ts
import {
    isValidDriverLicenseNumber,
    type DriverLicenseJurisdiction,
} from '@mother-ofall-demos/custom-validators';

const jurisdiction: DriverLicenseJurisdiction = 'US-CA';
isValidDriverLicenseNumber('A1234567', jurisdiction); // true (synthetic)
isValidDriverLicenseNumber('12345678', 'US-CA'); // false
isValidDriverLicenseNumber('12345678', 'US-TX'); // true (synthetic)
isValidDriverLicenseNumber('MORGA657054SM9IJ', 'GB'); // true (DVLA specimen)
isValidDriverLicenseNumber('12345678', 'US'); // false (state required)
```

The checks are synchronous and offline, using built-ins and internal utilities. Most profiles
validate format only; selected profiles also check fields or a checksum. Passing does not prove
issuance, identity, expiry, revocation or entitlement to drive. See the
[jurisdiction formats and sources](docs/DRIVER-LICENSES.md) and
[API reference](docs/API.md#isvaliddriverlicensenumber) for exact representations and limitations.

### `isValidPassportNumber(passportNumber: string, countryCode: string): boolean`

Checks passport-number formats for all 249 ISO country/territory codes plus `XK`. Supply the
two-letter issuing-country code. Both inputs are trimmed and ASCII letters are case-insensitive;
internal whitespace, punctuation, Unicode lookalikes, and MRZ fillers are rejected.

There are 16 documented national profiles. The other 234 codes use the requested broad
fallback: any nonempty ASCII-alphanumeric string passes, with no assumed national length or
prefix rule. A fallback match is not national-format verification. Profiles also have source
and document-generation limits; see the [worldwide coverage matrix](docs/PASSPORTS.md).

```ts
import { isValidPassportNumber } from '@mother-ofall-demos/custom-validators';

// Synthetic format examples; this does not verify issuance or identity.
isValidPassportNumber('A12345678', 'US'); // true
isValidPassportNumber(' ab123456 ', ' ca '); // true: older Canadian format
isValidPassportNumber('A123456BC', 'CA'); // true: newer Canadian format
isValidPassportNumber('AB1234567', 'GR'); // true
isValidPassportNumber('123', 'US'); // false: national profile mismatch
isValidPassportNumber('A', 'AF'); // true: broad fallback only
isValidPassportNumber('AB 123456', 'BR'); // false: internal whitespace
isValidPassportNumber('A12345678', 'ZZ'); // false: unknown code
```

The validator does not check expiry, revocation, checksums, or government records. Pass the
number itself, without an MRZ check digit. `PASSPORT_COUNTRIES`, `PassportCountry`,
`PASSPORT_NUMBER_FORMATS`, and `PassportNumberFormat` expose the inventory and profile metadata.
See the [API reference](docs/API.md#isvalidpassportnumber) for the full contract.

### `isValidIsin(isin: string): boolean`

Checks a 12-character ISIN containing two uppercase ASCII prefix letters, nine uppercase
ASCII letters or digits, and a numeric check digit. Letters are expanded to A=10 through
Z=35 before applying decimal Luhn. Whitespace, separators and lowercase are not normalized.

```ts
import { isValidIsin } from '@mother-ofall-demos/custom-validators';

isValidIsin('US0378331005'); // true
isValidIsin('GB00BYXJL758'); // true
isValidIsin('US0378331006'); // false (checksum)
isValidIsin('us0378331005'); // false (lowercase)
isValidIsin(''); // false
```

This checks the implemented structure and checksum, not prefix registration, domestic
identifier checksums, or security issuance. See the [API reference](docs/API.md#isvalidisin).

### `isValidCusip(cusip: string): boolean`

Checks nine characters: eight uppercase ASCII letters or digits followed by a numeric check
digit. Uses the CUSIP positional checksum, preserving leading zeros. Whitespace, separators,
lowercase, Unicode, and special payload characters (`*`, `@`, `#`) are rejected.

```ts
import { isValidCusip } from '@mother-ofall-demos/custom-validators';

isValidCusip('037833100'); // true
isValidCusip('17275R102'); // true
isValidCusip('037833101'); // false (checksum)
isValidCusip('03783310 '); // false (whitespace)
isValidCusip(''); // false
```

This checks the implemented format and checksum, not security issuance or issuer/issue
assignment. For example, `000000000` passes the checksum. See the
[API reference](docs/API.md#isvalidcusip) for the full contract and limitations.

### `isValidIssn(issn: string): boolean`

Checks the exact hyphenated ISSN format: seven ASCII digits and a final digit or uppercase
`X`, with an ASCII hyphen after the first four digits. Uses the modulo-11 checksum with
payload weights 8 through 2 and a complementary check value. Leading zeros are preserved;
whitespace, prefixes, compact input and lowercase `x` are not normalized.

```ts
import { isValidIssn } from '@mother-ofall-demos/custom-validators';

isValidIssn('0317-8471'); // true
isValidIssn('0268-540X'); // true: X check character
isValidIssn('2049-3630'); // true: zero check digit
isValidIssn('0317-847X'); // false: checksum
isValidIssn('0268-5401'); // false: checksum
isValidIssn('03178471'); // false: hyphen required
isValidIssn(''); // false
```

This checks format and checksum without checking assignment, registration or publication
existence; `0000-0000` passes. See the [API reference](docs/API.md#isvalidissn) for the full
contract, including runtime conversion and exception behavior.

### `isValidEan8(ean: string): boolean`

Checks exactly eight ASCII digits, including the final GS1 modulo-10 check digit. Payload
weights alternate 3 and 1 from the left. Leading zeros are preserved; whitespace, separators,
Unicode digits and non-string runtime inputs are rejected without normalization or coercion.

```ts
import { isValidEan8 } from '@mother-ofall-demos/custom-validators';

isValidEan8('96385074'); // true
isValidEan8('00000017'); // true: leading zeros
isValidEan8('96385075'); // false: checksum
isValidEan8('12345678'); // false: incorrect checksum weights
isValidEan8('9638-5074'); // false: separators are not removed
isValidEan8(''); // false
```

This checks format and checksum only. GS1 prefix allocation, registration and product existence
are not checked; `00000000` passes. See the [API reference](docs/API.md#isvalidean8).

### `isValidIPv6(ip: string): boolean`

Accepts full and compressed hexadecimal addresses in either case, mixed IPv4/IPv6 notation,
and optional literal `%zone` suffixes. Embedded IPv4 octets require decimal values from 0 to
255 without leading zeros. Whitespace is not trimmed; unsupported runtime types return `false`.

```ts
import { isValidIPv6 } from '@mother-ofall-demos/custom-validators';

isValidIPv6('2001:db8::1'); // true
isValidIPv6('::1'); // true
isValidIPv6('::ffff:192.0.2.1'); // true
isValidIPv6('fe80::1%eth0'); // true
isValidIPv6('2001::db8::1'); // false: repeated compression
isValidIPv6('::ffff:192.0.02.1'); // false: leading zero in an IPv4 octet
isValidIPv6('[::1]'); // false: bracketed literal
isValidIPv6('2001:db8::/32'); // false: CIDR prefix
```

This checks address syntax, without validating assignment, reachability, or local interfaces.
Zone identifiers use ASCII letters, digits, underscores, periods, colons, tildes, or hyphens.
See the [API reference](docs/API.md#isvalidipv6) for the complete input contract.

### `isValidPrivateIp(ip: string): boolean`

Checks membership in the IPv4 private-use ranges `10.0.0.0/8`, `172.16.0.0/12` and
`192.168.0.0/16` from [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918.html#section-3),
and the IPv6 unique-local range `fc00::/7` from
[RFC 4193](https://www.rfc-editor.org/rfc/rfc4193.html#section-3.1).
IPv4-mapped IPv6 addresses follow the embedded IPv4 address.

```ts
import { isValidPrivateIp } from '@mother-ofall-demos/custom-validators';

isValidPrivateIp('192.168.1.1'); // true
isValidPrivateIp('fd12:3456:789a::1'); // true
isValidPrivateIp('::ffff:192.168.1.1'); // true
isValidPrivateIp('172.32.0.1'); // false: outside the private ranges
isValidPrivateIp('127.0.0.1'); // false: loopback
isValidPrivateIp('fe80::1'); // false: link-local
isValidPrivateIp('192.168.01.1'); // false: leading-zero IPv4 octet
```

Accepts bare IPv4 or IPv6 addresses, without trimming, Unicode conversion, brackets, ports,
CIDR suffixes or zone identifiers. IPv4 octets require ASCII decimal 0–255 without leading
zeros. IPv6 supports full, compressed and mixed notation in either hexadecimal case.
Non-string runtime inputs return `false`. Both `fc00::/8` and `fd00::/8` match by range;
ULA allocation and Global ID generation are not checked. Loopback, link-local, shared CGNAT
and other special-purpose ranges outside these blocks return `false`. A rejected address
is not necessarily public or reachable. See the
[API reference](docs/API.md#isvalidprivateip) for the full contract and limitations.

### `isValidPublicIp(ip: string): boolean`

Checks a bare IPv4 or IPv6 address against a bundled public-unicast policy. IPv4 excludes
IANA special-purpose blocks, multicast and reserved space. IPv6 requires an IANA allocation
to a regional registry and excludes special-purpose subranges. Special-purpose blocks are
excluded even if IANA marks them globally reachable. The snapshot was reviewed on 2026-11-29;
registry changes require a library update.

```ts
import { isValidPublicIp } from '@mother-ofall-demos/custom-validators';

isValidPublicIp('8.8.8.8'); // true
isValidPublicIp('2606:4700:4700::1111'); // true
isValidPublicIp('::ffff:8.8.8.8'); // true: represented public IPv4
isValidPublicIp('10.0.0.1'); // false: private
isValidPublicIp('127.0.0.1'); // false: loopback
isValidPublicIp('100.64.0.1'); // false: shared CGNAT
isValidPublicIp('192.0.2.1'); // false: documentation
isValidPublicIp('2001:db8::1'); // false: documentation
isValidPublicIp('192.0.0.9'); // false: special-purpose anycast
```

IPv4-mapped IPv6 follows its embedded IPv4 value, matching `isValidPrivateIp`.
IPv4 octets require ASCII decimal 0–255 without leading zeros; IPv6 supports full,
compressed and mixed notation in either hexadecimal case. There is no trimming,
Unicode conversion, coercion, or support for brackets, ports, URLs, CIDR suffixes or zones.
Non-string runtime inputs return `false`. Passing checks the bundled prefix policy;
individual assignment, current routing, reachability and access safety are not established.
See the [API reference](docs/API.md#isvalidpublicip) for the complete ranges and sources.

### `isValidMacAddress(address: string): boolean`

Checks a 48-bit MAC address in four notations. ASCII hexadecimal letters can be uppercase,
lowercase, or mixed. Whitespace and mixed separators are rejected.

```ts
import { isValidMacAddress } from '@mother-ofall-demos/custom-validators';

isValidMacAddress('02:1A:2B:3C:4D:5E'); // true
isValidMacAddress('02-1a-2b-3c-4d-5e'); // true
isValidMacAddress('021a.2b3c.4d5e'); // true
isValidMacAddress('021a2b3c4d5e'); // true
isValidMacAddress('02:1a-2b:3c:4d:5e'); // false
```

See the [API reference](docs/API.md#isvalidmacaddress) for the complete input contract.

### `isValidDomainName(domain: string): boolean`

Checks an ASCII domain name with at least two labels against the bundled top-level extension
list. Labels contain 1–63 letters, digits, or hyphens, without leading or trailing hyphens;
the full name is limited to 253 characters. Matching is case-insensitive. Whitespace and
trailing root dots are rejected, and Unicode names are not converted to ASCII.

```ts
import { isValidDomainName } from '@mother-ofall-demos/custom-validators';

isValidDomainName('example.com'); // true
isValidDomainName('WWW.Example.COM'); // true
isValidDomainName('example.xn--p1ai'); // true: listed ASCII internationalized extension
isValidDomainName('example.invalid'); // false: unlisted extension
isValidDomainName('example.com.'); // false: trailing root dot
isValidDomainName('bücher.de'); // false: Unicode is not converted
```

This checks format and the bundled extension list, without verifying IDNA encoding,
registration, availability, or DNS resolution. `DOMAIN_NAMES_EXTENSIONS` and its element
type `DomainNamesExtensions` are also exported. See the
[API reference](docs/API.md#isvaliddomainname) for the complete contract and limitations.

### `isValidUrl(url: string): boolean`

Checks an absolute HTTP/HTTPS URL with an explicit `://`, using the built-in URL parser and
hostname checks. Supports Unicode domains, localhost, IPv4, bracketed IPv6, credentials,
ports, paths, queries and fragments. Domain labels are limited to 63 ASCII characters after
IDNA conversion; no TLD allowlist or network lookup is used.

```ts
import { isValidUrl } from '@mother-ofall-demos/custom-validators';

isValidUrl('https://example.com/path?q=hello%20world#section'); // true
isValidUrl('http://localhost:3000'); // true
isValidUrl('https://[2001:db8::1]:8443/'); // true
isValidUrl('https://bücher.de/'); // true
isValidUrl('example.com'); // false: explicit HTTP(S) scheme required
isValidUrl('https://example.com/%zz'); // false: malformed percent escape
isValidUrl('https://example.com:65536'); // false: port out of range
```

Whitespace, controls, backslashes and malformed escapes are rejected without trimming.
Relative URLs and other schemes return `false`; non-string runtime inputs also return `false`.
Remaining URL interpretation follows the built-in parser, including legacy IPv4 spellings and
IDNA mapping. Passing checks syntax only. See the [API reference](docs/API.md#isvalidurl) for
the full character rules, hostname limits, accepted normalization and limitations.

### `isValidCorsOrigin(origin: string): boolean`

Checks a single HTTP or HTTPS origin in `scheme://host[:port]` form. It accepts domains,
localhost, IPv4 and bracketed IPv6. Paths (including a trailing slash), queries, fragments,
credentials, wildcard patterns and `null` are rejected.

```ts
import { isValidCorsOrigin } from '@mother-ofall-demos/custom-validators';

isValidCorsOrigin('https://example.com'); // true
isValidCorsOrigin('http://localhost:3000'); // true
isValidCorsOrigin('https://[2001:db8::1]:8443'); // true
isValidCorsOrigin('https://example.com/'); // false
isValidCorsOrigin('https://example.com:'); // false
```

Passing checks syntax only. See the [API reference](docs/API.md#isvalidcorsorigin) for
the host and port rules.

### `hasConfusableCharacters(value: string): boolean`

Detects non-ASCII lookalikes of printable ASCII using a bundled Unicode 17.0.0 inventory
plus fullwidth ASCII forms. Empty strings, ASCII-only text and non-string inputs return `false`.

```ts
import { hasConfusableCharacters } from '@mother-ofall-demos/custom-validators';

hasConfusableCharacters('p\u0430ypal'); // true: Cyrillic a
hasConfusableCharacters('\uff21dmin'); // true: fullwidth A
hasConfusableCharacters('paypal'); // false
hasConfusableCharacters('café'); // false
```

This offline heuristic can flag legitimate text. It checks original code points without
normalization or decoding; it does not detect every lookalike, invisible character or spoof.
See the [API reference](docs/API.md#hasconfusablecharacters) for the exact policy and sources.

### `isUnicodeNormalized(value: string, form?: UnicodeNormalizationForm): boolean`

Checks whether a string is already normalized as NFC (default), NFD, NFKC or NFKD.
Empty strings pass; unsupported runtime inputs or forms return `false` without coercion.

```ts
import { isUnicodeNormalized } from '@mother-ofall-demos/custom-validators';

isUnicodeNormalized('\u00e9'); // true: NFC
isUnicodeNormalized('e\u0301'); // false
isUnicodeNormalized('e\u0301', 'NFD'); // true
isUnicodeNormalized('\ufb00', 'NFKC'); // false: ligature maps to ff
```

Uses the runtime's Unicode data, with no trimming or case folding. This does not check
well-formed Unicode or confusables. See the [API reference](docs/API.md#isunicodenormalized).

### `isValidSlug(slug: string): boolean`

Checks that a nonempty string contains only ASCII letters in either case, ASCII digits and
hyphen-minus (`-`). Hyphen placement and letter case are not checked, and there is no length limit.

```ts
import { isValidSlug } from '@mother-ofall-demos/custom-validators';

isValidSlug('hello-world'); // true
isValidSlug('Hello-World-2024'); // true: uppercase is allowed
isValidSlug('-leading--and-trailing-'); // true: hyphen placement is not checked
isValidSlug('hello_world'); // false: underscore
isValidSlug('hello world'); // false: space
isValidSlug('café'); // false: non-ASCII letter
isValidSlug(''); // false
```

Whitespace is not trimmed, and Unicode, percent-encoded text and non-string runtime inputs return
`false` without normalization or coercion. This checks the character set only, not uniqueness or
route existence. See the [API reference](docs/API.md#isvalidslug) for details.

### `isValidPort(port: number, type?: 'well_known' | 'registered' | 'dynamic' | 'all'): boolean`

Checks an integer port against an inclusive range: `all` (0–65535, the default),
`well_known` (0–1023), `registered` (1024–49151), or `dynamic` (49152–65535).
Fractions and non-number port values are rejected without coercion for these selectors.

```ts
import { isValidPort } from '@mother-ofall-demos/custom-validators';

isValidPort(443); // true
isValidPort(0); // true: zero is included
isValidPort(65536); // false
isValidPort(80.5); // false: integer required
isValidPort(443, 'well_known'); // true
isValidPort(49152, 'dynamic'); // true
isValidPort(80, 'dynamic'); // false
```

This checks numeric range membership, without verifying registration or service availability.
Use an exact supported selector; invalid runtime selectors may throw. See the
[API reference](docs/API.md#isvalidport) for boundaries, exceptions, and limitations.

### `isValidSemver(version: string): boolean`

Checks [SemVer 2.0.0](https://semver.org/spec/v2.0.0.html) syntax, including optional prerelease
and build metadata. Numeric core and prerelease identifiers reject leading zeros; build
identifiers allow them. Inputs are preserved, with no trimming, coercion or length cap.

```ts
import { isValidSemver } from '@mother-ofall-demos/custom-validators';

isValidSemver('1.2.3'); // true
isValidSemver('1.2.3-rc.1+build.42'); // true
isValidSemver('1.2.3+001'); // true
isValidSemver('01.2.3'); // false
isValidSemver('1.2.3-alpha.01'); // false
isValidSemver('v1.2.3'); // false
```

Non-string runtime inputs return `false`. Passing checks syntax, without comparing versions
or verifying releases. See the [API reference](docs/API.md#isvalidsemver) for the full contract.

### `isValidCronExpression(expression: string): boolean`

Checks five-field crontab syntax in minute, hour, day-of-month, month, and weekday order.
It accepts wildcards, lists, ascending ranges, steps on wildcards and ranges, and three-letter
English month and weekday names in either case.

```ts
import { isValidCronExpression } from '@mother-ofall-demos/custom-validators';

isValidCronExpression('*/15 * * * *'); // true
isValidCronExpression('0 9 * JAN-MAR MON-FRI'); // true
isValidCronExpression('0 24 * * *'); // false (hour is out of range)
isValidCronExpression('@daily'); // false (macro)
```

Non-string runtime inputs return `false`. The check covers syntax and individual field
bounds. See the [API reference](docs/API.md#isvalidcronexpression) for the supported grammar.

### `isValidJson(value: string): boolean`

Checks whether a string is one complete, syntactically valid JSON text, following RFC 8259
through the platform's `JSON.parse`. Any top-level value is accepted, including strings,
numbers and `null`. JSON5 and JSONC extensions such as comments, trailing commas, single quotes
and unquoted keys are rejected.

```ts
import { isValidJson } from '@mother-ofall-demos/custom-validators';

isValidJson('{"name": "Alice", "tags": ["admin"]}'); // true
isValidJson('"text"'); // true: any top-level value
isValidJson('{name: "Alice"}'); // false: unquoted key
isValidJson('[1, 2,]'); // false: trailing comma
isValidJson('NaN'); // false
isValidJson(''); // false
```

Only space, tab, line feed and carriage return may surround the value; a byte order mark fails.
Non-string runtime inputs return `false` instead of being converted to text. The input is parsed
in full without a size limit, so bound untrusted input first. See the
[API reference](docs/API.md#isvalidjson) for the full grammar.

### `isValidBase64(value: string): boolean`

Checks whether a string is padded base64 text in the standard RFC 4648 alphabet: ASCII letters,
digits, `+` and `/` in 4-character quanta, with `=` or `==` padding only at the end. The empty
string passes because it encodes zero bytes.

```ts
import { isValidBase64 } from '@mother-ofall-demos/custom-validators';

isValidBase64('Zm9vYmFy'); // true
isValidBase64('Zm9vYg=='); // true
isValidBase64('Zm9vYg'); // false: padding is required
isValidBase64('Zm9v-_8='); // false: URL-safe alphabet
isValidBase64('Zm9v\nYmFy'); // false: line break
```

Whitespace, line breaks, `data:` URL prefixes and non-string runtime inputs return `false`
without trimming or coercion. Ordinary words such as `test` are also valid base64, and the value
is not decoded. See the [API reference](docs/API.md#isvalidbase64) for the full contract.

### `isValidJwt(value: string): boolean`

Checks a three-part compact JWT with a UTF-8 JSON header and claims object, a declared `alg`,
and a signature segment. Each segment uses unpadded base64url. An unsecured JWT with
`alg: 'none'` has an empty signature segment and ends in a period.

```ts
import { isValidJwt } from '@mother-ofall-demos/custom-validators';

isValidJwt('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.AA'); // true (format only)
isValidJwt('eyJhbGciOiJub25lIn0.e30.'); // true (unsecured JWT)
isValidJwt('eyJhbGciOiJIUzI1NiJ9.e30.'); // false (missing signature)
```

A passing result establishes format only. Signature verification, claim validation and
authentication are outside the check. See the [API reference](docs/API.md#isvalidjwt).

### `isValidHex(value: string, options?: HexOptions): boolean`

Checks a nonempty string of ASCII hexadecimal digits (`0`–`9`, `a`–`f`, `A`–`F`). By default,
the string must be bare and has no maximum length. Set `prefix` to `'optional'` or `'required'`
to accept a leading `0x` or `0X`. The inclusive `minLength` and `maxLength` bounds count only
digits, including leading zeros.

```ts
import { isValidHex } from '@mother-ofall-demos/custom-validators';

isValidHex('00aF'); // true
isValidHex('0xAf'); // false (prefix forbidden by default)
isValidHex('0XAf', { prefix: 'optional' }); // true
isValidHex('0xAf', { prefix: 'required', minLength: 2, maxLength: 2 }); // true
isValidHex('Af', { prefix: 'required' }); // false (prefix missing)
isValidHex('a f'); // false (whitespace)
```

See the [API reference](docs/API.md#isvalidhex) for all option defaults and accepted syntax.

### `isDisposableEmail(email: string): boolean`

Checks a bare email address against a bundled snapshot of the community-maintained
disposable email domains blocklist. Domain matching ignores ASCII case and includes
subdomains of listed domains. The lookup works offline.

```ts
import { isDisposableEmail } from '@mother-ofall-demos/custom-validators';

isDisposableEmail('user@mailinator.com'); // true
isDisposableEmail('user+test@sub.MAILINATOR.COM'); // true
isDisposableEmail('user@example.com'); // false
```

A `false` result means the address had no match or its format was unsupported. The
[API reference](docs/API.md#isdisposableemail) describes the supported format and dataset revision.

### `isValidUsername(username: string, options?: UsernameOptions): boolean`

Checks a username's length and characters. ASCII letters and digits are always permitted;
`allowedSymbols` lists the only other characters allowed, chosen from the 32 printable ASCII
punctuation characters. By default it requires 3–32 characters with underscore as the only
symbol. Symbol placement is not checked.

```ts
import { isValidUsername, type UsernameOptions } from '@mother-ofall-demos/custom-validators';

isValidUsername('alice_99'); // true
isValidUsername('al'); // false: fewer than 3 characters
isValidUsername('alice.smith'); // false: period is not permitted by default
isValidUsername('ålice'); // false: non-ASCII letter

const options: UsernameOptions = { minLength: 2, maxLength: 20, allowedSymbols: '._-' };
isValidUsername('alice.smith', options); // true
isValidUsername('alice+smith', options); // false: plus sign is not permitted
```

`allowedSymbols` replaces the default rather than extending it, and `maxLength: Infinity`
removes the upper limit. Non-ASCII characters, spaces, malformed options and non-string runtime
inputs return `false` without coercion. Inputs are not trimmed or case-folded, and reserved
names and uniqueness are not checked. See the [API reference](docs/API.md#isvalidusername) for
the full contract.

### `meetsPasswordPolicy(password: string, policy?: PasswordPolicy): boolean`

Checks a password against configurable length and pattern requirements. By default it requires
8–64 Unicode code points and nothing else, following
[NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver). Optional
`minLowercase`, `minUppercase`, `minDigits` and `minSymbols` count ASCII characters, and every
`RegExp` in `patterns` must match.

```ts
import { meetsPasswordPolicy, type PasswordPolicy } from '@mother-ofall-demos/custom-validators';

meetsPasswordPolicy('correct horse battery staple'); // true
meetsPasswordPolicy('short'); // false: fewer than 8 code points
meetsPasswordPolicy('long passphrase', { minLength: 15 }); // true
meetsPasswordPolicy('a'.repeat(100), { maxLength: Infinity }); // true
meetsPasswordPolicy('pass word', { patterns: [/^\S*$/] }); // false: whitespace

const policy: PasswordPolicy = { minLength: 12, minUppercase: 1, minDigits: 1, minSymbols: 1 };
meetsPasswordPolicy('Tr0ub4dor&3x', policy); // true
meetsPasswordPolicy('troubadour&x', policy); // false: no uppercase letter or digit
```

Use `minLength: 15` for single-factor passwords, as NIST requires. NIST advises against
composition rules, so the class minimums and patterns apply only when set. Lone surrogates,
malformed policies and non-string runtime inputs return `false`. Inputs are not trimmed or
normalized, and breached-password blocklists are not checked. See the
[API reference](docs/API.md#meetspasswordpolicy) for the full contract.

## Development

Use the Node.js version in `.nvmrc` (`nvm use`), then install dependencies with `npm ci`.
Development requires Node.js 22.12 or later in the 22.x release line, or Node.js 24.x.

Runtime constant objects, profile registries, and types derived from those objects belong
together in `src/enums/*.enum.ts`. Independent type aliases and interfaces belong in
`src/types/*.type.ts`.
Keep executable helpers in `src/utilities/` and import public APIs from the package entry point.

## Unit tests

Place every implementation and its unit test together inside `src/`. Only files matching
`src/**/*.unit.test.ts` are discovered by Vitest, including files in nested directories:

```text
src/
    validators/
        is-valid-luhn/
            is-valid-luhn.validator.ts
            is-valid-luhn.validator.unit.test.ts
```

Import test APIs explicitly from `vitest`. Import the function from its neighboring source file;
the TypeScript configuration supports `.ts` import extensions. For example, `isValidLuhn`
accepts a string and returns a boolean:

```ts
import { describe, expect, it } from 'vitest';
import { isValidLuhn } from './is-valid-luhn.validator.ts';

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

The `isValidBic` suite also verifies its public export from the package entry point.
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
`import type` from `@mother-ofall-demos/custom-validators`. Types are erased from the JavaScript
output and retained in the declarations.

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

The `Release` workflow publishes `@mother-ofall-demos/custom-validators` to
`https://npm.pkg.github.com`, then creates a GitHub release with generated notes. Package tarballs
are distributed through the private registry; GitHub releases contain only release notes.

The publishing job uses the automatically supplied `GITHUB_TOKEN` with `packages: write`
permission. Create the `github-packages` environment under GitHub repository settings and configure
any deployment protection rules there before pushing a release tag. No additional token secret
or npm trusted publisher is needed.

In the organization's **Settings → Packages → Package Creation**, allow private packages.
GitHub Packages creates new npm packages with **Private** visibility. Visibility is controlled
in the package's GitHub settings; retain **Private** there and grant the required organization
teams read access. The `repository` field in `package.json` links the package to this repository.
If the package already exists, ensure this repository has write access under **Manage Actions
access**, especially if automatic permission inheritance is disabled for the organization.
See [GitHub's npm registry documentation](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)
and [package access settings](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility).

The release validation checks the organization scope, registry, restricted access configuration,
and package versions before building. All build, test, and package installation steps run in jobs
without publishing permissions; the publishing job downloads the verified tarball and disables
lifecycle scripts.

### Publish a version

Update the version and lockfile on a branch, for example:

```sh
npm version 0.0.2 --no-git-tag-version
```

Commit the version changes and merge through a passing PR. From the updated default branch, create
and push the matching tag:

```sh
git switch master
git pull --ff-only
git tag 0.0.2
git push origin 0.0.2
```

The tagged commit must include the GitHub Packages configuration. If `0.0.1` already points to the
old publishing workflow, bump the package version and push a new matching tag, such as `0.0.2`.
Rerunning an old release run uses the workflow from its original tagged commit.
Tags use stable `MAJOR.MINOR.PATCH` versions without a prefix. The release workflow rejects tags
that do not match both package versions in `package-lock.json` and `package.json`, tags with leading
zeros or prerelease suffixes, and commits that have not been merged into the repository's default
branch. Any failed check prevents publishing.

Only tag pushes trigger publishing; creating a GitHub release from the UI does not trigger it.
Each package version can be published once. If publishing succeeds but GitHub release creation
fails, rerun only the failed GitHub release job rather than trying to publish the package version
again.

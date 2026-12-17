# Development instructions

These instructions apply throughout this repository. Keep this file aligned with the source,
package scripts, and configuration when development conventions change.

## Project and structure

`@mother-ofall-demos/custom-validators` is a small TypeScript library of synchronous validators
and checksum algorithms. It has no runtime dependencies and publishes an ESM package with
TypeScript declarations to the public npm registry.

| Path                                    | Responsibility                                                          |
| --------------------------------------- | ----------------------------------------------------------------------- |
| `index.ts`                              | Public entry point: validators and their related constants and types.   |
| `src/validators/<validator>/`           | One validator and its colocated unit test suite.                        |
| `src/utilities/<utility>/`              | Internal shared algorithms and their colocated unit tests.              |
| `src/enums/*.enum.ts`                   | Runtime objects, inventories, registries, and their derived types.      |
| `src/types/*.type.ts`                   | Independent type aliases, interfaces, and internal profile shapes.      |
| `docs/API.md`                           | Detailed reference for public exports and internal utilities.           |
| `docs/VAT.md`                           | VAT support matrix, national scheme limitations, and algorithm sources. |
| `docs/PASSPORTS.md`                     | Passport country coverage, format profiles, fallback, and sources.      |
| `docs/NATIONAL-IDS.md`                  | National ID coverage, scheme limitations, and algorithm sources.        |
| `docs/DRIVER-LICENSES.md`               | Driving-licence jurisdictions, representations, checks, and sources.    |
| `README.md`                             | Library overview, consumer installation, usage, and API links.          |
| `vitest.config.ts`                      | Test discovery, isolation, and coverage requirements.                   |
| `tsconfig.json` / `tsconfig.build.json` | Development type checking / package emission.                           |
| `.github/workflows/`                    | CI, reusable quality checks, and releases.                              |
| `.husky/pre-push`                       | Formatting, type checking, and coverage checks before pushing.          |
| `dist/`, `coverage/`, `node_modules/`   | Generated output; do not edit or commit.                                |

Keep each validator in `src/validators/<kebab-case-name>/<kebab-case-name>.validator.ts`, with its tests
in `<kebab-case-name>.validator.unit.test.ts` in the same directory. Utilities follow the existing
`<name>.utility.ts` and `<name>.utility.unit.test.ts` convention. Keep runtime constant objects
and their derived types together in `src/enums/<name>.enum.ts`. Types constructed with
`keyof typeof OBJECT` or `(typeof OBJECT)[number]` belong beside the defining object.
Independent type aliases and interfaces belong in `src/types/<name>.type.ts`. Enum modules may
import independent types for annotations. Keep named executable helpers in utilities.
Do not introduce another source root.

## Setup and commands

Run commands from the repository root. Use `nvm use` to select the version in `.nvmrc`, then
`npm ci` to install the locked dependencies and prepare Husky. The supported Node.js and npm
ranges are defined in `package.json`; CI checks Node.js 22.12.0 and the version in `.nvmrc`.
Use npm and maintain `package-lock.json` when dependencies change.

| Command                                    | Purpose                                                               |
| ------------------------------------------ | --------------------------------------------------------------------- |
| `npm run format`                           | Check formatting throughout the project.                              |
| `npm run format:fix`                       | Format the project; review the diff for unrelated edits.              |
| `npm run tsc`                              | Type-check implementation, tests, and TypeScript configuration files. |
| `npm test`                                 | Run all unit tests once.                                              |
| `npm run test:watch`                       | Rerun tests during development.                                       |
| `npm test -- src/validators/is-valid-iban` | Run tests matching a path filter.                                     |
| `npm run test:coverage`                    | Run all tests and enforce coverage thresholds.                        |
| `npm run build`                            | Clear `dist/` and emit JavaScript and declarations.                   |

For formatting only the files you changed, use the installed formatter, for example
`npm exec -- prettier AGENTS.md --check` or replace `--check` with `--write`.
There is no separate lint script; formatting and TypeScript checks are distinct steps.

## Coding style

- Follow `.prettierrc`: four-space indentation, single quotes, semicolons, trailing commas
  where supported by ES5, and a print width of 100. Let Prettier handle wrapping.
- Use named exports and named function declarations for validators and utilities. Use
  `camelCase` for functions and variables, `PascalCase` for types, and `UPPER_SNAKE_CASE`
  for shared constants such as `IBAN_CODE_LENGTHS`.
- Give production functions explicit parameter and return types. Prefer `unknown` over
  `any` when an input genuinely accepts arbitrary values, and narrow it before use.
- Use ESM imports with explicit `.ts` extensions for relative source paths. Import types
  with `import type` or inline `type` specifiers, and re-export types with `export type`
  or inline `type` specifiers. Keep internal imports relative to the implementation.
- Respect strict TypeScript checks, including unchecked indexed access, unused locals and
  parameters, and switch fallthrough. Narrow or guard values rather than suppressing
  errors with `@ts-ignore`, unjustified casts, or non-null assertions.
- The configuration uses NodeNext modules, targets ES2022, and requires erasable TypeScript
  syntax. Use literal objects with `as const` and derived types instead of TypeScript enums.
  It explicitly loads the existing Node.js type definitions for globals such as `URL`;
  these declarations do not add runtime imports.
- Prefer `const`, using `let` only for reassigned values. Keep functions small, use early
  returns for invalid inputs, and choose names that explain the data being processed.
- Keep validators deterministic and free of I/O or shared mutable state. Do not mutate
  caller-owned inputs. Reuse utilities when behavior is shared; avoid new runtime
  dependencies when a small, clear implementation is sufficient.
- Comments should explain algorithm decisions, assumptions, and precision limits. Preserve
  leading zeros in identifier strings and avoid converting large digit strings to `Number`.

## Function documentation

Add or update JSDoc immediately above every new or changed named production function,
including internal utilities. Test callbacks and obvious inline callbacks do not need JSDoc.
Follow the existing validator documentation and include:

- A short summary of what the function validates or computes.
- Accepted input types and formats, normalization rules, and relevant preconditions.
- An `@param name - Description.` entry for each parameter and an `@returns` description
  explaining success, failure, and special results.
- `@throws` for intentional or propagated exceptions, including the triggering condition.
- An `@example` with a fenced `ts` block and expected results for valid and invalid inputs,
  where applicable. Use synthetic or established test data.
- Important limitations: safe-integer precision, ASCII versus Unicode handling, unchecked
  utility preconditions, and the distinction between checksum validity and real-world existence.
  Syntax and checksum checks must never claim ownership, real-world existence or digital
  signature verification. Document JWT validation as a format check without signature or claim
  verification.

Use TypeScript signatures for types rather than duplicating them in JSDoc type annotations.
Document observable behavior accurately; do not promise validation or coercion the function
does not perform. Add meaningful descriptions to new public constants and types as well.

Update `docs/API.md` whenever a documented function's signature, accepted inputs, output,
exceptions, or behavior changes. Include new public exports and internal utilities there.
Update `README.md` for changes affecting consumer installation or public usage.
Keep development commands and release conventions in this file aligned with the project.
Keep examples, JSDoc, tests, and actual behavior consistent in the same change.

## Existing contracts to preserve

- `isInteger(value: unknown): boolean` follows `Number.isInteger` without coercion. It
  accepts integers outside the safe range and returns a plain boolean, not a type predicate.
  Rejecting a value does not prove that it is not a number.
- `isSafeInteger(value: unknown): boolean` follows `Number.isSafeInteger` without coercion.
  It accepts integer number primitives in the inclusive safe range, including `0` and `-0`,
  and returns a plain boolean. It checks the represented value after any prior rounding.
- `isMultipleOf(value: number, multiple: number): boolean` checks exact divisibility of the
  shortest decimal `toString()` spellings of two finite numbers using BigInt arithmetic,
  without tolerance. Negative and fractional divisors are supported. A divisor of `0` or
  `-0` always fails, including `(0, 0)`; zero values pass for finite nonzero divisors.
  Non-number runtime arguments, NaN and infinities return `false` without coercion. Prior
  rounding is not repaired: `(0.3, 0.1)` passes but `(0.1 + 0.2, 0.1)` fails. Unsafe integers
  also use their shortest decimal spellings, which can differ from their exact binary values.
- `hasValidDecimalPrecision(value: number, options: DecimalPrecisionOptions): boolean` counts
  digits in the shortest decimal `toString()` spelling of a finite number through
  `numberToDecimalParts`, without scaling, remainders, `toFixed`, logarithms or tolerance.
  `maxIntegerDigits` and `maxFractionDigits` are independent; omitted, undefined or `Infinity`
  limits are unlimited, and others must be non-negative safe integers. The sign and leading
  zeros are not counted: `0.5` has no integer digits and both zeros pass every limit.
  Scientific spellings count correctly (`1e-7` has seven fraction digits, `1e21` 22 integer
  digits). Prior rounding is not repaired: `0.1 + 0.2` has 17 fraction digits. Large numbers
  use their decimal spelling, so `1e23` counts 24 integer digits. Non-number values, NaN,
  infinities, malformed limits and null/array/non-object options return `false` without
  coercion; errors from option getters propagate. Strings are unsupported.
- `isValidCreditCardNumber` and `isValidIban` accept strings. They remove every ASCII space and hyphen;
  tabs, newlines, nonbreaking spaces, Unicode dashes, and non-ASCII digits are rejected.
  They do not provide runtime type validation for non-string arguments.
- `isValidCreditCardNumber` requires exactly 16 ASCII digits after normalization and a
  valid Luhn checksum. Other lengths fail even with a valid checksum; 16 zeros pass.
- `detectCardBrand(cardNumber: string): CardBrand | undefined` matches complete leading
  digit prefixes in the bundled IIN/BIN ranges. It removes every ASCII space and hyphen,
  preserves leading zeros, and requires ASCII digits throughout the remaining input. Short
  prefixes can match when enough digits are present for a rule. Malformed, incomplete or
  unsupported inputs, including non-strings, return `undefined` without coercion. The result
  identifies a brand prefix without a length or Luhn check, issuer lookup or routing decision.
  Preserve the documented prefix sources and test range boundaries when changing coverage.
- `isValidEan8(ean: string): boolean` requires exactly eight ASCII digits, including the
  final check digit. It uses `weightedModulus` with weights 3, 1, 3, 1, 3, 1, 3, 1 and
  requires remainder zero modulo ten. Leading zeros are preserved; an all-zero value passes.
  No trimming, separator removal, Unicode conversion or runtime coercion is performed.
  Non-string runtime inputs return `false`. GS1 prefix allocation, registration, assignment
  and product existence are not checked; other barcode formats are not expanded or inferred.
- `isValidLuhn(input: string): boolean` delegates to the shared decimal `luhnChecksum`
  utility. It accepts nonempty ASCII digit strings of any length, including `0` and all-zero
  strings, with the final check digit included. No trimming, separator removal, Unicode
  conversion or runtime coercion is performed; non-string inputs return `false`. Leading
  zeros are preserved without whole-number conversion. This checks only mathematical
  consistency, without identifier-specific structure or issuance checks. Numeric Luhn
  utilities and their generalized alphabet support remain internal.
- `isValidCardExpiry` accepts exact ASCII `MM/YY`, `MM/YYYY`, `YYYY-MM`, or `YYYY-MM-DD`
  strings and valid Dates. It rejects invalid calendar dates without rollover, interprets
  two-digit years as 2000–2099, and includes the entire expiry month. Date inputs use the
  host's local calendar month. Its optional reference defaults to the current date on each
  call; supply it explicitly for reproducible results. Unsupported runtime types return `false`.
- `isValidIsoDate(value: string): boolean` accepts exact ASCII `YYYY-MM-DD` calendar dates
  and `YYYY-MM-DDTHH:mm:ss[.digits](Z|+HH:mm|-HH:mm)` timestamps, with lowercase `t`/`z`
  also accepted. Years are 0000–9999; year zero uses year 400 with `isValidDateParts` to
  preserve Gregorian leap rules without changing that utility's positive-year contract.
  Hours and offset hours are 00–23; minutes, seconds and offset minutes are 00–59.
  Fractions have one or more digits without conversion, rounding or a length cap. No UTC
  conversion, clock lookup, zone resolution, trimming or coercion is performed. Non-string
  runtime inputs return `false`. Other ISO representations, leap seconds and 24:00 are
  unsupported; keep this profile, examples and tests aligned when extending it.
- `isValidDateRange(value: string | Date, options?: DateRangeOptions): boolean` accepts valid
  Dates and `isValidIsoDate` strings for the value and the optional `min`/`max` bounds.
  `minInclusive` and `maxInclusive` default to `true`; an omitted or undefined bound leaves
  that side open. Date-only strings mean midnight UTC, not a whole day; timestamps apply their
  written offsets; Dates use their millisecond time value. Comparison uses exact instants via
  the internal `dateToInstant`/`compareDateInstants` utilities, keeping every fractional digit
  without rounding. Equal bounds pass only when both are inclusive; reversed bounds fail.
  There is no clock or host time-zone dependency, trimming or coercion. Invalid dates, malformed
  bounds or flags, null/array/non-object options and other runtime types return `false`.
  Errors from option getters propagate. This checks range membership only.
- `isValidUnixTimestamp(timestamp: number, unit?: UnixTimestampUnit): boolean` requires an
  integer number primitive counting whole `seconds` (default) or `milliseconds` since the
  epoch, within ECMAScript's Date range: ±8.64e12 seconds or ±8.64e15 milliseconds inclusive.
  Negative timestamps, `0` and `-0` pass. Fractions fail in both units without scaling or
  truncation. Non-number runtime inputs fail without coercion. Unsupported runtime units,
  including `s`, `ms` and inherited property names, return `false` rather than throwing.
  The range cannot detect a unit mix-up or establish that an event occurred.
- `isValidIban` accepts ASCII letters in either case, requires a supported code, the
  configured country length, two numeric check digits, and a mod-97 remainder of one.
  It does not enforce country-specific account patterns or domestic checksums.
- `isValidIbanCountryCode(countryCode: string): boolean` performs a case-sensitive `in`
  lookup in `IBAN_CODE_LENGTHS`, without normalization. Callers should supply a two-letter
  uppercase ASCII code; the function does not enforce that format, and inherited property
  names such as `toString` also return `true`. It does not validate a complete IBAN.
- `isValidBic(bic: string): boolean` requires 8 or 11 characters without normalization.
  Bank, location, and optional branch codes accept uppercase ASCII letters and digits,
  including digits in the bank code. Country support follows `IBAN_CODE_LENGTHS` through
  `isValidIbanCountryCode`. This checks the implemented format, not BIC registration or
  institution existence; non-string inputs may throw because runtime types are not checked.
- `isValidVat(vat: string): boolean` requires a recognized prefix from `VAT_PREFIXES`,
  uppercase ASCII letters/digits, country-specific structure and a verified checksum.
  It performs no normalization or country inference. Unverified schemes and variants
  without a reliable checksum return `false`; see `docs/VAT.md`. National rules tested
  internally do not authorize new prefixes. This does not establish registration status.
- `isValidPassportNumber` requires a two-letter `PASSPORT_COUNTRIES` code (ISO alpha-2 plus
  `XK`), trims both inputs, and accepts ASCII letters in either case. Internal whitespace,
  punctuation, MRZ fillers, and Unicode lookalikes are rejected. Countries with a national
  `PASSPORT_NUMBER_FORMATS` profile must match it; other recognized countries use a broad,
  nonempty ASCII-alphanumeric fallback with no length limit. This fallback is explicitly
  requested and does not establish national-format validity. Preserve source/scope metadata,
  legacy shapes, and the matrix in `docs/PASSPORTS.md` when changing profiles. Unsupported
  runtime types return `false`; issuance, expiry, identity, and checksums are not checked.
- `isValidNationalId` and `getNationalIdCoverage` require exact uppercase ISO alpha-2 codes;
  `XK` is excluded. Values must match a profile's character set and positional separators;
  there is no global trimming, case folding, separator removal or Unicode digit conversion.
  Greek and Mongolian profiles explicitly permit native letters; case variants are accepted
  only where documented. Non-string inputs return `false` or `undefined`. Implemented profiles
  have partial coverage; assigned codes without a verified profile return `false` and
  `unsupported`. Some profiles are format-only; controls and encoded fields are checked only
  as documented. A passing result does not establish issuance, current status, ownership,
  nationality or identity. Preserve profile sources, limits and the complete 249-code matrix
  in `docs/NATIONAL-IDS.md` when adding or changing schemes. Never substitute unrelated
  credential categories or introduce a generic fallback for an unsupported country.
- `isValidDriverLicenseNumber(value: string, jurisdictionCode: string): boolean` requires
  an exact uppercase implemented national or qualified code. US, Canadian and Australian
  numbers require state/province/territory codes such as `US-CA`, `CA-ON` and `AU-NSW`;
  `US`, `CA` and `AU` return `false`. `GB` selects DVLA; `GB-NIR` selects DVA. There is no
  global trimming, case folding, separator removal, Unicode conversion or generic fallback.
  Unknown jurisdictions and non-string runtime inputs return `false`. Additional fields and
  controls are checked only as documented; many profiles are format-only. Card, issue/version
  and driver numbers remain distinct. A passing result does not establish issuance, identity,
  expiry, revocation or entitlement to drive. Preserve sources, scoped generations and the
  jurisdiction matrix in `docs/DRIVER-LICENSES.md` when extending profiles.
- `isValidIPv6` accepts full, compressed, and mixed IPv4/IPv6 address strings in either
  hexadecimal case. A single `::` must replace at least one group. Embedded IPv4 octets
  require ASCII decimal 0–255 without leading zeros; do not reuse the more permissive
  `isValidIPv4` validator for these tails. An optional literal `%zone` uses
  `[0-9A-Za-z_.:~-]+`, without interface lookup, percent decoding, or scope enforcement.
  There is no whitespace trimming or Unicode normalization. Bracketed literals, address/port
  wrappers, CIDR prefixes, and URLs are unsupported; non-string runtime inputs return `false`.
  Passing establishes syntax only, not assignment, reachability, or interface existence.
- `isValidUrl` accepts absolute HTTP/HTTPS URLs with an explicit `://`, a nonempty host,
  optional credentials, port, path, query and fragment. It rejects raw whitespace, C0/C1
  controls, backslashes, the documented forbidden ASCII characters, lone surrogates and
  malformed percent escapes. There is no trimming or runtime coercion. Native WHATWG parsing
  handles IDNA, IP syntax, ports and other normalization, including legacy IPv4 spellings.
  Domain labels use DNS-style syntax and length limits after IDNA conversion, allowing
  single-label hosts and a final root dot without the domain validator's TLD allowlist.
  Relative URLs, other schemes and IPv6 zone identifiers are unsupported; non-string inputs
  and parse failures return `false`. Passing establishes the implemented syntax only, without
  registration, reachability, ownership, content-safety or canonical-spelling checks.
- `isValidSlug(slug: string): boolean` accepts nonempty strings containing only ASCII letters
  in either case, ASCII digits and hyphen-minus. Hyphen placement is not checked, so leading,
  trailing, consecutive and hyphen-only values pass; there is no lowercase requirement or
  length limit. There is no trimming, case folding, transliteration, Unicode normalization or
  percent decoding. Empty strings and non-string runtime inputs return `false` without
  coercion. This checks the character set only, not uniqueness, reserved words or routes.
- `hasConfusableCharacters(value: string): boolean` flags any non-ASCII code point in the
  bundled Unicode 17.0.0 confusables subset with entirely printable ASCII mapping targets,
  plus all fullwidth ASCII forms U+FF01–U+FF5E. ASCII-only and empty strings and non-string
  runtime inputs return `false`. There is no normalization, decoding, coercion or mixed-script
  requirement. This heuristic can flag legitimate text and does not implement full UTS #39
  comparison, invisible detection or a safety verdict. Keep the pinned source, license,
  selection policy, counts and digest tests aligned with `docs/API.md` when refreshing data.
- `isDisposableEmail(email: string): boolean` checks a bare address with a 1–64 character ASCII
  dot-atom local part and an ASCII DNS name without a trailing dot. It performs a case-insensitive
  lookup of the domain and its parents at label boundaries in the bundled CC0 domain snapshot.
  Malformed and non-string inputs return `false` without trimming, IDNA conversion or coercion.
  The check performs no network lookups. Keep the upstream revision, dataset and refresh
  instructions in `docs/API.md` aligned when updating the snapshot.
- `isValidPrivateIp` matches RFC 1918 IPv4 ranges and RFC 4193 `fc00::/7`, including both
  `fc00::/8` and `fd00::/8`, without checking ULA allocation or Global ID generation.
  IPv4-mapped IPv6 addresses follow their embedded IPv4 value; other transition formats
  do not. IPv4 requires four ASCII decimal octets from 0 to 255 without leading zeros.
  IPv6 supports full, compressed and mixed notation in either hexadecimal case. No trimming,
  Unicode conversion, brackets, ports, URLs, CIDR suffixes or zone identifiers are supported.
  Non-string runtime inputs return `false`. Loopback, link-local, shared CGNAT and other
  special-purpose ranges outside those blocks return `false`; rejection does not establish
  public routability. Passing checks syntax and range membership, not assignment or safety.
- `isValidPublicIp` uses the offline IANA snapshot in `public-ip-ranges.enum.ts`. IPv4 excludes
  every special-purpose parent block, multicast and reserved space. IPv6 requires a bundled
  allocation to a regional registry and excludes its special-purpose subranges. Special-purpose
  blocks are excluded even when IANA marks them globally reachable. IPv4-mapped IPv6 follows
  its embedded IPv4 value, consistently with `isValidPrivateIp`; other transition forms do not.
  Input syntax follows `ipAddressToInteger`, including strict decimal IPv4, full/compressed/mixed
  IPv6, no normalization or wrappers, and no zones. Non-string inputs return `false`. Keep
  the snapshot, sources, API policy and boundary tests aligned when updating registry data.
  Passing establishes the bundled prefix policy, not individual assignment or current routing.
- `isValidSemver` checks exact SemVer 2.0.0 syntax, including optional prerelease and build
  metadata. Core numbers and entirely numeric prerelease identifiers reject leading zeros
  except `0`; numeric build identifiers allow them. Identifiers use nonempty dot-separated
  ASCII letters/digits/hyphens. There is no trimming, Unicode normalization, prefix/range
  support, numeric conversion or length cap. Non-string runtime inputs return `false`.
  Passing checks syntax only, not release existence, precedence or release-policy compliance.
- `isValidCronExpression` checks five-field crontab syntax in minute, hour, day-of-month,
  month and weekday order. ASCII spaces and tabs delimit fields and may surround the schedule.
  It accepts values, wildcards, lists, ascending ranges, and positive safe-integer steps on
  wildcards or ranges. Numeric items allow leading zeros. Month and weekday names accept
  three-letter English abbreviations in either case, and 0 and 7 both represent Sunday.
  Other cron dialects, macros, commands and non-string runtime inputs are unsupported.
  Fields are checked independently without looking for matching dates.
- `isValidJson(value: string): boolean` checks one complete RFC 8259 JSON text with the native
  `JSON.parse` and no reviver. Any top-level value passes, including scalars and `null`; only
  space, tab, line feed and carriage return may surround tokens, so a byte order mark or other
  Unicode whitespace fails. JSON5/JSONC extensions, empty strings and multiple top-level values
  fail. Duplicate keys, numbers beyond double range and lone surrogates pass because the grammar
  permits them. Non-string runtime inputs return `false` before parsing, because `JSON.parse`
  would coerce them. The whole value is parsed without a size or depth limit. Passing checks
  syntax only, not a schema, top-level type, UTF-8 transport encoding or key uniqueness.
- `isValidBase64(value: string): boolean` checks padded RFC 4648 section 4 base64: ASCII letters,
  digits, `+` and `/` in whole 4-character quanta, with `=` or `==` only at the end. The empty
  string passes as the encoding of zero bytes. Unpadded text, the URL-safe alphabet, whitespace,
  line breaks, `data:` prefixes and non-ASCII characters fail without trimming or conversion;
  non-string runtime inputs return `false`. Nonzero padding bits pass and nothing is decoded.
  Keep the length check outside the regular expression: repeating 4-character groups in the
  pattern throws a RangeError from about 3.7 million characters. Passing checks syntax only.
- `isValidJwt(value: string): boolean` checks the three-part JWS compact JWT format. Segments
  use canonical unpadded base64url, with zero unused bits and no whitespace, trimming or
  coercion. The protected header and claims set must decode to UTF-8 JSON objects without a
  leading byte order mark. The header requires a visible ASCII `alg` string and allows `b64`
  only with the value `true`. The signature segment is empty exactly when `alg` is `none`.
  Non-string runtime inputs return `false`. Encrypted, nested and detached-payload forms are
  unsupported. Signature bytes are opaque, and algorithm support, claims and authenticity are
  outside the check.
- `isValidHex(value: string, options?: HexOptions): boolean` checks nonempty ASCII hexadecimal
  digits in either case. `prefix` defaults to `'forbidden'` and can be `'optional'` or `'required'`
  for one leading `0x` or `0X`. Inclusive `minLength` and `maxLength` count digits including
  leading zeros and excluding the prefix. They default to 1 and `Infinity`, and finite bounds
  must be positive safe integers. Both odd and even digit counts are supported. Whitespace,
  signs, separators, `#`, non-ASCII characters and bare prefixes fail. Non-string inputs and
  malformed options return `false` without coercion. Option getter errors propagate. The value
  is checked as text without trimming, normalization or decoding.
- `isValidUsername(username: string, options?: UsernameOptions): boolean` always permits ASCII
  letters in either case and ASCII digits. `allowedSymbols` lists the only other permitted
  characters, compared literally, and replaces the `'_'` default rather than extending it;
  `''` permits none. It must be a string of the 32 printable ASCII punctuation characters, so
  space and non-ASCII characters can never be permitted. Lengths default to 3–32 characters;
  `minLength` must be a positive safe integer, so empty usernames always fail, and `maxLength`
  a safe integer or `Infinity`. A maximum below the minimum fails every username. Symbol
  placement and composition are not checked. There is no trimming, case folding or Unicode
  normalization. Malformed fields, null/array/non-object options and non-string usernames
  return `false` without coercion; errors from option getters propagate. Passing checks syntax,
  not availability, case-insensitive uniqueness, reserved names or impersonation.
- `meetsPasswordPolicy(password: string, policy?: PasswordPolicy): boolean` defaults to
  8–64 Unicode code points with no composition rules, following NIST SP 800-63B-4 section
  3.1.1.2; `maxLength: Infinity` removes the upper limit. Optional `minLowercase`,
  `minUppercase`, `minDigits` and `minSymbols` count ASCII `a`–`z`, `A`–`Z`, `0`–`9` and the 32
  printable ASCII punctuation characters only; space and non-ASCII characters count toward no
  class. Each `patterns` RegExp is tested as a fresh copy, so flags and the caller's `lastIndex`
  cannot make results vary. Lone surrogates fail; there is no trimming, normalization or
  truncation. Malformed fields, null/array/non-object policies and non-string passwords return
  `false` without coercion; unsatisfiable policies fail every password. Errors from policy
  getters propagate. This does not check blocklists or estimate strength.
- `isValidMod97(input: string): boolean` validates nonempty ASCII digits before delegating
  to the existing `mod97` utility, requiring remainder `1` as in the IBAN and LEI checks.
  Zero and multiples of 97 fail. Leading zeros, arbitrary digit counts and values beyond
  safe-integer precision are supported without whole-number conversion. There is no trimming,
  separator removal, letter conversion, rearrangement or Unicode normalization. Non-string
  inputs return `false` without coercion. Callers prepare the sequence for their scheme;
  the primitive checks mathematical consistency without identifier-specific structure.
- `isValidMod11(input: string): boolean` delegates to `decimalModulus(input, 11)` and
  requires remainder `0`. It checks unweighted whole-number divisibility, with nonempty
  ASCII digits only; zero and all-zero strings pass. Leading zeros and arbitrary lengths
  are preserved without whole-number conversion. No trimming, separators, letter conversion,
  Unicode normalization or runtime coercion is supported; non-string inputs return `false`.
  Weighted checksum schemes, X check characters and hybrid MOD 11,10 rules remain separate.
- `mod97` expects a decimal digit string and processes it in chunks to preserve precision.
  It returns `NaN` for an empty string and does not validate or normalize arbitrary input.
- `removeCharacterFromStringUtility` treats entries as regex source patterns. It applies
  them globally, case-sensitively, in array order, without changing the supplied array.
  Invalid patterns throw `SyntaxError`, even for empty input. Do not silently change it
  into literal-character removal.
- `IBAN_CODE_LENGTHS` determines supported IBAN codes; `IbanCode` derives from its keys.
  Its `as const` typing does not freeze the object at runtime. Treat it as read-only.

Treat changes to these contracts as API changes, with corresponding documentation and tests.
Verify IBAN mapping updates against an authoritative registry and add regression cases.

## Testing requirements

- Vitest runs in Node.js with `globals: false`. Import APIs such as `describe`, `it`,
  `expect`, and `vi` explicitly from `vitest`.
- Only `src/**/*.unit.test.ts` is discovered. Colocate suites with implementations and
  import the neighboring `.ts` source file. Cover public entry-point exports from a suite
  under `src/` when adding or changing the public API.
- Name suites after their functions and tests after observable behavior. Use `it.each`
  with descriptive case names when cases share the same assertion.
- Cover valid and invalid inputs, empty values, boundaries, normalization, leading zeros,
  checksum failures, unsupported characters, and documented exceptions as applicable.
  For bug fixes, add a regression case that reproduces the defect.
- Verify expected results independently of the implementation. For large-integer
  algorithms, exact `BigInt` arithmetic can serve as a test oracle, as in the `mod97` suite.
- Test public types when signatures matter, using `expectTypeOf` where helpful. Vitest
  execution does not replace `npm run tsc` for compile-time validation.
- Keep tests independent and deterministic. Mock history, spies, and stubbed environments
  and globals are cleaned up by configuration. Restore fake timers with
  `afterEach(() => vi.useRealTimers())` if used, and await asynchronous work if introduced.
- Add `test/` only when shared fixtures or helpers are needed; suites remain under `src/`.
  Register any necessary global setup explicitly in `vitest.config.ts`.
- Coverage requires **100% functions, branches, lines, and statements for each source file**.
  It includes `index.ts` and `src/**/*.ts`, including unimported implementations, and excludes
  tests and declaration files. Do not lower thresholds or exclude code to bypass a failure.
  Assertions must verify correctness as well as execute branches.

For code changes, run formatting, type checking, the full coverage suite, and the build before
finishing. Focused tests help during development but do not replace the full checks. For
documentation-only changes, check formatting and any affected examples or links. Report the
checks run and any failures or environment limitations accurately.

## Adding or changing functionality

Create all contribution branches from an up-to-date `develop` branch and target `develop`
with contribution pull requests. See `.github/CONTRIBUTING.md` for setup instructions.

1. Read the relevant implementation, tests, and API documentation before editing.
2. Define the input contract, normalization, output, and error behavior; preserve existing
   contracts unless the task calls for a behavior change.
3. Implement the function in the appropriate directory with explicit types and JSDoc.
4. Add colocated behavioral tests covering edge cases and every branch.
5. Export intentional public APIs from root `index.ts`, using type-only exports for types.
   Utilities remain internal unless deliberately promoted to public APIs.
6. Update `docs/API.md` and relevant README examples, then run the applicable checks.
7. Review the final diff for unrelated edits, generated output, and unintended API changes.

## Packaging, CI, and releases

- `npm run build` uses `tsconfig.build.json` to emit `.js` and `.d.ts` files under `dist/`
  and rewrite relative `.ts` imports to `.js`. Tests and development configuration are
  excluded from the build. Edit source files, then regenerate output with the build.
- The root package export is the supported consumer entry point. Internal utility
  subpaths are not exposed by `package.json`. Keep exports, declarations, and documentation
  in sync when changing the public surface.
- CI runs formatting, type checking, coverage, and builds on both supported Node.js
  configurations. It also installs a package tarball in a clean consumer and verifies
  JavaScript `import`, Node.js `require`, and TypeScript entry points. Preserve these
  checks when changing packaging or workflows.
- `prepack` runs the build for `npm pack` and local publishing. Package contents are
  `dist/` plus npm's included package metadata, README, and license.
- Keep dependency manifests and the npm lockfile synchronized. Keep Vitest and its V8
  coverage provider compatible, and preserve commit-SHA pins for GitHub Actions.
- Publishing targets the public npm registry with public access under the organization's scope.
  Keep credentials outside the repository; `.npmrc` contains scope routing only. GitHub Actions
  uses npm trusted publishing (OIDC), the `npm` environment, and job-level `id-token: write`.
  Configure the npm trusted publisher for `release.yml`; see `.github/DEPLOYMENT.md` for release setup and deployment instructions.
  The publish job requires Node.js >=22.14.0 and npm >=11.5.1 independently of consumer engines.
- For release preparation, merge change branches into `develop`, then create `release/x.x.x`
  from the updated `develop`. Open PRs from that release branch to `develop` and `master`, titled
  `Release/x.x.x to develop` and `Release/x.x.x to master`. Merge both PRs before creating the
  version tag on the merged release commit on `master`; see `.github/DEPLOYMENT.md`.
- For release work, follow `.github/workflows/release.yml`: stable `MAJOR.MINOR.PATCH`
  tags have no `v` prefix, must match the manifest and both lockfile version fields,
  and must point to commits merged into `master`. Publishing uses the verified CI tarball.
  Keep ordinary development changes separate from version bumps and release operations.

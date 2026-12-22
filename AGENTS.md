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
| `eslint.config.js` / `eslint/`          | ESLint configuration, repository rules, and their tooling tests.        |
| `tsconfig.json` / `tsconfig.build.json` | Development type checking / package emission.                           |
| `.github/workflows/`                    | CI, reusable quality checks, and releases.                              |
| `.husky/pre-push`                       | Formatting, linting, type checking, and coverage checks before pushing. |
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
| `npm run lint`                             | Check code, source filenames, and colocated unit test files.          |
| `npm run lint:fix`                         | Apply available ESLint fixes; review the diff.                        |
| `npm run test:lint`                        | Run the repository ESLint rules' Node.js test suite.                  |
| `npm run tsc`                              | Type-check implementation, tests, and TypeScript configuration files. |
| `npm test`                                 | Run all unit tests once.                                              |
| `npm run test:watch`                       | Rerun tests during development.                                       |
| `npm test -- src/validators/is-valid-iban` | Run tests matching a path filter.                                     |
| `npm run test:coverage`                    | Run all tests and enforce coverage thresholds.                        |
| `npm run build`                            | Clear `dist/` and emit JavaScript and declarations.                   |

For formatting only the files you changed, use the installed formatter, for example
`npm exec -- prettier AGENTS.md --check` or replace `--check` with `--write`.
Formatting, linting, and TypeScript checks are distinct steps. ESLint uses a flat configuration
and recommended JavaScript/TypeScript rules, with Prettier handling formatting. Repository rules
enforce the source paths above, including kebab-case names, matching folder/file stems, and exact
validator/utility implementation and `.unit.test.ts` siblings in both directions. Enum and type
modules do not require test siblings. Do not enable ESLint's file-content cache: removing a sibling
must be detected even when an implementation's content has not changed. File presence does not
replace behavioral tests or coverage.

ESLint 10 and its parser dependencies require Node.js 22.13+ or 24+. Run lint commands with the
development version in `.nvmrc`; CI runs linting and lint-rule tests on that version, while the
Node.js 22.12.0 job retains the existing library compatibility checks. Consumer engines are unchanged.
Until typescript-eslint supports the TypeScript 7 API, `typescript` aliases
`@typescript/typescript6` for lint parsing, and `@typescript/native` aliases TypeScript 7.0.2 for
the `tsc` executable. Builds and type checking
continue to use TypeScript 7. Keep both aliases and the lockfile aligned; do not replace them with
an unsupported compiler API or bypass peer dependency checks.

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

## Shared input normalization

- String-valued validators use the internal `normalizeString` helper to reject non-string
  runtime inputs without coercion and trim surrounding ECMAScript whitespace. This includes
  secondary country/jurisdiction arguments, card-expiry reference strings and date-range bounds.
  Preserve leading zeros and do not mutate caller-owned values.
- `meetsPasswordPolicy`, `isUnicodeNormalized` and `hasConfusableCharacters` inspect exact
  content and must not trim. Numeric validators retain their documented numeric contracts.
  Configuration tokens, units, forms, option values and allowed-symbol strings remain exact.
- Case folding, separator handling and Unicode conversion remain format-specific. Do not apply
  global interior-whitespace removal, case folding, Unicode normalization or decoding. Internal
  algorithms keep their documented preconditions; public trimming must not accidentally broaden
  strict component parsers. Empty strings retain each validator's format rule.
- Document normalization changes in JSDoc, the API reference and scheme guides; test boundary
  whitespace and non-string values in the validator's colocated suite. Validators return results,
  not normalized strings; consumers must trim accepted values before storing or using them.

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
- `isValidCreditCardNumber`: After trimming, removes every ASCII space and hyphen and requires
  exactly sixteen ASCII decimal digits with a matching Luhn checksum. Leading zeros and sixteen
  zeros are supported. Interior tabs, newlines, nonbreaking spaces and Unicode dashes or digits
  fail. Other digit counts fail even with a valid checksum. Does not check brand, issuance, expiry,
  ownership or usability. `isValidIban`: After trimming, removes every ASCII space and hyphen.
  Requires ASCII letters in either case, a supported country, its configured length and two numeric
  check digits. Rearranges the first four characters and expands letters before requiring mod97
  remainder one. Leading zeros are preserved without whole-number conversion. Interior tabs,
  newlines, nonbreaking spaces and Unicode dashes/digits fail. Country-specific account patterns and
  domestic checksums are not enforced. Does not establish account existence, ownership or usability.
- `detectCardBrand`: Matches complete leading digit prefixes against the bundled IIN/BIN ranges.
  After trimming, removes every ASCII space and hyphen and requires ASCII digits throughout. Leading
  zeros are preserved, and short prefixes can match when enough digits are present for a rule.
  Returns undefined for malformed, incomplete or unsupported inputs. This identifies a brand prefix
  without a length or Luhn check, issuer lookup or routing decision. Preserve the documented prefix
  sources and test range boundaries when changing coverage.
- `isValidEan8`: Requires exactly eight ASCII decimal digits after trimming, including the control
  digit. Uses weightedModulus with weights 3, 1, 3, 1, 3, 1, 3, 1 and requires remainder zero modulo
  ten. Leading zeros and all-zero values are supported. Interior separators and Unicode digits fail.
  Does not check GS1 allocation, registration, assignment or product existence, or infer other
  barcode representations.
- `isValidLuhn`: Delegates to the shared decimal luhnChecksum after trimming. Requires nonempty
  ASCII digits of any length, including the final control digit; zero and all-zero strings pass.
  Leading zeros and arbitrary lengths are supported without whole-number conversion. Interior
  whitespace, separators and Unicode digits fail. Checks mathematical consistency without
  identifier-specific structure or issuance checks; generalized alphabet utilities remain internal.
- `isValidCardExpiry`: Accepts ASCII MM/YY, MM/YYYY, YYYY-MM or YYYY-MM-DD strings after trimming,
  and valid Dates. Rejects impossible calendar dates without rollover and interprets two-digit years
  as 2000–2099. Comparison includes the entire expiry month; Dates use the host's local calendar
  month. Both string arguments are trimmed. The reference defaults to a new current Date on each
  call; supply it explicitly for reproducibility. Checks expiry-month comparison without issuance or
  account verification.
- `isValidIsoDate`: Accepts exact ASCII YYYY-MM-DD dates or
  YYYY-MM-DDTHH:mm:ss[.digits](Z|+HH:mm|-HH:mm) timestamps after trimming, with lowercase t/z also
  supported. Years are 0000–9999 with Gregorian leap rules; hours and offset hours are 00–23 and
  minutes/seconds are 00–59. Fractions have one or more digits without conversion, rounding or a
  cap. No UTC conversion, clock lookup or zone resolution occurs. Other ISO forms, leap seconds,
  24:00, interior whitespace and rollover dates fail. Checks calendar and syntax only.
- `isValidDateRange`: Accepts valid Dates and isValidIsoDate strings for the value and optional
  min/max bounds. All date strings are trimmed before parsing. Date-only strings mean midnight UTC;
  timestamps apply their written offsets; Dates use their millisecond time value. Exact comparison
  preserves every fractional digit without rounding or host-zone dependence. Inclusive flags default
  to true; omitted or undefined bounds leave a side open. Equal bounds pass only with both endpoints
  inclusive; reversed bounds fail. Malformed bounds, flags and null/array/non-object options fail
  without coercion. Option getter errors propagate. Checks range membership without issuance or
  event verification.
- `isValidUnixTimestamp(timestamp: number, unit?: UnixTimestampUnit): boolean` requires an
  integer number primitive counting whole `seconds` (default) or `milliseconds` since the
  epoch, within ECMAScript's Date range: ±8.64e12 seconds or ±8.64e15 milliseconds inclusive.
  Negative timestamps, `0` and `-0` pass. Fractions fail in both units without scaling or
  truncation. Non-number runtime inputs fail without coercion. Unsupported runtime units,
  including `s`, `ms` and inherited property names, return `false` rather than throwing.
  The range cannot detect a unit mix-up or establish that an event occurred.
- `isValidIbanCountryCode`: Performs the existing case-sensitive in lookup in IBAN_CODE_LENGTHS
  after trimming. Callers should supply two uppercase ASCII letters; the function does not enforce
  that format. Inherited property names such as toString and constructor still return true. Does not
  validate a complete IBAN or establish account existence.
- `isValidBic`: Requires 8 or 11 characters after trimming. Bank, location and optional branch codes
  accept uppercase ASCII letters and digits, including digits in the bank code. Country support
  follows IBAN_CODE_LENGTHS through isValidIbanCountryCode. Lowercase and interior whitespace remain
  unsupported. Checks implemented syntax without BIC registration or institution lookup.
- `isValidVat`: Trims the complete VAT identifier, then requires a recognized VAT_PREFIXES prefix,
  uppercase ASCII letters/digits, country-specific structure and a verified checksum. Prefixes
  resolve longest first; arbitrary ISO codes are not inferred. Interior whitespace, separators,
  lowercase and Unicode lookalikes fail. Unverified schemes and variants without a reliable checksum
  fail; see docs/VAT.md for country coverage and sources. National rules tested internally do not
  authorize new prefixes. Does not establish registration status, activity or ownership.
- `isValidPassportNumber`: Trims both arguments and requires a two-letter PASSPORT_COUNTRIES code
  (ISO alpha-2 plus XK), accepting ASCII letters in either case. Numbers require ASCII
  letters/digits; interior whitespace, punctuation, MRZ fillers and Unicode lookalikes fail.
  Profiled countries must match PASSPORT_NUMBER_FORMATS. Other recognized countries use the
  explicitly requested nonempty ASCII-alphanumeric fallback without a length limit; this does not
  establish national-format validity. Leading zeros are preserved. See docs/PASSPORTS.md for
  sources, generations and limitations. Does not check issuance, expiry, identity or checksums.
  Preserve source/scope metadata, legacy shapes, and the matrix in `docs/PASSPORTS.md` when changing
  profiles.
- `getNationalIdCoverage`: Trims the country code before requiring exact uppercase assigned ISO
  3166-1 alpha-2 membership; XK is excluded. Returns partial for an implemented profile, unsupported
  for an assigned code without a verified applicable profile, and undefined for unknown codes or
  non-string inputs. Unsupported does not imply that no identity documents exist.
  `isValidNationalId`: Trims the identifier and country code, then requires exact uppercase assigned
  ISO alpha-2 membership, excluding XK. Values must match their profile's character set and
  positional separators; no global case folding, separator removal or Unicode digit conversion
  occurs. Greek and Mongolian profiles explicitly permit native letters; case variants are accepted
  only where documented. Unsupported countries fail without a generic fallback. Profiles have
  partial coverage and can be format-only; controls and fields are checked only as documented in
  docs/NATIONAL-IDS.md. Does not establish issuance, current status, ownership, nationality or
  identity. Preserve profile sources, limits and the complete 249-code matrix in
  `docs/NATIONAL-IDS.md` when adding or changing schemes. Never substitute unrelated credential
  categories or introduce a generic fallback for an unsupported country.
- `isValidDriverLicenseNumber`: Trims the number and jurisdiction code, then selects an exact
  uppercase implemented national or qualified jurisdiction. US, CA and AU require
  state/province/territory codes such as US-CA, CA-ON and AU-NSW. GB selects DVLA; GB-NIR selects
  DVA. Numbers retain their profile's character set, positional separators and padding; no case
  folding or general separator removal occurs. Unknown jurisdictions fail. Profiles can be
  format-only or cover limited generations; encoded fields and controls are checked only as
  documented in docs/DRIVER-LICENSES.md. Does not establish issuance, identity, expiry, revocation
  or entitlement to drive. Preserve sources, scoped generations and the jurisdiction matrix in
  `docs/DRIVER-LICENSES.md` when extending profiles.
- `isValidIPv4`: Trims the whole address, then checks exactly four nonblank dot-separated parts
  using the existing Number() conversion and inclusive range 0–255. Parts can retain leading zeros,
  surrounding whitespace, signs, numeric-base prefixes and exponent notation. Values need not be
  integers after conversion; prior rounding or underflow is not repaired. This permissive profile is
  broader than canonical dotted decimal and is not shared by strict private/public IP checks or
  embedded IPv4 tails. Does not check assignment or reachability. `isValidIPv6`: Accepts full,
  compressed and mixed IPv4/IPv6 strings in either hexadecimal case after trimming. One :: must
  replace at least one group. Embedded IPv4 octets require ASCII decimal 0–255 without leading
  zeros. An optional literal %zone uses [0-9A-Za-z_.:~-]+ without interface lookup, decoding or
  scope enforcement. Interior whitespace, bracketed literals, ports, CIDR wrappers and URLs fail.
  Checks syntax without assignment, reachability or interface-existence checks.
- `isValidUrl`: Accepts absolute HTTP(S) URLs with explicit :// and a nonempty host after trimming.
  Credentials, ports, paths, queries and fragments are supported. Rejects interior raw whitespace,
  C0/C1 controls, backslashes, forbidden ASCII punctuation, lone surrogates and malformed percent
  escapes. Native WHATWG parsing handles IDNA, IP syntax, ports and normalization, including legacy
  IPv4 forms. DNS-style host labels are checked after IDNA conversion, permitting single-label hosts
  and a final root dot without a TLD allowlist. Relative URLs, other schemes and IPv6 zones fail.
  Does not establish registration, reachability, ownership, content safety or canonical spelling.
- `isValidSlug`: Requires nonempty ASCII letters in either case, digits and hyphen-minus after
  trimming. Hyphen placement is unchecked, so leading, trailing, repeated and hyphen-only inputs
  pass without a length cap. Interior whitespace, Unicode, transliteration and percent-encoded forms
  are unsupported. Does not check uniqueness, reserved words or route availability.
- `hasConfusableCharacters(value: string): boolean` flags any non-ASCII code point in the
  bundled Unicode 17.0.0 confusables subset with entirely printable ASCII mapping targets,
  plus all fullwidth ASCII forms U+FF01–U+FF5E. ASCII-only and empty strings and non-string
  runtime inputs return `false`. There is no normalization, decoding, coercion or mixed-script
  requirement. This heuristic can flag legitimate text and does not implement full UTS #39
  comparison, invisible detection or a safety verdict. Keep the pinned source, license,
  selection policy, counts and digest tests aligned with `docs/API.md` when refreshing data.
- `isDisposableEmail`: Checks a bare address with a 1–64 character ASCII dot-atom local part and an
  ASCII DNS domain without a trailing dot. Looks up the domain and its parents at label boundaries,
  ignoring domain case, in the bundled CC0 snapshot. Performs no IDNA conversion or network lookup;
  a match does not establish mailbox existence or deliverability. Keep the upstream revision,
  dataset and refresh instructions in `docs/API.md` aligned when updating the snapshot.
- `isValidPrivateIp`: Trims the literal and checks strict decimal IPv4, or full/compressed/mixed
  IPv6, for RFC 1918 IPv4 ranges or RFC 4193 fc00::/7. Both fc00::/8 and fd00::/8 are accepted
  without ULA-allocation or Global-ID checks. IPv4-mapped IPv6 follows its embedded IPv4 value;
  other transition forms do not. Leading-zero octets, interior whitespace, zones and wrappers fail.
  Loopback, link-local, CGNAT and other special ranges outside those blocks fail; rejection does not
  establish public routability. Does not check assignment or safety.
- `isValidPublicIp`: Trims the literal and uses the offline IANA snapshot in
  public-ip-ranges.enum.ts. IPv4 excludes all special-purpose parent blocks, multicast and reserved
  space. IPv6 requires a bundled regional-registry allocation and excludes special-purpose
  subranges, even when marked globally reachable. IPv4-mapped IPv6 follows the embedded IPv4 value;
  other transition forms do not. Syntax follows strict ipAddressToInteger rules, without zones or
  wrappers. Passing establishes the bundled prefix policy without individual assignment, current
  routing or reachability checks. Keep the snapshot, sources, API policy and boundary tests aligned
  when updating registry data.
- `isValidSemver`: Checks SemVer 2.0.0 syntax after trimming, including optional prerelease and
  build metadata. Core numbers and entirely numeric prerelease identifiers reject leading zeros
  except 0; numeric build identifiers permit them. Identifiers use nonempty dot-separated ASCII
  letters/digits/hyphens. No numeric conversion or length cap occurs. Interior whitespace, prefixes
  and version ranges fail. Does not check release existence, precedence or release-policy
  compliance.
- `isValidCronExpression`: Checks five-field crontab syntax in minute, hour, day-of-month, month and
  weekday order. After trimming, fields use ASCII spaces or tabs as delimiters. Accepts values,
  wildcards, lists, ascending ranges and positive safe-integer steps on wildcards or ranges. Numeric
  items permit leading zeros. Three-letter English month and weekday names ignore case; 0 and 7 both
  mean Sunday. Interior line breaks and other whitespace, macros, commands and other dialects fail.
  Fields are checked independently without finding matching dates.
- `isValidJson`: Checks one complete RFC 8259 JSON text with native JSON.parse and no reviver after
  trimming. Any top-level value passes, including scalars and null. Surrounding ECMAScript
  whitespace, including a byte-order mark, is removed; only JSON whitespace is accepted between
  tokens. JSON5/JSONC, empty strings and multiple values fail. Duplicate keys, numbers outside
  double range and lone surrogates can pass. Parses the whole value without a size/depth cap; does
  not validate schema, UTF-8 transport, key uniqueness or numeric precision.
- `isValidBase64`: Checks padded RFC 4648 section 4 base64 using ASCII letters, digits, + and / in
  whole four-character quanta, with = or == only at the end. The empty string, including trimmed
  whitespace-only input, passes as zero bytes. Interior whitespace, unpadded forms, base64url and
  data: prefixes fail. Nonzero padding bits pass; nothing is decoded. The length check stays outside
  the regular expression to avoid stack overflow on large strings. Keep the length check outside the
  regular expression: repeating 4-character groups in the pattern throws a RangeError from about 3.7
  million characters.
- `isValidJwt`: Checks the three-part JWS compact JWT format after trimming the whole token.
  Segments require canonical unpadded base64url with zero unused bits and no interior whitespace.
  The protected header and claims must decode to UTF-8 JSON objects without a leading byte-order
  mark. The header requires visible ASCII alg and permits b64 only as true. The signature is empty
  exactly for alg none. Encrypted, nested and detached-payload forms fail. Signature bytes are
  opaque: algorithm support, signature verification, claims and authenticity are outside this format
  check.
- `isValidHex`: Requires nonempty ASCII hexadecimal digits in either case after trimming. The prefix
  option defaults to forbidden and permits optional or required for one leading 0x or 0X. Inclusive
  minLength/maxLength count digits, including leading zeros and excluding the prefix; defaults are 1
  and Infinity. Finite limits must be positive safe integers; reversed bounds fail. Odd and even
  lengths are supported. Signs, separators, #, interior whitespace and Unicode digits fail.
  Malformed options and null/array/non-object options fail; getter errors propagate. No numeric
  conversion or decoding occurs.
- `isValidUsername`: Trims the username before length and character checks. Always permits ASCII
  letters in either case and digits. allowedSymbols lists literal permitted punctuation, replacing
  the underscore default; an empty string permits no symbols. Symbols must be among the 32 printable
  ASCII punctuation characters. Length defaults to 3–32; minLength must be a positive safe integer
  and maxLength a safe integer or Infinity. Reversed bounds fail; symbol placement and composition
  are unchecked. Interior spaces and Unicode always fail. Malformed fields and null/array/non-object
  options fail without coercion; getter errors propagate. Does not check availability,
  case-insensitive uniqueness, reserved names or impersonation.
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
- `isValidMod97`: Validates nonempty ASCII digits after trimming before delegating to mod97 and
  requiring remainder one. Zero and multiples of 97 fail. Leading zeros, arbitrary lengths and
  values beyond safe-integer precision are supported without whole-number conversion. Interior
  whitespace, separators, letters, rearrangement and Unicode conversion are unsupported. Callers
  prepare their scheme's decimal sequence; passing establishes only mathematical consistency.
- `isValidMod11`: Delegates to decimalModulus(input, 11) after trimming and requires remainder zero.
  Requires nonempty ASCII decimal digits; zero and all-zero strings pass. Leading zeros and
  arbitrary lengths are preserved without whole-number conversion. Interior whitespace, separators,
  letters and Unicode digits fail. This is unweighted whole-number divisibility; weighted schemes, X
  controls and hybrid MOD 11,10 are separate. Does not establish identifier structure or issuance.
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
- Vitest discovers only `src/**/*.unit.test.ts`. Colocate library suites with implementations and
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
- Add `test/` only when shared fixtures or helpers are needed; library suites remain under `src/`.
  Register any necessary global setup explicitly in `vitest.config.ts`.
- Tooling tests for repository lint rules live in `eslint/*.unit.test.js` and run with Node.js's
  built-in test runner via `npm run test:lint`. Keep temporary filesystem fixtures isolated and
  remove them after each test. These files are outside library coverage and package emission.
- Coverage requires **100% functions, branches, lines, and statements for each source file**.
  It includes `index.ts` and `src/**/*.ts`, including unimported implementations, and excludes
  tests and declaration files. Do not lower thresholds or exclude code to bypass a failure.
  Assertions must verify correctness as well as execute branches.

For code changes, run formatting, linting, lint-rule tests, type checking, the full coverage suite,
and the build before finishing. Focused tests help during development but do not replace the full
checks. For documentation-only changes, check formatting and any affected examples or links. Report the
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
  configurations. Linting and lint-rule tests additionally run on the `.nvmrc` version. CI also
  installs a package tarball in a clean consumer and verifies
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

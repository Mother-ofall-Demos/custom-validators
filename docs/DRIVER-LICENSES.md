# Driving-licence number validation

`isValidDriverLicenseNumber(value, jurisdictionCode)` checks the selected jurisdiction's
implemented licence-number profile synchronously and offline. It uses built-ins and internal
utilities, with no new dependencies, network calls or current-date lookup.

The registry contains **99 profiles**, reviewed on **21 November 2026**: **51 US** issuing
jurisdictions (50 states and DC), **13 Canadian** provinces and territories, **8 Australian**
states and territories, and **27 other national/regional** profiles. This is a set of sourced
profiles, not complete worldwide coverage or a guarantee of every historical format.

## Selecting the jurisdiction

```ts
import {
    isValidDriverLicenseNumber,
    type DriverLicenseJurisdiction,
} from '@mother-ofall-demos/custom-validators';

const jurisdiction: DriverLicenseJurisdiction = 'US-CA';
isValidDriverLicenseNumber('A1234567', jurisdiction); // true (synthetic)
isValidDriverLicenseNumber('12345678', 'US-CA'); // false
isValidDriverLicenseNumber('12345678', 'US-TX'); // true (synthetic)
isValidDriverLicenseNumber('01234567', 'CA-BC'); // true (synthetic)
isValidDriverLicenseNumber('MORGA657054SM9IJ', 'GB'); // true (DVLA specimen)
isValidDriverLicenseNumber('12345678', 'GB-NIR'); // true (synthetic DVA shape)
isValidDriverLicenseNumber('12345678', 'US'); // false (state required)
isValidDriverLicenseNumber('A1234567', 'US-ZZ'); // false (unknown jurisdiction)
```

- Supply an uppercase code from the table; surrounding whitespace is trimmed from both arguments.
  `US`, `CA` and `AU` alone return `false`;
  the issuing state, province or territory must be supplied. There is no automatic country
  inference, state inference, union of all regional formats, or generic fallback.
- `GB` specifically selects the Great Britain DVLA number. Northern Ireland's eight-digit
  DVA number requires `GB-NIR`. `UK`, other aliases and unlisted subdivision codes are not
  recognized. National codes such as `GR` select the documented national profile.
- The string parameter permits dynamic input; the exported `DriverLicenseJurisdiction` union
  provides the exact implemented keys for callers who want compile-time selection.
- Non-string runtime arguments return `false`, without coercion or ordinary-input exceptions.
  Empty values and inherited-property names such as `constructor` return `false`.

## Input contract and limitations

- After ECMAScript `String.prototype.trim()`, values must match the **entire** documented
  expression. Letters are uppercase ASCII and digits are ASCII. There is no case folding,
  Unicode conversion or indiscriminate punctuation removal. Surrounding newlines are trimmed;
  interior whitespace is accepted only where documented.
- Separators and padding appear only where specified: the Canadian Alberta six-three hyphen,
  Canadian Manitoba/Nova Scotia asterisks, Italian separator alternatives, Maltese spaces,
  Polish slashes, Portuguese hyphen/space, and Korean positional hyphens. Other profiles use
  the unseparated recording representation; a card's printed grouping may be unsupported.
- Leading zeros are preserved. Long strings are never converted wholesale to JavaScript
  numbers. GB converts only short date fields and Ontario only its final two digits.
- Additional checks apply only as listed. Great Britain checks trailing surname padding and
  a possible birth date, including leap days and the female month offset. Its short year is
  interpreted in 2000–2099 solely to test a possible Gregorian date; this does not establish
  the holder's century or age. Ontario checks its documented final day range of 01–31,
  without claiming a complete birth-date check. Spain checks the DNI/NIE MOD 23 letter,
  reusing the internal national-ID algorithm because DGT explicitly uses those numbers.
- Most profiles are format-only. In particular, the German reference identifies a checksum,
  but its construction is not verified here; an incorrect German control can pass. UK security
  characters, name correspondence, regional allocations and other unverified controls are not
  checked. Never interpret a format-only match as a verified checksum or complete national rule.
- A licence number is distinct from card numbers, issue/version numbers, ICBC's appended
  client check digit and other document references. These fields must not be concatenated.
  Ireland selects the permanent NDLS driver number, not an unverified document serial.
- A matching shape does not establish issuance, identity, ownership, expiry, revocation,
  licence class, registration or entitlement to drive. Some non-driver identification cards
  share the same number layout and cannot be distinguished by shape alone. No minimum age,
  current-year cutoff or guessed reserved sequence is imposed.
- Every profile is limited to its stated source and scope. Government and issuer evidence
  takes precedence where verified. BRB, Microsoft Purview and RapidID profiles describe those
  publishers' reference/input formats; they are not complete issuer specifications. An absent
  jurisdiction is unsupported, rather than assigned an invented numeric/alphanumeric rule.

## Implemented profiles

The expressions describe accepted values, including positional separators. The implementation
also requires an exact full-input match. `Fields` denotes only the encoded fields described
above. Scope notes below identify historical, source and control limitations.

| Jurisdiction | Name                         | Accepted expression                                                                      | Additional checks | Sources                                              |
| ------------ | ---------------------------- | ---------------------------------------------------------------------------------------- | ----------------- | ---------------------------------------------------- |
| `AT`         | Austria                      | `[0-9]{8}`                                                                               | Format only       | [1](#source-1)                                       |
| `AU-ACT`     | Australian Capital Territory | `[0-9]{1,10}`                                                                            | Format only       | [2](#source-2)                                       |
| `AU-NSW`     | New South Wales              | `[A-Z0-9]{6,8}`                                                                          | Format only       | [2](#source-2)                                       |
| `AU-NT`      | Northern Territory           | `[0-9]{1,10}`                                                                            | Format only       | [2](#source-2)                                       |
| `AU-QLD`     | Queensland                   | `[0-9]{8,9}`                                                                             | Format only       | [2](#source-2)                                       |
| `AU-SA`      | South Australia              | `[A-Z0-9]{6}`                                                                            | Format only       | [2](#source-2)                                       |
| `AU-TAS`     | Tasmania                     | `[A-Z0-9]{6,8}`                                                                          | Format only       | [2](#source-2)                                       |
| `AU-VIC`     | Victoria                     | `[0-9]{1,10}`                                                                            | Format only       | [2](#source-2)                                       |
| `AU-WA`      | Western Australia            | `[0-9]{7}`                                                                               | Format only       | [2](#source-2), [3](#source-3)                       |
| `BE`         | Belgium                      | `[0-9]{10}`                                                                              | Format only       | [4](#source-4)                                       |
| `BG`         | Bulgaria                     | `[0-9]{9}`                                                                               | Format only       | [5](#source-5)                                       |
| `CA-AB`      | Alberta                      | `(?:[0-9]{5,9}\|[0-9]{6}-[0-9]{3})`                                                      | Format only       | [6](#source-6), [7](#source-7)                       |
| `CA-BC`      | British Columbia             | `[0-9]{7,8}`                                                                             | Format only       | [6](#source-6), [8](#source-8)                       |
| `CA-MB`      | Manitoba                     | `[A-Z][A-Z*]{4}[A-Z][A-Z*][A-Z0-9]{2}[0-9][A-Z0-9]{2}[0-9]`                              | Format only       | [6](#source-6)                                       |
| `CA-NB`      | New Brunswick                | `[0-9]{5,7}`                                                                             | Format only       | [6](#source-6), [7](#source-7)                       |
| `CA-NL`      | Newfoundland and Labrador    | `[A-Z][0-9]{9}`                                                                          | Format only       | [6](#source-6)                                       |
| `CA-NS`      | Nova Scotia                  | `[A-Z][A-Z*]{4}[0-9]{9}`                                                                 | Format only       | [6](#source-6)                                       |
| `CA-NT`      | Northwest Territories        | `[0-9]{9}`                                                                               | Format only       | [6](#source-6)                                       |
| `CA-NU`      | Nunavut                      | `[0-9]{5}`                                                                               | Format only       | [6](#source-6)                                       |
| `CA-ON`      | Ontario                      | `[A-Z][0-9]{14}`                                                                         | Day 01–31         | [6](#source-6), [9](#source-9)                       |
| `CA-PE`      | Prince Edward Island         | `[0-9]{5,6}`                                                                             | Format only       | [6](#source-6), [7](#source-7)                       |
| `CA-QC`      | Quebec                       | `[A-Z][0-9]{12}`                                                                         | Format only       | [6](#source-6)                                       |
| `CA-SK`      | Saskatchewan                 | `[0-9]{8}`                                                                               | Format only       | [6](#source-6)                                       |
| `CA-YT`      | Yukon                        | `[0-9]{6}`                                                                               | Format only       | [6](#source-6)                                       |
| `CY`         | Cyprus                       | `[0-9]{12}`                                                                              | Format only       | [10](#source-10)                                     |
| `DE`         | Germany                      | `[A-Z0-9][0-9]{2}[A-Z0-9]{6}[0-9][A-Z0-9]`                                               | Format only       | [11](#source-11)                                     |
| `DK`         | Denmark                      | `[0-9]{8}`                                                                               | Format only       | [12](#source-12)                                     |
| `EE`         | Estonia                      | `ET[0-9]{6}`                                                                             | Format only       | [13](#source-13)                                     |
| `ES`         | Spain                        | `(?:[0-9]{8}\|[XYZ][0-9]{7})[A-Z]`                                                       | MOD 23            | [14](#source-14), [15](#source-15)                   |
| `GB`         | Great Britain (DVLA)         | `[A-Z][A-Z9]{4}[0-9]{6}[A-Z][A-Z9][0-9][A-Z0-9]{2}`                                      | Padding + date    | [16](#source-16)                                     |
| `GB-NIR`     | Northern Ireland (DVA)       | `[0-9]{8}`                                                                               | Format only       | [17](#source-17), [18](#source-18)                   |
| `GR`         | Greece                       | `[0-9]{9}`                                                                               | Format only       | [19](#source-19)                                     |
| `HR`         | Croatia                      | `[0-9]{8}`                                                                               | Format only       | [20](#source-20)                                     |
| `HU`         | Hungary                      | `[A-Z]{2}[0-9]{6}`                                                                       | Format only       | [21](#source-21)                                     |
| `IE`         | Ireland                      | `[0-9]{9}`                                                                               | Format only       | [22](#source-22)                                     |
| `IT`         | Italy                        | `[A-Z][A-Z0-9](?: \|-\| - )?[A-Z0-9]{7}(?: \|-\| - )?[A-Z]`                              | Format only       | [23](#source-23)                                     |
| `JP`         | Japan                        | `[0-9]{12}`                                                                              | Format only       | [24](#source-24)                                     |
| `KR`         | South Korea                  | `(?:[0-9]{2}-?[0-9]{6}-?[0-9]{2}\|(?:1[1-9]\|2[0-6]\|28)-?[0-9]{2}-?[0-9]{6}-?[0-9]{2})` | Format only       | [25](#source-25)                                     |
| `LT`         | Lithuania                    | `[0-9]{8}`                                                                               | Format only       | [26](#source-26)                                     |
| `LV`         | Latvia                       | `[A-Z]{3}[0-9]{6}`                                                                       | Format only       | [27](#source-27)                                     |
| `MT`         | Malta                        | `[A-Z0-9]{2} ?[0-9]{3} ?[0-9]{3}`                                                        | Format only       | [28](#source-28)                                     |
| `NL`         | Netherlands                  | `[0-9]{10}`                                                                              | Format only       | [29](#source-29)                                     |
| `NZ`         | New Zealand                  | `[A-Z]{2}[0-9]{6}`                                                                       | Format only       | [30](#source-30)                                     |
| `PL`         | Poland                       | `[0-9]{5}/[0-9]{2}/(?:[0-9]{4}\|[0-9]{7})`                                               | Format only       | [31](#source-31)                                     |
| `PT`         | Portugal                     | `(?:[A-Z]{2}-[0-9]{5,6}\|[A-Z]-(?:[0-9]{6}\|[0-9]{8})) [0-9]`                            | Format only       | [32](#source-32)                                     |
| `RO`         | Romania                      | `[A-Z0-9][0-9]{8}`                                                                       | Format only       | [33](#source-33)                                     |
| `SI`         | Slovenia                     | `[0-9]{9}`                                                                               | Format only       | [34](#source-34)                                     |
| `SK`         | Slovakia                     | `[A-Z0-9][0-9]{7}`                                                                       | Format only       | [35](#source-35)                                     |
| `US-AK`      | Alaska                       | `[0-9]{7}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-AL`      | Alabama                      | `[0-9]{7,8}`                                                                             | Format only       | [37](#source-37), [36](#source-36)                   |
| `US-AR`      | Arkansas                     | `[0-9]{9}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-AZ`      | Arizona                      | `[A-Z][0-9]{8}`                                                                          | Format only       | [36](#source-36)                                     |
| `US-CA`      | California                   | `[A-Z][0-9]{7}`                                                                          | Format only       | [36](#source-36)                                     |
| `US-CO`      | Colorado                     | `[0-9]{9}`                                                                               | Format only       | [38](#source-38), [36](#source-36)                   |
| `US-CT`      | Connecticut                  | `[0-9]{9}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-DC`      | District of Columbia         | `[0-9]{7}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-DE`      | Delaware                     | `[0-9]{1,7}`                                                                             | Format only       | [36](#source-36)                                     |
| `US-FL`      | Florida                      | `[A-Z][0-9]{12}`                                                                         | Format only       | [39](#source-39), [40](#source-40), [36](#source-36) |
| `US-GA`      | Georgia                      | `[0-9]{9}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-HI`      | Hawaii                       | `H[0-9]{8}`                                                                              | Format only       | [36](#source-36)                                     |
| `US-IA`      | Iowa                         | `[0-9]{3}[A-Z]{2}[0-9]{4}`                                                               | Format only       | [36](#source-36)                                     |
| `US-ID`      | Idaho                        | `[A-Z]{2}[0-9]{6}[A-Z]`                                                                  | Format only       | [36](#source-36)                                     |
| `US-IL`      | Illinois                     | `[A-Z][0-9]{11}`                                                                         | Format only       | [36](#source-36)                                     |
| `US-IN`      | Indiana                      | `[0-9]{10}`                                                                              | Format only       | [41](#source-41), [36](#source-36)                   |
| `US-KS`      | Kansas                       | `(?:K[0-9]{8}\|[0-9]{9})`                                                                | Format only       | [42](#source-42), [36](#source-36)                   |
| `US-KY`      | Kentucky                     | `[A-Z][0-9]{8}`                                                                          | Format only       | [36](#source-36)                                     |
| `US-LA`      | Louisiana                    | `0[0-9]{8}`                                                                              | Format only       | [36](#source-36)                                     |
| `US-MA`      | Massachusetts                | `(?:SA[0-9]{7}\|S[0-9]{8})`                                                              | Format only       | [36](#source-36)                                     |
| `US-MD`      | Maryland                     | `(?:[A-Z][0-9]{12}\|MD[0-9]{11})`                                                        | Format only       | [43](#source-43), [36](#source-36)                   |
| `US-ME`      | Maine                        | `[0-9]{7}`                                                                               | Format only       | [44](#source-44), [36](#source-36)                   |
| `US-MI`      | Michigan                     | `[A-Z][0-9]{12}`                                                                         | Format only       | [36](#source-36)                                     |
| `US-MN`      | Minnesota                    | `[A-Z][0-9]{12}`                                                                         | Format only       | [36](#source-36)                                     |
| `US-MO`      | Missouri                     | `[A-Z][0-9]{9}`                                                                          | Format only       | [36](#source-36)                                     |
| `US-MS`      | Mississippi                  | `[0-9]{9}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-MT`      | Montana                      | `(?:[A-Z]{3}[0-9]{10}\|[0-9]{13})`                                                       | Format only       | [36](#source-36)                                     |
| `US-NC`      | North Carolina               | `[0-9]{12}`                                                                              | Format only       | [36](#source-36)                                     |
| `US-ND`      | North Dakota                 | `[A-Z]{3}[0-9]{6}`                                                                       | Format only       | [36](#source-36)                                     |
| `US-NE`      | Nebraska                     | `[A-Z][0-9]{8}`                                                                          | Format only       | [36](#source-36)                                     |
| `US-NH`      | New Hampshire                | `(?:[A-Z]{3}[0-9]{8}\|[0-9]{2}[A-Z]{3}[0-9]{5})`                                         | Format only       | [36](#source-36)                                     |
| `US-NJ`      | New Jersey                   | `[A-Z][0-9]{14}`                                                                         | Format only       | [36](#source-36)                                     |
| `US-NM`      | New Mexico                   | `[0-9]{9}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-NV`      | Nevada                       | `[0-9]{12}`                                                                              | Format only       | [36](#source-36)                                     |
| `US-NY`      | New York                     | `[0-9]{9}`                                                                               | Format only       | [45](#source-45), [36](#source-36)                   |
| `US-OH`      | Ohio                         | `[A-Z]{2}[0-9]{6}`                                                                       | Format only       | [36](#source-36)                                     |
| `US-OK`      | Oklahoma                     | `[A-Z][0-9]{9}`                                                                          | Format only       | [36](#source-36)                                     |
| `US-OR`      | Oregon                       | `(?:[A-Z][0-9]{6}\|[0-9]{7})`                                                            | Format only       | [36](#source-36)                                     |
| `US-PA`      | Pennsylvania                 | `[0-9]{8}`                                                                               | Format only       | [46](#source-46), [36](#source-36)                   |
| `US-RI`      | Rhode Island                 | `(?:[0-9]{7,8}\|V[0-9]{6})`                                                              | Format only       | [36](#source-36)                                     |
| `US-SC`      | South Carolina               | `[0-9]{6,11}`                                                                            | Format only       | [36](#source-36)                                     |
| `US-SD`      | South Dakota                 | `[0-9]{8}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-TN`      | Tennessee                    | `[0-9]{7,9}`                                                                             | Format only       | [36](#source-36)                                     |
| `US-TX`      | Texas                        | `[0-9]{8}`                                                                               | Format only       | [36](#source-36)                                     |
| `US-UT`      | Utah                         | `[0-9]{4,10}`                                                                            | Format only       | [36](#source-36)                                     |
| `US-VA`      | Virginia                     | `[A-Z][0-9]{8}`                                                                          | Format only       | [36](#source-36)                                     |
| `US-VT`      | Vermont                      | `(?:[0-9]{8}\|[0-9]{7}A)`                                                                | Format only       | [36](#source-36)                                     |
| `US-WA`      | Washington                   | `WDL[A-Z0-9]{9}`                                                                         | Format only       | [47](#source-47), [36](#source-36)                   |
| `US-WI`      | Wisconsin                    | `[A-Z][0-9]{13}`                                                                         | Format only       | [36](#source-36)                                     |
| `US-WV`      | West Virginia                | `(?:[A-Z][0-9]{6}\|[A-Z]{2}[0-9]{5})`                                                    | Format only       | [36](#source-36)                                     |
| `US-WY`      | Wyoming                      | `[0-9]{9}`                                                                               | Format only       | [36](#source-36)                                     |

## Profile scope

### AT — Austria

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### AU-ACT — Australian Capital Territory

RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.

### AU-NSW — New South Wales

RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.

### AU-NT — Northern Territory

RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.

### AU-QLD — Queensland

RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.

### AU-SA — South Australia

RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.

### AU-TAS — Tasmania

RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.

### AU-VIC — Victoria

RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.

### AU-WA — Western Australia

RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.

### BE — Belgium

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### BG — Bulgaria

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### CA-AB — Alberta

FMCSA layout plus the additional numeric lengths in the named Microsoft reference; AB also accepts its exact six-three printed hyphen grouping. Other versions and controls remain unverified.

### CA-BC — British Columbia

Seven digits on older cards or eight digits after the July 2023 change; excludes the separately appended client-number check digit.

### CA-MB — Manitoba

FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified. Asterisks are permitted only in the explicitly documented padding positions; punctuation is not otherwise removed.

### CA-NB — New Brunswick

FMCSA layout plus the additional numeric lengths in the named Microsoft reference; AB also accepts its exact six-three printed hyphen grouping. Other versions and controls remain unverified.

### CA-NL — Newfoundland and Labrador

FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.

### CA-NS — Nova Scotia

FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified. Asterisks are permitted only in the explicitly documented padding positions; punctuation is not otherwise removed.

### CA-NT — Northwest Territories

FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.

### CA-NU — Nunavut

FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.

### CA-ON — Ontario

One letter/fourteen digits, including the official final-day range 01–31. Complete encoded birth date, name correspondence and controls remain unchecked; use the unseparated recording form.

### CA-PE — Prince Edward Island

FMCSA layout plus the additional numeric lengths in the named Microsoft reference; AB also accepts its exact six-three printed hyphen grouping. Other versions and controls remain unverified.

### CA-QC — Quebec

FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.

### CA-SK — Saskatchewan

FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.

### CA-YT — Yukon

FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.

### CY — Cyprus

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### DE — Germany

Eleven-character card-licence profile, with numeric positions 2–3 and 10. The published reference identifies a checksum, but its construction is not verified here: an incorrect control can pass this format-only profile.

### DK — Denmark

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### EE — Estonia

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### ES — Spain

DGT explicitly uses DNI/NIE for the driving entitlement. Current DNI/NIE control letters use MOD 23; tax-only K/L/M identifiers and older unverified licence representations are excluded.

### GB — Great Britain (DVLA)

Sixteen-character DVLA driver number; trailing surname padding and possible calendar birth date with female month offset are checked. Security characters, names and initials are not verified. The separate two-digit issue number is excluded; Northern Ireland uses GB-NIR.

### GB-NIR — Northern Ireland (DVA)

Eight-digit DVA driver number; distinct from the sixteen-character DVLA scheme and the card issue number.

### GR — Greece

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### HR — Croatia

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### HU — Hungary

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### IE — Ireland

NDLS permanent driver number, field 4d on plastic cards or field 5 on paper licences. This does not validate a separately printed document serial.

### IT — Italy

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### JP — Japan

Twelve-digit Microsoft reference profile; prefecture/year allocation, reissue fields and any control algorithm are not verified.

### KR — South Korea

Microsoft reference ten/twelve-digit layouts, with optional positional hyphens. Twelve-digit regional prefixes are 11–26 or 28; encoded fields and other generations are unverified.

### LT — Lithuania

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### LV — Latvia

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### MT — Malta

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### NL — Netherlands

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### NZ — New Zealand

NZTA driver number only; the separate version number is excluded. Issuance and any allocation restrictions are not checked.

### PL — Poland

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### PT — Portugal

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### RO — Romania

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### SI — Slovenia

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### SK — Slovakia

Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.

### US-AK — Alaska

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-AL — Alabama

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-AR — Arkansas

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-AZ — Arizona

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-CA — California

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-CO — Colorado

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-CT — Connecticut

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-DC — District of Columbia

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-DE — Delaware

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-FL — Florida

Randomized modern and earlier numbers share this layout; do not universally infer a birth date or impose the former personal-data encoding.

### US-GA — Georgia

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-HI — Hawaii

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-IA — Iowa

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-ID — Idaho

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-IL — Illinois

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-IN — Indiana

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-KS — Kansas

Includes both K/eight-digit and nine-digit forms documented by the revenue service.

### US-KY — Kentucky

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-LA — Louisiana

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-MA — Massachusetts

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-MD — Maryland

Both the legacy letter/twelve-digit licence number and MD/eleven-digit customer identifier accepted by the official driver-record service.

### US-ME — Maine

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-MI — Michigan

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-MN — Minnesota

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-MO — Missouri

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-MS — Mississippi

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-MT — Montana

Reference lists three-letter/ten-digit and legacy thirteen-digit forms; other historical versions remain unverified.

### US-NC — North Carolina

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-ND — North Dakota

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-NE — Nebraska

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-NH — New Hampshire

Includes the reference's pre-October-2017 and later shapes; personal-data encodings are unchecked.

### US-NJ — New Jersey

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-NM — New Mexico

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-NV — Nevada

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-NY — New York

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-OH — Ohio

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-OK — Oklahoma

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-OR — Oregon

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-PA — Pennsylvania

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-RI — Rhode Island

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-SC — South Carolina

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-SD — South Dakota

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-TN — Tennessee

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-TX — Texas

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-UT — Utah

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-VA — Virginia

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-VT — Vermont

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-WA — Washington

Current WDL-prefixed numbers only; legacy personal-data formats and their controls are not implemented.

### US-WI — Wisconsin

Fourteen-character reference profile; other generations and personal-data controls remain unverified.

### US-WV — West Virginia

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

### US-WY — Wyoming

Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.

## Sources

<a id="source-1"></a>

1. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-austria-drivers-license-number).

<a id="source-2"></a>

2. [Published source](https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/).

<a id="source-3"></a>

3. [Published source](https://www.transport.wa.gov.au/about-us/legal-information/privacy).

<a id="source-4"></a>

4. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-belgium-drivers-license-number).

<a id="source-5"></a>

5. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-bulgaria-drivers-license-number).

<a id="source-6"></a>

6. [Published source](https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf).

<a id="source-7"></a>

7. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-canada-drivers-license-number).

<a id="source-8"></a>

8. [Published source](https://partners.icbc.com/assets/6cjn4yP78X3AOu0g5vLn1y/dln-faqs.pdf).

<a id="source-9"></a>

9. [Published source](https://designsystem.ontario.ca/components/preview/hint-text.html?componentPreview=true).

<a id="source-10"></a>

10. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-cyprus-drivers-license-number).

<a id="source-11"></a>

11. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-germany-drivers-license-number).

<a id="source-12"></a>

12. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-denmark-drivers-license-number).

<a id="source-13"></a>

13. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-estonia-drivers-license-number).

<a id="source-14"></a>

14. [Published source](https://www.dgt.es/export/sites/web-DGT/.galleries/downloads/transparencia/convenios/RCN-INT202400197_10.-2024.06.20.-Convenio-con-FIRMA-SES_signed-1.pdf).

<a id="source-15"></a>

15. [Published source](https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/).

<a id="source-16"></a>

16. [Published source](https://assets.publishing.service.gov.uk/media/688c6e8f6c7eb66caea94e04/ins57p-information-on-driving-licences.pdf).

<a id="source-17"></a>

17. [Published source](https://www.nidirect.gov.uk/articles/photocard-driving-licence-explained).

<a id="source-18"></a>

18. [Published source](https://www.nidirect.gov.uk/articles/creating-licence-check-code-user-guide).

<a id="source-19"></a>

19. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-greece-drivers-license-number).

<a id="source-20"></a>

20. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-croatia-drivers-license-number).

<a id="source-21"></a>

21. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-hungary-drivers-license-number).

<a id="source-22"></a>

22. [Published source](https://www.ndls.ie/help/faq.html).

<a id="source-23"></a>

23. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-italy-drivers-license-number).

<a id="source-24"></a>

24. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-japan-drivers-license-number).

<a id="source-25"></a>

25. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-south-korea-drivers-license-number).

<a id="source-26"></a>

26. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-lithuania-drivers-license-number).

<a id="source-27"></a>

27. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-latvia-drivers-license-number).

<a id="source-28"></a>

28. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-malta-drivers-license-number).

<a id="source-29"></a>

29. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-netherlands-drivers-license-number).

<a id="source-30"></a>

30. [Published source](https://nzta.govt.nz/driver-licences/driver-check/help).

<a id="source-31"></a>

31. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-poland-drivers-license-number).

<a id="source-32"></a>

32. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-portugal-drivers-license-number).

<a id="source-33"></a>

33. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-romania-drivers-license-number).

<a id="source-34"></a>

34. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-slovenia-drivers-license-number).

<a id="source-35"></a>

35. [Published source](https://learn.microsoft.com/en-us/purview/sit-defn-slovakia-drivers-license-number).

<a id="source-36"></a>

36. [Published source](https://mvr.brbpublications.com/license-formats).

<a id="source-37"></a>

37. [Published source](https://www.mvtrip.alabama.gov/News/ViewArticle/444).

<a id="source-38"></a>

38. [Published source](https://dmv.colorado.gov/help-with-address-change-process).

<a id="source-39"></a>

39. [Published source](https://www.flhsmv.gov/pdf/courts/utc/utccombinedmanual.pdf).

<a id="source-40"></a>

40. [Published source](https://www.flsenate.gov/Laws/Statutes/2026/Chapter322/All).

<a id="source-41"></a>

41. [Published source](https://www.in.gov/dA/76af20a530/mybmv-create-account.pdf?language_id=1).

<a id="source-42"></a>

42. [Published source](https://www.ksrevenue.gov/courts/downloads/CompiledDoc.pdf?v1=).

<a id="source-43"></a>

43. [Published source](https://egov.maryland.gov/mva/idvr/support/userguide).

<a id="source-44"></a>

44. [Published source](https://apps1.web.maine.gov/cgi-bin/bmv/drc/step1.pl).

<a id="source-45"></a>

45. [Published source](https://dmv.ny.gov/transaction-message/information-about-transaction-entries).

<a id="source-46"></a>

46. [Published source](https://www.pa.gov/agencies/dmv/faqs/driver-licensing-faqs/find-your-drivers-license-photo-id-number).

<a id="source-47"></a>

47. [Published source](https://lcb.wa.gov/sites/default/files/publications/licensing/RVP/RVP_Trainers-Guide-Korean_April%2014%202020.pdf).

## Extension and maintenance

Add sourced profiles to
[`DRIVER_LICENSE_RULES`](../src/enums/driver-license-rules.enum.ts), using the internal
[`DriverLicenseRule`](../src/types/driver-license-rule.type.ts) data type. Keep country and
regional rules separate and document accepted representations, controls and omitted generations.
Only the validator and jurisdiction type are public; the registry and algorithms remain internal.
The readonly TypeScript definitions do not freeze objects or regular expressions at runtime.

Add shared algorithms to `src/utilities/` and reuse existing checksum/date helpers. Add examples
and invalid cases alongside every profile change. The
[reference fixtures](../test/driver-license-reference-cases.json) contain synthetic or public
specimen examples; the colocated suites verify every registry entry, the package exports,
normalization boundaries, invalid prefixes, date boundaries and control failures.

Unlisted countries, US territories and other subdivisions need individual research. Existing
profiles also need further issuer evidence for unimplemented allocation, legacy and checksum
rules. In particular, the German checksum and historical Washington personal-data formats remain
unimplemented; no unsupported control algorithm is guessed.

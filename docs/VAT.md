# VAT validation support and sources

Audit date: 2026-11-05. `isValidVat(vat: string): boolean` performs deterministic, offline
format and mathematical validation. It never establishes registration, active status,
issuance, or permission to charge VAT. Examples below are checksum examples, not claims
about current registration. No runtime dependency or network service is used.

## Public prefix contract

The existing `VAT_PREFIXES` registry recognizes 31 prefixes for 30 jurisdictions. Resolution
uses the longest matching prefix. Surrounding ECMAScript whitespace is trimmed before validation.
Uppercase ASCII letters and digits are then required throughout; interior whitespace,
punctuation, lowercase and Unicode are rejected. Non-string inputs return `false` without coercion. Leading zeros
are preserved. `EL → GR`, `XI → GB`, and `CHE → CH` are intentional mappings. `GR`, `CH`,
`IM`, `MC`, and arbitrary ISO codes are not accepted as prefixes.

The string-only signature cannot select most countries' domestic identifiers. In particular,
`BR12ABC34501DE35`, `27AAPFU0939F1ZV`, and bare numeric identifiers return `false`.
An explicit-country validator would be a separate future API, with its own scheme selection
contract. Internal national rules are not public package exports and do not introduce prefixes.

| Jurisdiction | Prefix    | National portion                              | Implemented checks                                    | Reference                                                                                |
| ------------ | --------- | --------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| AT           | `AT`      | U + 8 digits                                  | Offset Luhn / weighted MOD 10                         | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/at/uid.py)  |
| BE           | `BE`      | 10 digits, beginning 0 or 1                   | 97 minus payload remainder; nonzero                   | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/be/vat.py)  |
| BG           | `BG`      | 9 or 10 digits                                | Entity, EGN, foreigner and other variants             | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/bg/vat.py)  |
| CH           | `CHE`     | 9 digits + MWST/TVA/IVA/TPV                   | Weighted MOD 11; unrepresentable control fails        | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ch/vat.py)  |
| CY           | `CY`      | 8 digits + letter; not beginning 12           | Position-dependent substitution MOD 26                | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cy/vat.py)  |
| CZ           | `CZ`      | 8, special 9, or dated 10 digits              | Entity, special individual, birth-number checks       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cz/dic.py)  |
| DE           | `DE`      | 9 digits; nonzero first digit                 | ISO 7064 MOD 11,10                                    | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/de/vat.py)  |
| DK           | `DK`      | 8 digits; nonzero first digit                 | Weighted MOD 11                                       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/dk/cvr.py)  |
| EE           | `EE`      | 9 digits                                      | Weighted MOD 10                                       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ee/kmkr.py) |
| GR           | `EL`      | 9 digits                                      | Powers-of-two weighted MOD 11, then MOD 10            | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gr/vat.py)  |
| ES           | `ES`      | 9 characters                                  | DNI/NIE/personal NIF/entity NIF variants              | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/nif.py)  |
| FI           | `FI`      | 8 digits                                      | Weighted MOD 11; remainder 1 cannot produce a digit   | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/fi/alv.py)  |
| FR           | `FR`      | 2 key characters + 9 digits                   | Numeric/alphabetic TVA key and applicable SIREN Luhn  | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/fr/tva.py)  |
| GB           | `GB / XI` | 9 digits or 12 with branch; GB extended GD/HA | Weighted MOD 97, standard/9755; GB extended controls  | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gb/vat.py)  |
| HR           | `HR`      | 11 digits                                     | ISO 7064 MOD 11,10                                    | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/hr/oib.py)  |
| HU           | `HU`      | 8 digits                                      | Weighted MOD 10                                       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/hu/anum.py) |
| IE           | `IE`      | 8 or 9 characters                             | Weighted MOD 23, legacy and two-letter variants       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ie/vat.py)  |
| IT           | `IT`      | 11 digits; allowed tax-office code            | Luhn; nonzero initial seven digits                    | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/it/iva.py)  |
| LT           | `LT`      | 9 or 12 digits; penultimate 1                 | Two-pass weighted MOD 11                              | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/lt/pvm.py)  |
| LU           | `LU`      | 8 digits                                      | Payload MOD 89 equals two-digit control               | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/lu/tva.py)  |
| LV           | `LV`      | 11 digits, first digit 4–9                    | Legal-entity weighted MOD 11; personal codes excluded | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/lv/pvn.py)  |
| MT           | `MT`      | 8 digits; nonzero first digit                 | Weighted MOD 37                                       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mt/vat.py)  |
| NL           | `NL`      | 9 digits + B + 2 nonzero establishment digits | Legacy eleven-test or full-identifier MOD 97          | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/nl/btw.py)  |
| NO           | `NO`      | 9 digits + MVA                                | Weighted MOD 11                                       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/no/mva.py)  |
| PL           | `PL`      | 10 digits                                     | Weighted MOD 11, exact final-digit comparison         | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pl/nip.py)  |
| PT           | `PT`      | 9 digits; nonzero first digit                 | Weighted MOD 11, with 0/1 remainder conversion        | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pt/nif.py)  |
| RO           | `RO`      | 2–10 digits; nonzero first digit              | Right-aligned CUI/CIF weights, multiply by 10         | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ro/cf.py)   |
| SE           | `SE`      | 10 digits + 01                                | Luhn over the initial ten digits                      | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/se/vat.py)  |
| SI           | `SI`      | 8 digits; nonzero first digit                 | Weighted MOD 11; residue zero is invalid              | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/si/ddv.py)  |
| SK           | `SK`      | 10 digits; restricted first/third digits      | Whole-number divisibility by 11                       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sk/dph.py)  |

## Variant decisions

- Bulgaria checks the nine-digit entity algorithm, including its second set of weights,
  or one of three ten-digit algorithms: EGN with a valid date, foreigner, or other taxpayer.
- Czechia checks entities, special nine-digit numbers beginning with 6, and ten-digit birth
  numbers with dates and a check digit. Historical nine-digit birth numbers have no checksum
  and return `false`.
- France checks numeric and both forms of alphabetic TVA keys, excluding I/O. Ordinary
  SIREN payloads must also pass Luhn. Monaco's `000` payloads use the French TVA key without
  requiring a SIREN Luhn check. `MC → FR` does not authorize an MC prefix.
- Spain selects DNI, NIE (X/Y/Z substitution), K/L/M personal NIF, or entity NIF. A/B/E/H
  require numeric control; P/Q/S require alphabetic control; remaining supported entity types
  permit either control representation. This preserves established reference behavior where
  sources disagree on additional entity letter restrictions. It does not verify taxpayer type.
- Ireland supports seven-digit payloads with one/two letters and legacy second-position
  letters. Historical `+`/`*` variants cannot satisfy the strict ASCII alphanumeric contract.
- Lithuania supports nine and twelve digits, requires the penultimate 1, and applies fallback
  weights when the initial remainder is 10.
- Latvia implements legal-entity PVN only. The reference implementation explicitly describes
  the old personal-code checksum as not independently confirmed. New personal codes have
  random remaining digits, according to [Latvia's population authority](https://www.pmlp.gov.lv/lv/personas-koda-maina).
  Neither personal variant succeeds under this boolean API.
- Netherlands supports the legacy eleven-test and post-2020 MOD 97 scheme over `NL` plus the
  entire identifier, with A=10…Z=35. Payload and establishment must be nonzero.
- Britain supports standard nine digits, twelve digits with an unchecked three-digit branch
  suffix, and extended GD/HA forms with a checksum and department range. Short GD/HA forms
  have no checksum and fail conservatively. Numeric weighted residues 0 and 42 are supported;
  the reference implementation's additional residue 55 lacks corroboration in the selected
  specifications and is deliberately rejected. `XI` uses the numeric schemes only. The
  shared `IM → GB` relationship does not introduce an IM prefix or prove Isle of Man registration.
- Romania implements the 2–10 digit CUI/CIF scheme. A personal CNP as a VAT identifier is
  disputed in the reference implementation and is not enabled.
- Slovakia implements ten-digit tax numbers with its documented third-digit restrictions
  and divisibility by 11. The disputed use of personal birth numbers is not enabled.
- Switzerland requires nine UID digits followed by MWST/TVA/IVA/TPV, without separators;
  a bare UID is not a complete VAT identifier. See the [Swiss tax authority](https://www.estv.admin.ch/de/unternehmens-identifikationsnummer-uid).
- Norway requires the MVA suffix, and Sweden requires its 01 suffix. No checksum is
  invented for an establishment or branch suffix where the national scheme provides none.

## Additional national schemes

The following 41 countries have tested internal rules but no recognized public prefix.
These rules deliberately identify the selected tax/business scheme. A national identifier
must not be confused with a country's distinct VAT registration number. In particular,
Japan's corporate number, Moldova's IDNO, Morocco's ICE, Ukraine's RNTRC and South Africa's
income-tax TIN do not cover their separate consumption-tax/VAT registration schemes.

| Country | Selected national identifier and limitations                                                                                                                                                             | Reference                                                                                 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| AR      | CUIT, 11 digits with recognized taxpayer types; weighted MOD 11 and mapped controls.                                                                                                                     | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ar/cuit.py)  |
| AU      | ABN, 11 digits; weighted MOD 89 with first-digit adjustment.                                                                                                                                             | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/au/abn.py)   |
| AZ      | VÖEN, 10 digits; ninth-position MOD 11 control, final taxpayer type 1/2.                                                                                                                                 | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/az/voen.py)  |
| BR      | CNPJ, numeric and uppercase alphanumeric 14-character variants; two MOD 11 controls.                                                                                                                     | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/br/cnpj.py)  |
| BY      | UNP, numeric organisations and Latin personal variants; distinct second-letter mapping.                                                                                                                  | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/by/unp.py)   |
| CA      | Nine-digit BN + RT + four account digits; Luhn on BN. Bare BN and RC/RM/RP are excluded.                                                                                                                 | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ca/bn.py)    |
| CL      | RUT, seven/eight payload digits plus digit/K; cyclic MOD 11.                                                                                                                                             | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cl/rut.py)   |
| CN      | 18-character USCC only; restricted 31-character alphabet and positional weights.                                                                                                                         | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cn/uscc.py)  |
| CO      | NIT, 8–16 digits; right-aligned prime weights and MOD 11 remainder conversion.                                                                                                                           | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/co/nit.py)   |
| DO      | Nine-digit RNC checksum; registration whitelists with nonconforming checksums are excluded.                                                                                                              | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/do/rnc.py)   |
| EC      | 13-digit RUC; natural, public, juridical, and documented overlapping variants; province/establishment checks.                                                                                            | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ec/ruc.py)   |
| GH      | P00/C00/G00/Q00/V00 TIN, seven serial digits and numeric/X control; Ghana Card is a distinct scheme.                                                                                                     | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gh/tin.py)   |
| GN      | Nine-digit NIFp, Luhn.                                                                                                                                                                                   | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gn/nifp.py)  |
| GT      | NIT, 2–12 characters; positional MOD 11 with numeric/K control.                                                                                                                                          | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gt/nit.py)   |
| ID      | Old 15-digit NPWP and zero-prefixed 16-digit NPWP; Luhn on the taxpayer portion. Nonzero-prefixed NIK has no verified checksum here.                                                                     | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/id/npwp.py)  |
| IL      | Nine-digit identity/tax equivalent, nonzero, Luhn.                                                                                                                                                       | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/il/idnr.py)  |
| IN      | Regular 15-character PAN-based GSTIN, state/UT codes 01–38 or 97/99; generalized Luhn MOD 36. Other GSTIN/UIN structures excluded.                                                                       | [Algorithm](https://github.com/naveenbhavnani/gstin-tools)                                |
| JP      | 13-digit corporate number, leading weighted MOD 9 control. T-prefixed consumption-tax invoice identifiers, particularly noncorporate ones, are not covered.                                              | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/jp/cn.py)    |
| KR      | 10-digit BRN; office/type/serial restrictions, weighted MOD 10 and ninth-digit carry.                                                                                                                    | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/kr/brn.py)   |
| MA      | 15-digit ICE, whole-number MOD 97 residue zero. Separate fiscal IF/VAT identifier is not covered.                                                                                                        | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ma/ice.py)   |
| MD      | 13-digit IDNO, weighted MOD 10. Separate seven-digit VAT registration is not covered.                                                                                                                    | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/md/idno.py)  |
| ME      | Eight-digit PIB, weighted MOD 11 with mapped control.                                                                                                                                                    | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/me/pib.py)   |
| MK      | 13-digit EDB, repeating weighted MOD 11.                                                                                                                                                                 | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mk/edb.py)   |
| MX      | Complete 12/13-character RFC, ASCII letters/ampersand, date and final MOD 11 control. Ñ, incomplete RFC, and nonconforming registered exceptions are excluded; name-derived homoclave is not recomputed. | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mx/rfc.py)   |
| MZ      | Nine-digit NUIT, weighted MOD 11 with residue-10 mapping.                                                                                                                                                | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mz/nuit.py)  |
| NZ      | 8/9-digit IRD, zero-padding for calculation, primary/fallback MOD 11 and updated range.                                                                                                                  | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/nz/ird.py)   |
| PE      | 11-digit RUC, taxpayer types 10/15/17/20 and MOD 11 control.                                                                                                                                             | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pe/ruc.py)   |
| PY      | 2–9 digit RUC, positional MOD 11. Leading zeros retained.                                                                                                                                                | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/py/ruc.py)   |
| RS      | Nine-digit PIB, ISO 7064 MOD 11,10.                                                                                                                                                                      | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/rs/pib.py)   |
| RU      | 10-digit company and 12-digit personal INN; one or two MOD 11 controls.                                                                                                                                  | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ru/inn.py)   |
| SG      | ROB, ROC and other-entity UEN weighted letter variants; dedicated M-prefixed GST identifiers excluded. No current-year cutoff.                                                                           | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sg/uen.py)   |
| SN      | 7/9-digit NINEA, optionally followed by a structurally valid COFI; weighted MOD 10. COFI can describe non-VAT taxpayers.                                                                                 | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sn/ninea.py) |
| SV      | 14-digit NIT, legacy/current weights selected by serial; first-digit restriction. Separate personal DUI-as-NIT is not covered; embedded dates are not checked.                                           | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sv/nit.py)   |
| TH      | 13-digit PIN/MOA tax identifier, first digit 0–8 and weighted MOD 11.                                                                                                                                    | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/th/tin.py)   |
| TR      | 10-digit business VKN with digit offsets and powers of two; separate personal TCKN excluded.                                                                                                             | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/tr/vkn.py)   |
| TW      | Eight-digit UBN, digit-reduced weighted MOD 5 and seventh-position-7 exception.                                                                                                                          | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/tw/ubn.py)   |
| UA      | 10-digit individual RNTRC, weighted MOD 11. Separate VAT registration scheme is not covered.                                                                                                             | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ua/rntrc.py) |
| UY      | 12-digit RUT with region/serial/001 restrictions and MOD 11; unrepresentable control fails.                                                                                                              | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/uy/rut.py)   |
| VE      | 10-character RIF with V/E/J/P/G type contribution and MOD 11.                                                                                                                                            | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ve/rif.py)   |
| VN      | 10-digit MST or 13-digit branch MST; nonzero serial/branch and weighted MOD 11 control.                                                                                                                  | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/vn/mst.py)   |
| ZA      | 10-digit income-tax TIN, first digit 0/1/2/3/9, Luhn. VAT numbers beginning 4 are a distinct, unsupported scheme.                                                                                        | [Algorithm](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/za/tin.py)   |

Brazil's alphanumeric CNPJ rollout began on 31 July 2026; existing numeric CNPJs remain valid.
Both formats have 12 payload characters and two numeric control digits, with character
values equal to ASCII minus 48 and two sequential MOD 11 passes. The implementation is
independent of the clock. The official example is `12ABC34501DE35`.
See [Receita Federal's schedule](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico)
and [technical checksum manual](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj/manual-dv-cnpj.pdf).

New Zealand uses the primary/fallback IRD algorithm with the
[2026 increase to a 200,000,000 ceiling](https://www.ird.govt.nz/updates/news-folder/2026/increase-to-ird-number-validation-upper-limit).
The reference implementation still has the older 150,000,000 ceiling. Taiwan uses the
MOD 5 rule introduced in April 2023, including the seventh-digit-7 exception; see the
[Ministry of Finance's explanation](https://www.fia.gov.tw/singlehtml/3?cntId=4246ca18578e45deaa884285d6863d41).
Singapore implements the three UEN schemes, without a changing current-year cutoff.
[IRAS distinguishes UENs from dedicated GST registration identifiers](https://mytax.iras.gov.sg/ESVWeb/default.aspx?target=MGSTListingSearch);
the M-prefixed GST schemes are not implemented.

## Classification audit

All 18 existing groups were assessed. Country parameters are separate from family membership;
the classifications describe selected national schemes rather than all identifiers in a country.
Every one of the 176 inventory countries remains present in exactly one group.

| Family                      | Countries / status                                                                                             |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `LUHN_MOD10`                | CA, IL, IT, SE, GN, ZA                                                                                         |
| `LUHN_MOD36`                | IN                                                                                                             |
| `ISO7064_MOD11_10`          | DE, HR, RS                                                                                                     |
| `WEIGHTED_MOD10`            | AT, EE, HU, KR, MD, SN                                                                                         |
| `WEIGHTED_MOD11`            | AR, BY, CH, CL, CO, DK, DO, FI, GR, GH, ME, MX, MK, NO, PE, PL, PT, PY, RO, SI, UY, VE, AZ, GT, MZ, TH, UA, VN |
| `MOD97_VARIANT`             | BE, GB, MA                                                                                                     |
| `MOD89_VARIANT`             | AU, LU                                                                                                         |
| `WEIGHTED_MOD23_LETTER`     | IE                                                                                                             |
| `SUBSTITUTION_MOD26_LETTER` | CY                                                                                                             |
| `WEIGHTED_MOD37`            | MT                                                                                                             |
| `DIVISIBLE_BY_11`           | SK                                                                                                             |
| `MOD31_ALPHANUMERIC`        | CN                                                                                                             |
| `WEIGHTED_MOD9`             | JP                                                                                                             |
| `WEIGHTED_MOD5`             | TW                                                                                                             |
| `MULTI_VARIANT`             | BG, BR, CZ, EC, ES, FR, LT, LV, NL, NZ, RU, ID, SG, SV                                                         |
| `COUNTRY_SPECIFIC`          | TR                                                                                                             |
| `SHARED_JURISDICTION`       | IM, MC                                                                                                         |
| `UNVERIFIED`                | 103 entries listed below; no successful validation                                                             |

Corrections to previously assigned groups:

- GH and ME move from COUNTRY_SPECIFIC to WEIGHTED_MOD11 (TIN and PIB respectively).
- MX moves from COUNTRY_SPECIFIC to WEIGHTED_MOD11, with its RFC alphabet and date rules.
- KR moves to WEIGHTED_MOD10 with a separate ninth-digit carry; MD moves to WEIGHTED_MOD10
  for IDNO. These national schemes do not authorize new public prefixes.
- AZ, GN, GT, ID, MA, MZ, SG, SN, SV, TH, UA, VN and ZA move out of UNVERIFIED for the
  specifically selected schemes in the table. Distinct VAT or personal schemes remain excluded.
- AT remains WEIGHTED_MOD10 because its offset, digit-reduced sum differs from ordinary
  zero-residue Luhn. JP's WEIGHTED_MOD9 classification applies only to its corporate number.

`VAT_COUNTRY_ALGORITHMS` is still derived using `Object.fromEntries`, with exact mapped
literal types. Group entries and prefix targets must be known `VatCountry` values at compile
time. Tests verify exhaustive country coverage, disjoint groups, inverse lookup consistency,
prefix targets, and available configurations. All registries are readonly by convention and
TypeScript typing, not frozen at runtime.

## Unverified inventory entries

The following 103 countries have no implemented, verified rule for the selected VAT/equivalent
scheme. Both internal dispatch and the public API reject these entries; matching a format is
never sufficient. This is an implementation support statement, not a claim that no checksum
could exist or that an identifier is officially invalid.

AD, AE, AG, AI, AL, AM, AO, BA, BB, BD, BF, BH, BI, BJ, BO, BS, BT, BW, BZ, CD, CF, CG, CI, CK, CM, CR, CV, DJ, DM, DZ, EG, ET, FJ, FO, GA, GD, GE, GM, GQ, GW, GY, HN, HT, IR, IS, JE, JM, JO, KE, KG, KH, KI, KN, KZ, LA, LB, LC, LI, LK, LS, MG, ML, MN, MR, MU, MV, MW, NA, NE, NG, NI, NP, NU, OM, PA, PG, PH, PK, PW, RW, SA, SC, SD, SL, SR, ST, SZ, TD, TG, TJ, TM, TN, TO, TT, TZ, UG, UZ, VC, VU, WS, XK, ZM, ZW.

Specific audit findings explain why format-only reference implementations are insufficient:
Andorra does not check its control letter; Albania's checksum is unknown; Costa Rica CPJ,
Algeria NIF, Egypt TN, Faroe Islands V-number, Kenya PIN, Liechtenstein PEID and Tunisia MF
have format-only checks in the selected references. Oman's reference explicitly knows only
the final five checksum weights, so that incomplete algorithm is not implemented. For the
remaining listed countries, a reliable, selected VAT/equivalent checksum specification and
test vectors were not established in this audit. Inventory membership is retained for future
verified additions.

## Maintenance references and verification

The country tables link to the original, independently maintained
[python-stdnum implementations](https://github.com/arthurdejong/python-stdnum), which also
link to their authority specifications. The corresponding
[country doctests](https://github.com/arthurdejong/python-stdnum/tree/master/tests) provide
additional independently checked examples. These are supplementary algorithm references;
their normalization policies, format-only fallbacks and registration whitelists are not copied
into this library's contract.

Additional primary sources used for the audit include the
[Spanish Interior Ministry's DNI/NIE mapping](https://www.interior.gob.es/opencms/en/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/),
[AEAT's entity NIF structure](https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/guia-practica-cumplimentacion-modelo-censal-036/anexos/anexo-01-solicitud-nif-documentacion-aportar/informacion-sobre-numero-identificacion-fiscal/composicion-nif/personas-juridicas-entidades.html),
[Korea's tax authority on BRN structure](https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2448&nttSn=1386),
and [Ghana Revenue Authority's TIN guidance](https://gra.gov.gh/tin/tin-faq/).
Korea's checksum is also cross-checked against the
[original published BRN calculation](https://gist.github.com/cslim-maxted/45361302e117b4075ab1a0f14bc07c72).
India's regular GSTIN uses generalized Luhn MOD 36, cross-checked against
[gstin-tools](https://github.com/naveenbhavnani/gstin-tools) and its published checksum example.
Canada's example and distinction between BN and program accounts are corroborated by
[Odoo's original validator](https://github.com/odoo/odoo/blob/20.0/odoo/addons/base/models/res_partner.py).

The committed [reference fixtures](../test/vat-reference-cases.json) include positive examples
and independently rejected mutations for every implemented country. See their
[provenance notes](../test/README.md) for conservative departures and arithmetic-only fixtures.
Colocated tests cover the public exports, all prefixes, national variants, invalid checksum
characters, required suffixes, strict input, type contracts, and registry integrity. Utility
tests use BigInt oracles for large arithmetic and test invalid parameters. Coverage thresholds
remain 100% per source file. No reference library is required to run the suite.

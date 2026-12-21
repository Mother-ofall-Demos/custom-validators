# National ID coverage

`isValidNationalId(value, countryCode)` performs synchronous, deterministic offline checks
using built-ins and internal utilities. It does not establish issuance, registration, identity,
nationality, ownership, document expiry or current validity.

The review accounts for **all 249 assigned ISO 3166-1 alpha-2 codes**, excluding the `XK`
extension in the existing [country inventory](../src/enums/passport-countries.enum.ts).
The inventory is also cross-referenced by [UN M49](https://unstats.un.org/unsd/methodology/m49/overview/).
Sources were reviewed on **19 November 2026**. There are **182 partial entries** and
**67 unsupported entries**. No country is currently classified as completely `supported`
or `notApplicable`: complete coverage of every national/legacy scheme, or absence of any
applicable scheme, has not been established.

An unsupported entry means that no sufficiently verified applicable ruleset was established
from the sources consulted. It does not mean that the country has no identity documents.
The research notes below distinguish missing number rules, conflicting evidence, and other
identifier categories. They are an audit of the reviewed material, not a claim that every
possible source or historical scheme has been exhausted.

## Input and validation contract

- Both the value and country code are trimmed using ECMAScript `String.prototype.trim()`.
  Country codes must then be exact uppercase assigned ISO alpha-2 codes. Unknown codes, `XK`,
  unsupported countries and non-string runtime inputs are rejected without throwing.
- Trimmed values must match a documented profile exactly. There is no global case folding,
  punctuation removal or Unicode digit conversion. Only explicitly allowed positional
  separators are accepted; country helpers remove those separators after the format check.
- Digits are ASCII. Native Greek characters are permitted in the Greek profiles and native
  Mongolian Cyrillic characters in the Mongolian profile. Case variants are accepted only
  where listed, such as Zimbabwe's letter and Sri Lanka's V/X suffix. Unicode lookalikes are
  never silently converted. Surrounding newlines are trimmed; interior whitespace is accepted
  only where a profile explicitly permits it.
- Format-only validation is used for documented formats whose complete checksum or allocation
  rules were not verified. It can accept an incorrect check digit when that control is outside
  the implemented profile. See each profile's scope before interpreting a result.
- Encoded-field validation may check dates, centuries, offsets, serial ranges and/or checksums.
  It does not imply that every field is validated. Some profiles, notably Denmark's CPR and
  modern Korean RRNs, must not have a historical checksum imposed universally.
- Short years use documented century rules, or a stated possible Gregorian century when the
  number alone is ambiguous. Validation never guesses age or century from today's date.
- All number strings retain leading zeros. Long identifiers are never converted wholesale
  to JavaScript `Number`; shared remainder utilities preserve integer precision.

Personal identifiers and card document serials are distinguished in the profile names.
Passport, driving-licence, tax, insurance, residence and voter numbers are not automatically
substituted. A country's official general identity system can explicitly use a shared number:
for example, Brazil's CIN uses CPF. Russia's domestic identity passport is explicitly the
primary domestic identity document, while its foreign-travel passport is separate.
Some identifiers, including OIB and PEID, are also allocated to entities; their shape alone
cannot prove that the holder is an individual.

For Greece, police identity-card serials and the Personal Number are separate supported
profiles. The Personal Number contains an AFM, but standalone AFM and AMKA are rejected by
this API. Its system-generated prefix control is not verified by the implemented AFM check.

Territorial mappings are explicit and sourced: Finnish HETU applies in Åland, Danish CPR in
Greenland, Norwegian numbers in the Svalbard register, and French CNI law applies throughout
the French Republic. No other jurisdiction's scheme is inherited merely because of political
association or a similar country name.

Sources prioritize legislation, issuing authorities, official specifications and international
organizations. Where only a named provider's documented national-card input profile could be
verified, that limited scope is stated; it is not an assertion of complete issuer rules. Broad
payment-field limits without a defensible national format are insufficient. Conflicting
country descriptions are not silently treated as interchangeable rules.

## Country and territory coverage

`partial` means that at least one documented profile is implemented, with the precise limits
below. `unsupported` always returns `false`. The source links lead to the implemented profile
or the research gap; sources in a research gap are contextual evidence, not validation rules.

| Country or territory                       | Code | Identifier                                             | Validation                 | Status      | Source            |
| ------------------------------------------ | ---- | ------------------------------------------------------ | -------------------------- | ----------- | ----------------- |
| Andorra                                    | AD   | NIA                                                    | Format only                | partial     | [Profile](#ad)    |
| United Arab Emirates                       | AE   | Emirates ID                                            | Format + checksum          | partial     | [Profile](#ae)    |
| Afghanistan                                | AF   | Electronic tazkira                                     | Format only                | partial     | [Profile](#af)    |
| Antigua & Barbuda                          | AG   | No verified profile                                    | —                          | unsupported | [Review](#gap-ag) |
| Anguilla                                   | AI   | No verified profile                                    | —                          | unsupported | [Review](#gap-ai) |
| Albania                                    | AL   | National ID number (NID)                               | Format only                | partial     | [Profile](#al)    |
| Armenia                                    | AM   | Public Services Number                                 | Format only                | partial     | [Profile](#am)    |
| Angola                                     | AO   | Bilhete de identidade                                  | Format only                | partial     | [Profile](#ao)    |
| Antarctica                                 | AQ   | No verified profile                                    | —                          | unsupported | [Review](#gap-aq) |
| Argentina                                  | AR   | DNI                                                    | Format only                | partial     | [Profile](#ar)    |
| Samoa (American)                           | AS   | No verified profile                                    | —                          | unsupported | [Review](#gap-as) |
| Austria                                    | AT   | ZMR personal register number                           | Format only                | partial     | [Profile](#at)    |
| Australia                                  | AU   | No verified profile                                    | —                          | unsupported | [Review](#gap-au) |
| Aruba                                      | AW   | Censo identification number                            | Format + encoded fields    | partial     | [Profile](#aw)    |
| Åland Islands                              | AX   | Finnish HETU in Åland                                  | Format + checksum + fields | partial     | [Profile](#ax)    |
| Azerbaijan                                 | AZ   | FIN                                                    | Format only                | partial     | [Profile](#az)    |
| Bosnia & Herzegovina                       | BA   | JMB                                                    | Format + checksum + fields | partial     | [Profile](#ba)    |
| Barbados                                   | BB   | National registration number                           | Format + encoded fields    | partial     | [Profile](#bb)    |
| Bangladesh                                 | BD   | National ID number                                     | Format only                | partial     | [Profile](#bd)    |
| Belgium                                    | BE   | National Register number                               | Format + checksum + fields | partial     | [Profile](#be)    |
| Burkina Faso                               | BF   | NIP                                                    | Format only                | partial     | [Profile](#bf)    |
| Bulgaria                                   | BG   | EGN                                                    | Format + checksum + fields | partial     | [Profile](#bg)    |
| Bahrain                                    | BH   | Personal number                                        | Format only                | partial     | [Profile](#bh)    |
| Burundi                                    | BI   | No verified profile                                    | —                          | unsupported | [Review](#gap-bi) |
| Benin                                      | BJ   | NPI                                                    | Format only                | partial     | [Profile](#bj)    |
| St Barthelemy                              | BL   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#bl)    |
| Bermuda                                    | BM   | No verified profile                                    | —                          | unsupported | [Review](#gap-bm) |
| Brunei                                     | BN   | NRIC                                                   | Format only                | partial     | [Profile](#bn)    |
| Bolivia                                    | BO   | Cédula de identidad number                             | Format only                | partial     | [Profile](#bo)    |
| Caribbean NL                               | BQ   | BSN and legacy sédula personal number                  | Checks vary by scheme      | partial     | [Profile](#bq)    |
| Brazil                                     | BR   | CPF / CIN number                                       | Format + checksum          | partial     | [Profile](#br)    |
| Bahamas                                    | BS   | No verified profile                                    | —                          | unsupported | [Review](#gap-bs) |
| Bhutan                                     | BT   | Citizenship identity number                            | Format only                | partial     | [Profile](#bt)    |
| Bouvet Island                              | BV   | No verified profile                                    | —                          | unsupported | [Review](#gap-bv) |
| Botswana                                   | BW   | Omang                                                  | Format only                | partial     | [Profile](#bw)    |
| Belarus                                    | BY   | Personal identification number                         | Format only                | partial     | [Profile](#by)    |
| Belize                                     | BZ   | No verified profile                                    | —                          | unsupported | [Review](#gap-bz) |
| Canada                                     | CA   | No verified profile                                    | —                          | unsupported | [Review](#gap-ca) |
| Cocos (Keeling) Islands                    | CC   | No verified profile                                    | —                          | unsupported | [Review](#gap-cc) |
| Congo (Dem. Rep.)                          | CD   | National identification number                         | Format only                | partial     | [Profile](#cd)    |
| Central African Rep.                       | CF   | No verified profile                                    | —                          | unsupported | [Review](#gap-cf) |
| Congo (Rep.)                               | CG   | No verified profile                                    | —                          | unsupported | [Review](#gap-cg) |
| Switzerland                                | CH   | Legacy identity-card serial and processing field       | Checks vary by scheme      | partial     | [Profile](#ch)    |
| Côte d’Ivoire                              | CI   | National identification number                         | Format only                | partial     | [Profile](#ci)    |
| Cook Islands                               | CK   | No verified profile                                    | —                          | unsupported | [Review](#gap-ck) |
| Chile                                      | CL   | RUN                                                    | Format + checksum          | partial     | [Profile](#cl)    |
| Cameroon                                   | CM   | CNI serial and identity number                         | Format only                | partial     | [Profile](#cm)    |
| China                                      | CN   | Resident identity number                               | Format + checksum + fields | partial     | [Profile](#cn)    |
| Colombia                                   | CO   | Numeric NUIP                                           | Format only                | partial     | [Profile](#co)    |
| Costa Rica                                 | CR   | Cédula de identidad                                    | Format only                | partial     | [Profile](#cr)    |
| Cuba                                       | CU   | Carné de identidad number                              | Format only                | partial     | [Profile](#cu)    |
| Cape Verde                                 | CV   | No verified profile                                    | —                          | unsupported | [Review](#gap-cv) |
| Curaçao                                    | CW   | Sédula personal number                                 | Format + encoded fields    | partial     | [Profile](#cw)    |
| Christmas Island                           | CX   | No verified profile                                    | —                          | unsupported | [Review](#gap-cx) |
| Cyprus                                     | CY   | National identity number                               | Format only                | partial     | [Profile](#cy)    |
| Czech Republic                             | CZ   | Rodné číslo                                            | Format + checksum + fields | partial     | [Profile](#cz)    |
| Germany                                    | DE   | Personalausweis serial number                          | Format only                | partial     | [Profile](#de)    |
| Djibouti                                   | DJ   | NNI                                                    | Format + encoded fields    | partial     | [Profile](#dj)    |
| Denmark                                    | DK   | CPR                                                    | Format + encoded fields    | partial     | [Profile](#dk)    |
| Dominica                                   | DM   | No verified profile                                    | —                          | unsupported | [Review](#gap-dm) |
| Dominican Republic                         | DO   | Cédula de identidad                                    | Format only                | partial     | [Profile](#do)    |
| Algeria                                    | DZ   | National identification number                         | Format only                | partial     | [Profile](#dz)    |
| Ecuador                                    | EC   | Cédula de identidad                                    | Format + checksum          | partial     | [Profile](#ec)    |
| Estonia                                    | EE   | Isikukood                                              | Format + checksum + fields | partial     | [Profile](#ee)    |
| Egypt                                      | EG   | National number                                        | Format + encoded fields    | partial     | [Profile](#eg)    |
| Western Sahara                             | EH   | No verified profile                                    | —                          | unsupported | [Review](#gap-eh) |
| Eritrea                                    | ER   | Legacy national identity-card number                   | Format only                | partial     | [Profile](#er)    |
| Spain                                      | ES   | DNI and NIE                                            | Format + checksum          | partial     | [Profile](#es)    |
| Ethiopia                                   | ET   | Fayda FIN                                              | Format only                | partial     | [Profile](#et)    |
| Finland                                    | FI   | HETU                                                   | Format + checksum + fields | partial     | [Profile](#fi)    |
| Fiji                                       | FJ   | No verified profile                                    | —                          | unsupported | [Review](#gap-fj) |
| Falkland Islands                           | FK   | No verified profile                                    | —                          | unsupported | [Review](#gap-fk) |
| Micronesia                                 | FM   | No verified profile                                    | —                          | unsupported | [Review](#gap-fm) |
| Faroe Islands                              | FO   | P-number                                               | Format + encoded fields    | partial     | [Profile](#fo)    |
| France                                     | FR   | Carte nationale d’identité number                      | Format only                | partial     | [Profile](#fr)    |
| Gabon                                      | GA   | NIP                                                    | Format only                | partial     | [Profile](#ga)    |
| Britain (UK)                               | GB   | No verified profile                                    | —                          | unsupported | [Review](#gap-gb) |
| Grenada                                    | GD   | No verified profile                                    | —                          | unsupported | [Review](#gap-gd) |
| Georgia                                    | GE   | Personal number                                        | Format only                | partial     | [Profile](#ge)    |
| French Guiana                              | GF   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#gf)    |
| Guernsey                                   | GG   | No verified profile                                    | —                          | unsupported | [Review](#gap-gg) |
| Ghana                                      | GH   | Ghana Card PIN                                         | Format only                | partial     | [Profile](#gh)    |
| Gibraltar                                  | GI   | No verified profile                                    | —                          | unsupported | [Review](#gap-gi) |
| Greenland                                  | GL   | CPR in Greenland                                       | Format + encoded fields    | partial     | [Profile](#gl)    |
| Gambia                                     | GM   | NIN                                                    | Format + encoded fields    | partial     | [Profile](#gm)    |
| Guinea                                     | GN   | Legacy national identity-card serial                   | Format only                | partial     | [Profile](#gn)    |
| Guadeloupe                                 | GP   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#gp)    |
| Equatorial Guinea                          | GQ   | National identity-card number                          | Format only                | partial     | [Profile](#gq)    |
| Greece                                     | GR   | Police identity-card number and Personal Number        | Checks vary by scheme      | partial     | [Profile](#gr)    |
| South Georgia & the South Sandwich Islands | GS   | No verified profile                                    | —                          | unsupported | [Review](#gap-gs) |
| Guatemala                                  | GT   | CUI                                                    | Format only                | partial     | [Profile](#gt)    |
| Guam                                       | GU   | No verified profile                                    | —                          | unsupported | [Review](#gap-gu) |
| Guinea-Bissau                              | GW   | ECOWAS national identity-card number                   | Format only                | partial     | [Profile](#gw)    |
| Guyana                                     | GY   | National identity-card number                          | Format only                | partial     | [Profile](#gy)    |
| Hong Kong                                  | HK   | HKID number and optional processing control            | Checks vary by scheme      | partial     | [Profile](#hk)    |
| Heard Island & McDonald Islands            | HM   | No verified profile                                    | —                          | unsupported | [Review](#gap-hm) |
| Honduras                                   | HN   | National identity number                               | Format only                | partial     | [Profile](#hn)    |
| Croatia                                    | HR   | OIB                                                    | Format + checksum          | partial     | [Profile](#hr)    |
| Haiti                                      | HT   | National ID numbers and card serial                    | Format only                | partial     | [Profile](#ht)    |
| Hungary                                    | HU   | Personal identification number                         | Format + checksum + fields | partial     | [Profile](#hu)    |
| Indonesia                                  | ID   | NIK                                                    | Format + encoded fields    | partial     | [Profile](#id)    |
| Ireland                                    | IE   | No verified profile                                    | —                          | unsupported | [Review](#gap-ie) |
| Israel                                     | IL   | Identity number                                        | Format + checksum          | partial     | [Profile](#il)    |
| Isle of Man                                | IM   | No verified profile                                    | —                          | unsupported | [Review](#gap-im) |
| India                                      | IN   | Aadhaar                                                | Format + checksum          | partial     | [Profile](#in)    |
| British Indian Ocean Territory             | IO   | No verified profile                                    | —                          | unsupported | [Review](#gap-io) |
| Iraq                                       | IQ   | Unified national identity number                       | Format only                | partial     | [Profile](#iq)    |
| Iran                                       | IR   | National identification number                         | Format only                | partial     | [Profile](#ir)    |
| Iceland                                    | IS   | Kennitala                                              | Format + checksum + fields | partial     | [Profile](#is)    |
| Italy                                      | IT   | CIE serial number                                      | Format only                | partial     | [Profile](#it)    |
| Jersey                                     | JE   | No verified profile                                    | —                          | unsupported | [Review](#gap-je) |
| Jamaica                                    | JM   | National identification number                         | Format only                | partial     | [Profile](#jm)    |
| Jordan                                     | JO   | National number                                        | Format only                | partial     | [Profile](#jo)    |
| Japan                                      | JP   | My Number                                              | Format + checksum          | partial     | [Profile](#jp)    |
| Kenya                                      | KE   | National ID-card number                                | Format only                | partial     | [Profile](#ke)    |
| Kyrgyzstan                                 | KG   | PIN                                                    | Format only                | partial     | [Profile](#kg)    |
| Cambodia                                   | KH   | Khmer identity-card number                             | Format only                | partial     | [Profile](#kh)    |
| Kiribati                                   | KI   | No verified profile                                    | —                          | unsupported | [Review](#gap-ki) |
| Comoros                                    | KM   | No verified profile                                    | —                          | unsupported | [Review](#gap-km) |
| St Kitts & Nevis                           | KN   | No verified profile                                    | —                          | unsupported | [Review](#gap-kn) |
| Korea (North)                              | KP   | No verified profile                                    | —                          | unsupported | [Review](#gap-kp) |
| Korea (South)                              | KR   | Resident registration number                           | Format + encoded fields    | partial     | [Profile](#kr)    |
| Kuwait                                     | KW   | Civil ID number                                        | Format only                | partial     | [Profile](#kw)    |
| Cayman Islands                             | KY   | My eID identification code                             | Format only                | partial     | [Profile](#ky)    |
| Kazakhstan                                 | KZ   | IIN                                                    | Format + checksum          | partial     | [Profile](#kz)    |
| Laos                                       | LA   | Citizen identity-card number                           | Format only                | partial     | [Profile](#la)    |
| Lebanon                                    | LB   | Identity-card number                                   | Format only                | partial     | [Profile](#lb)    |
| St Lucia                                   | LC   | No verified profile                                    | —                          | unsupported | [Review](#gap-lc) |
| Liechtenstein                              | LI   | PEID personal identifier                               | Format only                | partial     | [Profile](#li)    |
| Sri Lanka                                  | LK   | National Identity Card number                          | Format + encoded fields    | partial     | [Profile](#lk)    |
| Liberia                                    | LR   | National identity number                               | Format only                | partial     | [Profile](#lr)    |
| Lesotho                                    | LS   | National identity-card number                          | Format only                | partial     | [Profile](#ls)    |
| Lithuania                                  | LT   | Asmens kodas                                           | Format + checksum + fields | partial     | [Profile](#lt)    |
| Luxembourg                                 | LU   | National matricule                                     | Format + checksum + fields | partial     | [Profile](#lu)    |
| Latvia                                     | LV   | Personas kods                                          | Format + encoded fields    | partial     | [Profile](#lv)    |
| Libya                                      | LY   | National number                                        | Format only                | partial     | [Profile](#ly)    |
| Morocco                                    | MA   | IDCS national personal identifier                      | Format only                | partial     | [Profile](#ma)    |
| Monaco                                     | MC   | No verified profile                                    | —                          | unsupported | [Review](#gap-mc) |
| Moldova                                    | MD   | IDNP                                                   | Format only                | partial     | [Profile](#md)    |
| Montenegro                                 | ME   | JMBG                                                   | Format + checksum + fields | partial     | [Profile](#me)    |
| St Martin (French)                         | MF   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#mf)    |
| Madagascar                                 | MG   | NUI and legacy CIN number                              | Format only                | partial     | [Profile](#mg)    |
| Marshall Islands                           | MH   | No verified profile                                    | —                          | unsupported | [Review](#gap-mh) |
| North Macedonia                            | MK   | EMBG                                                   | Format + checksum + fields | partial     | [Profile](#mk)    |
| Mali                                       | ML   | NINA / NIN with control letter                         | Format only                | partial     | [Profile](#ml)    |
| Myanmar (Burma)                            | MM   | e-ID UID                                               | Format only                | partial     | [Profile](#mm)    |
| Mongolia                                   | MN   | Civil registration number                              | Format only                | partial     | [Profile](#mn)    |
| Macau                                      | MO   | Resident identity-card number                          | Format only                | partial     | [Profile](#mo)    |
| Northern Mariana Islands                   | MP   | No verified profile                                    | —                          | unsupported | [Review](#gap-mp) |
| Martinique                                 | MQ   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#mq)    |
| Mauritania                                 | MR   | NNI                                                    | Format only                | partial     | [Profile](#mr)    |
| Montserrat                                 | MS   | No verified profile                                    | —                          | unsupported | [Review](#gap-ms) |
| Malta                                      | MT   | Identity-card number                                   | Format only                | partial     | [Profile](#mt)    |
| Mauritius                                  | MU   | National identity-card number                          | Format only                | partial     | [Profile](#mu)    |
| Maldives                                   | MV   | National Identity Card number                          | Format only                | partial     | [Profile](#mv)    |
| Malawi                                     | MW   | National identity number                               | Format only                | partial     | [Profile](#mw)    |
| Mexico                                     | MX   | CURP                                                   | Format + checksum + fields | partial     | [Profile](#mx)    |
| Malaysia                                   | MY   | NRIC / MyKad number                                    | Format + encoded fields    | partial     | [Profile](#my)    |
| Mozambique                                 | MZ   | Identity-card number                                   | Format only                | partial     | [Profile](#mz)    |
| Namibia                                    | NA   | Identity number                                        | Format only                | partial     | [Profile](#na)    |
| New Caledonia                              | NC   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#nc)    |
| Niger                                      | NE   | CNI number                                             | Format only                | partial     | [Profile](#ne)    |
| Norfolk Island                             | NF   | No verified profile                                    | —                          | unsupported | [Review](#gap-nf) |
| Nigeria                                    | NG   | NIN                                                    | Format only                | partial     | [Profile](#ng)    |
| Nicaragua                                  | NI   | Cédula de identidad                                    | Format only                | partial     | [Profile](#ni)    |
| Netherlands                                | NL   | BSN and national identity-card document number         | Checks vary by scheme      | partial     | [Profile](#nl)    |
| Norway                                     | NO   | National identity number / D number                    | Format + checksum + fields | partial     | [Profile](#no)    |
| Nepal                                      | NP   | National identification number                         | Format only                | partial     | [Profile](#np)    |
| Nauru                                      | NR   | No verified profile                                    | —                          | unsupported | [Review](#gap-nr) |
| Niue                                       | NU   | No verified profile                                    | —                          | unsupported | [Review](#gap-nu) |
| New Zealand                                | NZ   | No verified profile                                    | —                          | unsupported | [Review](#gap-nz) |
| Oman                                       | OM   | Civil identity number                                  | Format only                | partial     | [Profile](#om)    |
| Panama                                     | PA   | Cédula de identidad personal                           | Format only                | partial     | [Profile](#pa)    |
| Peru                                       | PE   | DNI number                                             | Format only                | partial     | [Profile](#pe)    |
| French Polynesia                           | PF   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#pf)    |
| Papua New Guinea                           | PG   | No verified profile                                    | —                          | unsupported | [Review](#gap-pg) |
| Philippines                                | PH   | PhilSys PSN / PCN                                      | Format only                | partial     | [Profile](#ph)    |
| Pakistan                                   | PK   | CNIC / NICOP number                                    | Format only                | partial     | [Profile](#pk)    |
| Poland                                     | PL   | PESEL                                                  | Format + checksum + fields | partial     | [Profile](#pl)    |
| St Pierre & Miquelon                       | PM   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#pm)    |
| Pitcairn                                   | PN   | No verified profile                                    | —                          | unsupported | [Review](#gap-pn) |
| Puerto Rico                                | PR   | No verified profile                                    | —                          | unsupported | [Review](#gap-pr) |
| Palestine                                  | PS   | Identity number                                        | Format only                | partial     | [Profile](#ps)    |
| Portugal                                   | PT   | Civil identity number and complete Citizen Card number | Format + checksum          | partial     | [Profile](#pt)    |
| Palau                                      | PW   | No verified profile                                    | —                          | unsupported | [Review](#gap-pw) |
| Paraguay                                   | PY   | Cédula de identidad civil                              | Format only                | partial     | [Profile](#py)    |
| Qatar                                      | QA   | QID                                                    | Format only                | partial     | [Profile](#qa)    |
| Réunion                                    | RE   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#re)    |
| Romania                                    | RO   | Citizen CNP                                            | Format + checksum + fields | partial     | [Profile](#ro)    |
| Serbia                                     | RS   | JMBG                                                   | Format + checksum + fields | partial     | [Profile](#rs)    |
| Russia                                     | RU   | Domestic identity passport number                      | Format only                | partial     | [Profile](#ru)    |
| Rwanda                                     | RW   | National ID number                                     | Format only                | partial     | [Profile](#rw)    |
| Saudi Arabia                               | SA   | Citizen ID / Iqama                                     | Format + checksum          | partial     | [Profile](#sa)    |
| Solomon Islands                            | SB   | No verified profile                                    | —                          | unsupported | [Review](#gap-sb) |
| Seychelles                                 | SC   | NIN                                                    | Format only                | partial     | [Profile](#sc)    |
| Sudan                                      | SD   | National number                                        | Format only                | partial     | [Profile](#sd)    |
| Sweden                                     | SE   | Personal and coordination numbers                      | Format + checksum + fields | partial     | [Profile](#se)    |
| Singapore                                  | SG   | NRIC and FIN                                           | Checks vary by scheme      | partial     | [Profile](#sg)    |
| St Helena                                  | SH   | No verified profile                                    | —                          | unsupported | [Review](#gap-sh) |
| Slovenia                                   | SI   | EMŠO                                                   | Format + checksum + fields | partial     | [Profile](#si)    |
| Svalbard & Jan Mayen                       | SJ   | Norwegian national identity / D number                 | Format + checksum + fields | partial     | [Profile](#sj)    |
| Slovakia                                   | SK   | Rodné číslo                                            | Format + checksum + fields | partial     | [Profile](#sk)    |
| Sierra Leone                               | SL   | NIN                                                    | Format only                | partial     | [Profile](#sl)    |
| San Marino                                 | SM   | No verified profile                                    | —                          | unsupported | [Review](#gap-sm) |
| Senegal                                    | SN   | ECOWAS national identity-card number                   | Format + encoded fields    | partial     | [Profile](#sn)    |
| Somalia                                    | SO   | National UID                                           | Format only                | partial     | [Profile](#so)    |
| Suriname                                   | SR   | ID number                                              | Format only                | partial     | [Profile](#sr)    |
| South Sudan                                | SS   | Personal identification number                         | Format only                | partial     | [Profile](#ss)    |
| Sao Tome & Principe                        | ST   | Civil-register personal identification number          | Format + encoded fields    | partial     | [Profile](#st)    |
| El Salvador                                | SV   | DUI                                                    | Format only                | partial     | [Profile](#sv)    |
| St Maarten (Dutch)                         | SX   | Personal identity number                               | Format + encoded fields    | partial     | [Profile](#sx)    |
| Syria                                      | SY   | National civil-register number                         | Format only                | partial     | [Profile](#sy)    |
| Eswatini (Swaziland)                       | SZ   | Personal identification number                         | Format only                | partial     | [Profile](#sz)    |
| Turks & Caicos Is                          | TC   | No verified profile                                    | —                          | unsupported | [Review](#gap-tc) |
| Chad                                       | TD   | CNI number                                             | Format only                | partial     | [Profile](#td)    |
| French S. Terr.                            | TF   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#tf)    |
| Togo                                       | TG   | CNI number                                             | Format only                | partial     | [Profile](#tg)    |
| Thailand                                   | TH   | Population identity number                             | Format + checksum          | partial     | [Profile](#th)    |
| Tajikistan                                 | TJ   | No verified profile                                    | —                          | unsupported | [Review](#gap-tj) |
| Tokelau                                    | TK   | No verified profile                                    | —                          | unsupported | [Review](#gap-tk) |
| East Timor                                 | TL   | No verified profile                                    | —                          | unsupported | [Review](#gap-tl) |
| Turkmenistan                               | TM   | No verified profile                                    | —                          | unsupported | [Review](#gap-tm) |
| Tunisia                                    | TN   | CIN                                                    | Format only                | partial     | [Profile](#tn)    |
| Tonga                                      | TO   | No verified profile                                    | —                          | unsupported | [Review](#gap-to) |
| Turkey                                     | TR   | T.C. identity number                                   | Format + checksum          | partial     | [Profile](#tr)    |
| Trinidad & Tobago                          | TT   | National identity-card number                          | Format + encoded fields    | partial     | [Profile](#tt)    |
| Tuvalu                                     | TV   | No verified profile                                    | —                          | unsupported | [Review](#gap-tv) |
| Taiwan                                     | TW   | Citizen identity number                                | Format + checksum          | partial     | [Profile](#tw)    |
| Tanzania                                   | TZ   | NIDA NIN                                               | Format only                | partial     | [Profile](#tz)    |
| Ukraine                                    | UA   | National ID-card document number                       | Format only                | partial     | [Profile](#ua)    |
| Uganda                                     | UG   | Citizen NIN                                            | Format only                | partial     | [Profile](#ug)    |
| US minor outlying islands                  | UM   | No verified profile                                    | —                          | unsupported | [Review](#gap-um) |
| United States                              | US   | No verified profile                                    | —                          | unsupported | [Review](#gap-us) |
| Uruguay                                    | UY   | Cédula de identidad                                    | Format + checksum          | partial     | [Profile](#uy)    |
| Uzbekistan                                 | UZ   | PINFL / JSHSHIR                                        | Format + checksum + fields | partial     | [Profile](#uz)    |
| Vatican City                               | VA   | No verified profile                                    | —                          | unsupported | [Review](#gap-va) |
| St Vincent                                 | VC   | No verified profile                                    | —                          | unsupported | [Review](#gap-vc) |
| Venezuela                                  | VE   | Cédula de identidad for Venezuelan nationals           | Format only                | partial     | [Profile](#ve)    |
| Virgin Islands (UK)                        | VG   | No verified profile                                    | —                          | unsupported | [Review](#gap-vg) |
| Virgin Islands (US)                        | VI   | No verified profile                                    | —                          | unsupported | [Review](#gap-vi) |
| Vietnam                                    | VN   | Personal identification number                         | Format only                | partial     | [Profile](#vn)    |
| Vanuatu                                    | VU   | National identification number                         | Format only                | partial     | [Profile](#vu)    |
| Wallis & Futuna                            | WF   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#wf)    |
| Samoa (western)                            | WS   | No verified profile                                    | —                          | unsupported | [Review](#gap-ws) |
| Yemen                                      | YE   | National number                                        | Format only                | partial     | [Profile](#ye)    |
| Mayotte                                    | YT   | French carte nationale d’identité                      | Format only                | partial     | [Profile](#yt)    |
| South Africa                               | ZA   | South African identity number                          | Format + checksum + fields | partial     | [Profile](#za)    |
| Zambia                                     | ZM   | NRC                                                    | Format only                | partial     | [Profile](#zm)    |
| Zimbabwe                                   | ZW   | National identity number                               | Format only                | partial     | [Profile](#zw)    |

## Implemented profiles

The expressions below describe accepted shapes. The validator additionally requires the entire
input to match, then performs the stated checks. Scope notes identify omitted rules and
alternative schemes requiring research. All profiles remain partial.

<a id="ad"></a>

### AD — Andorra

**NIA** — Format only.

Format: `^(?:[0-689][0-9]{5}[A-Z])$`.

Personal administrative NIA (six digits plus control letter), excluding the F/E prefixes added for tax registration and the 700000–799999 company range. Control-letter calculation is not verified.

Sources: [1](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/andorra-tin.pdf), [2](https://www.govern.ad/documents/d/guest/t1t002-pdf).

<a id="ae"></a>

### AE — United Arab Emirates

**Emirates ID** — Format + checksum.

Format: `^(?:(?:784[0-9]{12}|784-[0-9]{4}-[0-9]{7}-[0-9]))$`.

Country prefix and Luhn, bare or printed grouping; year is not asserted to be birth year.

Sources: [1](https://icp.gov.ae/en/id-card-benefits/id-card-features/), [2](https://learn.microsoft.com/en-us/purview/sit-defn-uae-identity-card-number).

<a id="af"></a>

### AF — Afghanistan

**Electronic tazkira** — Format only.

Format: `^(?:(?:[0-9]{13}|[0-9]{4}-[0-9]{4}-[0-9]{5}))$`.

Published electronic-card number and printed grouping; older paper tazkira references need separate profiles.

Sources: [1](https://moj.gov.af/sites/default/files/2020-10/OG_01386.pdf).

<a id="al"></a>

### AL — Albania

**National ID number (NID)** — Format only.

Format: `^(?:[A-Z][0-9]{8}[A-Z])$`.

Personal NID, distinguished from business NUIS; date/sex encoding and letter control are not verified.

Sources: [1](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/albania-tin.pdf).

<a id="am"></a>

### AM — Armenia

**Public Services Number** — Format only.

Format: `^(?:[0-9]{10})$`.

Personal population-register identifier, not the eight-digit taxpayer number; encoded fields and control generation are not verified.

Sources: [1](https://migration.mia.gov.am/en/acquiring-a-certificate-on-the-public-services-number-psn).

<a id="ao"></a>

### AO — Angola

**Bilhete de identidade** — Format only.

Format: `^(?:[0-9]{9}[A-Z]{2}[0-9]{3})$`.

Fourteen-character national identity-card number: nine digits, two province letters and three digits; province allocation and control rules are unverified.

Sources: [1](https://help.sap.com/doc/605a4170a5674cd6ba224052de3f50c3/2511/en-US/sf_ec_country_impl.pdf), [2](https://files.lex.ao/assembleia-nacional/2021/lei-n-o-3-21-de-25-de-janeiro/download/lei-n-o-3-21-de-25-de-janeiro_assembleia-nacional_lex-ao.pdf).

<a id="ar"></a>

### AR — Argentina

**DNI** — Format only.

Format: `^(?:[0-9]{7,8})$`.

Published current seven/eight-digit DNI input forms; older short numbers and future extensions require separate evidence.

Sources: [1](https://inscripciones.minsegtuc.gov.ar/notas).

<a id="at"></a>

### AT — Austria

**ZMR personal register number** — Format only.

Format: `^(?:[0-9]{12})$`.

Twelve-digit Central Register of Residents number on the Interior Ministry form; identity-card serials, bPK, Stammzahl and social-insurance numbers are distinct and not substituted.

Sources: [1](https://www.bmi.gv.at/413/staedte/files/meldezettel.pdf).

<a id="aw"></a>

### AW — Aruba

**Censo identification number** — Format + encoded fields.

Format: `^(?:[0-9]{8})$`.

YYMMDDNN civil identifier; possible calendar date without inferring century, not the separate taxpayer number.

Sources: [1](https://www.impuesto.aw/sign-up-boi-account-individuals).

<a id="ax"></a>

### AX — Åland Islands

**Finnish HETU in Åland** — Format + checksum + fields.

Format: `^(?:[0-9]{6}[+A-FYXWVU-][0-9]{3}[0-9A-FHJKLMNPRSTUVWXY])$`.

Finnish personal identity code applies in Åland; same dated and control profile as FI.

Sources: [1](https://www.norden.org/en/info-norden/personal-identity-code-aland), [2](https://valtioneuvosto.fi/-/10623/henkilotunnusten-riittavyys-varmistetaan-uusilla-valimerkeilla?languageId=en_US).

<a id="az"></a>

### AZ — Azerbaijan

**FIN** — Format only.

Format: `^(?:[A-Z0-9]{7})$`.

Published seven-character personal identification code; alphabet exclusions and allocation rules are not specified by the cited form.

Sources: [1](https://dma.gov.az/mesgulluga-destek-layihesi-heveslendirme-ve-biznes-mukafatlarina-muraciet-formasi).

<a id="ba"></a>

### BA — Bosnia & Herzegovina

**JMB** — Format + checksum + fields.

Format: `^(?:[0-9]{7}1[0-9]{5})$`.

Current national registration range, possible date in either millennium and MOD 11; historical and foreigner ranges require separate profiles.

Sources: [1](https://www.iddeea.gov.ba/wp-content/uploads/WEB/ZAKONODAVSTVO/ZAKONI/4/law_on_jmb-english.pdf).

<a id="bb"></a>

### BB — Barbados

**National registration number** — Format + encoded fields.

Format: `^(?:[0-9]{6}-?[0-9]{4})$`.

YYMMDD date and four serial digits; bare or exact printed grouping; no allocation check.

Sources: [1](https://design-system.service.alpha.gov.bb/patterns/id/).

<a id="bd"></a>

### BD — Bangladesh

**National ID number** — Format only.

Format: `^(?:(?:[0-9]{10}|[0-9]{13}|[0-9]{17}))$`.

Published 10/13/17-digit NID input formats; encoded fields, allocation and any unverified control algorithm are not checked.

Sources: [1](https://www.vat.gov.bd/sap/public/bc/ui2/zmcf_pub/user_management/img/RegisterAccTaxpayerOnline.pdf).

<a id="be"></a>

### BE — Belgium

**National Register number** — Format + checksum + fields.

Format: `^(?:[0-9]{11})$`.

Both MOD 97 century calculations and known full dates; BIS, unknown-date allocations and card document serials need separate profiles.

Sources: [1](https://www.ibz.rrn.fgov.be/sites/default/files/documents/nl/rijksregister/onderrichtingen/IT-lijst/IT000_Rijksregisternummer.pdf).

<a id="bf"></a>

### BF — Burkina Faso

**NIP** — Format only.

Format: `^(?:[0-9]{17})$`.

Seventeen-digit personal identifier printed on CNIB; separate B-prefix card serial and control generation need further rules.

Sources: [1](https://www.education.gov.bf/fileadmin/user_upload/storages/guide_pratique_sur_l_operation_de_controle_vf.pdf).

<a id="bg"></a>

### BG — Bulgaria

**EGN** — Format + checksum + fields.

Format: `^(?:[0-9]{10})$`.

Date including month offsets and weighted MOD 11; LNCh foreigner and document serial schemes remain separate.

Sources: [1](https://www.grao.bg/normact/NaredbaFunkcESGR.pdf).

<a id="bh"></a>

### BH — Bahrain

**Personal number** — Format only.

Format: `^(?:[0-9]{9})$`.

Official nine-digit personal number; encoded fields and control generation are not verified.

Sources: [1](https://www.bahrain.bh/wps/portal/en/BNP/HomeNationalPortal/ContentDetailsPage/%21ut/p/z0/lZFLTwIxFIX_ymXB0rQw8lqCJKIJgi4UuyF93IErM-3QdibOv7cQFyoJicuefD0551wm2IYJKxvayUjOyiK938Vw23sY8MX4jvP1_LbPn18nL8PZsseX9xl7ZOInsHhaz_lwtRiP-qNZxjN-cqCP41FMmdDORvyMbKNstUXb5a2rPRSUI5AFJfdeUlJ3rkFvS7QRpDUQnCZZQKiryvnY5R4LGdFAdBXp8AsPtQpkCAPkzidPQw2ZWhYBZJ6jPv1SLWiX1JveBKpkjyXp6yVW8-xqCalcHSHuEQ5kd8aVXa5bhR4C6tpTbC8jezxVSTScSe2pxPA3xeXW_5_Sft8RyKR9KCd9Fs67NhRkuMxGBrT0hlUHoQZFU75NO50vFvoC9g%21%21/).

<a id="bj"></a>

### BJ — Benin

**NPI** — Format only.

Format: `^(?:[0-9]{10})$`.

Ten-digit ANIP personal number as required by the public-university registration service; card serials and control calculation are not verified.

Sources: [1](https://etudiant.bj/inscription?regime=REINSCRIPTION), [2](https://www.gouv.bj/article/2312/).

<a id="bl"></a>

### BL — St Barthelemy

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="bn"></a>

### BN — Brunei

**NRIC** — Format only.

Format: `^(?:[0-9]{2}-?[0-9]{6})$`.

Published eight-digit identity-card number; bare or printed hyphen; historical allocation blocks are not enumerated.

Sources: [1](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/brunei-darussalam-tin%20.pdf).

<a id="bo"></a>

### BO — Bolivia

**Cédula de identidad number** — Format only.

Format: `^(?:[0-9]{7}(?:-[0-9][A-Z])?)$`.

Published seven-digit CI, optionally with a hyphen and digit/letter complement for duplicate base numbers; other legacy lengths and issuer allocation need separate verified profiles.

Sources: [1](https://help.sap.com/docs/successfactors-employee-central/countryregion-specifics/identity-bolivia), [2](https://www.segip.gob.bo/wp-content/uploads/2025/09/Decreto-Supremo-No-4924-26-de-abril-de-2023.pdf).

<a id="bq"></a>

### BQ — Caribbean NL

**BSN and legacy sédula personal number** — Checks vary by scheme.

Format: `^(?:(?:[0-9]{9}|[0-9]{6}(?:6[0-9]|7[0-5]|8[6-9]|9[0-9])))$`.

Nine-digit BSN uses the eleven-test. Legacy eight-digit YYMMDD personal numbers use the published Bonaire/Saba/St Eustatius code ranges and a possible birth date; no universal domestic checksum is inferred.

Sources: [1](https://english.rijksdienstcn.com/topics/b/bsn/qa), [2](https://www.rvig.nl/media/798/download), [3](https://gobiernu.cw/wp-content/uploads/2020/09/99.-Landsverordening-uitgifte-van-identiteitskaarten.pdf).

<a id="br"></a>

### BR — Brazil

**CPF / CIN number** — Format + checksum.

Format: `^(?:[0-9]{11})$`.

CIN uses CPF, with both MOD 11 controls; legacy state-specific RG schemes remain unimplemented.

Sources: [1](https://www.gov.br/governodigital/pt-br/identidade/cin), [2](https://sped.rfb.gov.br/estatico/3B/720B6946F7D5DEAD215292D4971F8ED6D9F0F9/Versao%20119%20-%2020240412%20-%20e-Financeira%20-%20Manual%20de%20Preenchimentol.pdf).

<a id="bt"></a>

### BT — Bhutan

**Citizenship identity number** — Format only.

Format: `^(?:[0-9]{11})$`.

Published eleven-digit CID; regional allocation and special-resident identifiers require further rules.

Sources: [1](https://www.blmis.gov.bt/faq).

<a id="bw"></a>

### BW — Botswana

**Omang** — Format only.

Format: `^(?:[0-9]{4}[12][0-9]{4})$`.

Nine-digit Omang with sex digit 1/2 at position five; no other allocation or checksum is inferred.

Sources: [1](https://ehrdfs-dev.hrdc.org.bw/docs/hrdc-client-portal-user-manual-v1.0.pdf), [2](https://help.sap.com/docs/successfactors-employee-central/countryregion-specifics/validation-rules-botswana?locale=en-US&state=PRODUCTION&version=2605).

<a id="by"></a>

### BY — Belarus

**Personal identification number** — Format only.

Format: `^(?:[A-Z0-9]{14})$`.

National Bank specification defines fourteen uppercase alphanumeric characters; encoded positions and final control calculation are not verified here.

Sources: [1](https://www.nb-rb.by/today/creditregistry/Instructions/kred_reg_2_pravila_formir_i_format_zapr_i_soob_7-0-1.pdf).

<a id="cd"></a>

### CD — Congo (Dem. Rep.)

**National identification number** — Format only.

Format: `^(?:[12][0-9]{2}(?:0[1-9]|1[0-2])[0-9]{7})$`.

Twelve-digit NIN with sex/year/month fields; separate two-digit control is excluded because the cited annex inconsistently labels a MOD 97 procedure as Luhn.

Sources: [1](https://www.onip.gouv.cd/docs/ARRETE%20CIN%20ET%20NIN.pdf).

<a id="ch"></a>

### CH — Switzerland

**Legacy identity-card serial and processing field** — Checks vary by scheme.

Format: `^(?:(?:[A-HJ-NP-Z][0-9]{7}|(?:[A-HJ-NP-Z][0-9]{7}<|[0-9]{9})[0-9]))$`.

Published legacy Swiss document-field profile: bare eight-character serial is format-only, ten-character numeric or single-filler processing field includes ICAO MOD 10. Other generations and any separate e-ID identifiers require further rules.

Sources: [1](https://django-localflavor.readthedocs.io/en/1.1/localflavor/ch/), [2](https://www.fedpol.admin.ch/en/passport-and-identity-card), [3](https://www.icao.int/publications/documents/9303_p3_cons_en.pdf).

<a id="ci"></a>

### CI — Côte d’Ivoire

**National identification number** — Format only.

Format: `^(?:[A-Z0-9]{11})$`.

ONECI eleven-character alphanumeric NNI on the card reverse; positional allocation and control procedure are not specified in the cited notice.

Sources: [1](https://www.oneci.ci/actualites/1677572836).

<a id="cl"></a>

### CL — Chile

**RUN** — Format + checksum.

Format: `^(?:(?:[0-9]{1,8}-?[0-9K]|[0-9]{1,2}\.[0-9]{3}\.[0-9]{3}-[0-9K]))$`.

Personal RUN with MOD 11 and optional exact printed grouping; entity RUT values can share the mathematics.

Sources: [1](https://www.registrocivil.cl/principal/ampliacion-general/instrucciones-de-llenado-formulario), [2](https://www.sii.cl/declaraciones_juradas/ingreso_upload_f3500.html).

<a id="cm"></a>

### CM — Cameroon

**CNI serial and identity number** — Format only.

Format: `^(?:(?:[0-9]{8}|[0-9]{9}|[0-9]{17}))$`.

Published eight-digit input profile, nine-digit card serial and seventeen-digit unique identifier quoted from the telecom regulator; encoded fields and controls require a complete issuer specification.

Sources: [1](https://docs.dlocal.com/docs/cameroon), [2](https://www.investiraucameroun.com/gestion-publique/0904-16217-identification-des-abonnes-a-la-telephonie-le-regulateur-telecoms-recadre-les-operateurs-en-activite-au-cameroun), [3](https://www.prc.cm/files/31/54/d8/c2a673c8115dc09e57e3efac8554455a.pdf).

<a id="cn"></a>

### CN — China

**Resident identity number** — Format + checksum + fields.

Format: `^(?:(?:[1-9][0-9]{14}|[1-9][0-9]{16}[0-9X]))$`.

18-character MOD 11-2 and legacy 15-digit date; address-code allocation and historical district validity are not looked up.

Sources: [1](https://zjw.beijing.gov.cn/Portals/0/zhuanti/fazhan/%E8%BA%AB%E4%BB%BD%E8%AF%81GB11643-1999.pdf).

<a id="co"></a>

### CO — Colombia

**Numeric NUIP** — Format only.

Format: `^(?:[0-9]{10})$`.

Current ten-digit numeric NUIP; older cédula, NIP and alphabetic NUIP schemes require separate profiles.

Sources: [1](https://www.registraduria.gov.co/-Novedades-del-registro-civil-1480-.html).

<a id="cr"></a>

### CR — Costa Rica

**Cédula de identidad** — Format only.

Format: `^(?:[1-9][0-9]{8})$`.

Nine-digit citizen cédula; province 1–9; excludes DIMEX residence documents.

Sources: [1](https://www.tse.go.cr/pdf/ifed/comportamiento_electorado_costarricense.pdf).

<a id="cu"></a>

### CU — Cuba

**Carné de identidad number** — Format only.

Format: `^(?:[0-9]{11})$`.

Eleven-digit permanent identity number, distinguished from passport and consular registry references; encoded fields and control procedure are not verified.

Sources: [1](https://www.exteriores.gob.es/Consulados/lahabana/es/ServiciosConsulares/Paginas/index.aspx?scca=Pasaportes%2By%2Botros%2Bdocumentos&scco=Cuba&scd=166&scs=Pasaportes%2B-%2BRequisitos%2By%2Bprocedimiento%2Bpara%2Bobtenerlo).

<a id="cw"></a>

### CW — Curaçao

**Sédula personal number** — Format + encoded fields.

Format: `^(?:[0-9]{6}(?:0[1-9]|[1-9][0-9]))$`.

Statutory YYMMDD date plus code 01–99, including retained historical island codes; date checks use a possible century, not current-year inference. New card serials are separate.

Sources: [1](https://gobiernu.cw/wp-content/uploads/2020/09/99.-Landsverordening-uitgifte-van-identiteitskaarten.pdf).

<a id="cy"></a>

### CY — Cyprus

**National identity number** — Format only.

Format: `^(?:[0-9]{7})$`.

Seven-digit personal number published by the Ministry of Health; other document versions and controls need further rules.

Sources: [1](https://www.gov.cy/media/sites/24/2024/05/MECC-Manual-of-Coding-and-Staging-5.1-July-2009.pdf).

<a id="cz"></a>

### CZ — Czech Republic

**Rodné číslo** — Format + checksum + fields.

Format: `^(?:[0-9]{6}/?[0-9]{3,4})$`.

Nine-digit pre-1954 and ten-digit profiles, date, female/overflow months, MOD 11 and pre-1986 zero-control exception.

Sources: [1](https://mv.gov.cz/rodne-cislo-obecne).

<a id="de"></a>

### DE — Germany

**Personalausweis serial number** — Format only.

Format: `^(?:[LMNPRTVWXY][0-9CFGHJKLMNPRTVWXYZ]{8})$`.

Nine-character identity-card serial without its separate MRZ check digit; excludes passport prefixes and tax IDs.

Sources: [1](https://niederlande.diplo.de/resource/blob/1435838/56209f41e8eadadd019d8dc0fba393c8/seriennummer-pa-data.pdf).

<a id="dj"></a>

### DJ — Djibouti

**NNI** — Format + encoded fields.

Format: `^(?:[12][0-9]{11})$`.

Sex, DDMMYY date including resident +40 day and statutory twelve-digit layout; law mentions two control positions and Luhn without unambiguous construction, so controls are not guessed.

Sources: [1](https://www.journalofficiel.dj/arabe/texte-juridique/decret-n2020-150-pr-mi-portant-composition-caracteristique-et-champ-dapplication-lies-au-numero-national-didentification-nni/).

<a id="dk"></a>

### DK — Denmark

**CPR** — Format + encoded fields.

Format: `^(?:[0-9]{6}-?[0-9]{4})$`.

Date and encoded century; MOD 11 is deliberately not mandatory because valid CPR numbers can lack it.

Sources: [1](https://www.cpr.dk/cpr-systemet/opbygning-af-cpr-nummeret).

<a id="do"></a>

### DO — Dominican Republic

**Cédula de identidad** — Format only.

Format: `^(?:(?:[0-9]{11}|[0-9]{3}-[0-9]{7}-[0-9]))$`.

Eleven-digit national cédula, bare or printed grouping; checksum exceptions and municipality allocations need separate verification.

Sources: [1](https://expedienteeducativo.gob.do/Account/Login), [2](https://nuevacedula.jce.gob.do/preguntas-frecuentes).

<a id="dz"></a>

### DZ — Algeria

**National identification number** — Format only.

Format: `^(?:[0-9]{18})$`.

Exactly eighteen digits, preserving precision as a string; nationality/date/allocation and checksum parameters need further rules.

Sources: [1](https://www.innovation.gov.dz/fr/guide/identity-organization/), [2](https://consulat-paris-algerie.fr/votre-carte-didentite-nationale-biometrique-est-elle-prete/).

<a id="ec"></a>

### EC — Ecuador

**Cédula de identidad** — Format + checksum.

Format: `^(?:(?:0[1-9]|1[0-9]|2[0-4]|30)[0-5][0-9]{7})$`.

Personal cédula with MOD 10, provinces 01–24 and code 30 for births registered abroad; other exceptional allocations need further verification.

Sources: [1](https://www.ecuadorencifras.gob.ec/documentos/web-inec/Bibliotecas/Libros/Metod_para_transformar_registros_admin_en_registros_estad.pdf), [2](https://www.dspace.uce.edu.ec/server/api/core/bitstreams/bdfca173-1f77-4576-9be7-524907f1562c/content), [3](https://www.registrocivil.gob.ec/informativo/).

<a id="ee"></a>

### EE — Estonia

**Isikukood** — Format + checksum + fields.

Format: `^(?:[1-6][0-9]{10})$`.

Dated 1800–2099 profile with both MOD 11 passes; identity-card serial is separate.

Sources: [1](https://www.riigiteataja.ee/akt/dyn%3D104032023002%26id%3D108012019011), [2](https://www.riha.ee/api/v1/systems/pria-MATS/files/1492a123-86a8-013b-297e-1c546402bad1).

<a id="eg"></a>

### EG — Egypt

**National number** — Format + encoded fields.

Format: `^(?:[23][0-9]{13})$`.

Fourteen-digit number and encoded Gregorian date; governorate allocation and the final control-generation algorithm are not verified.

Sources: [1](https://www.eta.gov.eg/sites/default/files/2023-09/UPTCP-Submitting-Payroll-Claculation-Form-Guide-V1.7.pdf).

<a id="er"></a>

### ER — Eritrea

**Legacy national identity-card number** — Format only.

Format: `^(?:[0-9]{7})$`.

Seven-digit number on the documented laminated national card. The cited historical profile does not establish electronic-card numbering, current issuance or continued validity; those remain unverified.

Sources: [1](https://documents1.worldbank.org/curated/en/298651503551191964/pdf/119065-WP-ID4D-country-profiles-report-final-PUBLIC.pdf), [2](https://www.irb-cisr.gc.ca/en/country-information/rir/Pages/index.aspx?doc=450926).

<a id="es"></a>

### ES — Spain

**DNI and NIE** — Format + checksum.

Format: `^(?:(?:[0-9]{8}|[XYZ][0-9]{7}|X[01][0-9]{7})[A-Z])$`.

Current DNI/NIE and ten-character legacy NIE; excludes tax-only K/L/M identifiers.

Sources: [1](https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/).

<a id="et"></a>

### ET — Ethiopia

**Fayda FIN** — Format only.

Format: `^(?:[0-9]{12})$`.

Twelve-digit FIN; excludes the separate sixteen-digit alias and registration transaction numbers.

Sources: [1](https://www.id.gov.et/services).

<a id="fi"></a>

### FI — Finland

**HETU** — Format + checksum + fields.

Format: `^(?:[0-9]{6}[+A-FYXWVU-][0-9]{3}[0-9A-FHJKLMNPRSTUVWXY])$`.

Gregorian date, 002–899 individual number and MOD 31; includes 2023 century markers; excludes temporary 900-series codes.

Sources: [1](https://valtioneuvosto.fi/-/10623/henkilotunnusten-riittavyys-varmistetaan-uusilla-valimerkeilla?languageId=en_US), [2](https://ohjelmointi-26.mooc.fi/osa-7/3-aikojen-kasittely/).

<a id="fo"></a>

### FO — Faroe Islands

**P-number** — Format + encoded fields.

Format: `^(?:[0-9]{6}-?[0-9]{3})$`.

DDMMYY and three personal digits; possible century date; final control generation is not verified.

Sources: [1](https://www.ine.fo/live/registration-and-id/civil-registration-number), [2](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Faroe-Islands-TIN.pdf).

<a id="fr"></a>

### FR — France

**Carte nationale d’identité number** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

Legacy 12-digit and current nine-character card numbers; NIR social-security numbers are separate.

Sources: [1](https://www.elections.interieur.gouv.fr/scrutins/consultations/referendum-dinitiative-partagee-rip), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="ga"></a>

### GA — Gabon

**NIP** — Format only.

Format: `^(?:[A-Z0-9]{14})$`.

Law 027/2020 specifies fourteen alphanumeric characters for the national personal number; positional restrictions and controls are not defined in the cited law.

Sources: [1](https://journal-officiel.ga/12122-027-2020-/).

<a id="ge"></a>

### GE — Georgia

**Personal number** — Format only.

Format: `^(?:(?!00)[0-9]{2}[1-9](?!00)[0-9]{2}(?![0-9]*666)(?!000000)[0-9]{6})$`.

Eleven-digit layout, nonzero offices/serial, no 666 serial substring; check-digit generation and foreign-office allocation are not verified.

Sources: [1](https://gc-pfiles.mfa.gov.ge/DocFiles/2023/12/14/LegalAct/26/04cae0b7-7428-4b80-903b-8ef5ff7c3d40.pdf).

<a id="gf"></a>

### GF — French Guiana

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="gh"></a>

### GH — Ghana

**Ghana Card PIN** — Format only.

Format: `^(?:GHA-[0-9]{9}-[0-9])$`.

Citizen PIN with printed separators; non-citizen country-prefix variants and unverified control generation are not checked.

Sources: [1](https://register.nia.gov.gh/faqs).

<a id="gl"></a>

### GL — Greenland

**CPR in Greenland** — Format + encoded fields.

Format: `^(?:[0-9]{6}-?[0-9]{4})$`.

Greenland uses the Danish Central Person Register; same date/century profile as DK, without imposing obsolete universal MOD 11.

Sources: [1](https://cdn9.cpr.dk/cpr/Media/638242278734975645/Bekendtg%C3%B8relse%20for%20Gr%C3%B8nland.pdf), [2](https://www.cpr.dk/cpr-systemet/opbygning-af-cpr-nummeret).

<a id="gm"></a>

### GM — Gambia

**NIN** — Format + encoded fields.

Format: `^(?:[0-9]{11})$`.

Existing eleven-digit national card NIN with DDMMYY prefix; newer control/allocation rules require a full implementation specification.

Sources: [1](https://mocde.gov.gm/wp-content/uploads/2023/12/Digital-ID-Transformation-Strategy-_Gambia-V_92.pdf), [2](https://documents1.worldbank.org/curated/en/099102025103014657/pdf/P502279-e8627dee-4568-45e7-bb51-9a1aea1ff040.pdf).

<a id="gn"></a>

### GN — Guinea

**Legacy national identity-card serial** — Format only.

Format: `^(?:[0-9]{7})$`.

Seven-digit serial of the documented legacy national card; separate new NPI schemes need further rules.

Sources: [1](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Guinea.html).

<a id="gp"></a>

### GP — Guadeloupe

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="gq"></a>

### GQ — Equatorial Guinea

**National identity-card number** — Format only.

Format: `^(?:[0-9]{9})$`.

Published nine-digit national-card input profile; issuer allocation, legacy variants and any control procedure require further verification.

Sources: [1](https://docs.dlocal.com/reference/country-reference).

<a id="gr"></a>

### GR — Greece

**Police identity-card number and Personal Number** — Checks vary by scheme.

Format: `^(?:(?:[ABEZHIKMNOPTYXΑΒΕΖΗΙΚΜΝΟΡΤΥΧ]{2}[0-9]{6}|[A-Z][0-9]{8}|[0-9ABEZHIKMNOPTYXΑΒΕΖΗΙΚΜΝΟΡΤΥΧ]{3}[0-9]{9}))$`.

Legacy/current police card serials receive format validation. Twelve-character Personal Number checks its embedded nonzero AFM; the system-generated third prefix character is format-checked without an unverified control formula. Standalone AFM and AMKA are not accepted.

Sources: [1](https://www.minocp.gov.gr/file/2008/05/photo15969_FEK-1440.pdf), [2](https://www.consilium.europa.eu/prado/en/GRC-BO-02001/index.html), [3](https://www.gsis.gr/sites/default/files/myInfo/FEK-A67.pdf), [4](https://www.gsis.gr/sites/default/files/myInfo/myInfo_citizen_uguide_el.pdf).

<a id="gt"></a>

### GT — Guatemala

**CUI** — Format only.

Format: `^(?:[0-9]{13})$`.

Thirteen-digit CUI; department/municipality assignment and verifier calculation are not verified.

Sources: [1](https://renap.gob.gt/node/1909).

<a id="gw"></a>

### GW — Guinea-Bissau

**ECOWAS national identity-card number** — Format only.

Format: `^(?:[0-9]{14})$`.

Published fourteen-digit ECOWAS national-card input profile; encoded fields, controls and older identity documents require further verification.

Sources: [1](https://docs.dlocal.com/reference/country-reference).

<a id="gy"></a>

### GY — Guyana

**National identity-card number** — Format only.

Format: `^(?:[0-9]{9})$`.

Current nine-digit card number as specified by GECOM; older versions and control generation need further rules.

Sources: [1](https://www.gecom.org.gy/public/assets/docs/gre2025/GRE-PD-2025-03-013.pdf).

<a id="hk"></a>

### HK — Hong Kong

**HKID number and optional processing control** — Checks vary by scheme.

Format: `^(?:[A-Z]{1,2}[0-9]{6}(?:[0-9A]|\([0-9A]\))?)$`.

Bare prefix/six-digit identity number receives format-only validation; supplied numeric/A processing check characters must pass MOD 11.

Sources: [1](https://www.immd.gov.hk/pdforms/rop133.pdf), [2](https://www.ird.gov.hk/eng/pdf/ir56g_spec_e.pdf).

<a id="hn"></a>

### HN — Honduras

**National identity number** — Format only.

Format: `^(?:(?:0[1-9]|1[0-8])[0-9]{11})$`.

Thirteen-digit identity number and department 01–18; municipality allocation and birth-year semantics are not fully verified.

Sources: [1](https://sace.se.gob.hn/media/documentos_sace/manual_sace_final_5.pdf).

<a id="hr"></a>

### HR — Croatia

**OIB** — Format + checksum.

Format: `^(?:[0-9]{11})$`.

OIB also identifies legal entities; identity-card serials are separate.

Sources: [1](https://sredisnjikatalogrh.gov.hr/srce-arhiva/263/44262/narodne-novine.nn.hr/clanci/sluzbeni/2009_01_1_6.html).

<a id="ht"></a>

### HT — Haiti

**National ID numbers and card serial** — Format only.

Format: `^(?:(?:[0-9]{10}|[0-9]{14}|[0-9]{17}|[A-Z0-9]{9}))$`.

Current ten-digit NINU, documented fourteen/seventeen-digit legacy NIN and nine-character card serial; allocation, encoded fields and controls need further rules.

Sources: [1](https://irb-cisr.gc.ca/fr/renseignements-pays/rdi/Pages/index.aspx?doc=459094&pls=1).

<a id="hu"></a>

### HU — Hungary

**Personal identification number** — Format + checksum + fields.

Format: `^(?:[1-8][0-9]{10})$`.

Both statutory pre-/post-1997 birth-era checksums and date/prefix profiles; legacy 3/4 century ambiguity accepts either consistent combination; card serials are separate.

Sources: [1](https://njt.jog.gov.hu/jogszabaly/1996-20-00-00).

<a id="id"></a>

### ID — Indonesia

**NIK** — Format + encoded fields.

Format: `^(?:[0-9]{16})$`.

Sixteen digits, possible DDMMYY date with female +40 day; administrative-code allocation is not looked up.

Sources: [1](https://peraturan.bpk.go.id/Download/201156/4789PERDA_NO_10_TAHUN_2010.pdf).

<a id="il"></a>

### IL — Israel

**Identity number** — Format + checksum.

Format: `^(?:[0-9]{1,9})$`.

Luhn, optionally omitted leading zeros; zero placeholder is rejected; no registry allocation check.

Sources: [1](https://www.gov.il/BlobFolder/service/report126/he/Service_Pages_Income_tax_annual-report-2026_126-2025-ACC.pdf), [2](https://learn.microsoft.com/en-us/exchange/policy-and-compliance/data-loss-prevention/sensitive-information-types).

<a id="in"></a>

### IN — India

**Aadhaar** — Format + checksum.

Format: `^(?:[2-9][0-9]{11})$`.

Twelve digits and Verhoeff; no citizenship inference; PAN and enrolment numbers are not Aadhaar.

Sources: [1](https://uidai.gov.in/en/aadhaar-act), [2](https://www.uidai.gov.in/images/46Circular_for_Implementation_of_Virtual_ID_UID_Token_and_Limited_KYC_0001_compressed.pdf).

<a id="iq"></a>

### IQ — Iraq

**Unified national identity number** — Format only.

Format: `^(?:[0-9]{12})$`.

Twelve-digit national identity number; separate RFID access number and legacy civil-status document fields are not substituted. Encoded fields and control parameters require further rules.

Sources: [1](https://assets.publishing.service.gov.uk/media/6908d48219a898f0b18981bf/IRQ%2BCPIN%2BInternal%2Brelocation%2Bcivil%2Bdocumentation%2Band%2Breturns.pdf).

<a id="ir"></a>

### IR — Iran

**National identification number** — Format only.

Format: `^(?:[0-9]{10})$`.

Ten-digit national number; not the separate shenasnameh serial; unverified primary checksum specification is not guessed.

Sources: [1](https://sesricdiag.blob.core.windows.net/sesric-site-blob/imgs/news/Image/829-s3-presentation-iran.pdf).

<a id="is"></a>

### IS — Iceland

**Kennitala** — Format + checksum + fields.

Format: `^(?:[0-9]{6}-?[0-9]{3}[089])$`.

Ten-digit personal identifier and encoded date/century; company and system identifiers excluded; Includes the weighted MOD 11 control.

Sources: [1](https://www.skra.is/library/Samnyttar-skrar-/Einstaklingar/thjodskra/fylgiskjal%20vottorda_Skjalenska.pdf), [2](https://cs.hi.is/python/verkefni/).

<a id="it"></a>

### IT — Italy

**CIE serial number** — Format only.

Format: `^(?:[A-Z]{2}[0-9]{5}[A-Z]{2})$`.

Electronic identity-card serial; paper-card serials and codice fiscale need separate profiles.

Sources: [1](https://www.cartaidentita.interno.gov.it/cose-la-carta/caratteristiche-del-documento/).

<a id="jm"></a>

### JM — Jamaica

**National identification number** — Format only.

Format: `^(?:[0-9]{9})$`.

Random nine-digit NIN; policy and 2021 Act distinguish identity card from other documents.

Sources: [1](https://opm.gov.jm/wp-content/uploads/2017/02/NIDS-Policy-October2016.pdf), [2](https://japarliament.gov.jm/attachments/article/341/The-National-Identification-and-Registration-Act--2021-No.-25_.pdf).

<a id="jo"></a>

### JO — Jordan

**National number** — Format only.

Format: `^(?:[0-9]{10})$`.

Ten-digit national number required by the Central Bank form, distinct from document access/serial numbers; allocation and controls are not verified.

Sources: [1](https://www.cbj.gov.jo/EN/CustomForms/ObtainInformationForm), [2](https://cspd.gov.jo/ebv4.0/root_storage/en/eb_list_page/id_card_form.pdf).

<a id="jp"></a>

### JP — Japan

**My Number** — Format + checksum.

Format: `^(?:[0-9]{12})$`.

Twelve digits and statutory weighted MOD 11 control; resident-record codes are separate.

Sources: [1](https://www.digital.go.jp/policies/mynumber_faq_02), [2](https://laws.e-gov.go.jp/law/426M60000008085).

<a id="ke"></a>

### KE — Kenya

**National ID-card number** — Format only.

Format: `^(?:[0-9]{6,9})$`.

Published six-to-nine-digit national-card input profile; Maisha allocation details and any additional encoded-field/control rules require separate verification.

Sources: [1](https://docs.dlocal.com/docs/kenya).

<a id="kg"></a>

### KG — Kyrgyzstan

**PIN** — Format only.

Format: `^(?:[123][0-9]{13})$`.

Fourteen-digit personal identifier; first digit sex/nonresident class; calendar encoding and control generation need further verification.

Sources: [1](https://water.gov.kg/materials/zakon/05.pdf), [2](https://dpa.gov.kg/storage/help/files/6/Users-Manual.pdf).

<a id="kh"></a>

### KH — Cambodia

**Khmer identity-card number** — Format only.

Format: `^(?:[0-9]{9})$`.

Current nine-digit citizen ID field documented by the bank; strategic ten-digit UIN design is not enabled without a verified deployed profile.

Sources: [1](https://www.cathaybk.com.kh/file/user-guide/User%20Guide%20Open%20Digital%20Account%20%28ENG%29.pdf), [2](https://grd.sgs.gov.kh/home/wp-content/uploads/sites/2/2023/06/National-Strategic-Plan-of-Identification.pdf).

<a id="kr"></a>

### KR — Korea (South)

**Resident registration number** — Format + encoded fields.

Format: `^(?:[0-9]{6}-?[1-4][0-9]{6})$`.

Citizen RRN thirteen-digit profile, encoded date and 1/2 (1900s), 3/4 (2000s) markers; post-2020 randomized tail prevents imposing the old checksum universally. Other century and foreigner categories require separate profiles.

Sources: [1](https://edu.gwd.go.kr/egf/bp/common/front/2263/download).

<a id="kw"></a>

### KW — Kuwait

**Civil ID number** — Format only.

Format: `^(?:[0-9]{12})$`.

Official twelve-digit civil ID field; date/century semantics and control procedure require a verified primary specification.

Sources: [1](https://elaw.media.gov.kw/MyAccount.aspx).

<a id="ky"></a>

### KY — Cayman Islands

**My eID identification code** — Format only.

Format: `^(?:[0-9]{9})$`.

Published nine-digit unique personal code, not card serial or MRZ control.

Sources: [1](https://support.gov.ky/hc/en-gb/articles/31703855270029-My-Info-How-to-Use-the-Cayman-Islands-Identification-Card-My-eID-for-In-Person-Identity-Verification).

<a id="kz"></a>

### KZ — Kazakhstan

**IIN** — Format + checksum.

Format: `^(?:[0-9]{12})$`.

Both MOD 11 weight passes; date and gender are deliberately not inferred, following official post-2013 guidance.

Sources: [1](https://law.gov.kz/api/documents/33315/rus/download/pdf), [2](https://www.gov.kz/org/adilet/press/news/details/5179?lang=ru).

<a id="la"></a>

### LA — Laos

**Citizen identity-card number** — Format only.

Format: `^(?:(?:[0-9]{7}|[0-9]{15}))$`.

Health Ministry assessment distinguishes seven-digit old and fifteen-digit new citizen card numbers from twelve-digit civil registration codes.

Sources: [1](https://moh.gov.la/wp-content/uploads/download-manager-files/National_Digital_Health_ID___Assessment_Report___MOH_ADB___V11.pdf).

<a id="lb"></a>

### LB — Lebanon

**Identity-card number** — Format only.

Format: `^(?:[0-9]{12})$`.

Civil Status authority specifies twelve digits for identity-card lookup; no unverified positional or control algorithm is inferred.

Sources: [1](https://www.dgcs.gov.lb/arabic/decisions/al-moudiriyya/pr1).

<a id="li"></a>

### LI — Liechtenstein

**PEID personal identifier** — Format only.

Format: `^(?:[0-9]{1,12})$`.

Personal identification number also used for entities; up to twelve digits with omitted leading zeros permitted; no entity/person distinction is possible from this format alone.

Sources: [1](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/liechtenstein-tin.pdf), [2](https://www.llv.li/en/national-administration/specialized-unit-for-data-protection/privacy-notice).

<a id="lk"></a>

### LK — Sri Lanka

**National Identity Card number** — Format + encoded fields.

Format: `^(?:(?:[0-9]{9}[VXvx]|[0-9]{12}))$`.

Legacy nine digits plus V/X (either case) and current twelve-digit NIC; validates full/possible birth year and ordinal day with female +500 offset. Serial allocation and check generation remain unverified.

Sources: [1](https://drp.gov.lk/en/faq.php), [2](https://life.gov.lk/index.php?Itemid=128&id=14&lang=en&option=com_content&view=article).

<a id="lr"></a>

### LR — Liberia

**National identity number** — Format only.

Format: `^(?:[0-9]{10})$`.

NIR director describes ten-digit card number at the 2017 system launch; control and later-generation variants require further verified rules.

Sources: [1](https://citizenshiprightsafrica.org/en/liberia-president-sirleaf-launches-national-biometric-identification-system-of-liberia-attributes-accomplishment-to-government/), [2](https://mail.nir.gov.lr/images/citizen.pdf).

<a id="ls"></a>

### LS — Lesotho

**National identity-card number** — Format only.

Format: `^(?:[0-9]{12})$`.

Published twelve-digit national-card input profile; allocation, encoded fields, controls and legacy variants are not verified.

Sources: [1](https://docs.dlocal.com/docs/lesotho), [2](https://lesotholii.org/akn/ls/act/2011/9/eng%402011-03-21/source.pdf).

<a id="lt"></a>

### LT — Lithuania

**Asmens kodas** — Format + checksum + fields.

Format: `^(?:[1-6][0-9]{10})$`.

Dated personal-code profile 1800–2099, primary/fallback MOD 11; undated special codes and document serials require further rules.

Sources: [1](https://e-seimas.lrs.lt/rs/actualedition/TAIS.2507/oGHBcACGgr/format/ISO_PDF/).

<a id="lu"></a>

### LU — Luxembourg

**National matricule** — Format + checksum + fields.

Format: `^(?:[0-9]{13})$`.

Dated personal matricule with independent Luhn and Verhoeff controls over eleven digits; alternative/unknown-date allocations require separate profiles.

Sources: [1](https://ccss.public.lu/content/dam/ccss/seculine/ccss-structure-numero-identite-FR.pdf).

<a id="lv"></a>

### LV — Latvia

**Personas kods** — Format + encoded fields.

Format: `^(?:(?:[0-9]{6}-?[012][0-9]{4}|3[2-9][0-9]{4}-?[0-9]{5}))$`.

Legacy dated personal code and random 32–39 prefix since July 2017; checks legacy century/date, not an unverified control algorithm.

Sources: [1](https://likumi.lv/ta/id/296185-fizisko-personu-registra-likums), [2](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/latvia-tin.pdf).

<a id="ly"></a>

### LY — Libya

**National number** — Format only.

Format: `^(?:[12][0-9]{11})$`.

Law specifies twelve digits including sex, birth year, serial and final control; control-generation algorithm is not published in the cited law.

Sources: [1](https://security-legislation.ly/latest-laws/law-no-8-of-2014-on-the-national-id-number/).

<a id="ma"></a>

### MA — Morocco

**IDCS national personal identifier** — Format only.

Format: `^(?:[0-9]{10})$`.

Ten-digit random IDCS from the National Population Register; CNIE card serials, check generation and identity-registry matching remain distinct and require further verified rules.

Sources: [1](https://www.sgg.gov.ma/BO/bo_fr/2021/BO_7022_Fr.pdf), [2](https://www.anss.gov.ma/sites/default/files/2026-06/%D8%A7%D9%84%D8%AA%D9%82%D8%B1%D9%8A%D8%B1%20%D8%A7%D9%84%D8%B3%D9%86%D9%88%D9%8A%202025%20%D8%A8%D8%A7%D9%84%D9%81%D8%B1%D9%86%D8%B3%D9%8A%D8%A9.pdf).

<a id="md"></a>

### MD — Moldova

**IDNP** — Format only.

Format: `^(?:[0-9]{13})$`.

Thirteen-digit personal population identifier; not IDNO entity code; checksum and allocation rules need primary verification.

Sources: [1](https://programari.gov.md/en/MAE/appointments/7ce31f85-ddbd-40ce-a8c8-62513fe7d38e).

<a id="me"></a>

### ME — Montenegro

**JMBG** — Format + checksum + fields.

Format: `^(?:[0-9]{7}2[0-9]{5})$`.

Current national registration range, possible date in either millennium and MOD 11; historical and foreigner ranges require separate profiles.

Sources: [1](https://wapi.gov.me/download/0877efd1-4ca1-44d9-9794-fde9d91812ae?version=1.0).

<a id="mf"></a>

### MF — St Martin (French)

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="mg"></a>

### MG — Madagascar

**NUI and legacy CIN number** — Format only.

Format: `^(?:(?:[1-9][0-9]{9}|[0-9]{12}))$`.

Ten-digit NUI under Decree 2023-515 and published twelve-digit CIN field; NUI checksum, excluded sequences and CIN encoded fields need further verified rules.

Sources: [1](https://digital.gov.mg/wp-content/uploads/2024/04/2023-515-NUI.pdf), [2](https://docs.dlocal.com/docs/madagascar).

<a id="mk"></a>

### MK — North Macedonia

**EMBG** — Format + checksum + fields.

Format: `^(?:[0-9]{7}4[1-9][0-9]{4})$`.

Current national registration range, possible date in either millennium and MOD 11; historical and foreigner ranges require separate profiles.

Sources: [1](https://portal.mdt.gov.mk/post-body-files/legislativa-file-dXs1.pdf).

<a id="ml"></a>

### ML — Mali

**NINA / NIN with control letter** — Format only.

Format: `^(?:[0-9]{14}[A-Z])$`.

Decree 06-442 specifies fourteen digits and a control letter for personal NIN; nationality/sex/locality allocation and letter calculation are not verified. Shortened references without the required letter need a separate profile.

Sources: [1](https://sgg-mali.ml/JO/2006/mali-jo-2006-33.pdf).

<a id="mm"></a>

### MM — Myanmar (Burma)

**e-ID UID** — Format only.

Format: `^(?:[0-9]{10})$`.

Ten-digit e-ID UID; legacy NRC citizenship scrutiny strings are separate and are not approximated.

Sources: [1](https://www.moi.gov.mm/moi%3Aeng/news/10755).

<a id="mn"></a>

### MN — Mongolia

**Civil registration number** — Format only.

Format: `^(?:[А-ЯЁӨҮ]{2}[0-9]{8})$`.

Statutory two Mongolian Cyrillic letters and eight digits; date/gender encoding, control calculation and newer numeric identifiers need separate verification.

Sources: [1](https://legalinfo.mn/mn/detail/15588).

<a id="mo"></a>

### MO — Macau

**Resident identity-card number** — Format only.

Format: `^(?:[157][0-9]{6}(?:[0-9]|\([0-9]\)))$`.

Statutory six-digit base, 1/5/7 prefix and numeric control, bare or parenthesized control; control generation and allocation are not verified.

Sources: [1](https://bo.dsaj.gov.mo/bo/i/92/04/declei06_cn.asp?printer=1), [2](https://app.dsi.gov.mo/Book/?lang=en).

<a id="mq"></a>

### MQ — Martinique

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="mr"></a>

### MR — Mauritania

**NNI** — Format only.

Format: `^(?:[0-9]{10})$`.

Ten-digit national number on the identity card; checksum construction and allocation restrictions are not verified.

Sources: [1](https://aoun.taazour.gov.mr/fr/verifier).

<a id="mt"></a>

### MT — Malta

**Identity-card number** — Format only.

Format: `^(?:[0-9]{7}[ABGHLMPZ])$`.

Seven digits plus published status letter; bare digit sequence and separate card document number are excluded.

Sources: [1](https://identita.gov.mt/identity-cards-unit/faqs/).

<a id="mu"></a>

### MU — Mauritius

**National identity-card number** — Format only.

Format: `^(?:[A-Z0-9]{14})$`.

Government FIU guide specifies fourteen alphanumeric characters; name/date encoding and control-generation rules require further verification.

Sources: [1](https://goc2022.govmu.org/fiu/wp-content/uploads/2022/07/goAMLWebguide2020Registration22Oct2020.pdf).

<a id="mv"></a>

### MV — Maldives

**National Identity Card number** — Format only.

Format: `^(?:A[0-9]{6})$`.

Published A-prefix and six-digit national card number; passport and visa fields are distinct.

Sources: [1](https://www.mira.gov.mv/Files/GetFile/2656f44b-bc63-43f6-aa51-2b97882b2973).

<a id="mw"></a>

### MW — Malawi

**National identity number** — Format only.

Format: `^(?:[A-Z0-9]{8})$`.

Published eight-character alphanumeric NIN field; citizen/non-citizen distinction and control allocation need a complete specification.

Sources: [1](https://docs.dlocal.com/reference/country-reference), [2](https://www.nrb.gov.mw/images/documents/NATIONAL-REGISTRATION-REGULATIONS.pdf).

<a id="mx"></a>

### MX — Mexico

**CURP** — Format + checksum + fields.

Format: `^(?:[A-Z][AEIOUX][A-Z]{2}[0-9]{6}[HM](?:AS|BC|BS|CC|CL|CM|CS|CH|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE)[B-DF-HJ-NP-TV-Z]{3}[0-9A-J][0-9])$`.

Date, state catalogue, century/homonym marker and MOD 10 control; name correspondence and additional sex-marker variants need separate evidence.

Sources: [1](https://sidof.segob.gob.mx/notas/docFuente/5526717).

<a id="my"></a>

### MY — Malaysia

**NRIC / MyKad number** — Format + encoded fields.

Format: `^(?:[0-9]{12})$`.

Twelve-digit number and possible YYMMDD date; state/birthplace allocation, older card variants and foreign-resident distinctions require further profiles.

Sources: [1](https://osdftrlhr.jpn.gov.my/LHR_TermaSyarat.php), [2](https://www.jpn.gov.my/faq/identity-card).

<a id="mz"></a>

### MZ — Mozambique

**Identity-card number** — Format only.

Format: `^(?:[0-9]{12}[A-Z0-9])$`.

Published thirteen-character identity-card profiles, either all numeric or twelve digits plus a letter; district allocation and final control generation need further rules.

Sources: [1](https://help.sap.com/docs/successfactors-employee-central/countryregion-specifics/identity-mozambique), [2](https://docs.dlocal.com/reference/country-reference).

<a id="na"></a>

### NA — Namibia

**Identity number** — Format only.

Format: `^(?:[0-9]{11})$`.

Identification Act specifies eleven figures; encoded fields and control-generation rules need further verification.

Sources: [1](https://nan.gov.na/documents/3219017/3228680/Identification%2BAct%2B21%2Bof%2B1996.pdf/eb07d56c-795c-f2b7-e02f-761f704ea530?t=1707289839599).

<a id="nc"></a>

### NC — New Caledonia

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="ne"></a>

### NE — Niger

**CNI number** — Format only.

Format: `^(?:[0-9]{7})$`.

Published seven-digit CNI input profile; newer biometric variants and issuer allocation require further rules.

Sources: [1](https://docs.dlocal.com/reference/country-reference).

<a id="ng"></a>

### NG — Nigeria

**NIN** — Format only.

Format: `^(?:[0-9]{11})$`.

Eleven-digit random NIN; card document number and BVN are separate; no unverified allocation check.

Sources: [1](https://nimc.gov.ng/NIN).

<a id="ni"></a>

### NI — Nicaragua

**Cédula de identidad** — Format only.

Format: `^(?:(?:[0-9]{13}[A-Z]|[0-9]{3}-[0-9]{6}-[0-9]{4}[A-Z]))$`.

Thirteen digits and one letter, bare or exact printed grouping; municipality/date fields and check-letter generation require further verified rules.

Sources: [1](https://docs.dlocal.com/reference/country-reference), [2](https://www.cse.gob.ni/sites/default/files/documentos/nueva_ley_de_identificacion_ciudadana.pdf).

<a id="nl"></a>

### NL — Netherlands

**BSN and national identity-card document number** — Checks vary by scheme.

Format: `^(?:(?:[0-9]{8,9}|[A-NP-Z]{2}[A-NP-Z0-9]{6}[0-9]))$`.

BSN receives eleven-test validation; identity-card document numbers receive the published fixed nine-character format check only. Its shape is shared with passports, so document type and registration cannot be inferred.

Sources: [1](https://www.rvig.nl/media/798/download), [2](https://www.government.nl/themes/government-and-democracy/personal-data/citizen-service-number-bsn), [3](https://www.rvig.nl/node/356).

<a id="no"></a>

### NO — Norway

**National identity number / D number** — Format + checksum + fields.

Format: `^(?:[0-9]{11})$`.

Pre-2032 century/serial rules, date, +40 D-number day and both MOD 11 controls; future 2032 number system is not enabled early.

Sources: [1](https://www.skatteetaten.no/en/person/national-registry/identitetsnummer-og-elektronisk-id/fodselsnummer/), [2](https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/).

<a id="np"></a>

### NP — Nepal

**National identification number** — Format only.

Format: `^(?:[0-9]{10})$`.

Ten-digit random NIN; checksum construction unverified in cited government presentation; citizenship-certificate numbers remain separate.

Sources: [1](https://digitalhealth.mohp.gov.np/wp-content/uploads/2024/06/National-ID_Health.pdf), [2](https://crvs.unescap.org/system/files/sites/default/files/Report%20of%20the%20Third%20Meeting%20of%20the%20Civil%20Registration%20Professionals%20of%20South%20Asia%20%28CR8%29.pdf).

<a id="om"></a>

### OM — Oman

**Civil identity number** — Format only.

Format: `^(?:[0-9]{9})$`.

Published nine-digit civil/National Identity Card input profile; older shorter allocations and any control procedure require further verification.

Sources: [1](https://www.heac.gov.om/uploads/915d76ae-e3ad-425c-80d1-cb5253b07076.pdf), [2](https://docs.dlocal.com/docs/oman).

<a id="pa"></a>

### PA — Panama

**Cédula de identidad personal** — Format only.

Format: `^(?:(?:(?:[1-9]|1[0-3])-[0-9]{1,4}-[0-9]{1,4}|(?:PE|N)-[0-9]+-[0-9]+|E-(?:[1-9]|1[0-3])-[0-9]+))$`.

Citizen province/volume/entry and PE/N/E categories from the cited decree; DV tax control excluded; PE/N/E sequential-field maxima are not published in that source.

Sources: [1](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/panama-tin.pdf).

<a id="pe"></a>

### PE — Peru

**DNI number** — Format only.

Format: `^(?:[0-9]{8})$`.

Eight-digit DNI number itself; separately printed verification digit is excluded, as distinguished by the issuing authority.

Sources: [1](https://www.gob.pe/13432-encontrar-d-gito-verificador-en-el-dni).

<a id="pf"></a>

### PF — French Polynesia

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="ph"></a>

### PH — Philippines

**PhilSys PSN / PCN** — Format only.

Format: `^(?:(?:[0-9]{12}|[0-9]{16}|[0-9]{4}(?:-[0-9]{4}){3}))$`.

Permanent twelve-digit PSN or sixteen-digit PCN, including printed PCN grouping; no PSN-to-PCN relationship or QR signature validation.

Sources: [1](https://psa.gov.ph/content/psa-bsp-promote-philid-card-security-and-verification-features), [2](https://www.da.gov.ph/wp-content/uploads/2023/07/mo50_s2023.pdf).

<a id="pk"></a>

### PK — Pakistan

**CNIC / NICOP number** — Format only.

Format: `^(?:[0-9]{13})$`.

NADRA thirteen-digit number, supplied without printed separators; local allocation and unverified controls are not checked.

Sources: [1](https://www.nadra.gov.pk/assests/downloadsPdf/nadra-services-charter-1-0-0.pdf).

<a id="pl"></a>

### PL — Poland

**PESEL** — Format + checksum + fields.

Format: `^(?:[0-9]{11})$`.

Includes encoded centuries 1800–2299, calendar date, and weighted MOD 10; document serials are separate.

Sources: [1](https://www.gov.pl/web/gov/czym-jest-numer-pesel).

<a id="pm"></a>

### PM — St Pierre & Miquelon

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="ps"></a>

### PS — Palestine

**Identity number** — Format only.

Format: `^(?:[0-9]{9})$`.

Nine-digit personal identity field in the Health Ministry service; a complete primary checksum specification is not verified here.

Sources: [1](https://travel.sehatty.ps/).

<a id="pt"></a>

### PT — Portugal

**Civil identity number and complete Citizen Card number** — Format + checksum.

Format: `^(?:(?:[0-9]{9}|[0-9]{9}[A-Z0-9]{2}[0-9]|[0-9]{8} [0-9] [A-Z0-9]{2}[0-9]))$`.

Nine-digit civil number uses MOD 11 (remainder zero/one maps to control zero). Complete Citizen Card numbers must also pass the official alphanumeric MOD 10 procedure. No registration or document-status check.

Sources: [1](https://www.autenticacao.gov.pt/documents/20126/0/Valida%C3%A7%C3%A3o%2Bde%2BN%C3%BAmero%2Bde%2BDocumento%2Bdo%2BCart%C3%A3o%2Bde%2BCidad%C3%A3o%2B%281%29.pdf/7d5745ba-2bcc-e861-3954-bafe9f7591a0?t=1658411665319), [2](https://irn.justica.gov.pt/Portals/33/Impressos/Registo%20Comercial/modelo%203_anexo.pdf), [3](https://www.arlindo-correia.org/bi.html).

<a id="py"></a>

### PY — Paraguay

**Cédula de identidad civil** — Format only.

Format: `^(?:[0-9]{5,8})$`.

Five-to-eight-digit CI input profile published by AVALX, distinct from the RUC and its check digit. Only the recommended digits-only representation is implemented; the provider profile does not establish all issuer allocations, legacy lengths or document controls.

Sources: [1](https://www.avalx.com.py/en/docs/api/comprador), [2](https://www.paraguay.gov.py/identidad-electronica/preguntas-frecuentes-creacion).

<a id="qa"></a>

### QA — Qatar

**QID** — Format only.

Format: `^(?:[0-9]{11})$`.

Published eleven-digit QID field; allocation, nationality and century semantics require registry data.

Sources: [1](https://hukoomi.gov.qa/en/services/certificates-service-of-the-ministry-of-interior).

<a id="re"></a>

### RE — Réunion

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="ro"></a>

### RO — Romania

**Citizen CNP** — Format + checksum + fields.

Format: `^(?:[1-6][0-9]{12})$`.

Date, MOD 11 control, nonzero serial and county codes including 70 introduced in 2024; excludes foreigner/special prefixes.

Sources: [1](https://www.mai.gov.ro/precizari-in-ceea-ce-priveste-generarea-codului-numeric-personal/), [2](https://dpcjepmh.ro/evidenta/cnp.html).

<a id="rs"></a>

### RS — Serbia

**JMBG** — Format + checksum + fields.

Format: `^(?:[0-9]{13})$`.

Thirteen-digit personal number with common JMBG date/control; registration-area allocations are not looked up and card serials are separate.

Sources: [1](https://privatizacija.privreda.gov.rs/Ministry-of-Economy/234/FAQ.shtml), [2](https://e-uprava.gov.si/.download/edem/datoteka?disposition=inline&file=643262).

<a id="ru"></a>

### RU — Russia

**Domestic identity passport number** — Format only.

Format: `^(?:(?:[0-9]{10}|[0-9]{4} [0-9]{6}|[0-9]{2} [0-9]{2} [0-9]{6}))$`.

Domestic passport expressly serves as the primary identity document under Decree 2267; four-digit series plus six-digit number, bare or exact grouping. Foreign-travel passports, INN and SNILS are separate.

Sources: [1](https://www.garant.ru/products/ipo/prime/doc/408223437/), [2](https://md.tomsk.ru/files/c410ca1c-3ae7-4b7a-931e-5d1796f21698.pdf).

<a id="rw"></a>

### RW — Rwanda

**National ID number** — Format only.

Format: `^(?:[0-9]{16})$`.

NISR published sixteen-digit field; registry matching, historical encoded fields and new digital-ID variants are outside this format profile.

Sources: [1](https://www.statistics.gov.rw/sites/default/files/documents/2025-11/National_Data_quality_standards_guidelines_.pdf).

<a id="sa"></a>

### SA — Saudi Arabia

**Citizen ID / Iqama** — Format + checksum.

Format: `^(?:[12][0-9]{9})$`.

Published ten-digit citizen/resident categories and Luhn; health, border, visa and passport identifiers remain distinct.

Sources: [1](https://nhic.gov.sa/standards/Admin-Patient-Identification/IS0001-Saudi-eHealth-Core-IS-for-Patient-Demographic-Query-v1.0.pdf).

<a id="sc"></a>

### SC — Seychelles

**NIN** — Format only.

Format: `^(?:(?:[0-9]{11}|[0-9]{3}-[0-9]{4}-[0-9]-[0-9]-[0-9]{2}))$`.

Eleven-digit NIN and printed grouping; date, allocation and controls need a verified specification.

Sources: [1](https://src.gov.sc/wp-content/uploads/2024/08/Payroll-Guide-2024-Final.pdf), [2](https://www.seyid.gov.sc/resources/Guide/English%20-%20SeyID%20Guide.pdf).

<a id="sd"></a>

### SD — Sudan

**National number** — Format only.

Format: `^(?:[0-9]{11})$`.

Civil Registration Act Article 29 specifies eleven digits; no unverified allocation or control calculation is inferred.

Sources: [1](https://moj.gov.sd/sudanlaws/epub/EPUB/xhtml/salo6x.html).

<a id="se"></a>

### SE — Sweden

**Personal and coordination numbers** — Format + checksum + fields.

Format: `^(?:(?:[0-9]{6}[-+]?|[0-9]{8}-?)[0-9]{4})$`.

Luhn and date, including +60 coordination days; short year has no clock-dependent century inference; sign age and allocation are not checked.

Sources: [1](https://www.skatteverket.se/coordinationnumbers), [2](https://www.skatteverket.se/servicelankar/otherlanguages/inenglish/individualsandemployees/livinginsweden/personalidentitynumberandcoordinationnumber.4.2cf1b5cd163796a5c8b4295.html).

<a id="sg"></a>

### SG — Singapore

**NRIC and FIN** — Checks vary by scheme.

Format: `^(?:[STFGM][0-9]{7}[A-Z])$`.

NRIC S/T uses the weighted control. FIN F/G/M receives the ICA-published fixed format check only because a complete control mapping is not verified from a primary specification.

Sources: [1](https://epd2021-statecourts.judiciary.gov.sg/part-iii-originating-processes-and-documents), [2](https://www.ica.gov.sg/), [3](https://www.ica.gov.sg/about-ica/news-and-publications/media-room/new-m-fin-series-to-be-introduced-from-1-january-2022).

<a id="si"></a>

### SI — Slovenia

**EMŠO** — Format + checksum + fields.

Format: `^(?:[0-9]{7}5[0-9]{5})$`.

Current registers 50–59 only; date tested in both possible millennia; older register codes require research.

Sources: [1](https://e-uprava.gov.si/.download/edem/datoteka?disposition=inline&file=643262).

<a id="sj"></a>

### SJ — Svalbard & Jan Mayen

**Norwegian national identity / D number** — Format + checksum + fields.

Format: `^(?:[0-9]{11})$`.

Norwegian national/D numbers recorded in the Svalbard population register, using the dated pre-2032 NO profile; special dates, other document serials and future rules are not inferred.

Sources: [1](https://www.skatteetaten.no/en/person/national-registry/certificates-and-information/national-population-register/overview-of-certificates/confirmation-of-residence-in-svalbard/), [2](https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/).

<a id="sk"></a>

### SK — Slovakia

**Rodné číslo** — Format + checksum + fields.

Format: `^(?:[0-9]{6}/?[0-9]{3,4})$`.

Nine-digit pre-1954 and ten-digit dated profiles with female month offset and legacy MOD 11 exception; Czech overflow-month allocations are excluded.

Sources: [1](https://www.slov-lex.sk/pravne-predpisy/SK/ZZ/1995/301/).

<a id="sl"></a>

### SL — Sierra Leone

**NIN** — Format only.

Format: `^(?:(?:[A-Z0-9]{8}|SL[0-9]{8}))$`.

Current eight-character alphanumeric NIN and documented legacy SL/eight-digit national-card identifier; controls and document expiry are not checked.

Sources: [1](https://www.parliament.gov.sl/uploads/handsards/22nd%20MARCH%2C%202022.pdf), [2](https://www.ecoi.net/en/document/1138604.html).

<a id="sn"></a>

### SN — Senegal

**ECOWAS national identity-card number** — Format + encoded fields.

Format: `^(?:[12][0-9]{16})$`.

Seventeen-digit card number with sex, region and YYYYMMDD date; separately printed NIN, regional allocation and final control construction require further rules.

Sources: [1](https://dge.sn/decret-n-2016-1536-du-29-septembre-2016-portant-application-de-la-loi-n-2016-09-du-14-mars-2016-instituant-une-carte-didentite-biometrique-cedeao-publie-au-jors-n-6965-du-5/).

<a id="so"></a>

### SO — Somalia

**National UID** — Format only.

Format: `^(?:[0-9]{11})$`.

NIRA eleven-digit randomized lifetime UID, not the transaction tracking number.

Sources: [1](https://www.nira.gov.so/nira-principles).

<a id="sr"></a>

### SR — Suriname

**ID number** — Format only.

Format: `^(?:[A-Z]{2}[0-9]{6})$`.

Interior Ministry specifies two letters plus six digits; appended M/V gender markers are not part of the number and are rejected.

Sources: [1](https://psr.gov.sr/index.php?r=site%2Flogin).

<a id="ss"></a>

### SS — South Sudan

**Personal identification number** — Format only.

Format: `^(?:[A-Z0-9]{14})$`.

World Bank diagnostic specifies fourteen alphanumeric characters; positional allocation and control algorithm are unverified.

Sources: [1](https://thedocs.worldbank.org/en/doc/61714f214ed04bcd6e9623ad0e215897-0400012021/related/Digital-Economy-SouthSudan-jun22.pdf).

<a id="st"></a>

### ST — Sao Tome & Principe

**Civil-register personal identification number** — Format + encoded fields.

Format: `^(?:[0-9]{11})$`.

Eleven-digit PIN with four-digit birth year and seven-digit sequence; this permanent personal identifier is distinct from the bilhete de identidade document number, whose format needs further rules.

Sources: [1](https://documents1.worldbank.org/curated/en/298651503551191964/pdf/119065-WP-ID4D-country-profiles-report-final-PUBLIC.pdf).

<a id="sv"></a>

### SV — El Salvador

**DUI** — Format only.

Format: `^(?:[0-9]{8}-?[0-9])$`.

Nine-digit Documento Único de Identidad, bare or printed hyphen; final control algorithm and excluded serials are not verified from the cited specification.

Sources: [1](https://help.sap.com/docs/successfactors-employee-central/countryregion-specifics/identity-el-salvador), [2](https://www.transparencia.gob.sv/institutions/rnpn/services/5095.pdf), [3](https://docs.dlocal.com/reference/country-reference).

<a id="sx"></a>

### SX — St Maarten (Dutch)

**Personal identity number** — Format + encoded fields.

Format: `^(?:(?:[0-9]{6}(?:7[6-9]|8[0-5])|[0-9]{8}(?:7[0-9]|8[0-5])(?:0[1-9]|[1-9][0-9])))$`.

Legacy Antillean YYMMDD/code 76–85 and published current statute concatenation YYYYMMDD/code 70–85/sequence 01–99. Does not infer a card document serial or check issuance.

Sources: [1](https://lokaleregelgeving.overheid.nl/CVDR697485), [2](https://gobiernu.cw/wp-content/uploads/2020/09/99.-Landsverordening-uitgifte-van-identiteitskaarten.pdf).

<a id="sy"></a>

### SY — Syria

**National civil-register number** — Format only.

Format: `^(?:[0-9]{11})$`.

Eleven-digit national-number field explicitly specified by government education and investment services. The permanent civil-register number is distinct from document serials; allocation prefixes and any control algorithm are not verified.

Sources: [1](https://ats.moed.gov.sy/), [2](https://miitcp.gov.sy/investment/licenses/apply), [3](https://furat.alwehda.gov.sy/?p=64464).

<a id="sz"></a>

### SZ — Eswatini (Swaziland)

**Personal identification number** — Format only.

Format: `^(?:[0-9]{13})$`.

National population-register PIN has thirteen structured digits; date, gender, citizenship, allocation and controls need a complete primary specification.

Sources: [1](https://thedocs.worldbank.org/en/doc/61714f214ed04bcd6e9623ad0e215897-0400012021/related/Digital-Economy-Diagnostic-Eswatini.pdf).

<a id="td"></a>

### TD — Chad

**CNI number** — Format only.

Format: `^(?:[0-9]{13})$`.

Published thirteen-digit CNI input profile; separate NNI allocation and control rules require further verification.

Sources: [1](https://docs.dlocal.com/docs/chad).

<a id="tf"></a>

### TF — French S. Terr.

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="tg"></a>

### TG — Togo

**CNI number** — Format only.

Format: `^(?:[A-Z0-9]{8})$`.

Published eight-character CNI input profile; ANID distinguishes the CNI from the separate NIU. NIU generation and complete issuer prefix/control rules require further verification.

Sources: [1](https://docs.dlocal.com/reference/country-reference), [2](https://anid.gouv.tg/en/faq-en/).

<a id="th"></a>

### TH — Thailand

**Population identity number** — Format + checksum.

Format: `^(?:(?:[1-8][0-9]{12}|[1-8]-[0-9]{4}-[0-9]{5}-[0-9]{2}-[0-9]))$`.

Eight ordinary population categories and MOD 11; bare or exact printed grouping; excludes special zero-prefix identifiers.

Sources: [1](https://stat.bora.dopa.go.th/fop/e-registration040.html), [2](https://healthkpi.moph.go.th/kpi/kpi_template/2565/068.pdf).

<a id="tn"></a>

### TN — Tunisia

**CIN** — Format only.

Format: `^(?:[0-9]{8})$`.

Published eight-digit national identity-card number, not a fiscal identifier.

Sources: [1](https://www.finances.gov.tn/sites/default/files/2022-03/cahier%20des%20charges%20-ComptesBancaires_FichierInitial_V2.0_0.pdf).

<a id="tr"></a>

### TR — Turkey

**T.C. identity number** — Format + checksum.

Format: `^(?:[1-9][0-9]{10})$`.

Citizen number and both controls; foreigner identity numbers and card serials require separate profiles.

Sources: [1](https://gebze.meb.gov.tr/meb_iys_dosyalar/2025_02/12001708_4.sinif_2018_watermark.pdf).

<a id="tt"></a>

### TT — Trinidad & Tobago

**National identity-card number** — Format + encoded fields.

Format: `^(?:[0-9]{11})$`.

YYYYMMDD date plus three digits; validates calendar only, not allocation or any control generation.

Sources: [1](https://www.paho.org/sites/default/files/4.sip_violencia_instrucciones_de_llenado_ingles_0.pdf).

<a id="tw"></a>

### TW — Taiwan

**Citizen identity number** — Format + checksum.

Format: `^(?:[A-Z][12][0-9]{8})$`.

Official letter mapping and MOD 10; unified foreign-person numbers need separate profiles.

Sources: [1](https://schema.gov.tw/lists/167), [2](https://www.nhi.gov.tw/ch/dl-25456-54c3b13f790947589c34e464d2574c14-1.pdf).

<a id="tz"></a>

### TZ — Tanzania

**NIDA NIN** — Format only.

Format: `^(?:[0-9]{20})$`.

Twenty-digit NIN required by the government registration portal; encoded date, administrative allocation and controls require verified rules. The complete number is never converted to Number.

Sources: [1](https://portal.cmsa.go.tz/auth/register), [2](https://bos.brela.go.tz/Home/Register).

<a id="ua"></a>

### UA — Ukraine

**National ID-card document number** — Format only.

Format: `^(?:[0-9]{9})$`.

Nine-digit domestic identity-card document number; registry entry number, older booklets and foreign-travel passport numbers are separate.

Sources: [1](https://dmsu.gov.ua/news/region/175.html).

<a id="ug"></a>

### UG — Uganda

**Citizen NIN** — Format only.

Format: `^(?:C[MF][A-Z0-9]{12})$`.

Fourteen-character citizen NIN with CM/CF prefix; remaining positional structure and control algorithm need a complete public specification.

Sources: [1](https://dmis.mglsd.go.ug/documents/publications/62b002ce9831c117812873.pdf), [2](https://www.nira.go.ug/media/2024/07/Form-1_-Notification-of-Change-_-Error-in-Information-in-the-Register.pdf).

<a id="uy"></a>

### UY — Uruguay

**Cédula de identidad** — Format + checksum.

Format: `^(?:(?:[0-9]{6,7}-?[0-9]|[0-9]\.[0-9]{3}\.[0-9]{3}-[0-9]))$`.

Six/seven payload digits plus MOD 10 control, including printed grouping; not the unrelated RUT entity identifier.

Sources: [1](https://www.fing.edu.uy/~darosa/matyprogversionfinal.pdf), [2](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/uruguay-tin.pdf).

<a id="uz"></a>

### UZ — Uzbekistan

**PINFL / JSHSHIR** — Format + checksum + fields.

Format: `^(?:[1-6][0-9]{13})$`.

Encoded date and century with repeating 731 MOD 10 control; administrative allocation is not looked up.

Sources: [1](https://lex.uz/ru/acts/5955669).

<a id="ve"></a>

### VE — Venezuela

**Cédula de identidad for Venezuelan nationals** — Format only.

Format: `^(?:V(?:[0-9]{7,8}|[0-9]{1,2}\.[0-9]{3}\.[0-9]{3}))$`.

V-prefixed seven/eight-digit national cédula, bare digits after the prefix or exact printed thousands grouping, as described in the UCSP municipal-security field manual. Older shorter numbers, prefix-free inputs and other spacing require further rules. Foreign-resident E cards and RIF tax identifiers are not substituted. No control algorithm is verified.

Sources: [1](https://ucsp.edu.pe/archivos/publicaciones/ebook/manual-para-miembros-servicio-serenazgo-municipal.pdf).

<a id="vn"></a>

### VN — Vietnam

**Personal identification number** — Format only.

Format: `^(?:[0-9]{12})$`.

Current twelve-digit number; province/foreign-birthplace allocation is not looked up; legacy nine-digit CMND is a separate profile.

Sources: [1](https://vbpl.moj.gov.vn/bocongan/Pages/vbpq-toanvan.aspx?ItemID=165958), [2](https://bocongan.gov.vn/bai-viet/cong-an-tp-ha-noi-huong-dan-thu-tuc-de-nghi-huy-xac-lap-lai-so-dinh-danh-ca-nhan-khi-cong-dan-bi-sai-cau-truc-so-d23-t35016).

<a id="vu"></a>

### VU — Vanuatu

**National identification number** — Format only.

Format: `^(?:[0-9]{9})$`.

National policy specifies nine random digits without encoded personal attributes.

Sources: [1](https://crvsd.gov.vu/images/legislation-policies/Vanuatu%20National%20Identity%20Card%20Policy.pdf).

<a id="wf"></a>

### WF — Wallis & Futuna

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="ye"></a>

### YE — Yemen

**National number** — Format only.

Format: `^(?:[0-9]{11})$`.

Protection Cluster describes eleven digits on the national ID; governorate, office, sex and control allocation need a full specification.

Sources: [1](https://globalprotectioncluster.org/sites/default/files/2025-11/ensuring_inclusive_access_harmonizing_civil_documentation_practices_in_yemen.pdf).

<a id="yt"></a>

### YT — Mayotte

**French carte nationale d’identité** — Format only.

Format: `^(?:(?:[0-9]{12}|[A-Z0-9]{9}))$`.

French national CNI profile applicable in this overseas jurisdiction under Decree 55-1397; no separate territorial number scheme is inferred. Legacy/current card serial formats only, not NIR.

Sources: [1](https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006060725/2026-05-01), [2](https://pub.ants.gouv.fr/2D-DOC/DOCUMENTATION/04_Specifications_Techniques/V1/V3.3.9/FranceTitres_DCAT_2D-DOC_V1_04_Specifications_Techniques.pdf).

<a id="za"></a>

### ZA — South Africa

**South African identity number** — Format + checksum + fields.

Format: `^(?:[0-9]{10}[01][0-9]{2})$`.

Luhn and possible YYMMDD date; citizenship digit 0/1; historical position-12 values retained.

Sources: [1](https://www.education.gov.za/LinkClick.aspx?fileticket=PIamIKz2ba8%3D&mid=10537&portalid=0&tabid=3137).

<a id="zm"></a>

### ZM — Zambia

**NRC** — Format only.

Format: `^(?:(?:[0-9]{6}/[0-9]{2}/[123]|[0-9]{8}[123]))$`.

Legacy NRC with citizenship category 1/2/3 and optional exact slash grouping; announced thirteen-digit biometric replacement needs a separate verified profile.

Sources: [1](https://portalt.grz.gov.zm/auth/register).

<a id="zw"></a>

### ZW — Zimbabwe

**National identity number** — Format only.

Format: `^(?:[0-9]{2}-[0-9]{5,6}[A-Za-z][0-9]{2})$`.

Ministry of Health published pattern, including case-insensitive letter and historical five/six-digit middle field; check-letter calculation is not verified.

Sources: [1](https://mohcc.github.io/fhir-zw-core-ig/StructureDefinition-zw-patient.html).

## Research gaps

The review covered the remaining entries individually. The following notes explain why an
applicable trustworthy number ruleset was not established. A source that mentions a card but
does not define its number is not enough to invent a validator. Similarly named countries,
telephone plans, financial account numbers and unrelated credential types are excluded.

<a id="gap-ag"></a>

### AG — Antigua & Barbuda

Household identifiers and tax-registration masks were found; neither establishes the national personal-ID format.

Consulted context: [1](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/AntiguaandBarbuda.html), [2](https://immigration.gov.ag/general-services/entry-requirements/). These links do not establish an implemented number rule.

Initial review query: `Antigua & Barbuda national identity identification card number format digits official`.

<a id="gap-ai"></a>

### AI — Anguilla

Numbering-plan and tax material did not establish an applicable personal identification scheme.

Consulted context: [1](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/anguilla-tin.pdf), [2](https://gov.ai/document/Elections%20Act%202019%20-%20BILL%20Final%20for%20consultation.pdf). These links do not establish an implemented number rule.

Initial review query: `Anguilla national identity identification card number format digits official`.

<a id="gap-aq"></a>

### AQ — Antarctica

No jurisdiction-specific personal identification ruleset was verified. Country-code recognition alone does not establish an issuer.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Antarctica national identity identification card number format digits official`.

<a id="gap-as"></a>

### AS — Samoa (American)

American Samoa is distinct from Samoa. Samoan legislation and US territorial or social-security documents were not substituted.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Samoa (American) national identity identification card number format digits official`.

<a id="gap-au"></a>

### AU — Australia

Government identity material distinguishes many credentials; no applicable national personal-number profile was established. Medicare, tax, licence and state-card numbers are not substituted.

Consulted context: [1](https://www.homeaffairs.gov.au/criminal-justice/files/national-identity-crime-and-misuse-pilot.pdf), [2](https://www.homeaffairs.gov.au/criminal-justice/files/improving-integrity-identity-data.pdf). These links do not establish an implemented number rule.

Initial review query: `Australia national identity identification card number format digits official`.

<a id="gap-bi"></a>

### BI — Burundi

Tax and telephone-number rules were found, but no verified complete national identity-card number profile.

Consulted context: [1](https://isoko.gov.bi/?procedures=fichier-national-de-lidentification-carte-nationale-didentite), [2](https://amategeko.gov.bi/wp-content/uploads/2019/12/BOB_No4-1978.pdf). These links do not establish an implemented number rule.

Initial review query: `Burundi national identity identification card number format digits official`.

<a id="gap-bm"></a>

### BM — Bermuda

Government forms list identification documents without establishing a national personal-number format. Tax and insurance references remain separate.

Consulted context: [1](https://www.gov.bm/sites/default/files/2024-12/New-Change%20Address%20Form.pdf), [2](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Bermuda.html). These links do not establish an implemented number rule.

Initial review query: `Bermuda national identity identification card number format digits official`.

<a id="gap-bs"></a>

### BS — Bahamas

The civil-document guidance does not establish a standardized national-card number profile. Other credentials are not substituted.

Consulted context: [1](https://adoption.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Bahamas.html), [2](https://laws.bahamas.gov.bs/cms/images/LEGISLATION/AMENDING/2011/2011-0006/2011-0006.pdf?zoom_highlight=WA+0812+2782+5310+Order+Vinyl+Pelapis+Lantai+Rumah+Dengan+Biaya+20+Juta+Di+Argomulyo+Salatiga). These links do not establish an implemented number rule.

Initial review query: `Bahamas national identity identification card number format digits official`.

<a id="gap-bv"></a>

### BV — Bouvet Island

No applicable local personal-number ruleset was verified; a Norwegian scheme is not inferred from territorial ownership alone.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Bouvet Island national identity identification card number format digits official`.

<a id="gap-bz"></a>

### BZ — Belize

The national identity strategy discusses social-security identifiers and future integration; this does not independently establish a national personal-ID number format.

Consulted context: [1](https://digitalagenda.gov.bz/wp-content/uploads/2023/09/BNIS.pdf), [2](https://www.agm.gov.bz/uploads/laws/63bdc04dbefa6_Cap_09_Representation_of_the_People_Act.pdf). These links do not establish an implemented number rule.

Initial review query: `Belize national identity identification card number format digits official`.

<a id="gap-ca"></a>

### CA — Canada

IRCC client and permanent-resident document numbers have their own purposes. They and SIN are not substituted for an unverified national personal-number scheme.

Consulted context: [1](https://services3.cic.gc.ca/ecas/redir.do?app=ecas&redir=id_num). These links do not establish an implemented number rule.

Initial review query: `Canada national identity identification card number format digits official`.

<a id="gap-cc"></a>

### CC — Cocos (Keeling) Islands

The material located describes Indian Ocean Territories driving licences, not a national personal identification number.

Consulted context: [1](https://www.infrastructure.gov.au/territories-regions-cities/territories/indian-ocean-territories/cocos-keeling-islands/travel-information), [2](https://www.naa.gov.au/help-your-research/fact-sheets/cocos-keeling-islands). These links do not establish an implemented number rule.

Initial review query: `Cocos (Keeling) Islands national identity identification card number format digits official`.

<a id="gap-cf"></a>

### CF — Central African Rep.

Results frequently described Cameroon, and a payment table mixed national-card and ECOWAS categories. No consistent jurisdiction-specific issuer profile was verified.

Consulted context: [1](https://documents1.worldbank.org/curated/en/298651503551191964/pdf/119065-WP-ID4D-country-profiles-report-final-PUBLIC.pdf). These links do not establish an implemented number rule.

Initial review query: `Central African Rep. national identity identification card number format digits official`.

<a id="gap-cg"></a>

### CG — Congo (Rep.)

Republic of the Congo is distinct from the Democratic Republic of the Congo. The latter’s twelve-digit NIN was not mapped to CG.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Congo (Rep.) national identity identification card number format digits official`.

<a id="gap-ck"></a>

### CK — Cook Islands

Results for Tonga and other Pacific jurisdictions were excluded; no Cook Islands personal-ID format was verified.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Cook Islands national identity identification card number format digits official`.

<a id="gap-cv"></a>

### CV — Cape Verde

The national identification card is documented, but its number’s complete character/length rules were not verified.

Consulted context: [1](https://www.mf.gov.cv/documents/89129/2784573/Portaria%2BConjunta%2Bn.%C2%BA%2B29_2022.pdf/79822d27-3893-d533-e832-022ad58287ae?t=1657571554786), [2](https://portalconsular.mnec.gov.cv/en/cartao-nacional-de-identificacao). These links do not establish an implemented number rule.

Initial review query: `Cape Verde national identity identification card number format digits official`.

<a id="gap-cx"></a>

### CX — Christmas Island

The documented local licence formats are different identifiers; no national personal-number profile was verified.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Christmas Island national identity identification card number format digits official`.

<a id="gap-dm"></a>

### DM — Dominica

The 2025 electoral legislation describes a generated unique identifier without a verified complete number format.

Consulted context: [1](https://dominica.gov.dm/laws/2025/registration_of_electors_act_2025_act_1_2025.pdf), [2](https://dominica.gov.dm/images/docs/registration_of_electors_2024.pdf). These links do not establish an implemented number rule.

Initial review query: `Dominica national identity identification card number format digits official`.

<a id="gap-eh"></a>

### EH — Western Sahara

Historical Spanish Sahara documents do not establish a current, applicable local national-ID profile.

Consulted context: [1](https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/publicaciones-descargables/archivistica/Guia_de_documentos_para_saharauis_126130633.pdf), [2](https://interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/publicaciones-descargables/archivistica/Guia_de_documentos_para_saharauis_126130633.pdf). These links do not establish an implemented number rule.

Initial review query: `Western Sahara national identity identification card number format digits official`.

<a id="gap-fj"></a>

### FJ — Fiji

Electoral-registration and other service numbers are distinct. The national-ID initiative did not supply a verified applicable number profile.

Consulted context: [1](https://www.parliament.gov.fj/wp-content/uploads/2019/04/Tuesday-2nd-April-2019.pdf), [2](https://www.rbf.gov.fj/nid/). These links do not establish an implemented number rule.

Initial review query: `Fiji national identity identification card number format digits official`.

<a id="gap-fk"></a>

### FK — Falkland Islands

Census identity questions and travel/administrative documents did not establish a national personal-number format.

Consulted context: [1](https://assembly.gov.fk/jdownloads/Executive%20Council/Executive%20Council%20Papers/2016/27%20April%202016/67-16P.pdf), [2](https://www.legislation.gov.fk/). These links do not establish an implemented number rule.

Initial review query: `Falkland Islands national identity identification card number format digits official`.

<a id="gap-fm"></a>

### FM — Micronesia

Telecommunications numbering and passport information were excluded; no applicable national personal-number ruleset was verified.

Consulted context: [1](https://www.cfsm.gov.fm/wp-content/uploads/2024/08/PL11072.pdf), [2](https://www.fsmlaw.org/fsm/code/PDF/CODE%2011/PL%2011-72.pdf). These links do not establish an implemented number rule.

Initial review query: `Micronesia national identity identification card number format digits official`.

<a id="gap-gb"></a>

### GB — Britain (UK)

The former card scheme was cancelled. Neither that historical cancellation nor NINO establishes a current national personal-ID number profile.

Consulted context: [1](https://www.gov.uk/government/speeches/cancellation-of-the-id-card-scheme-and-destruction-of-the-national-identity-register). These links do not establish an implemented number rule.

Initial review query: `Britain (UK) national identity identification card number format digits official`.

<a id="gap-gd"></a>

### GD — Grenada

Voter-card legislation was found without a complete verified national personal-ID number profile.

Consulted context: [1](https://grenadaparliament.gd/wp-content/uploads/2021/08/Act-No.-27-of-2016-Representation-of-the-People-Amendment-Act.pdf), [2](https://grenadaparliament.gd/wp-content/uploads/2021/08/Cap311-STATISTICS-ACT.pdf). These links do not establish an implemented number rule.

Initial review query: `Grenada national identity identification card number format digits official`.

<a id="gap-gg"></a>

### GG — Guernsey

Tax, company and National Insurance references are not substituted for a national personal-ID scheme.

Consulted context: [1](https://irdstlucia.gov.lc/images/Documents/ExchangeofInfo/TIN_List_official_updated_May_2022.pdf), [2](https://my.gov.gg/help). These links do not establish an implemented number rule.

Initial review query: `Guernsey national identity identification card number format digits official`.

<a id="gap-gi"></a>

### GI — Gibraltar

Identity-card and civilian-registration layouts are documented, but no complete verified personal-number/serial format was established.

Consulted context: [1](https://www.gibraltarlaws.gov.gi/legislations/electronic-identity-card-regulations-2015-3897/download), [2](https://www.gibraltarlaws.gov.gi/uploads/legislations/civilians-registration/2015s100/2015s100%2829-06-17%29.pdf). These links do not establish an implemented number rule.

Initial review query: `Gibraltar national identity identification card number format digits official`.

<a id="gap-gs"></a>

### GS — South Georgia & the South Sandwich Islands

No jurisdiction-specific personal identification ruleset was verified; unrelated-country search results were excluded.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `South Georgia & the South Sandwich Islands national identity identification card number format digits official`.

<a id="gap-gu"></a>

### GU — Guam

US territorial identification and driving credentials are distinct; no applicable national personal-number format was established.

Consulted context: [1](https://www.govguamdocs.com/revtax/docs/Guam_ID_Application.pdf), [2](https://guamcourts.gov/CompilerofLaws/GCA/10gca/10gc057.PDF). These links do not establish an implemented number rule.

Initial review query: `Guam national identity identification card number format digits official`.

<a id="gap-hm"></a>

### HM — Heard Island & McDonald Islands

No applicable local personal-number ruleset was verified. Results for other jurisdictions were excluded.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Heard Island & McDonald Islands national identity identification card number format digits official`.

<a id="gap-ie"></a>

### IE — Ireland

PPSN and Public Services Card references require their own scope; no verified national identity-card/number profile was established for this API.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Ireland national identity identification card number format digits official`.

<a id="gap-im"></a>

### IM — Isle of Man

Tax and National Insurance formats are separate categories; no applicable national personal-ID profile was verified.

Consulted context: [1](https://irdstlucia.gov.lc/images/Documents/ExchangeofInfo/TIN_List_official_updated_May_2022.pdf), [2](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/isle-of-man-tin.pdf). These links do not establish an implemented number rule.

Initial review query: `Isle of Man national identity identification card number format digits official`.

<a id="gap-io"></a>

### IO — British Indian Ocean Territory

No jurisdiction-specific personal identification ruleset was verified; unrelated national-ID and local travel documents were not substituted.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `British Indian Ocean Territory national identity identification card number format digits official`.

<a id="gap-je"></a>

### JE — Jersey

Tax and National Insurance identifiers are not treated as a national personal-ID scheme without applicable identity-system rules.

Consulted context: [1](https://www.gov.je/Travel/InformationAdvice/Visitors/Pages/VisaPassportRequirements.aspx), [2](https://www.gov.je/Government/FreedomOfInformation/pages/foi.aspx?ReportID=7960). These links do not establish an implemented number rule.

Initial review query: `Jersey national identity identification card number format digits official`.

<a id="gap-ki"></a>

### KI — Kiribati

Passport and telephone formats did not establish an applicable national personal-number profile.

Consulted context: [1](https://www.president.gov.ki/resources/gazettes-instruments.html), [2](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Kiribati.html). These links do not establish an implemented number rule.

Initial review query: `Kiribati national identity identification card number format digits official`.

<a id="gap-km"></a>

### KM — Comoros

The existence of identification documents did not yield sufficiently verified number-format rules.

Consulted context: [1](https://justice.gouv.km/wp-content/uploads/2025/03/carte-nationale-d-identite-numerisee.pdf), [2](https://justice.gouv.km/wp-content/uploads/2025/03/loi-du-24-juin-2014-instituant-la-carte-nationale-didentite-comorienne-numerisee-biometrique.pdf). These links do not establish an implemented number rule.

Initial review query: `Comoros national identity identification card number format digits official`.

<a id="gap-kn"></a>

### KN — St Kitts & Nevis

National registration/card legislation describes unique numbering without a verified complete character and length profile.

Consulted context: [1](https://lawcommission.gov.kn/wp-content/documents/Revised-Acts-of-St-Kitts-and-Nevis/Revised-Acts-of-St-Kitts-and-Nevis-2020/Ch-02_01-National-Assembly-Elections-Act.pdf), [2](https://parliament.gov.kn/wp-content/uploads/2017/06/National-Assembly-Elections-Act-Chap-2.01-R-Camera-Rea.pdf). These links do not establish an implemented number rule.

Initial review query: `St Kitts & Nevis national identity identification card number format digits official`.

<a id="gap-kp"></a>

### KP — Korea (North)

Rules for the Republic of Korea are not rules for the Democratic People’s Republic of Korea. No applicable KP number profile was verified.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Korea (North) national identity identification card number format digits official`.

<a id="gap-lc"></a>

### LC — St Lucia

National-card and voter-registration services are documented, but the identifiers’ complete formats were not verified.

Consulted context: [1](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/SaintLucia.html), [2](https://opm.govt.lc/news/government-of-saint-lucia-launches-national-authentication-framework-naf-to-power-secure-digital-services). These links do not establish an implemented number rule.

Initial review query: `St Lucia national identity identification card number format digits official`.

<a id="gap-mc"></a>

### MC — Monaco

Generic European card requirements and tax information did not establish a verified Monegasque personal-number/serial profile.

Consulted context: [1](https://journaldemonaco.gouv.mc/Journaux/2021/Journal-8544/Ordonnance-Souveraine-n-8.696-du-17-juin-2021-relative-a-la-carte-d-identite-monegasque), [2](https://mconnect.gouv.mc/en/content/download/6415/file/20220907_PRINCE_GOVERNMENT_CA_GTC_electronics_certificates_v2.3.pdf?inLanguage=fre-FR&version=1). These links do not establish an implemented number rule.

Initial review query: `Monaco national identity identification card number format digits official`.

<a id="gap-mh"></a>

### MH — Marshall Islands

No applicable national personal-number format was verified; social-security and travel credentials are not substituted.

Consulted context: [1](https://irdstlucia.gov.lc/images/Documents/ExchangeofInfo/TIN_List_official_updated_May_2022.pdf), [2](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/marshall-islands-tin.pdf). These links do not establish an implemented number rule.

Initial review query: `Marshall Islands national identity identification card number format digits official`.

<a id="gap-mp"></a>

### MP — Northern Mariana Islands

US territorial/immigration and driving credentials were not substituted for a national personal-number scheme.

Consulted context: [1](https://fam.state.gov/fam/08fam/08fam030202.html), [2](https://fam.state.gov/fam/08FAM/08FAM030202.html). These links do not establish an implemented number rule.

Initial review query: `Northern Mariana Islands national identity identification card number format digits official`.

<a id="gap-ms"></a>

### MS — Montserrat

Passport and unrelated-country material did not establish a national personal-number profile.

Consulted context: [1](https://www.gov.ms/wp-content/uploads/2021/07/SRO-No-47-of-2021-Road-Traffic-Amendment-Regulations.pdf), [2](https://www.gov.ms/wp-content/uploads/2026/02/13.01-Immigration-Act.pdf). These links do not establish an implemented number rule.

Initial review query: `Montserrat national identity identification card number format digits official`.

<a id="gap-nf"></a>

### NF — Norfolk Island

Passport and Australian administrative credentials did not establish an applicable national personal-number format.

Consulted context: [1](https://www.infrastructure.gov.au/territories-regions-cities/territories/norfolk-island/travel-information), [2](https://www.abs.gov.au/articles/understanding-ancestry-language-and-birthplace-norfolk-island-population). These links do not establish an implemented number rule.

Initial review query: `Norfolk Island national identity identification card number format digits official`.

<a id="gap-nr"></a>

### NR — Nauru

No applicable national personal-number format was verified; passport/civil-record information is not a substitute.

Consulted context: [1](https://ronlaw.gov.nr/assets/docs%2Flaws%2F2024%2FNauru%20Economic%20and%20Climate%20Resilience%20Citizenship%20Regulations%202024_serv4.pdf), [2](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Nauru.html). These links do not establish an implemented number rule.

Initial review query: `Nauru national identity identification card number format digits official`.

<a id="gap-nu"></a>

### NU — Niue

No local national personal-number format was verified; identifiers from other Pacific jurisdictions were excluded.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Niue national identity identification card number format digits official`.

<a id="gap-nz"></a>

### NZ — New Zealand

No applicable universal national personal-number profile was established. IRD, licence, passport and age-card identifiers remain separate.

Consulted context: [1](https://www.tewhatuora.govt.nz/assets/Publications/HISO-Standards/HISO-10046-2024-Consumer-Health-Identity-Standard.pdf), [2](https://www.beehive.govt.nz/sites/default/files/Smith-Traynor-Inquiry-Report.pdf). These links do not establish an implemented number rule.

Initial review query: `New Zealand national identity identification card number format digits official`.

<a id="gap-pg"></a>

### PG — Papua New Guinea

National identity registration and digital standards are documented; the complete applicable number format was not verified.

Consulted context: [1](https://www.ict.gov.pg/Digital%20Standards/Government%20DIGITAL%20ID%20STANDARDS%2C%20GUIDELINES%20AND%20SPECS%202025%20.pdf), [2](https://static.irc.gov.pg/2021/December/6hYK5q-media-2021-05-21-IRC-TIN4I-Guide.pdf). These links do not establish an implemented number rule.

Initial review query: `Papua New Guinea national identity identification card number format digits official`.

<a id="gap-pn"></a>

### PN — Pitcairn

Passport and unrelated-country rules did not establish a local national personal-number profile.

Consulted context: [1](https://www.government.pn/laws), [2](https://www.gov.uk/foreign-travel-advice/pitcairn-island/entry-requirements). These links do not establish an implemented number rule.

Initial review query: `Pitcairn national identity identification card number format digits official`.

<a id="gap-pr"></a>

### PR — Puerto Rico

US territorial REAL ID/driving credentials are distinct from a national personal-number scheme.

Consulted context: [1](https://docs.pr.gov/files/OIG/Biblioteca%20Virtual/Leyes/32-%20Ley%20N%C3%BAm.%2022-2000%20Ley%20de%20Veh%C3%ADculos%20y%20Tr%C3%A1nsito%20de%20Puerto%20Rico.pdf), [2](https://law.justia.com/codes/puerto-rico/title-sixteen/subtitle-7/chapter-424/4573/). These links do not establish an implemented number rule.

Initial review query: `Puerto Rico national identity identification card number format digits official`.

<a id="gap-pw"></a>

### PW — Palau

Legislation refers to using social-security numbers on identification cards, but an applicable national-card number specification and scope were not verified.

Consulted context: [1](https://www.palaugov.pw/dro/). These links do not establish an implemented number rule.

Initial review query: `Palau national identity identification card number format digits official`.

<a id="gap-sb"></a>

### SB — Solomon Islands

Reviewed identity-system material describes alternative credentials without an applicable verified national personal-number format.

Consulted context: [1](https://attorneygenerals.gov.sb/legislation/), [2](https://immigration.gov.sb/). These links do not establish an implemented number rule.

Initial review query: `Solomon Islands national identity identification card number format digits official`.

<a id="gap-sh"></a>

### SH — St Helena

Bank-card PIN/security codes are not national personal identifiers. No applicable local national-ID number format was verified.

Consulted context: [1](https://www.sainthelena.gov.sh/documents/81-2020-annex-a-census-2021-form-a-household-questionnaire.pdf), [2](https://www.sainthelena.gov.sh/documents/Form-E2-Visitor-Questionnaire.pdf). These links do not establish an implemented number rule.

Initial review query: `St Helena national identity identification card number format digits official`.

<a id="gap-sm"></a>

### SM — San Marino

Identity-document and ISS/social-security references were not sufficient to establish an applicable national personal-number profile.

Consulted context: [1](https://www.gov.sm/pub2/GovSM/Archivio-notizie/dettaglio_notizia.html?idItem=6e29991e-ebc2-4f4c-888c-abb9397c65be). These links do not establish an implemented number rule.

Initial review query: `San Marino national identity identification card number format digits official`.

<a id="gap-tc"></a>

### TC — Turks & Caicos Is

Status-card application forms did not establish a complete national personal-number/serial ruleset.

Consulted context: [1](https://gov.tc/citizenship/images/docs/forms/APPLICATION%20FOR%20NATIONAL%20TURKS%20AND%20CAICOS%20ISLANDER%20STATUS%20CARD.pdf), [2](https://www.citizenship.gov.tc/faqs). These links do not establish an implemented number rule.

Initial review query: `Turks & Caicos Is national identity identification card number format digits official`.

<a id="gap-tj"></a>

### TJ — Tajikistan

Domestic ID/passport legislation and examples did not yield a sufficiently verified applicable serial/personal-number profile.

Consulted context: [1](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Tajikistan.html), [2](https://cis-legislation.com/document.fwx?rgn=57789). These links do not establish an implemented number rule.

Initial review query: `Tajikistan national identity identification card number format digits official`.

<a id="gap-tk"></a>

### TK — Tokelau

Tongan and other Pacific identification rules were excluded; no Tokelau national personal-number format was verified.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Tokelau national identity identification card number format digits official`.

<a id="gap-tl"></a>

### TL — East Timor

The civil-identification decree specifies sequential numbering and controls without a complete verified character/length/control specification.

Consulted context: [1](https://www.mj.gov.tl/jornal/lawsTL/RDTL-Law/RDTL-Decree-Laws/Decree-Law-2004-2.pdf), [2](https://mj.gov.tl/jornal/lawsTL/RDTL-Law/RDTL-Decree-Laws-P/Decree-Law-2004-2.pdf). These links do not establish an implemented number rule.

Initial review query: `East Timor national identity identification card number format digits official`.

<a id="gap-tm"></a>

### TM — Turkmenistan

Tax registration and foreign-travel passport patterns were excluded. No applicable domestic personal-number profile was verified.

Consulted context: [1](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Turkmenistan.html), [2](https://istanbul.tmconsulate.gov.tm/attachments/128830/download). These links do not establish an implemented number rule.

Initial review query: `Turkmenistan national identity identification card number format digits official`.

<a id="gap-to"></a>

### TO — Tonga

The Nationality Identity Card Act specifies the card’s contents but no complete verified personal-number format.

Consulted context: [1](https://ago.gov.to/cms/images/LEGISLATION/PRINCIPAL/2010/2010-0036/NationalityIdentityCardAct_3.pdf), [2](https://ago.gov.to/cms/judgements/category/12-2010-laws.html?download=126%3Anational-identity-act-2010-english&start=40). These links do not establish an implemented number rule.

Initial review query: `Tonga national identity identification card number format digits official`.

<a id="gap-tv"></a>

### TV — Tuvalu

Other Pacific jurisdictions’ laws and telephone-number rules were excluded; no applicable local personal-number format was verified.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Tuvalu national identity identification card number format digits official`.

<a id="gap-um"></a>

### UM — US minor outlying islands

US administrative/state and territory codes are not national personal identification numbers. No local scheme was verified.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `US minor outlying islands national identity identification card number format digits official`.

<a id="gap-us"></a>

### US — United States

State REAL ID, immigration, passport and SSN schemes are separate identifiers; none is automatically substituted for a universal national personal number.

Consulted context: [1](https://www.govinfo.gov/content/pkg/CFR-2025-title6-vol1/pdf/CFR-2025-title6-vol1-sec37-21.pdf). These links do not establish an implemented number rule.

Initial review query: `United States national identity identification card number format digits official`.

<a id="gap-va"></a>

### VA — Vatican City

Italian CIE rules are not automatically Vatican identity-card rules; no applicable Vatican number profile was verified.

No jurisdiction-specific number specification was verified from the reviewed results.

Initial review query: `Vatican City national identity identification card number format digits official`.

<a id="gap-vc"></a>

### VC — St Vincent

National identification-card services exist, but no complete verified number format was established. Vanuatu’s rules were excluded.

Consulted context: [1](https://www.electoral.gov.vc/electoral/index.php/registration-requirements), [2](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/SaintVincentandtheGrenadines.html). These links do not establish an implemented number rule.

Initial review query: `St Vincent national identity identification card number format digits official`.

<a id="gap-vg"></a>

### VG — Virgin Islands (UK)

Belonger/voter-card and immigration forms did not establish a verified national personal-number profile.

Consulted context: [1](https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/VirginIslandsBritish.html/1000), [2](https://www.gov.vg/service-details/complete-your-bvi-entry-and-departure-card). These links do not establish an implemented number rule.

Initial review query: `Virgin Islands (UK) national identity identification card number format digits official`.

<a id="gap-vi"></a>

### VI — Virgin Islands (US)

Territorial REAL ID and driving/identification cards are distinct; SSN requirements on application forms do not define a national personal-ID scheme.

Consulted context: [1](https://bmv.vi.gov/wp-content/uploads/2024/05/BMV-LimitedPurposeIdentificationCardApplication_Updated_2024-5-10-FILLABLE.pdf), [2](https://bmv.vi.gov/wp-content/uploads/2024/05/BMV-LimitedPurposeIdentificationCardApplication-Form.pdf). These links do not establish an implemented number rule.

Initial review query: `Virgin Islands (US) national identity identification card number format digits official`.

<a id="gap-ws"></a>

### WS — Samoa (western)

The 2024 Act delegates the SDIN digit count to regulations. A complete applicable regulatory number profile was not verified.

Consulted context: [1](https://www.sbs.gov.ws/documents/act/National_Digital_Identification_Act_2024-_ENG.pdf), [2](https://www.sbs.gov.ws/documents/NID/TOR-for-SBS_CS_003-NDIDS-Implementation-Support-and-Technical-Advisor-Firm.pdf). These links do not establish an implemented number rule.

Initial review query: `Samoa (western) national identity identification card number format digits official`.

## Maintenance

The internal [profile registry](../src/enums/national-id-country-rules.enum.ts) retains each
identifier, exact expression, validation category, scope and sources. Algorithms live in
[internal utilities](API.md#national-id-scheme-checks), and only the validator, coverage helper
and coverage type are public. Add verified source/scope notes and behavioral fixtures together
when extending a profile; never replace an unsupported entry with an arbitrary fallback.

The [reference cases](../test/national-id-reference-cases.json) cover every implemented country
and its listed alternatives using calculated synthetic values or official public examples.
Colocated utility tests cover controls, date/century boundaries and exceptions. The full suite
also verifies recognition/status for all 249 codes and rejects unsupported and unknown codes.

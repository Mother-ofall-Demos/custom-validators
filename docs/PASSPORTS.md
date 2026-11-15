# Passport-number coverage

Reviewed on 2026-11-15. This is an offline format validator, not an identity or passport-status
verification service.

## Contract

`isValidPassportNumber(passportNumber, countryCode)` requires the issuing country/territory's
two-letter code. It recognizes all 249 ISO 3166-1 alpha-2 codes plus the explicit `XK` extension
for Kosovo. Country recognition does not imply that a territory independently issues passports.
Use the issuing country, which can differ from the holder's nationality or residence.
Three-letter MRZ/ISO codes, country names, `UK`, `EL`, and international-organization codes
such as `UNO` are not accepted; use `GB` and `GR` for the corresponding countries.

Both inputs are trimmed. ASCII letters are case-insensitive. Leading zeros are retained.
Numbers must contain only ASCII letters and digits after trimming. Internal whitespace,
hyphens, punctuation, Unicode lookalikes, and MRZ fillers are rejected.
Use the passport number itself, without the separate MRZ check digit. No document-image
inspection, checksum, expiry, revocation, issuance, or identity check is performed.

## National profiles and broad fallback

There are **16 national-format profiles** and **234 broad-fallback entries**.

For a profiled country, the normalized number must match its documented profile. A mismatch
returns `false`; it does not silently fall back. Profiles cover the listed document
generations and shapes. They are not exhaustive issuer specifications and can reject a
genuine historical, emergency, diplomatic, or other special document outside the stated scope.
Issue dates, allocated prefixes, serial ranges, and any national checksum are not inferred.

For the other recognized countries/territories, the user-selected broad fallback accepts
**any nonempty ASCII-alphanumeric string**. It deliberately does not invent national length
or prefix restrictions: `'A'`, `'0000'`, and long alphanumeric strings can pass.
This is permissive input screening, not verification of that country's numbering system.
Applications may impose their own input-length limits. Unknown country codes and invalid
characters still return `false`.

The exposed `PASSPORT_NUMBER_FORMATS` metadata lets callers determine whether a national
profile exists and inspect its scope and sources. Do not present fallback results as
nationally verified passport numbers. Even profile matches establish only the implemented
shape. No promise is made that every real passport number worldwide is recognized.

## Evidence categories

- `authority`: the named government or passport authority authored the source. Some source
  documents are hosted by another organization; authorship and document scope are stated.
- `reference`: the original technical publisher documents a format, but is not the issuing
  authority. These profiles are not independent confirmation of complete national rules.
- `mixed`: authority guidance and a technical reference cover different generations.

Microsoft Purview documentation describes detection grammars, not exhaustive issuer
validation. In particular, its Canadian entry documents the older shape and does not include
the newer IRCC format; this implementation handles both.

## Profile details

| Code | Country           | Implemented shape                                                                | Evidence  | Scope and limitations                                                                                                                  | Sources                                                                                                                                                       |
| ---- | ----------------- | -------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AU   | Australia         | 1–2 letters + 7 digits                                                           | authority | Australian passport document numbers: one or two letters and seven digits.                                                             | [1](https://www.vic.gov.au/dgs-proof-identity-verification-user-guide)                                                                                        |
| BR   | Brazil            | 2 letters + 6 digits                                                             | authority | Brazilian passport booklet numbers described by the Federal Police.                                                                    | [1](https://www.gov.br/pf/pt-br/assuntos/passaporte/ajuda/duvidas_/caderneta/caderneta-numero-onde-fica-e)                                                    |
| CA   | Canada            | 2 letters + 6 digits; or 1 letter + 6 digits + 2 letters                         | mixed     | IRCC format introduced in May 2023 plus the legacy shape documented by Microsoft.                                                      | [1](https://www.ircc.canada.ca/english/helpcentre/answer.asp?qnum=1446&top=8), [2](https://learn.microsoft.com/en-us/purview/sit-defn-canada-passport-number) |
| DE   | Germany           | 9 electronic-passport characters; or 1 letter + 7 digits for temporary documents | authority | Electronic passport alphabet, retaining legacy zeroes, and temporary letter/seven-digit numbers; no issue-date or office-prefix check. | [1](https://www.gesetze-im-internet.de/passv_2007/BJNR238610007.html), [2](https://www.gruenlandzentrum.org/wp-content/uploads/2023/12/Dokumentennummer.pdf)  |
| ES   | Spain             | 3 letters + 6 digits                                                             | authority | Ordinary and consular passport support numbers described in the DICIREG manual.                                                        | [1](https://www.justizia.eus/contenidos/documentacion/jeus_doc_dicireg_manual/es_def/adjuntos/Manual_Usuario_DICIREG_SP33_P01_V1.pdf)                         |
| FR   | France            | 2 digits + 2 letters + 5 digits                                                  | authority | Nine-character passport number described by France Titres-ANTS; batch-letter allocation is not checked.                                | [1](https://www.plus.transformation.gouv.fr/experiences/4124633_passeport)                                                                                    |
| GB   | Britain (UK)      | 9 digits                                                                         | authority | Modern British passport books covered by HM Passport Office basic passport checks.                                                     | [1](https://www.gov.uk/government/publications/basic-passport-checks/basic-passport-checks-accessible)                                                        |
| GR   | Greece            | 2 letters + 7 digits                                                             | reference | Greek passport shape documented by Microsoft Purview; no issuer-series restrictions.                                                   | [1](https://learn.microsoft.com/en-us/purview/sit-defn-greece-passport-number)                                                                                |
| IT   | Italy             | 2 letters + 7 digits                                                             | authority | Ordinary electronic passport series described in the 23 March 2010 decree.                                                             | [1](https://www.gazzettaufficiale.it/eli/gu/2010/05/19/115/sg/pdf)                                                                                            |
| JP   | Japan             | 2 letters + 7 digits                                                             | reference | Japanese passport shape documented by Microsoft Purview; no passport-type prefix check.                                                | [1](https://learn.microsoft.com/en-us/purview/sit-defn-japan-passport-number)                                                                                 |
| KR   | Korea (South)     | M + 8 digits; or M + 3 digits + 1 letter + 4 digits                              | authority | Ordinary M-series electronic passports before and after the next-generation change; other document types are not profiled.             | [1](https://passport.go.kr/home/kor/contents.do?menuPos=60)                                                                                                   |
| LT   | Lithuania         | 8 digits                                                                         | authority | Eight-digit passport numbers in the Lithuanian personalisation-centre guide.                                                           | [1](https://adic.lrv.lt/uploads/adic/documents/files/LR%20asmens%20dokumentai_EN.pdf)                                                                         |
| NL   | Netherlands       | 2 letters + 6 alphanumerics + 1 digit; O excluded                                | authority | 2014 and 2021 passport-number layouts; O is excluded, legacy zeroes remain accepted without an issue-date check.                       | [1](https://www.rvig.nl/kenmerken-paspoorten-identiteitskaart-2014-EN), [2](https://www.rvig.nl/kenmerken-paspoorten-2021-EN)                                 |
| SG   | Singapore         | E + 7 digits + 1 letter                                                          | authority | Ordinary BioPass introduced in 2006; the final letter is format-checked only.                                                          | [1](https://www.ica.gov.sg/news-and-publications/newsroom/media-release/827)                                                                                  |
| TT   | Trinidad & Tobago | 6 digits; 1 letter + 6–7 digits; or 2 letters + 6 digits                         | authority | Machine-readable and older passport shapes listed in the embassy renewal checklist.                                                    | [1](https://foreign.gov.tt/documents/1809/Checklist_for_MRP_Renewal.pdf)                                                                                      |
| US   | United States     | 9 digits; or 1 letter + 8 digits                                                 | reference | Numeric and letter/eight-digit book/card shapes described by AAMVA; allocated letter prefixes are not checked.                         | [1](https://www.aamva.org/getmedia/e7c6c307-e4b6-492f-bbbe-681efbc9b066/D20-Traffic-Records-Systems-Data-Dictionary-%28JSON%29.pdf)                           |

### Additional profile notes

German profiles retain zeroes and all-letter combinations for older electronic passports.
The current regulation's alphabet excludes vowels and several other letters. The zero/older
all-letter qualifications are from the BMI-authored November 2023 document linked above.
The validator has no issue-date argument, so it cannot apply generation-specific restrictions
to individual numbers. It does not cover pre-electronic, purely numeric German numbers.

Dutch profiles combine the 2014 and 2021 layouts: `O` is excluded, while legacy `0` remains
accepted even though newer numbers exclude it. No issue-date restriction is applied.

Korea's profile covers the ordinary `M` series described by the issuing authority, not every
passport class. Singapore's profile covers the ordinary BioPass scheme described by ICA.
For US documents, the profile checks the broad numeric and letter/eight-digit shapes in
AAMVA's technical dictionary, not allocation of individual leading letters.

## Worldwide country/territory matrix

The inventory originates from IANA tzdb's public-domain `iso3166.tab`, revision 2025-07-01
(the local snapshot is based on ISO/TC 46 N1127, 2024-02-29), with `XK` explicitly added.
Names are IANA's practical English labels, not a statement about sovereignty or passport
issuing powers. The runtime library does not read system files or fetch updates.

- [IANA country/territory inventory](https://data.iana.org/time-zones/tzdb/iso3166.tab)
- [UN country/area and ISO-code table](https://unstats.un.org/unsd/methodology/m49/overview/)
- [ICAO passport layout specification](https://www.icao.int/publications/documents/9303_p4_cons_en.pdf)
  describes MRZ encoding; an MRZ field is not a complete national numbering registry.

| Code | Country/territory                          | Validation                                 |
| ---- | ------------------------------------------ | ------------------------------------------ |
| AD   | Andorra                                    | Broad fallback — national rules unverified |
| AE   | United Arab Emirates                       | Broad fallback — national rules unverified |
| AF   | Afghanistan                                | Broad fallback — national rules unverified |
| AG   | Antigua & Barbuda                          | Broad fallback — national rules unverified |
| AI   | Anguilla                                   | Broad fallback — national rules unverified |
| AL   | Albania                                    | Broad fallback — national rules unverified |
| AM   | Armenia                                    | Broad fallback — national rules unverified |
| AO   | Angola                                     | Broad fallback — national rules unverified |
| AQ   | Antarctica                                 | Broad fallback — national rules unverified |
| AR   | Argentina                                  | Broad fallback — national rules unverified |
| AS   | Samoa (American)                           | Broad fallback — national rules unverified |
| AT   | Austria                                    | Broad fallback — national rules unverified |
| AU   | Australia                                  | National profile (authority)               |
| AW   | Aruba                                      | Broad fallback — national rules unverified |
| AX   | Åland Islands                              | Broad fallback — national rules unverified |
| AZ   | Azerbaijan                                 | Broad fallback — national rules unverified |
| BA   | Bosnia & Herzegovina                       | Broad fallback — national rules unverified |
| BB   | Barbados                                   | Broad fallback — national rules unverified |
| BD   | Bangladesh                                 | Broad fallback — national rules unverified |
| BE   | Belgium                                    | Broad fallback — national rules unverified |
| BF   | Burkina Faso                               | Broad fallback — national rules unverified |
| BG   | Bulgaria                                   | Broad fallback — national rules unverified |
| BH   | Bahrain                                    | Broad fallback — national rules unverified |
| BI   | Burundi                                    | Broad fallback — national rules unverified |
| BJ   | Benin                                      | Broad fallback — national rules unverified |
| BL   | St Barthelemy                              | Broad fallback — national rules unverified |
| BM   | Bermuda                                    | Broad fallback — national rules unverified |
| BN   | Brunei                                     | Broad fallback — national rules unverified |
| BO   | Bolivia                                    | Broad fallback — national rules unverified |
| BQ   | Caribbean NL                               | Broad fallback — national rules unverified |
| BR   | Brazil                                     | National profile (authority)               |
| BS   | Bahamas                                    | Broad fallback — national rules unverified |
| BT   | Bhutan                                     | Broad fallback — national rules unverified |
| BV   | Bouvet Island                              | Broad fallback — national rules unverified |
| BW   | Botswana                                   | Broad fallback — national rules unverified |
| BY   | Belarus                                    | Broad fallback — national rules unverified |
| BZ   | Belize                                     | Broad fallback — national rules unverified |
| CA   | Canada                                     | National profile (mixed)                   |
| CC   | Cocos (Keeling) Islands                    | Broad fallback — national rules unverified |
| CD   | Congo (Dem. Rep.)                          | Broad fallback — national rules unverified |
| CF   | Central African Rep.                       | Broad fallback — national rules unverified |
| CG   | Congo (Rep.)                               | Broad fallback — national rules unverified |
| CH   | Switzerland                                | Broad fallback — national rules unverified |
| CI   | Côte d’Ivoire                              | Broad fallback — national rules unverified |
| CK   | Cook Islands                               | Broad fallback — national rules unverified |
| CL   | Chile                                      | Broad fallback — national rules unverified |
| CM   | Cameroon                                   | Broad fallback — national rules unverified |
| CN   | China                                      | Broad fallback — national rules unverified |
| CO   | Colombia                                   | Broad fallback — national rules unverified |
| CR   | Costa Rica                                 | Broad fallback — national rules unverified |
| CU   | Cuba                                       | Broad fallback — national rules unverified |
| CV   | Cape Verde                                 | Broad fallback — national rules unverified |
| CW   | Curaçao                                    | Broad fallback — national rules unverified |
| CX   | Christmas Island                           | Broad fallback — national rules unverified |
| CY   | Cyprus                                     | Broad fallback — national rules unverified |
| CZ   | Czech Republic                             | Broad fallback — national rules unverified |
| DE   | Germany                                    | National profile (authority)               |
| DJ   | Djibouti                                   | Broad fallback — national rules unverified |
| DK   | Denmark                                    | Broad fallback — national rules unverified |
| DM   | Dominica                                   | Broad fallback — national rules unverified |
| DO   | Dominican Republic                         | Broad fallback — national rules unverified |
| DZ   | Algeria                                    | Broad fallback — national rules unverified |
| EC   | Ecuador                                    | Broad fallback — national rules unverified |
| EE   | Estonia                                    | Broad fallback — national rules unverified |
| EG   | Egypt                                      | Broad fallback — national rules unverified |
| EH   | Western Sahara                             | Broad fallback — national rules unverified |
| ER   | Eritrea                                    | Broad fallback — national rules unverified |
| ES   | Spain                                      | National profile (authority)               |
| ET   | Ethiopia                                   | Broad fallback — national rules unverified |
| FI   | Finland                                    | Broad fallback — national rules unverified |
| FJ   | Fiji                                       | Broad fallback — national rules unverified |
| FK   | Falkland Islands                           | Broad fallback — national rules unverified |
| FM   | Micronesia                                 | Broad fallback — national rules unverified |
| FO   | Faroe Islands                              | Broad fallback — national rules unverified |
| FR   | France                                     | National profile (authority)               |
| GA   | Gabon                                      | Broad fallback — national rules unverified |
| GB   | Britain (UK)                               | National profile (authority)               |
| GD   | Grenada                                    | Broad fallback — national rules unverified |
| GE   | Georgia                                    | Broad fallback — national rules unverified |
| GF   | French Guiana                              | Broad fallback — national rules unverified |
| GG   | Guernsey                                   | Broad fallback — national rules unverified |
| GH   | Ghana                                      | Broad fallback — national rules unverified |
| GI   | Gibraltar                                  | Broad fallback — national rules unverified |
| GL   | Greenland                                  | Broad fallback — national rules unverified |
| GM   | Gambia                                     | Broad fallback — national rules unverified |
| GN   | Guinea                                     | Broad fallback — national rules unverified |
| GP   | Guadeloupe                                 | Broad fallback — national rules unverified |
| GQ   | Equatorial Guinea                          | Broad fallback — national rules unverified |
| GR   | Greece                                     | National profile (reference)               |
| GS   | South Georgia & the South Sandwich Islands | Broad fallback — national rules unverified |
| GT   | Guatemala                                  | Broad fallback — national rules unverified |
| GU   | Guam                                       | Broad fallback — national rules unverified |
| GW   | Guinea-Bissau                              | Broad fallback — national rules unverified |
| GY   | Guyana                                     | Broad fallback — national rules unverified |
| HK   | Hong Kong                                  | Broad fallback — national rules unverified |
| HM   | Heard Island & McDonald Islands            | Broad fallback — national rules unverified |
| HN   | Honduras                                   | Broad fallback — national rules unverified |
| HR   | Croatia                                    | Broad fallback — national rules unverified |
| HT   | Haiti                                      | Broad fallback — national rules unverified |
| HU   | Hungary                                    | Broad fallback — national rules unverified |
| ID   | Indonesia                                  | Broad fallback — national rules unverified |
| IE   | Ireland                                    | Broad fallback — national rules unverified |
| IL   | Israel                                     | Broad fallback — national rules unverified |
| IM   | Isle of Man                                | Broad fallback — national rules unverified |
| IN   | India                                      | Broad fallback — national rules unverified |
| IO   | British Indian Ocean Territory             | Broad fallback — national rules unverified |
| IQ   | Iraq                                       | Broad fallback — national rules unverified |
| IR   | Iran                                       | Broad fallback — national rules unverified |
| IS   | Iceland                                    | Broad fallback — national rules unverified |
| IT   | Italy                                      | National profile (authority)               |
| JE   | Jersey                                     | Broad fallback — national rules unverified |
| JM   | Jamaica                                    | Broad fallback — national rules unverified |
| JO   | Jordan                                     | Broad fallback — national rules unverified |
| JP   | Japan                                      | National profile (reference)               |
| KE   | Kenya                                      | Broad fallback — national rules unverified |
| KG   | Kyrgyzstan                                 | Broad fallback — national rules unverified |
| KH   | Cambodia                                   | Broad fallback — national rules unverified |
| KI   | Kiribati                                   | Broad fallback — national rules unverified |
| KM   | Comoros                                    | Broad fallback — national rules unverified |
| KN   | St Kitts & Nevis                           | Broad fallback — national rules unverified |
| KP   | Korea (North)                              | Broad fallback — national rules unverified |
| KR   | Korea (South)                              | National profile (authority)               |
| KW   | Kuwait                                     | Broad fallback — national rules unverified |
| KY   | Cayman Islands                             | Broad fallback — national rules unverified |
| KZ   | Kazakhstan                                 | Broad fallback — national rules unverified |
| LA   | Laos                                       | Broad fallback — national rules unverified |
| LB   | Lebanon                                    | Broad fallback — national rules unverified |
| LC   | St Lucia                                   | Broad fallback — national rules unverified |
| LI   | Liechtenstein                              | Broad fallback — national rules unverified |
| LK   | Sri Lanka                                  | Broad fallback — national rules unverified |
| LR   | Liberia                                    | Broad fallback — national rules unverified |
| LS   | Lesotho                                    | Broad fallback — national rules unverified |
| LT   | Lithuania                                  | National profile (authority)               |
| LU   | Luxembourg                                 | Broad fallback — national rules unverified |
| LV   | Latvia                                     | Broad fallback — national rules unverified |
| LY   | Libya                                      | Broad fallback — national rules unverified |
| MA   | Morocco                                    | Broad fallback — national rules unverified |
| MC   | Monaco                                     | Broad fallback — national rules unverified |
| MD   | Moldova                                    | Broad fallback — national rules unverified |
| ME   | Montenegro                                 | Broad fallback — national rules unverified |
| MF   | St Martin (French)                         | Broad fallback — national rules unverified |
| MG   | Madagascar                                 | Broad fallback — national rules unverified |
| MH   | Marshall Islands                           | Broad fallback — national rules unverified |
| MK   | North Macedonia                            | Broad fallback — national rules unverified |
| ML   | Mali                                       | Broad fallback — national rules unverified |
| MM   | Myanmar (Burma)                            | Broad fallback — national rules unverified |
| MN   | Mongolia                                   | Broad fallback — national rules unverified |
| MO   | Macau                                      | Broad fallback — national rules unverified |
| MP   | Northern Mariana Islands                   | Broad fallback — national rules unverified |
| MQ   | Martinique                                 | Broad fallback — national rules unverified |
| MR   | Mauritania                                 | Broad fallback — national rules unverified |
| MS   | Montserrat                                 | Broad fallback — national rules unverified |
| MT   | Malta                                      | Broad fallback — national rules unverified |
| MU   | Mauritius                                  | Broad fallback — national rules unverified |
| MV   | Maldives                                   | Broad fallback — national rules unverified |
| MW   | Malawi                                     | Broad fallback — national rules unverified |
| MX   | Mexico                                     | Broad fallback — national rules unverified |
| MY   | Malaysia                                   | Broad fallback — national rules unverified |
| MZ   | Mozambique                                 | Broad fallback — national rules unverified |
| NA   | Namibia                                    | Broad fallback — national rules unverified |
| NC   | New Caledonia                              | Broad fallback — national rules unverified |
| NE   | Niger                                      | Broad fallback — national rules unverified |
| NF   | Norfolk Island                             | Broad fallback — national rules unverified |
| NG   | Nigeria                                    | Broad fallback — national rules unverified |
| NI   | Nicaragua                                  | Broad fallback — national rules unverified |
| NL   | Netherlands                                | National profile (authority)               |
| NO   | Norway                                     | Broad fallback — national rules unverified |
| NP   | Nepal                                      | Broad fallback — national rules unverified |
| NR   | Nauru                                      | Broad fallback — national rules unverified |
| NU   | Niue                                       | Broad fallback — national rules unverified |
| NZ   | New Zealand                                | Broad fallback — national rules unverified |
| OM   | Oman                                       | Broad fallback — national rules unverified |
| PA   | Panama                                     | Broad fallback — national rules unverified |
| PE   | Peru                                       | Broad fallback — national rules unverified |
| PF   | French Polynesia                           | Broad fallback — national rules unverified |
| PG   | Papua New Guinea                           | Broad fallback — national rules unverified |
| PH   | Philippines                                | Broad fallback — national rules unverified |
| PK   | Pakistan                                   | Broad fallback — national rules unverified |
| PL   | Poland                                     | Broad fallback — national rules unverified |
| PM   | St Pierre & Miquelon                       | Broad fallback — national rules unverified |
| PN   | Pitcairn                                   | Broad fallback — national rules unverified |
| PR   | Puerto Rico                                | Broad fallback — national rules unverified |
| PS   | Palestine                                  | Broad fallback — national rules unverified |
| PT   | Portugal                                   | Broad fallback — national rules unverified |
| PW   | Palau                                      | Broad fallback — national rules unverified |
| PY   | Paraguay                                   | Broad fallback — national rules unverified |
| QA   | Qatar                                      | Broad fallback — national rules unverified |
| RE   | Réunion                                    | Broad fallback — national rules unverified |
| RO   | Romania                                    | Broad fallback — national rules unverified |
| RS   | Serbia                                     | Broad fallback — national rules unverified |
| RU   | Russia                                     | Broad fallback — national rules unverified |
| RW   | Rwanda                                     | Broad fallback — national rules unverified |
| SA   | Saudi Arabia                               | Broad fallback — national rules unverified |
| SB   | Solomon Islands                            | Broad fallback — national rules unverified |
| SC   | Seychelles                                 | Broad fallback — national rules unverified |
| SD   | Sudan                                      | Broad fallback — national rules unverified |
| SE   | Sweden                                     | Broad fallback — national rules unverified |
| SG   | Singapore                                  | National profile (authority)               |
| SH   | St Helena                                  | Broad fallback — national rules unverified |
| SI   | Slovenia                                   | Broad fallback — national rules unverified |
| SJ   | Svalbard & Jan Mayen                       | Broad fallback — national rules unverified |
| SK   | Slovakia                                   | Broad fallback — national rules unverified |
| SL   | Sierra Leone                               | Broad fallback — national rules unverified |
| SM   | San Marino                                 | Broad fallback — national rules unverified |
| SN   | Senegal                                    | Broad fallback — national rules unverified |
| SO   | Somalia                                    | Broad fallback — national rules unverified |
| SR   | Suriname                                   | Broad fallback — national rules unverified |
| SS   | South Sudan                                | Broad fallback — national rules unverified |
| ST   | Sao Tome & Principe                        | Broad fallback — national rules unverified |
| SV   | El Salvador                                | Broad fallback — national rules unverified |
| SX   | St Maarten (Dutch)                         | Broad fallback — national rules unverified |
| SY   | Syria                                      | Broad fallback — national rules unverified |
| SZ   | Eswatini (Swaziland)                       | Broad fallback — national rules unverified |
| TC   | Turks & Caicos Is                          | Broad fallback — national rules unverified |
| TD   | Chad                                       | Broad fallback — national rules unverified |
| TF   | French S. Terr.                            | Broad fallback — national rules unverified |
| TG   | Togo                                       | Broad fallback — national rules unverified |
| TH   | Thailand                                   | Broad fallback — national rules unverified |
| TJ   | Tajikistan                                 | Broad fallback — national rules unverified |
| TK   | Tokelau                                    | Broad fallback — national rules unverified |
| TL   | East Timor                                 | Broad fallback — national rules unverified |
| TM   | Turkmenistan                               | Broad fallback — national rules unverified |
| TN   | Tunisia                                    | Broad fallback — national rules unverified |
| TO   | Tonga                                      | Broad fallback — national rules unverified |
| TR   | Turkey                                     | Broad fallback — national rules unverified |
| TT   | Trinidad & Tobago                          | National profile (authority)               |
| TV   | Tuvalu                                     | Broad fallback — national rules unverified |
| TW   | Taiwan                                     | Broad fallback — national rules unverified |
| TZ   | Tanzania                                   | Broad fallback — national rules unverified |
| UA   | Ukraine                                    | Broad fallback — national rules unverified |
| UG   | Uganda                                     | Broad fallback — national rules unverified |
| UM   | US minor outlying islands                  | Broad fallback — national rules unverified |
| US   | United States                              | National profile (reference)               |
| UY   | Uruguay                                    | Broad fallback — national rules unverified |
| UZ   | Uzbekistan                                 | Broad fallback — national rules unverified |
| VA   | Vatican City                               | Broad fallback — national rules unverified |
| VC   | St Vincent                                 | Broad fallback — national rules unverified |
| VE   | Venezuela                                  | Broad fallback — national rules unverified |
| VG   | Virgin Islands (UK)                        | Broad fallback — national rules unverified |
| VI   | Virgin Islands (US)                        | Broad fallback — national rules unverified |
| VN   | Vietnam                                    | Broad fallback — national rules unverified |
| VU   | Vanuatu                                    | Broad fallback — national rules unverified |
| WF   | Wallis & Futuna                            | Broad fallback — national rules unverified |
| WS   | Samoa (western)                            | Broad fallback — national rules unverified |
| XK   | Kosovo                                     | Broad fallback — national rules unverified |
| YE   | Yemen                                      | Broad fallback — national rules unverified |
| YT   | Mayotte                                    | Broad fallback — national rules unverified |
| ZA   | South Africa                               | Broad fallback — national rules unverified |
| ZM   | Zambia                                     | Broad fallback — national rules unverified |
| ZW   | Zimbabwe                                   | Broad fallback — national rules unverified |

## Maintaining the registry

Review issuing-authority material before adding or tightening a profile. Record each covered
generation and any reference-source limitations, add independent positive and negative
fixtures, and check older and special documents before removing an accepted shape. Updating a
profile changes acceptance for that country. Keep this matrix, API examples, tests, and public
metadata synchronized; do not replace an unverified entry with a guessed national regex.

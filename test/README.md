# VAT reference fixture provenance

`vat-reference-cases.json` is shared by the VAT integration and national-rule suites.
Tests need no external reference package or network access.

Positive identifier values come from the module examples and country doctests in
[python-stdnum](https://github.com/arthurdejong/python-stdnum), reviewed on 2026-11-05.
The [country support matrix](../docs/VAT.md) links each selected national module. Formatting
characters were removed to express the same national identifiers under this library's strict
contract. Each resulting value was checked independently with the original reference validator.
All expected results are committed, not calculated using the production implementation.

Additional sources:

- `12ABC34501DE35`: [Receita Federal's worked CNPJ example](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj/manual-dv-cnpj.pdf).
- `123456782RT0001`: the example in [Odoo's Canadian validation documentation](https://github.com/odoo/odoo/blob/20.0/odoo/addons/base/models/res_partner.py).
- `27AAPFU0939F1ZV`: published GSTIN MOD 36 example, independently checked against
  [gstin-tools](https://github.com/naveenbhavnani/gstin-tools).
- Korea's BRN examples are checked with the documented weighted/carry calculation, because
  python-stdnum's BRN validator itself only checks structure. See the original
  [checksum calculation](https://gist.github.com/cslim-maxted/45361302e117b4075ab1a0f14bc07c72).

Most negative fixtures mutate a checksum position of a published positive example and were
independently rejected by the reference calculation. This includes internal checksum positions
(AZ, CA, ID, JP, NO, SE, SN and VN) and alphanumeric check characters. They are not claims about
real issued identifiers. Some reference-valid numbers deliberately have expected `false`:
short GB government/health codes, Latvian personal codes, incomplete Mexican RFC and disputed
Romanian CNP-as-VAT. The support matrix explains these conservative policies.

Arithmetic-only boundary cases such as `LT100000810`, `P1234567D`, `C12345674` and `C1234567D`
are explicitly synthetic, independently cross-checked against python-stdnum, and do not claim
issuance or registration. The zero-padded 16-digit NPWP fixture follows Indonesia's documented
conversion of the corresponding old NPWP. New Zealand's higher-range utility cases are
independently computed MOD 11 examples subject to the
[official 2026 range update](https://www.ird.govt.nz/updates/news-folder/2026/increase-to-ird-number-validation-upper-limit).
Utility test names and comments distinguish arithmetic boundary fixtures from published identifiers.

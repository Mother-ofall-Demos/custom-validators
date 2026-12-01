import { VAT_ALGORITHM_GROUPS } from './vat-algorithm-groups.enum.ts';
import type { VatAlgorithmGroup } from '../types/vat-algorithm-groups.type.ts';
import type { VatCountry } from '../types/vat-countries.type.ts';

/** Exact country-to-family mapping derived from the disjoint algorithm inventory. */
export const VAT_COUNTRY_ALGORITHMS = Object.fromEntries(
    Object.entries(VAT_ALGORITHM_GROUPS).flatMap(([algorithm, countries]) =>
        countries.map((country) => [country, algorithm])
    )
) as {
    readonly [Country in VatCountry]: {
        [Group in VatAlgorithmGroup]: Country extends (typeof VAT_ALGORITHM_GROUPS)[Group][number]
            ? Group
            : never;
    }[VatAlgorithmGroup];
};

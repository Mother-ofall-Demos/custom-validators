import { VAT_ALGORITHM_GROUPS } from './vat-algorithm-groups.type.ts';
import type { VatAlgorithmGroup } from './vat-algorithm-groups.type.ts';
import type { VatCountry } from './vat-countries.type.ts';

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

/** Union of known inventory countries; arbitrary string keys are not accepted. */
export type VatCountryAlgorithm = keyof typeof VAT_COUNTRY_ALGORITHMS;

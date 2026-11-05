import { VAT_ALGORITHM_GROUPS } from './vat-algorithm-groups.type.ts';

export const VAT_COUNTRY_ALGORITHMS = Object.fromEntries(
    Object.entries(VAT_ALGORITHM_GROUPS).flatMap(([algorithm, countries]) =>
        countries.map((country) => [country, algorithm])
    )
);

export type VatCountryAlgorithm = keyof typeof VAT_COUNTRY_ALGORITHMS;

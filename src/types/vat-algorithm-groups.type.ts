import type { VAT_ALGORITHM_GROUPS } from '../enums/vat-algorithm-groups.enum.ts';

/** Union of the documented checksum family names. */
export type VatAlgorithmGroup = keyof typeof VAT_ALGORITHM_GROUPS;

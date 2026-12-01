import type { IBAN_CODE_LENGTHS } from '../enums/iban-code-lengths.enum.ts';

/** Supported IBAN country-code keys from the bundled length mapping. */
export type IbanCode = keyof typeof IBAN_CODE_LENGTHS;

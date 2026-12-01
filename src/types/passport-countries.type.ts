import type { PASSPORT_COUNTRIES } from '../enums/passport-countries.enum.ts';

/** Country/territory codes accepted by isValidPassportNumber, including XK. */
export type PassportCountry = keyof typeof PASSPORT_COUNTRIES;

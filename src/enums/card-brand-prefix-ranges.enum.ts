/**
 * Offline brand prefix ranges as [brand, first, last?]. Bounds are inclusive and have the
 * same digit count. Omit the upper bound for a single prefix. The ranges are disjoint.
 * See docs/API.md#detectcardbrand for sources and coverage.
 */
export const CARD_BRAND_PREFIX_RANGES = [
    ['visa', '4'],
    ['mastercard', '51', '55'],
    ['mastercard', '2221', '2720'],
    ['amex', '34'],
    ['amex', '37'],
    ['discover', '6011'],
    ['discover', '644', '658'],
    ['diners-club', '300', '305'],
    ['diners-club', '3095'],
    ['diners-club', '36'],
    ['diners-club', '38', '39'],
    ['jcb', '1800'],
    ['jcb', '2131'],
    ['jcb', '3088', '3094'],
    ['jcb', '3096', '3102'],
    ['jcb', '3112', '3120'],
    ['jcb', '3158', '3159'],
    ['jcb', '3337', '3349'],
    ['jcb', '3528', '3589'],
    ['unionpay', '62'],
    ['unionpay', '81'],
    ['maestro', '6390'],
    ['maestro', '67'],
] as const;

/** Lowercase identifiers for card brands in the bundled prefix table. */
export type CardBrand = (typeof CARD_BRAND_PREFIX_RANGES)[number][0];

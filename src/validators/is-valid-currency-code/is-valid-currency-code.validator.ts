import { CURRENCY_CODES } from '../../enums/currency-codes.enum.ts';
import type { CurrencyCode } from '../../types/currency-codes.type.ts';

/**
 * Checks a string against the bundled currency-code list without regard to case.
 *
 * Uses JavaScript's toUpperCase() before looking up the result in CURRENCY_CODES.
 * Accepts lowercase and mixed-case input without changing the original string.
 * Whitespace and separators are not removed. Unicode case mappings also apply;
 * no separate ASCII or length validation is performed. Membership reflects the
 * bundled list, not a live registry or acceptance by a payment service.
 *
 * The declared type predicate narrows the input to CurrencyCode in TypeScript,
 * although the original value may still be lowercase or non-ASCII.
 *
 * @param code - The currency-code string to look up, in any letter case.
 * @returns `true` if the uppercased input matches an entry in CURRENCY_CODES;
 * otherwise, `false`. The original string retains its casing.
 * @throws {TypeError} If a non-string runtime input lacks a callable toUpperCase method.
 *
 * @example
 * ```ts
 * isValidCurrencyCode('USD'); // true
 * isValidCurrencyCode('EUR'); // true
 * isValidCurrencyCode('usd'); // true
 * isValidCurrencyCode('UsD'); // true (mixed case)
 * isValidCurrencyCode(' USD '); // false (whitespace is not removed)
 * isValidCurrencyCode('ＵＳＤ'); // false (full-width letters remain non-ASCII)
 * isValidCurrencyCode('uſd'); // true (Unicode uppercase mapping produces USD)
 * isValidCurrencyCode('ZZZ'); // false (not in the bundled list)
 * isValidCurrencyCode(''); // false
 * ```
 */
export function isValidCurrencyCode(code: string): code is CurrencyCode {
    return (CURRENCY_CODES as readonly string[]).includes(code.toUpperCase());
}

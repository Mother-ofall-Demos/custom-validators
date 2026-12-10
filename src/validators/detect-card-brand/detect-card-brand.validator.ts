import {
    CARD_BRAND_PREFIX_RANGES,
    type CardBrand,
} from '../../enums/card-brand-prefix-ranges.enum.ts';
import { removeCharacterFromStringUtility } from '../../utilities/remove-character-from-strings/remove-character-from-strings.utility.ts';

/**
 * Identifies a payment card brand from a complete leading prefix in the bundled IIN/BIN ranges.
 *
 * Accepts an ASCII digit string containing a prefix or the full number. Removes every ASCII
 * space and hyphen. Other characters, including Unicode digits and masked digits, fail without
 * coercion. Each rule requires all of its prefix digits. Leading zeros are preserved, and
 * prefix comparisons use strings to avoid numeric precision limits.
 *
 * The result is a brand guess from an offline table. Account number length, Luhn checksum,
 * issuer assignment, co-badging and payment routing are outside the check.
 *
 * @param cardNumber - Leading card digits or a full card number, with optional spaces or hyphens.
 * @returns The matching brand, or `undefined` for unrecognized, incomplete or malformed
 * input, including non-string runtime values.
 *
 * @example
 * ```ts
 * detectCardBrand('4111 1111 1111 1112'); // 'visa'
 * detectCardBrand('2221'); // 'mastercard'
 * detectCardBrand('622126'); // 'unionpay'
 * detectCardBrand('222'); // undefined (incomplete prefix)
 * detectCardBrand('4111 **** 1111'); // undefined (masked digits)
 * ```
 */
export function detectCardBrand(cardNumber: string): CardBrand | undefined {
    if (typeof cardNumber !== 'string') {
        return undefined;
    }

    const digits = removeCharacterFromStringUtility(cardNumber, [' ', '-']);
    if (!/^[0-9]+$/.test(digits)) {
        return undefined;
    }

    for (const [brand, first, last = first] of CARD_BRAND_PREFIX_RANGES) {
        // Equal-width ASCII digit strings sort in numeric order, with leading zeros intact.
        const prefix = digits.slice(0, first.length);
        if (prefix.length === first.length && prefix >= first && prefix <= last) {
            return brand;
        }
    }

    return undefined;
}

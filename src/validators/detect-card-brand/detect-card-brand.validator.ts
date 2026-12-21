import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import {
    CARD_BRAND_PREFIX_RANGES,
    type CardBrand,
} from '../../enums/card-brand-prefix-ranges.enum.ts';
import { removeCharacterFromStringUtility } from '../../utilities/remove-character-from-strings/remove-character-from-strings.utility.ts';

/**
 * Identifies a payment card brand from a complete leading prefix in the bundled IIN/BIN ranges.
 *
 * Matches complete leading digit prefixes against the bundled IIN/BIN ranges. After trimming,
 * removes every ASCII space and hyphen and requires ASCII digits throughout. Leading zeros are
 * preserved, and short prefixes can match when enough digits are present for a rule. Returns
 * undefined for malformed, incomplete or unsupported inputs. This identifies a brand prefix
 * without a length or Luhn check, issuer lookup or routing decision.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param cardNumber - Leading card digits or a full card number, with optional spaces or
 * @returns The matched brand, or undefined for malformed, incomplete, unsupported or non-string
 * inputs.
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
    const normalizedCardNumber = normalizeString(cardNumber);
    if (normalizedCardNumber === null) {
        return undefined;
    }

    const digits = removeCharacterFromStringUtility(normalizedCardNumber, [' ', '-']);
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

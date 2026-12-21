import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import type { UsernameOptions } from '../../types/username-options.type.ts';

/** Every ASCII letter and digit; usernames always permit these characters. */
const ASCII_ALPHANUMERICS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * Matches a string made only of the 32 printable ASCII punctuation characters, using the
 * ranges !-/ :-@ [-` {-~; that is, printable ASCII other than letters, digits and space.
 */
const ASCII_SYMBOLS_PATTERN = /^[!-/:-@[-`{-~]*$/;

/**
 * Checks a username against a configurable length range and set of permitted symbols.
 *
 * Trims the username before length and character checks. Always permits ASCII letters in either
 * case and digits. allowedSymbols lists literal permitted punctuation, replacing the underscore
 * default; an empty string permits no symbols. Symbols must be among the 32 printable ASCII
 * punctuation characters. Length defaults to 3–32; minLength must be a positive safe integer and
 * maxLength a safe integer or Infinity. Reversed bounds fail; symbol placement and composition
 * are unchecked. Interior spaces and Unicode always fail. Malformed fields and
 * null/array/non-object options fail without coercion; getter errors propagate. Does not check
 * availability, case-insensitive uniqueness, reserved names or impersonation.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param username - Candidate username, as entered.
 * @param options - Optional length limits and permitted symbols.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 * @throws If reading an option property invokes a getter or proxy that throws.
 *
 * @example
 * ```ts
 * isValidUsername('alice_99'); // true
 * isValidUsername('Alice'); // true (either case)
 * isValidUsername('al'); // false (fewer than 3 characters)
 * isValidUsername('alice.smith'); // false (period is not permitted by default)
 * isValidUsername('alice.smith', { allowedSymbols: '._-' }); // true
 * isValidUsername('alice_smith', { allowedSymbols: '-' }); // false (underscore replaced)
 * isValidUsername('jo', { minLength: 2, maxLength: 15 }); // true
 * isValidUsername('ålice'); // false (non-ASCII letter)
 * isValidUsername('alice', { allowedSymbols: ' ' }); // false (space is not a symbol)
 * ```
 */
export function isValidUsername(username: string, options: UsernameOptions = {}): boolean {
    const normalizedUsername = normalizeString(username);
    if (normalizedUsername === null) {
        return false;
    }

    if (typeof options !== 'object' || options === null || Array.isArray(options)) {
        return false;
    }

    const { minLength = 3, maxLength = 32, allowedSymbols = '_' } = options;

    // The string check must come first: RegExp.prototype.test would coerce other values.
    if (
        !Number.isSafeInteger(minLength) ||
        minLength < 1 ||
        (maxLength !== Infinity && !Number.isSafeInteger(maxLength)) ||
        typeof allowedSymbols !== 'string' ||
        !ASCII_SYMBOLS_PATTERN.test(allowedSymbols)
    ) {
        return false;
    }

    // Checking length first bounds the work on long input. Any non-ASCII username fails the
    // character check below, so counting UTF-16 code units here gives the same result.
    if (normalizedUsername.length < minLength || normalizedUsername.length > maxLength) {
        return false;
    }

    for (const character of normalizedUsername) {
        if (!ASCII_ALPHANUMERICS.includes(character) && !allowedSymbols.includes(character)) {
            return false;
        }
    }

    return true;
}

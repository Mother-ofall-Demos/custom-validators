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
 * A username may contain ASCII letters in either case, ASCII digits and the symbols listed
 * in `allowedSymbols`. The defaults require 3–32 characters and permit underscore as the
 * only symbol. `allowedSymbols` replaces that default rather than extending it, and may
 * list only the 32 printable ASCII punctuation characters; `''` permits letters and digits
 * only. Symbols are compared literally, never interpreted as a regular expression.
 *
 * Symbol placement and composition are not checked: leading, trailing, consecutive and
 * symbol-only usernames pass when their characters are permitted. Spaces, control
 * characters, non-ASCII letters and digits, lookalike Unicode characters, invisible
 * characters, emoji and lone surrogates always fail. Every accepted character is a single
 * ASCII code unit, so lengths count characters. Inputs are not trimmed, case-folded,
 * normalized, coerced or mutated.
 *
 * `minLength` must be a positive safe integer, so empty usernames always fail. `maxLength`
 * must be a safe integer or Infinity, which removes the upper limit; a maximum below the
 * minimum fails every username. Non-string usernames, malformed fields, and null, array or
 * non-object runtime options return false.
 *
 * This checks syntax only. It does not check availability, case-insensitive uniqueness,
 * reserved names such as `admin`, impersonation or offensive content.
 *
 * @param username - Candidate username, as entered.
 * @param options - Optional length limits and permitted symbols.
 * @returns `true` when the username's length is within the limits and every character is
 * an ASCII letter, digit or permitted symbol; otherwise, `false`, including for malformed
 * options and unsupported runtime inputs.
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
    if (
        typeof username !== 'string' ||
        username.length < minLength ||
        username.length > maxLength
    ) {
        return false;
    }

    for (const character of username) {
        if (!ASCII_ALPHANUMERICS.includes(character) && !allowedSymbols.includes(character)) {
            return false;
        }
    }

    return true;
}

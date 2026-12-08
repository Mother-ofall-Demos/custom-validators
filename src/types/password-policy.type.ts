/**
 * Configurable length and pattern requirements for meetsPasswordPolicy.
 *
 * Lengths count Unicode code points. Character-class minimums count ASCII characters only.
 * Every field is optional; the default policy requires 8–64 code points and nothing else.
 */
export type PasswordPolicy = {
    /** Minimum length in code points; a non-negative safe integer defaulting to 8. */
    readonly minLength?: number;
    /** Maximum length in code points; defaults to 64, and Infinity removes the limit. */
    readonly maxLength?: number;
    /** Minimum number of ASCII lowercase letters `a`–`z`, defaulting to 0. */
    readonly minLowercase?: number;
    /** Minimum number of ASCII uppercase letters `A`–`Z`, defaulting to 0. */
    readonly minUppercase?: number;
    /** Minimum number of ASCII digits `0`–`9`, defaulting to 0. */
    readonly minDigits?: number;
    /** Minimum number of the 32 printable ASCII punctuation characters, defaulting to 0. */
    readonly minSymbols?: number;
    /** Regular expressions that must each match somewhere in the password; defaults to none. */
    readonly patterns?: readonly RegExp[];
};

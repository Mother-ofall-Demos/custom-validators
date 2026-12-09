/**
 * Configurable length limits and permitted symbols for isValidUsername.
 *
 * ASCII letters and digits are always permitted. Every field is optional; the default
 * requires 3–32 characters and permits underscore as the only symbol.
 */
export type UsernameOptions = {
    /** Minimum length in characters; a positive safe integer defaulting to 3. */
    readonly minLength?: number;
    /** Maximum length in characters; a safe integer defaulting to 32, or Infinity for no limit. */
    readonly maxLength?: number;
    /**
     * Symbols permitted besides ASCII letters and digits, defaulting to `'_'`. Each character
     * must be one of the 32 printable ASCII punctuation characters; `''` permits none. The
     * string replaces the default rather than extending it, and its order does not matter.
     */
    readonly allowedSymbols?: string;
};

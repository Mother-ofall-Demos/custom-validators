import type { PasswordPolicy } from '../../types/password-policy.type.ts';

/** Matches a UTF-16 surrogate code unit that is not part of a well-formed pair. */
const LONE_SURROGATE_PATTERN = /\p{Surrogate}/u;

/**
 * Checks a password against configurable length and pattern requirements.
 *
 * Length counts Unicode code points, so an emoji outside the Basic Multilingual Plane
 * counts once and a combining accent counts separately. The defaults follow NIST
 * SP 800-63B-4 section 3.1.1.2: at least 8 code points (its minimum when the password is
 * part of multi-factor authentication; use 15 for single-factor use), at most 64, and no
 * composition rules. Infinity as maxLength removes the upper limit.
 *
 * Optional minimums count ASCII lowercase letters, uppercase letters, digits and the 32
 * printable ASCII punctuation characters; space and non-ASCII characters are accepted but
 * count toward no class. Each RegExp in patterns must match; a fresh copy is tested on
 * every call, so global or sticky flags give repeatable results and the caller's
 * lastIndex is untouched. NIST advises against composition rules; they apply only when set.
 *
 * Passwords must be well-formed UTF-16: lone surrogates fail. Inputs are not trimmed,
 * normalized, truncated, coerced or mutated; apply the same Unicode normalization used
 * before hashing first if lengths must agree. Length and class minimums must be
 * non-negative safe integers, maxLength a safe integer or Infinity, and patterns an
 * array of RegExp objects. Unsatisfiable policies, such as a maxLength below minLength,
 * fail every password. Non-string passwords, malformed fields, and null, array or
 * non-object policies return false. Callers supply pattern safety; a catastrophically
 * backtracking expression can be slow.
 *
 * This checks the configured policy only. It does not compare against breached or common
 * password blocklists, which NIST requires separately, estimate strength, or check
 * context-specific words such as usernames.
 *
 * @param password - Candidate password, as entered.
 * @param policy - Optional length limits, ASCII class minimums and required patterns.
 * @returns `true` when the password satisfies every configured requirement; otherwise,
 * `false`, including for malformed policies and unsupported runtime inputs.
 * @throws If reading a policy property invokes a getter or proxy that throws.
 *
 * @example
 * ```ts
 * meetsPasswordPolicy('correct horse battery staple'); // true
 * meetsPasswordPolicy('short'); // false (fewer than 8 code points)
 * meetsPasswordPolicy('a'.repeat(65)); // false (more than 64 code points)
 * meetsPasswordPolicy('😀😀😀😀😀😀😀😀'); // true (8 code points)
 * meetsPasswordPolicy('passw0rd!', { minUppercase: 1 }); // false
 * meetsPasswordPolicy('Passw0rd!', { minUppercase: 1, minDigits: 1, minSymbols: 1 }); // true
 * meetsPasswordPolicy('pass word', { patterns: [/^\S*$/] }); // false (whitespace)
 * meetsPasswordPolicy('long passphrase', { minLength: 15 }); // true
 * meetsPasswordPolicy('password', { minLength: 10, maxLength: 5 }); // false (malformed)
 * ```
 */
export function meetsPasswordPolicy(password: string, policy: PasswordPolicy = {}): boolean {
    if (typeof policy !== 'object' || policy === null || Array.isArray(policy)) {
        return false;
    }

    const {
        minLength = 8,
        maxLength = 64,
        minLowercase = 0,
        minUppercase = 0,
        minDigits = 0,
        minSymbols = 0,
        patterns = [],
    } = policy;
    const minimums = [minLength, minLowercase, minUppercase, minDigits, minSymbols];

    if (
        !minimums.every((minimum) => Number.isSafeInteger(minimum) && minimum >= 0) ||
        (maxLength !== Infinity && !Number.isSafeInteger(maxLength)) ||
        !Array.isArray(patterns) ||
        !patterns.every((pattern) => pattern instanceof RegExp)
    ) {
        return false;
    }

    if (typeof password !== 'string' || LONE_SURROGATE_PATTERN.test(password)) {
        return false;
    }

    // Spreading a string yields code points, as NIST requires for counting length.
    const length = [...password].length;
    // Regex literals evaluate to new objects, so these global patterns keep no state.
    const classMinimums: [RegExp, number][] = [
        [/[a-z]/g, minLowercase],
        [/[A-Z]/g, minUppercase],
        [/[0-9]/g, minDigits],
        // Ranges !-/ :-@ [-` {-~: the 32 printable ASCII characters other than letters,
        // digits and space.
        [/[!-/:-@[-`{-~]/g, minSymbols],
    ];

    return (
        length >= minLength &&
        length <= maxLength &&
        classMinimums.every(
            ([pattern, minimum]) => (password.match(pattern)?.length ?? 0) >= minimum
        ) &&
        // A copy starts at lastIndex 0 and never writes to the caller's RegExp.
        patterns.every((pattern) => new RegExp(pattern).test(password))
    );
}

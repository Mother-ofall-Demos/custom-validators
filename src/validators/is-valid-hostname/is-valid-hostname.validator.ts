import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const HOSTNAME_LABEL_MIN_LENGTH = 1;
const HOSTNAME_LABEL_MAX_LENGTH = 63;
const HOSTNAME_REGEX = /^[a-zA-Z0-9-]+$/;
const HOSTNAME_MAX_LENGTH = 253;
const HOSTNAME_LABELS_SEPARATOR = '.';
const FORBIDDEN_LABEL_CHARACTER_START_END = ['-', '_'];

/**
 * Checks the implemented single-label ASCII hostname format.
 *
 * Checks a single ASCII hostname label after trimming, with 1–63 letters, digits or hyphens and
 * no leading/trailing hyphen. The current character check rejects dots, so multi-label names and
 * a root dot remain unsupported. Numeric labels and ASCII xn-- text can pass without Punycode
 * decoding or IDNA validation. Underscores, Unicode, wrappers and interior whitespace fail. Does
 * not check DNS, assignment, ownership or reachability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param hostname - Single ASCII hostname label without dots, optionally surrounded by
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidHostname('localhost'); // true
 * isValidHostname('Server-01'); // true (either letter case)
 * isValidHostname('123'); // true (numeric label)
 * isValidHostname('a--b'); // true (internal hyphens)
 * isValidHostname('xn--bcher-kva'); // true (ASCII format only)
 * isValidHostname('a'.repeat(63)); // true (maximum accepted length)
 * isValidHostname('a'.repeat(64)); // false (label too long)
 * isValidHostname('example.com'); // false (dots are rejected)
 * isValidHostname('localhost.'); // false (trailing root dot)
 * isValidHostname('-server'); // false (leading hyphen)
 * isValidHostname('server-'); // false (trailing hyphen)
 * isValidHostname('server_01'); // false (underscore)
 * isValidHostname('bücher'); // false (Unicode is not converted)
 * isValidHostname(' localhost '); // true (surrounding whitespace is trimmed)
 * isValidHostname(''); // false
 * ```
 */
export function isValidHostname(hostname: string): boolean {
    const normalizedHostname = normalizeString(hostname);
    if (normalizedHostname === null) {
        return false;
    }

    // check the full length of the hostname
    if (normalizedHostname.length < 1 || normalizedHostname.length > HOSTNAME_MAX_LENGTH) {
        return false;
    }

    // check for spaces exists in hostname
    if (normalizedHostname.includes(' ')) {
        return false;
    }

    // test the hostname against the allowed characters regex
    if (!HOSTNAME_REGEX.test(normalizedHostname)) {
        return false;
    }

    // split the hostname into labels
    const hostnameLabels = normalizedHostname.split(HOSTNAME_LABELS_SEPARATOR);

    // check each of the given labels
    for (const label of hostnameLabels) {
        // check for the minimum and maximum length of the label
        if (label.length < HOSTNAME_LABEL_MIN_LENGTH || label.length > HOSTNAME_LABEL_MAX_LENGTH) {
            return false;
        }

        // check for forbidden characters at the start and end of the label
        if (
            FORBIDDEN_LABEL_CHARACTER_START_END.includes(label[0]!) ||
            FORBIDDEN_LABEL_CHARACTER_START_END.includes(label[label.length - 1]!)
        ) {
            return false;
        }
    }

    return true;
}

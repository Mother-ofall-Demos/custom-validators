const HOSTNAME_LABEL_MIN_LENGTH = 1;
const HOSTNAME_LABEL_MAX_LENGTH = 63;
const HOSTNAME_REGEX = /^[a-zA-Z0-9-]+$/;
const HOSTNAME_MAX_LENGTH = 253;
const HOSTNAME_LABELS_SEPARATOR = '.';
const FORBIDDEN_LABEL_CHARACTER_START_END = ['-', '_'];

/**
 * Checks the implemented single-label ASCII hostname format.
 *
 * Accepts 1–63 ASCII letters, digits or hyphens, with a letter or digit at both
 * ends. Letters are accepted in either case; entirely numeric labels and
 * consecutive internal hyphens can pass. Although the function checks a total
 * length limit of 253 and splits on dots, its character check rejects every dot,
 * so dotted hostnames and a trailing root dot are currently unsupported.
 *
 * Does not trim whitespace, normalize Unicode or convert internationalized names
 * to ASCII. Underscores, wildcards, dotted IPv4 addresses, IPv6 literals and
 * URL/port/path wrappers are rejected. ASCII xn-- labels receive character and
 * length checks only, without Punycode decoding or IDNA validation. The input is
 * unchanged; no top-level extension lookup or DNS resolution is performed.
 * Passing does not establish assignment, ownership or reachability.
 *
 * Input must be a string; runtime type validation is not performed. Boxed strings
 * can pass, while other non-string inputs may throw during string operations.
 *
 * @param hostname - Single ASCII hostname label without dots or surrounding whitespace.
 * @returns True for a string matching the supported format and length limits;
 * otherwise, false for string inputs.
 * @throws {TypeError} If runtime input is null or undefined, or lacks a callable
 * includes or split method when that operation is reached.
 * @throws If a runtime input's custom property access, methods or string conversion throw.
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
 * isValidHostname(' localhost '); // false (no whitespace trimming)
 * isValidHostname(''); // false
 * ```
 */
export function isValidHostname(hostname: string): boolean {
    // check the full length of the hostname
    if (hostname.length < 1 || hostname.length > HOSTNAME_MAX_LENGTH) {
        return false;
    }

    // check for spaces exists in hostname
    if (hostname.includes(' ')) {
        return false;
    }

    // test the hostname against the allowed characters regex
    if (!HOSTNAME_REGEX.test(hostname)) {
        return false;
    }

    // split the hostname into labels
    const hostnameLabels = hostname.split(HOSTNAME_LABELS_SEPARATOR);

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

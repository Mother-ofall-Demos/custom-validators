import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { DOMAIN_NAMES_EXTENSIONS } from '../../enums/domain-names-extensions.enum.ts';

// The 255-octet DNS wire limit permits 253 ASCII characters without a trailing root dot.
const TOTAL_LENGTH = 253;
const DOMAIN_REGEX =
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{0,58}[a-z0-9])$/i;
const DOMAIN_SPLITTER = '.';

/**
 * Checks an ASCII domain name's hostname format and bundled top-level extension.
 *
 * Requires a dotted ASCII domain, with DNS-style labels of 1–63 characters and at most 253 total
 * characters after trimming. Labels cannot start or end with hyphens; the final extension must
 * occur in DOMAIN_NAMES_EXTENSIONS, compared in lowercase. ASCII Punycode is accepted as text
 * without IDNA conversion. Single labels, a trailing root dot, Unicode input and URL wrappers
 * are unsupported. Does not check DNS, registration, availability, ownership or reachability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param domain - ASCII domain name without a trailing dot or URL components.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidDomainName('example.com'); // true
 * isValidDomainName('WWW.Example.COM'); // true (case-insensitive)
 * isValidDomainName('a-b.example.co.uk'); // true (subdomains are accepted)
 * isValidDomainName('xn--bcher-kva.de'); // true (ASCII internationalized label)
 * isValidDomainName('example.xn--p1ai'); // true (listed xn-- extension)
 * isValidDomainName('example.invalid'); // false (unlisted extension)
 * isValidDomainName('-example.com'); // false (leading hyphen)
 * isValidDomainName('example..com'); // false (empty label)
 * isValidDomainName('example.com.'); // false (trailing root dot)
 * isValidDomainName(' example.com'); // true (surrounding whitespace is trimmed)
 * isValidDomainName('bücher.de'); // false (Unicode is not converted)
 * isValidDomainName('https://example.com'); // false (URL wrapper)
 * isValidDomainName('localhost'); // false (single label)
 * isValidDomainName(''); // false
 * ```
 */
export function isValidDomainName(domain: string): boolean {
    const normalizedDomain = normalizeString(domain);
    if (normalizedDomain === null) {
        return false;
    }

    if (normalizedDomain.length > TOTAL_LENGTH) {
        return false;
    }

    // test the domain against the regex
    if (!DOMAIN_REGEX.test(normalizedDomain)) {
        return false;
    }

    // test the domain against the allowed extensions
    // The complete format check guarantees a nonempty extension after the final dot.
    const extension = normalizedDomain.slice(normalizedDomain.lastIndexOf(DOMAIN_SPLITTER) + 1);

    // check that extension is in the allowed domain names extensions (not case-sensitive)
    if (!DOMAIN_NAMES_EXTENSIONS.includes(extension.toLowerCase())) {
        return false;
    }

    return true;
}

import { DOMAIN_NAMES_EXTENSIONS } from '../../enums/domain-names-extensions.enum.ts';

// The 255-octet DNS wire limit permits 253 ASCII characters without a trailing root dot.
const TOTAL_LENGTH = 253;
const DOMAIN_REGEX =
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{0,58}[a-z0-9])$/i;
const DOMAIN_SPLITTER = '.';

/**
 * Checks an ASCII domain name's hostname format and bundled top-level extension.
 *
 * Requires at least two dot-separated labels and at most 253 characters overall.
 * Each label contains 1–63 ASCII letters, digits, or hyphens and starts and ends
 * with a letter or digit. The final label must be an alphabetic extension or an
 * ASCII xn-- form present in DOMAIN_NAMES_EXTENSIONS. Matching is case-insensitive;
 * only the extension is lowercased for lookup, and the original input is unchanged.
 *
 * Does not trim whitespace, remove a trailing root dot, normalize Unicode, or
 * convert internationalized names to ASCII. ASCII xn-- labels are checked for
 * structure only; Punycode decoding and full IDNA validation are not performed.
 * Single-label names, IP addresses, underscores, wildcards, URLs, email addresses,
 * and port/path wrappers are unsupported.
 *
 * The extension list is bundled, without a live registry or DNS lookup. Passing
 * does not establish registration, availability, ownership, or reachability, and
 * public-suffix or registry-specific registration rules are not checked.
 * Input must be a string; runtime type validation is not performed.
 *
 * @param domain - ASCII domain name without a trailing dot or URL components.
 * @returns `true` if the name matches the supported format and length limits and
 * its final label is in the bundled extension list; otherwise, `false` for strings.
 * @throws {TypeError} If runtime input is null, undefined, or a Symbol, or passes
 * the format check after string coercion but lacks a callable split method.
 * @throws If a non-string runtime input's string-conversion method throws.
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
 * isValidDomainName(' example.com'); // false (no whitespace trimming)
 * isValidDomainName('bücher.de'); // false (Unicode is not converted)
 * isValidDomainName('https://example.com'); // false (URL wrapper)
 * isValidDomainName('localhost'); // false (single label)
 * isValidDomainName(''); // false
 * ```
 */
export function isValidDomainName(domain: string): boolean {
    if (domain.length > TOTAL_LENGTH) {
        return false;
    }

    // test the domain against the regex
    if (!DOMAIN_REGEX.test(domain)) {
        return false;
    }

    // test the domain against the allowed extensions
    const extension = domain.split(DOMAIN_SPLITTER).pop();
    // check that the extension exists
    if (!extension) {
        return false;
    }

    // check that extension is in the allowed domain names extensions (not case-sensitive)
    if (!DOMAIN_NAMES_EXTENSIONS.includes(extension.toLowerCase())) {
        return false;
    }

    return true;
}

import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { DOMAIN_NAMES_EXTENSIONS } from '../../enums/domain-names-extensions.enum.ts';

/**
 * Checks whether an extension occurs exactly in the bundled top-level extension list.
 *
 * Performs case-sensitive membership lookup in DOMAIN_NAMES_EXTENSIONS after trimming. A leading
 * dot is not removed and a suffix is not extracted from a complete domain. Internationalized
 * extensions must already use their listed ASCII xn-- representation. Does not perform IDNA
 * validation, registry queries, DNS lookup or availability checks.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param extension - Bare lowercase top-level extension to look up in DOMAIN_NAMES_EXTENSIONS.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidDomainNameExtension('com'); // true
 * isValidDomainNameExtension('org'); // true
 * isValidDomainNameExtension('uk'); // true
 * isValidDomainNameExtension('xn--p1ai'); // true (listed ASCII internationalized form)
 * isValidDomainNameExtension('COM'); // false (case-sensitive)
 * isValidDomainNameExtension('.com'); // false (leading dot is not removed)
 * isValidDomainNameExtension(' com '); // true (surrounding whitespace is trimmed)
 * isValidDomainNameExtension('co.uk'); // false (multiple labels)
 * isValidDomainNameExtension('example.com'); // false (full domain name)
 * isValidDomainNameExtension('рф'); // false (Unicode is not converted)
 * isValidDomainNameExtension('invalid'); // false (not in the bundled list)
 * isValidDomainNameExtension(''); // false
 * ```
 */
export function isValidDomainNameExtension(extension: string): boolean {
    const normalizedExtension = normalizeString(extension);
    if (normalizedExtension === null) {
        return false;
    }

    return DOMAIN_NAMES_EXTENSIONS.includes(normalizedExtension);
}

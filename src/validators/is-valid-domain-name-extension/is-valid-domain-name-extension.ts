import { DOMAIN_NAMES_EXTENSIONS } from '../../enums/domain-names-extensions.type.ts';

/**
 * Checks whether an extension occurs exactly in the bundled top-level extension list.
 *
 * Expects a lowercase extension without a leading dot, such as com or xn--p1ai.
 * Matching is case-sensitive. Does not trim whitespace, remove dots, extract an
 * extension from a domain name, normalize Unicode, or convert internationalized
 * names to ASCII. The supplied value and the extension list are unchanged.
 *
 * This is a membership lookup, without separate syntax or IDNA validation, a live
 * registry query, or a DNS lookup. Passing does not establish current delegation,
 * registration, availability, ownership, or reachability. Non-string runtime inputs
 * return false without coercion.
 *
 * @param extension - Bare lowercase top-level extension to look up in DOMAIN_NAMES_EXTENSIONS.
 * @returns `true` if the exact value occurs in the bundled extension list;
 * otherwise, `false`, including for non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidDomainNameExtension('com'); // true
 * isValidDomainNameExtension('org'); // true
 * isValidDomainNameExtension('uk'); // true
 * isValidDomainNameExtension('xn--p1ai'); // true (listed ASCII internationalized form)
 * isValidDomainNameExtension('COM'); // false (case-sensitive)
 * isValidDomainNameExtension('.com'); // false (leading dot is not removed)
 * isValidDomainNameExtension(' com '); // false (whitespace is not trimmed)
 * isValidDomainNameExtension('co.uk'); // false (multiple labels)
 * isValidDomainNameExtension('example.com'); // false (full domain name)
 * isValidDomainNameExtension('рф'); // false (Unicode is not converted)
 * isValidDomainNameExtension('invalid'); // false (not in the bundled list)
 * isValidDomainNameExtension(''); // false
 * ```
 */
export function isValidDomainNameExtension(extension: string): boolean {
    return DOMAIN_NAMES_EXTENSIONS.includes(extension);
}

import { DISPOSABLE_EMAIL_DOMAINS } from '../../enums/disposable-email-domains.enum.ts';
import { urlHostnameChecks } from '../../utilities/url-hostname-checks/url-hostname-checks.utility.ts';

const MAX_LOCAL_PART_LENGTH = 64;
const DOT_ATOM_LOCAL_PART = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i;

/**
 * Checks whether a bare email address uses a domain in the bundled disposable-domain dataset.
 *
 * Accepts an unquoted ASCII dot-atom local part of 1–64 characters and an ASCII DNS name
 * without a trailing dot. ASCII Punycode spellings can match listed entries. Input is used
 * without whitespace trimming, Unicode conversion or coercion. Domain matching ignores ASCII
 * letter case and checks the full name and its parent domains at dot boundaries.
 *
 * The check is synchronous and offline. A positive result is a dataset match. An unlisted
 * domain can still be disposable. Mailbox existence, ownership, deliverability and current
 * DNS records are outside the check.
 *
 * @param email - Candidate email address in bare local-part@domain form.
 * @returns `true` for a supported address whose domain or parent domain is listed, otherwise
 * `false`, including for malformed or non-string inputs.
 *
 * @example
 * ```ts
 * isDisposableEmail('user@mailinator.com'); // true
 * isDisposableEmail('user+test@sub.MAILINATOR.COM'); // true
 * isDisposableEmail('user@example.com'); // false
 * isDisposableEmail('mailinator.com'); // false (missing local part)
 * ```
 */
export function isDisposableEmail(email: string): boolean {
    if (typeof email !== 'string') {
        return false;
    }

    const at = email.indexOf('@');
    if (at < 1 || at > MAX_LOCAL_PART_LENGTH || !DOT_ATOM_LOCAL_PART.test(email.slice(0, at))) {
        return false;
    }

    const hostname = email.slice(at + 1);
    if (hostname.endsWith('.') || !urlHostnameChecks(hostname)) {
        return false;
    }

    let domain = hostname.toLowerCase();
    let separator = domain.indexOf('.');
    while (separator !== -1) {
        if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
            return true;
        }
        // Only advance across complete labels, and skip the final top-level label.
        domain = domain.slice(separator + 1);
        separator = domain.indexOf('.');
    }

    return false;
}

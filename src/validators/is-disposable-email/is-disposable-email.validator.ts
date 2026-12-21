import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { DISPOSABLE_EMAIL_DOMAINS } from '../../enums/disposable-email-domains.enum.ts';
import { urlHostnameChecks } from '../../utilities/url-hostname-checks/url-hostname-checks.utility.ts';

const MAX_LOCAL_PART_LENGTH = 64;
const DOT_ATOM_LOCAL_PART = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i;

/**
 * Checks whether a bare email address uses a domain in the bundled disposable-domain dataset.
 *
 * Checks a bare address with a 1–64 character ASCII dot-atom local part and an ASCII DNS domain
 * without a trailing dot. Looks up the domain and its parents at label boundaries, ignoring
 * domain case, in the bundled CC0 snapshot. Performs no IDNA conversion or network lookup; a
 * match does not establish mailbox existence or deliverability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param email - Candidate email address in bare local-part@domain form.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedEmail = normalizeString(email);
    if (normalizedEmail === null) {
        return false;
    }

    const at = normalizedEmail.indexOf('@');
    if (
        at < 1 ||
        at > MAX_LOCAL_PART_LENGTH ||
        !DOT_ATOM_LOCAL_PART.test(normalizedEmail.slice(0, at))
    ) {
        return false;
    }

    const hostname = normalizedEmail.slice(at + 1);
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

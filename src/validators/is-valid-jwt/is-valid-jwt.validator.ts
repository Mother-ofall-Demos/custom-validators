import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import {
    isCanonicalBase64Url,
    parseBase64UrlJsonObject,
} from '../../utilities/base64url/base64url.utility.ts';

const JWT_ALGORITHM = /^[!-~]+$/;

/**
 * Checks the three-part JWS compact format of a JWT with a JSON claims object.
 *
 * Checks the three-part JWS compact JWT format after trimming the whole token. Segments require
 * canonical unpadded base64url with zero unused bits and no interior whitespace. The protected
 * header and claims must decode to UTF-8 JSON objects without a leading byte-order mark. The
 * header requires visible ASCII alg and permits b64 only as true. The signature is empty exactly
 * for alg none. Encrypted, nested and detached-payload forms fail. Signature bytes are opaque:
 * algorithm support, signature verification, claims and authenticity are outside this format
 * check.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Candidate compact JWT string, without an authorization scheme prefix.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidJwt('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.AA'); // true (format only)
 * isValidJwt('eyJhbGciOiJub25lIn0.e30.'); // true (unsecured JWT)
 * isValidJwt('eyJhbGciOiJIUzI1NiJ9.e30.'); // false (missing signature)
 * ```
 */
export function isValidJwt(value: string): boolean {
    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return false;
    }

    const [encodedHeader, encodedPayload, signature, extra] = normalizedValue.split('.', 4);
    if (!encodedHeader || !encodedPayload || signature === undefined || extra !== undefined) {
        return false;
    }

    const header = parseBase64UrlJsonObject(encodedHeader);
    if (
        header === undefined ||
        !Object.hasOwn(header, 'alg') ||
        typeof header.alg !== 'string' ||
        !JWT_ALGORITHM.test(header.alg) ||
        (Object.hasOwn(header, 'b64') && header.b64 !== true)
    ) {
        return false;
    }

    return (
        (header.alg === 'none') === (signature === '') &&
        isCanonicalBase64Url(signature) &&
        parseBase64UrlJsonObject(encodedPayload) !== undefined
    );
}

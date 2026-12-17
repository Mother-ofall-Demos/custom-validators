import {
    isCanonicalBase64Url,
    parseBase64UrlJsonObject,
} from '../../utilities/base64url/base64url.utility.ts';

const JWT_ALGORITHM = /^[!-~]+$/;

/**
 * Checks the three-part JWS compact format of a JWT with a JSON claims object.
 *
 * Segments use canonical unpadded base64url without whitespace, trimming, or coercion.
 * The protected header and payload decode to UTF-8 JSON objects. The header must contain
 * an `alg` string of visible ASCII characters. The signature is empty exactly when `alg`
 * is `none`. If the header contains `b64`, its value must be `true`.
 *
 * A passing result establishes format only. Signature bytes are opaque: no cryptographic
 * signature or claim verification is performed. Arbitrary canonical signature bytes,
 * unsupported algorithm labels and expired claims can pass. Passing does not establish
 * token authenticity, ownership or the existence of the claimed subject. Five-part
 * encrypted tokens, nested token payloads, and detached payloads are unsupported.
 *
 * @param value - Candidate compact JWT string, without an authorization scheme prefix.
 * @returns `true` when the supported format passes, otherwise `false`, including for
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
    if (typeof value !== 'string') {
        return false;
    }

    const [encodedHeader, encodedPayload, signature, extra] = value.split('.', 4);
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

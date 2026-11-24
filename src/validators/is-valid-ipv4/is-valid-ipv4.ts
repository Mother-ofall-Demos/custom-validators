const IP_SPLIT_CHAR = '.';
const TOTAL_IP_PARTS = 4;
const MAX_IP_PART_VALUE = 255;
const MIN_IP_PART_VALUE = 0;

/**
 * Checks the implemented numeric-range rules for four IPv4-style address parts.
 *
 * Splits the string at ASCII periods and requires exactly four nonblank parts.
 * Each part is converted with JavaScript's Number() and must have a value from
 * 0 to 255 inclusive. Empty or whitespace-only parts are rejected.
 *
 * Number() accepts leading zeros, surrounding JavaScript whitespace (including
 * Unicode whitespace), signs, hexadecimal/binary/octal prefixes, and exponent
 * notation. Those forms can pass when their converted values are in range.
 * Integer values and decimal-only syntax are not required, so fractional values
 * expressed in exponent notation can pass. Values follow JavaScript floating-point
 * conversion; the original string is unchanged. Non-ASCII digits are not converted.
 *
 * This is not strict IPv4 syntax validation. Network assignment and reachability
 * are not checked. Input must be a string; runtime type validation is not performed.
 *
 * @param ip - Address string to split into four dot-separated numeric parts.
 * @returns `true` if exactly four nonblank parts convert to numbers in the range
 * 0 to 255 inclusive; otherwise, `false`.
 * @throws {TypeError} If a non-string input lacks the required split method,
 * such as null, undefined, or a number.
 *
 * @example
 * ```ts
 * isValidIPv4('192.168.1.1'); // true
 * isValidIPv4('0.0.0.0'); // true
 * isValidIPv4('255.255.255.255'); // true
 * isValidIPv4('001.002.003.004'); // true (leading zeros are accepted)
 * isValidIPv4(' 192 .168.1.1 '); // true (Number() accepts surrounding whitespace)
 * isValidIPv4('0xC0.0xA8.1.1'); // true (hexadecimal parts are accepted)
 * isValidIPv4('1e-1.2.3.4'); // true (fractional values are not rejected)
 * isValidIPv4('256.168.1.1'); // false (out of range)
 * isValidIPv4('1..3.4'); // false (empty part)
 * isValidIPv4('192.168.1'); // false (only three parts)
 * isValidIPv4('192.168.1.a'); // false (part converts to NaN)
 * isValidIPv4(''); // false
 * ```
 */
export function isValidIPv4(ip: string): boolean {
    const ipParts = ip.split(IP_SPLIT_CHAR);
    if (ipParts.length !== TOTAL_IP_PARTS) {
        return false;
    }

    for (const part of ipParts) {
        const num = Number(part);
        if (
            isNaN(num) ||
            num < MIN_IP_PART_VALUE ||
            num > MAX_IP_PART_VALUE ||
            part.trim() === ''
        ) {
            return false;
        }
    }

    return true;
}

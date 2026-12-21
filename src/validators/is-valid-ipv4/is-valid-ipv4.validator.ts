import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const IP_SPLIT_CHAR = '.';
const TOTAL_IP_PARTS = 4;
const MAX_IP_PART_VALUE = 255;
const MIN_IP_PART_VALUE = 0;

/**
 * Checks the implemented numeric-range rules for four IPv4-style address parts.
 *
 * Trims the whole address, then checks exactly four nonblank dot-separated parts using the
 * existing Number() conversion and inclusive range 0–255. Parts can retain leading zeros,
 * surrounding whitespace, signs, numeric-base prefixes and exponent notation. Values need not be
 * integers after conversion; prior rounding or underflow is not repaired. This permissive
 * profile is broader than canonical dotted decimal and is not shared by strict private/public IP
 * checks or embedded IPv4 tails. Does not check assignment or reachability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param ip - Address string to split into four dot-separated numeric parts.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedIp = normalizeString(ip);
    if (normalizedIp === null) {
        return false;
    }

    const ipParts = normalizedIp.split(IP_SPLIT_CHAR);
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

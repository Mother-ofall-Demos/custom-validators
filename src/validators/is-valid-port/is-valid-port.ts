/** Inclusive numeric bounds for each supported port category. */
const PORT_RANGES: Record<portType, [number, number]> = {
    all: [0, 65535],
    well_known: [0, 1023],
    registered: [1024, 49151],
    dynamic: [49152, 65535],
};

/** Exact range selectors accepted by isValidPort; this type is internal. */
type portType = 'well_known' | 'registered' | 'dynamic' | 'all';

/**
 * Checks whether an integer port number falls within a selected inclusive range.
 *
 * The default all range is 0–65535. The well_known range is 0–1023, registered
 * is 1024–49151, and dynamic is 49152–65535. Both 0 and -0 are accepted in all
 * and well_known. Fractions, NaN, infinities, and non-number runtime inputs are
 * rejected without coercion when the selector is supported.
 *
 * The selector must be an exact supported key; runtime validation, case folding,
 * and whitespace trimming are not provided for it. This checks numeric range
 * membership only, including reserved port zero, without checking registration,
 * transport protocol, service availability, permissions, or reachability.
 *
 * @param port - Integer numeric port to validate, without string conversion.
 * @param type - Inclusive range selector: all, well_known, registered, or dynamic.
 * Defaults to all when omitted or undefined.
 * @returns `true` if port is a number primitive representing an integer in the
 * selected range; otherwise, `false` for supported selectors.
 * @throws {TypeError} If an integer port is supplied with an unsupported runtime
 * selector whose lookup has no range.
 * @throws If converting an unsupported runtime selector to a property key throws.
 *
 * @example
 * ```ts
 * isValidPort(80); // true
 * isValidPort(0); // true (zero is included)
 * isValidPort(65535); // true
 * isValidPort(-1); // false
 * isValidPort(65536); // false
 * isValidPort(80.5); // false (integer required)
 * isValidPort(443, 'well_known'); // true
 * isValidPort(1024, 'well_known'); // false
 * isValidPort(1024, 'registered'); // true
 * isValidPort(49151, 'registered'); // true
 * isValidPort(49152, 'registered'); // false
 * isValidPort(49152, 'dynamic'); // true
 * isValidPort(80, 'dynamic'); // false
 * ```
 */
export function isValidPort(port: number, type: portType = 'all'): boolean {
    const range = PORT_RANGES[type];
    return Number.isInteger(port) && port >= range[0] && port <= range[1];
}

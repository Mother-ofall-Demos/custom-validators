/** Inclusive latitude bounds in degrees. */
const LATITUDE_RANGE = { min: -90, max: 90 };
/** Inclusive longitude bounds in degrees. */
const LONGITUDE_RANGE = { min: -180, max: 180 };

/**
 * Checks latitude and longitude against their inclusive degree ranges.
 *
 * Expects latitude first, from -90 to 90, and longitude second, from -180 to 180.
 * Fractional numbers, both endpoints, and positive or negative zero are accepted.
 * Numeric NaN and infinities return false. Numbers are compared as represented,
 * without rounding, tolerance, unit conversion, or longitude wrapping.
 *
 * Runtime types are not checked. JavaScript relational comparisons can accept
 * numeric strings, empty or whitespace-only strings, null, booleans, bigints,
 * boxed numbers, and objects that convert to in-range numeric values. Conversion
 * errors propagate only when the corresponding comparison is evaluated.
 *
 * This checks ranges only, without identifying a coordinate reference system,
 * verifying geographic coverage, or establishing the accuracy of a reported location.
 *
 * @param latitude - Latitude in degrees, expected as a number from -90 to 90 inclusive.
 * @param longitude - Longitude in degrees, expected as a number from -180 to 180 inclusive.
 * @returns `true` when both values pass their inclusive numeric comparisons;
 * otherwise, `false`, including for numeric NaN, infinities, and out-of-range values.
 * @throws {TypeError} If an evaluated runtime input cannot be compared numerically,
 * such as a Symbol.
 * @throws If an evaluated runtime input's primitive-conversion method throws.
 *
 * @example
 * ```ts
 * isValidCoordinates(0, 0); // true
 * isValidCoordinates(45.5, -120.25); // true (fractional degrees)
 * isValidCoordinates(-90, -180); // true (inclusive lower boundaries)
 * isValidCoordinates(90, 180); // true (inclusive upper boundaries)
 * isValidCoordinates(45, 120); // true (latitude first)
 * isValidCoordinates(120, 45); // false (latitude out of range)
 * isValidCoordinates(90.0001, 0); // false
 * isValidCoordinates(0, -180.0001); // false
 * isValidCoordinates(0, 360); // false (no longitude wrapping)
 * isValidCoordinates(NaN, 0); // false
 * isValidCoordinates(0, Infinity); // false
 * ```
 */
export function isValidCoordinates(latitude: number, longitude: number): boolean {
    return (
        latitude >= LATITUDE_RANGE.min &&
        latitude <= LATITUDE_RANGE.max &&
        longitude >= LONGITUDE_RANGE.min &&
        longitude <= LONGITUDE_RANGE.max
    );
}

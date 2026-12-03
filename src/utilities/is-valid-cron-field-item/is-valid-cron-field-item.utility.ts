const DECIMAL_INTEGER = /^[0-9]+$/;
const ABBREVIATION = /^[A-Za-z]{3}$/;

/**
 * Parses a cron field endpoint as an ASCII decimal integer or a supported name.
 *
 * Accepts leading zeros and matches ASCII names case-insensitively without trimming.
 * The caller supplies ordered lowercase names and checks the resulting value against
 * the field bounds. Large decimal inputs can exceed safe-integer precision.
 *
 * @param endpoint - A single endpoint without separators.
 * @param min - Value corresponding to the first supported name.
 * @param names - Optional lowercase names in field order, starting at min.
 * @returns The numeric endpoint or NaN for an unsupported spelling.
 *
 * @example
 * ```ts
 * parseCronEndpoint('09', 1); // 9
 * parseCronEndpoint('fEb', 1, ['jan', 'feb']); // 2
 * parseCronEndpoint('February', 1, ['jan', 'feb']); // NaN
 * ```
 */
function parseCronEndpoint(endpoint: string, min: number, names?: readonly string[]): number {
    if (DECIMAL_INTEGER.test(endpoint)) {
        return Number(endpoint);
    }

    if (names === undefined || !ABBREVIATION.test(endpoint)) {
        return NaN;
    }

    const index = names.indexOf(endpoint.toLowerCase());
    return index === -1 ? NaN : min + index;
}

/**
 * Checks one comma-delimited item of a crontab field against its numeric bounds.
 *
 * Accepts an ASCII decimal value, a supported abbreviation, an ordered inclusive
 * range, or a wildcard. Ranges and wildcards may have a positive safe-integer step.
 * Decimal values and steps can have leading zeros. There is no whitespace trimming.
 * The caller supplies valid field bounds and names and splits comma lists first.
 *
 * @param item - Non-coerced string containing one field item.
 * @param min - Inclusive lower limit of the field.
 * @param max - Inclusive upper limit of the field.
 * @param names - Optional lowercase names in field order, starting at min.
 * @returns True if the item is syntactically valid and its endpoints are in bounds.
 * @throws {TypeError} If an item passed at runtime lacks a callable indexOf method.
 *
 * @example
 * ```ts
 * isValidCronFieldItem('10-50/5', 0, 59); // true
 * isValidCronFieldItem('*', 0, 23); // true
 * isValidCronFieldItem('59-60', 0, 59); // false
 * ```
 */
export function isValidCronFieldItem(
    item: string,
    min: number,
    max: number,
    names?: readonly string[]
): boolean {
    const stepSeparator = item.indexOf('/');
    const selector = stepSeparator === -1 ? item : item.slice(0, stepSeparator);
    const rangeSeparator = selector.indexOf('-');

    if (stepSeparator !== -1) {
        const step = item.slice(stepSeparator + 1);
        const stepValue = Number(step);
        if (!DECIMAL_INTEGER.test(step) || !Number.isSafeInteger(stepValue) || stepValue <= 0) {
            return false;
        }
        if (selector !== '*' && rangeSeparator === -1) {
            return false;
        }
    }

    if (selector === '*') {
        return true;
    }

    const start = parseCronEndpoint(
        rangeSeparator === -1 ? selector : selector.slice(0, rangeSeparator),
        min,
        names
    );
    const end =
        rangeSeparator === -1
            ? start
            : parseCronEndpoint(selector.slice(rangeSeparator + 1), min, names);
    return start >= min && start <= end && end <= max;
}

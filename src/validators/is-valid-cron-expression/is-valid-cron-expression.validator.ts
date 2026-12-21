import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { CRON_FIELD_RANGES } from '../../enums/cron-field-ranges.enum.ts';
import { isValidCronFieldItem } from '../../utilities/is-valid-cron-field-item/is-valid-cron-field-item.utility.ts';

/**
 * Checks the syntax of a five-field crontab schedule.
 *
 * Checks five-field crontab syntax in minute, hour, day-of-month, month and weekday order. After
 * trimming, fields use ASCII spaces or tabs as delimiters. Accepts values, wildcards, lists,
 * ascending ranges and positive safe-integer steps on wildcards or ranges. Numeric items permit
 * leading zeros. Three-letter English month and weekday names ignore case; 0 and 7 both mean
 * Sunday. Interior line breaks and other whitespace, macros, commands and other dialects fail.
 * Fields are checked independently without finding matching dates.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param expression - String containing a five-field crontab schedule.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidCronExpression('0-59/15 * * * *'); // true
 * isValidCronExpression('0 9 * JAN-MAR MON-FRI'); // true
 * isValidCronExpression('0 24 * * *'); // false
 * isValidCronExpression('0 * * * * *'); // false
 * ```
 */
export function isValidCronExpression(expression: string): boolean {
    const normalizedExpression = normalizeString(expression);
    if (normalizedExpression === null) {
        return false;
    }

    const fields = normalizedExpression.split(/[ \t]+/).filter(Boolean);
    for (const [index, [min, max, names]] of CRON_FIELD_RANGES.entries()) {
        const field = fields[index];
        if (
            field === undefined ||
            !field.split(',').every((item) => isValidCronFieldItem(item, min, max, names))
        ) {
            return false;
        }
    }

    return fields.length === CRON_FIELD_RANGES.length;
}

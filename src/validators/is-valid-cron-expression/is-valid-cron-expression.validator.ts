import { CRON_FIELD_RANGES } from '../../enums/cron-field-ranges.enum.ts';
import { isValidCronFieldItem } from '../../utilities/is-valid-cron-field-item/is-valid-cron-field-item.utility.ts';

/**
 * Checks the syntax of a five-field crontab schedule.
 *
 * The fields are minute (0–59), hour (0–23), day of month (1–31), month (1–12),
 * and day of week (0–7, with 0 and 7 both Sunday). Fields accept ASCII decimal
 * values, wildcards, comma lists, and inclusive ascending ranges. Positive
 * safe-integer steps may follow wildcards and ranges. Leading zeros are accepted.
 * Months and weekdays also accept case-insensitive three-letter English names.
 *
 * ASCII spaces and tabs separate fields and may surround the expression. Seconds,
 * years, macros, commands, and scheduler-specific operators such as L, W, #, ?,
 * and ~ are outside the supported grammar. This checks fields independently,
 * so a syntactically valid expression can have no matching date.
 *
 * @param expression - String containing a five-field crontab schedule.
 * @returns True for supported syntax, otherwise false, including for non-string
 * runtime inputs without coercion.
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
    if (typeof expression !== 'string') {
        return false;
    }

    const fields = expression.split(/[ \t]+/).filter(Boolean);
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

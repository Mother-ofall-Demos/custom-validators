// Inclusive limits in crontab field order. When present, names start at the lower limit.
export const CRON_FIELD_RANGES = [
    [0, 59],
    [0, 23],
    [1, 31],
    [1, 12, ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']],
    [0, 7, ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']],
] as const;

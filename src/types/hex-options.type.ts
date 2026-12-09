/** Length bounds and prefix policy for isValidHex. Lengths count hexadecimal digits. */
export type HexOptions = {
    /** Inclusive minimum digit count, a positive safe integer. Defaults to 1. */
    readonly minLength?: number;
    /** Inclusive maximum digit count, a positive safe integer or Infinity. Defaults to Infinity. */
    readonly maxLength?: number;
    /** Policy for a leading `0x` or `0X` prefix. Defaults to `'forbidden'`. */
    readonly prefix?: 'forbidden' | 'optional' | 'required';
};

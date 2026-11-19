import { describe, expect, it } from 'vitest';
import { greekAfmChecksum } from './greek-afm-checksum.utility.ts';

describe('greekAfmChecksum', () => {
    it('checks the control while leaving format and reserved values to callers', () => {
        expect(greekAfmChecksum('094259216')).toBe(true);
        expect(greekAfmChecksum('094259217')).toBe(false);
        expect(greekAfmChecksum('000000000')).toBe(true);
    });
});

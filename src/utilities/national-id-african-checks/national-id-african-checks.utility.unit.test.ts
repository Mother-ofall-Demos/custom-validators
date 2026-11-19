import { describe, expect, it } from 'vitest';
import {
    egyptianNationalIdChecks,
    southAfricanNationalIdChecks,
} from './national-id-african-checks.utility.ts';

describe('southAfricanNationalIdChecks', () => {
    it('checks date and Luhn independently', () => {
        expect(southAfricanNationalIdChecks('8801235111088')).toBe(true);
        expect(southAfricanNationalIdChecks('8801235111089')).toBe(false);
        expect(southAfricanNationalIdChecks('8802315111088')).toBe(false);
    });
});

describe('egyptianNationalIdChecks', () => {
    it('uses the encoded century for leap-day validity', () => {
        expect(egyptianNationalIdChecks('30002290112345')).toBe(true);
        expect(egyptianNationalIdChecks('20002290112345')).toBe(false);
        expect(egyptianNationalIdChecks('29001010112345')).toBe(true);
    });
});

import { describe, expect, it } from 'vitest';

describe('library sanity', () => {
    it('loads the library entry point', async () => {
        const library = await import('../index.ts');

        expect(library).toBeTypeOf('object');
    });
});

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ESLint, Linter } from 'eslint';
import { createRepositoryPlugin } from './repository-plugin.js';

/**
 * Creates an isolated source tree and linter, removed after the current test.
 *
 * @param context - Node test context used to register cleanup.
 * @param siblings - Source-relative regular files to create before linting.
 * @returns The temporary root and a lint function using the repository rules.
 */
function createFixture(context, siblings = []) {
    const rootDirectory = mkdtempSync(path.join(tmpdir(), 'custom-validators-eslint-'));
    context.after(() => rmSync(rootDirectory, { recursive: true, force: true }));
    for (const sibling of siblings) {
        const filename = path.join(rootDirectory, 'src', sibling);
        mkdirSync(path.dirname(filename), { recursive: true });
        writeFileSync(filename, '');
    }
    const linter = new Linter({ cwd: rootDirectory });
    return {
        rootDirectory,
        lint(sourcePath) {
            return linter.verify(
                '',
                [
                    {
                        files: ['**/*.{js,ts,tsx,mts,cts}'],
                        plugins: { repository: createRepositoryPlugin(rootDirectory) },
                        rules: {
                            'repository/source-file-naming': 'error',
                            'repository/colocated-unit-test': 'error',
                        },
                    },
                ],
                { filename: path.join(rootDirectory, 'src', sourcePath) }
            );
        },
    };
}

for (const [sourcePath, sibling] of [
    [
        'validators/is-valid-e164/is-valid-e164.validator.ts',
        'validators/is-valid-e164/is-valid-e164.validator.unit.test.ts',
    ],
    [
        'validators/is-valid-e164/is-valid-e164.validator.unit.test.ts',
        'validators/is-valid-e164/is-valid-e164.validator.ts',
    ],
    ['utilities/mod-97/mod-97.utility.ts', 'utilities/mod-97/mod-97.utility.unit.test.ts'],
    ['utilities/mod-97/mod-97.utility.unit.test.ts', 'utilities/mod-97/mod-97.utility.ts'],
    ['enums/iban-code-lengths.enum.ts'],
    ['types/hex-options.type.ts'],
]) {
    it(`accepts ${sourcePath}`, (context) => {
        const fixture = createFixture(context, sibling ? [sibling] : []);
        assert.deepEqual(fixture.lint(sourcePath), []);
    });
}

for (const sourcePath of [
    'validators/IsValidHex/IsValidHex.validator.ts',
    'validators/is_valid_hex/is_valid_hex.validator.ts',
    'validators/is-valid-hex/another-name.validator.ts',
    'validators/is-valid-hex/is-valid-hex.utility.ts',
    'utilities/mod-97/mod-97.validator.ts',
    'validators/is-valid-hex/is-valid-hex.validator.test.ts',
    'validators/is-valid-hex/is-valid-hex.validator.spec.ts',
    'validators/is-valid-hex/is-valid-hex.validator.unit.test.tsx',
    'validators/is-valid-hex/is-valid-hex.validator.js',
    'validators/is-valid-hex/is-valid-hex.validator.mts',
    'validators/is-valid-hex.ts',
    'utilities/mod-97/nested/mod-97.utility.ts',
    'enums/iban-code-lengths.type.ts',
    'types/hex-options.enum.ts',
    'enums/BadName.enum.ts',
    'types/hex-options.ts',
    'types/nested/hex-options.type.ts',
    'other/helper.ts',
    'index.ts',
]) {
    it(`rejects invalid source path ${sourcePath}`, (context) => {
        const [message, ...extraMessages] = createFixture(context).lint(sourcePath);
        assert.equal(message?.ruleId, 'repository/source-file-naming');
        assert.equal(message?.messageId, 'invalid');
        assert.deepEqual(extraMessages, []);
    });
}

for (const [sourcePath, expectedFilename, kind] of [
    ['validators/example/example.validator.ts', 'example.validator.unit.test.ts', 'unit test'],
    ['utilities/example/example.utility.ts', 'example.utility.unit.test.ts', 'unit test'],
    ['validators/example/example.validator.unit.test.ts', 'example.validator.ts', 'implementation'],
    ['utilities/example/example.utility.unit.test.ts', 'example.utility.ts', 'implementation'],
]) {
    it(`reports the missing ${kind} for ${sourcePath}`, (context) => {
        const messages = createFixture(context).lint(sourcePath);
        assert.equal(messages.length, 1);
        assert.equal(messages[0]?.ruleId, 'repository/colocated-unit-test');
        assert.equal(
            messages[0]?.message,
            `Expected colocated ${kind} file "${expectedFilename}".`
        );
    });
}

it('requires an exact sibling name in the same directory', (context) => {
    const fixture = createFixture(context, [
        'validators/example/other.validator.unit.test.ts',
        'validators/example/nested/example.validator.unit.test.ts',
        'utilities/example/example.utility.unit.test.ts',
    ]);
    assert.equal(fixture.lint('validators/example/example.validator.ts')[0]?.messageId, 'missing');
});

it('rejects a directory with the expected sibling filename', (context) => {
    const fixture = createFixture(context);
    mkdirSync(
        path.join(fixture.rootDirectory, 'src/utilities/example/example.utility.unit.test.ts'),
        { recursive: true }
    );
    assert.equal(fixture.lint('utilities/example/example.utility.ts')[0]?.messageId, 'missing');
});

it('detects a removed sibling when linting again', (context) => {
    const sibling = 'utilities/example/example.utility.unit.test.ts';
    const fixture = createFixture(context, [sibling]);
    assert.deepEqual(fixture.lint('utilities/example/example.utility.ts'), []);
    unlinkSync(path.join(fixture.rootDirectory, 'src', sibling));
    assert.equal(fixture.lint('utilities/example/example.utility.ts')[0]?.messageId, 'missing');
});

it('leaves files outside src to the normal ESLint rules', (context) => {
    const fixture = createFixture(context);
    assert.deepEqual(fixture.lint('../eslint.config.js'), []);
});

it('enables naming and sibling rules in the real ESLint configuration', async () => {
    const eslint = new ESLint();
    const [invalidName] = await eslint.lintText('', {
        filePath: 'src/validators/BadName/BadName.validator.ts',
    });
    assert.equal(invalidName?.messages[0]?.ruleId, 'repository/source-file-naming');
    const [missingTest] = await eslint.lintText('', {
        filePath: 'src/utilities/lint-fixture/lint-fixture.utility.ts',
    });
    assert.equal(missingTest?.messages[0]?.ruleId, 'repository/colocated-unit-test');
});

it('enforces repository paths when ESLint starts in a source subdirectory', async () => {
    const eslint = new ESLint({ cwd: fileURLToPath(new URL('../src', import.meta.url)) });
    const [result] = await eslint.lintText('', {
        filePath: 'utilities/lint-fixture/lint-fixture.utility.ts',
    });
    assert.equal(result?.messages[0]?.ruleId, 'repository/colocated-unit-test');
});

it('ignores generated output in the real ESLint configuration', async () => {
    const eslint = new ESLint();
    for (const filename of ['dist/index.js', 'coverage/report.js', '.vitest/cache.js']) {
        assert.equal(await eslint.isPathIgnored(filename), true, filename);
    }
});

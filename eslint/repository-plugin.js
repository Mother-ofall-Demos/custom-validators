import { statSync } from 'node:fs';
import path from 'node:path';

const KEBAB_CASE = '[a-z][a-z0-9]*(?:-[a-z0-9]+)*';
const COMPONENT_PATH = new RegExp(
    `^(validators|utilities)/(${KEBAB_CASE})/\\2\\.(validator|utility)(\\.unit\\.test)?\\.ts$`
);
const DATA_PATH = new RegExp(`^(enums|types)/${KEBAB_CASE}\\.(enum|type)\\.ts$`);

/**
 * Returns a slash-separated path within this repository's src directory.
 *
 * @param filename - Absolute filename reported by ESLint.
 * @param rootDirectory - Absolute repository root, independent of the invocation directory.
 * @returns The source-relative path, or undefined for files outside src.
 */
function getSourcePath(filename, rootDirectory) {
    const relativePath = path.relative(path.join(rootDirectory, 'src'), filename);
    if (path.isAbsolute(relativePath) || relativePath.split(path.sep).includes('..')) {
        return undefined;
    }
    return relativePath.split(path.sep).join('/');
}

/**
 * Checks the exact source filename, directory depth, and matching directory/file stem.
 *
 * @param sourcePath - Slash-separated path relative to src.
 * @returns True for a documented validator, utility, enum, or type path; otherwise false.
 */
function hasValidSourcePath(sourcePath) {
    const component = COMPONENT_PATH.exec(sourcePath);
    if (component) {
        return component[3] === (component[1] === 'validators' ? 'validator' : 'utility');
    }
    const data = DATA_PATH.exec(sourcePath);
    return data !== null && data[2] === (data[1] === 'enums' ? 'enum' : 'type');
}

/**
 * Creates filesystem-aware rules for the repository's existing source layout.
 *
 * Rules inspect paths and sibling files without changing or executing source code. Sibling
 * checks run on every lint invocation; do not enable ESLint's file-content cache for them.
 *
 * @param rootDirectory - Absolute repository root used to resolve linted files.
 * @returns An ESLint plugin enforcing source paths and paired implementation/unit test files.
 */
export function createRepositoryPlugin(rootDirectory) {
    return {
        meta: { name: 'custom-validators-repository' },
        rules: {
            'source-file-naming': {
                meta: {
                    type: 'problem',
                    schema: [],
                    messages: {
                        invalid:
                            'Invalid source path "{{sourcePath}}". Use ' +
                            'validators/<name>/<name>.validator[.unit.test].ts, ' +
                            'utilities/<name>/<name>.utility[.unit.test].ts, ' +
                            'enums/<name>.enum.ts, or types/<name>.type.ts, with kebab-case names.',
                    },
                },
                create(context) {
                    return {
                        Program(node) {
                            const sourcePath = getSourcePath(
                                context.physicalFilename,
                                rootDirectory
                            );
                            if (sourcePath !== undefined && !hasValidSourcePath(sourcePath)) {
                                context.report({
                                    node,
                                    messageId: 'invalid',
                                    data: { sourcePath },
                                });
                            }
                        },
                    };
                },
            },
            'colocated-unit-test': {
                meta: {
                    type: 'problem',
                    schema: [],
                    messages: {
                        missing: 'Expected colocated {{kind}} file "{{filename}}".',
                    },
                },
                create(context) {
                    return {
                        Program(node) {
                            const filename = context.physicalFilename;
                            const sourcePath = getSourcePath(filename, rootDirectory);
                            if (
                                sourcePath === undefined ||
                                !hasValidSourcePath(sourcePath) ||
                                !COMPONENT_PATH.test(sourcePath)
                            ) {
                                return;
                            }
                            const isTest = filename.endsWith('.unit.test.ts');
                            const sibling = isTest
                                ? filename.replace(/\.unit\.test\.ts$/, '.ts')
                                : filename.replace(/\.ts$/, '.unit.test.ts');
                            if (!statSync(sibling, { throwIfNoEntry: false })?.isFile()) {
                                context.report({
                                    node,
                                    messageId: 'missing',
                                    data: {
                                        kind: isTest ? 'implementation' : 'unit test',
                                        filename: path.basename(sibling),
                                    },
                                });
                            }
                        },
                    };
                },
            },
        },
    };
}

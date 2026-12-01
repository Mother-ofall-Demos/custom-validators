import { semverIdentifiersChecks } from '../../utilities/semver-identifiers-checks/semver-identifiers-checks.utility.ts';

const CORE_NUMERIC_IDENTIFIER_REGEX = /^(?:0|[1-9][0-9]*)$/;

/**
 * Checks a complete Semantic Versioning 2.0.0 version string.
 *
 * Requires major.minor.patch, optionally followed by -prerelease and/or +build.
 * Core numbers and entirely numeric prerelease identifiers forbid leading zeros
 * except the digit 0. Dot-separated prerelease and build identifiers must be
 * nonempty ASCII letters, digits or hyphens; numeric build identifiers may have
 * leading zeros. Case and spelling are preserved, without trimming or normalization.
 *
 * No v prefix, ranges, wildcards or shortened versions are accepted. Components
 * remain strings, with no safe-integer or length cap. Passing checks syntax only,
 * not release existence, precedence or whether changes follow SemVer policy.
 *
 * @param version - Exact SemVer string, including optional prerelease and build metadata.
 * @returns True for valid SemVer syntax; otherwise, false, including for non-string
 * runtime inputs without coercion.
 *
 * @example
 * ```ts
 * isValidSemver('1.2.3'); // true
 * isValidSemver('1.2.3-alpha.1'); // true
 * isValidSemver('1.2.3+001'); // true
 * isValidSemver('1.2.3-rc.1+build.42'); // true
 * isValidSemver('1.2.3-01a'); // true (not entirely numeric)
 * isValidSemver('01.2.3'); // false (leading zero)
 * isValidSemver('1.2.3-alpha.01'); // false (numeric prerelease leading zero)
 * isValidSemver('1.2.3+build..42'); // false (empty identifier)
 * isValidSemver('v1.2.3'); // false (prefix)
 * ```
 */
export function isValidSemver(version: string): boolean {
    if (typeof version !== 'string') {
        return false;
    }

    const buildSeparator = version.indexOf('+');
    const withoutBuild = buildSeparator === -1 ? version : version.slice(0, buildSeparator);
    if (
        buildSeparator !== -1 &&
        !semverIdentifiersChecks(version.slice(buildSeparator + 1), true)
    ) {
        return false;
    }

    const prereleaseSeparator = withoutBuild.indexOf('-');
    const core =
        prereleaseSeparator === -1 ? withoutBuild : withoutBuild.slice(0, prereleaseSeparator);
    const numbers = core.split('.');
    if (
        numbers.length !== 3 ||
        !numbers.every((number) => CORE_NUMERIC_IDENTIFIER_REGEX.test(number))
    ) {
        return false;
    }

    return (
        prereleaseSeparator === -1 ||
        semverIdentifiersChecks(withoutBuild.slice(prereleaseSeparator + 1), false)
    );
}

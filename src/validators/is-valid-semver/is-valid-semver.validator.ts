import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { semverIdentifiersChecks } from '../../utilities/semver-identifiers-checks/semver-identifiers-checks.utility.ts';

const CORE_NUMERIC_IDENTIFIER_REGEX = /^(?:0|[1-9][0-9]*)$/;

/**
 * Checks a complete Semantic Versioning 2.0.0 version string.
 *
 * Checks SemVer 2.0.0 syntax after trimming, including optional prerelease and build metadata.
 * Core numbers and entirely numeric prerelease identifiers reject leading zeros except 0;
 * numeric build identifiers permit them. Identifiers use nonempty dot-separated ASCII
 * letters/digits/hyphens. No numeric conversion or length cap occurs. Interior whitespace,
 * prefixes and version ranges fail. Does not check release existence, precedence or
 * release-policy compliance.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param version - Exact SemVer string, including optional prerelease and build metadata.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedVersion = normalizeString(version);
    if (normalizedVersion === null) {
        return false;
    }

    const buildSeparator = normalizedVersion.indexOf('+');
    const withoutBuild =
        buildSeparator === -1 ? normalizedVersion : normalizedVersion.slice(0, buildSeparator);
    if (
        buildSeparator !== -1 &&
        !semverIdentifiersChecks(normalizedVersion.slice(buildSeparator + 1), true)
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

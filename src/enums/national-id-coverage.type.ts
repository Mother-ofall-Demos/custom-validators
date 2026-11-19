/**
 * Coverage of a country's national personal identifier schemes.
 * Supported denotes complete verified coverage; partial denotes an implemented
 * subset. Unsupported denotes no sufficiently verified applicable ruleset, while
 * notApplicable requires a verified absence of an applicable scheme.
 */
export type NationalIdCoverage = 'supported' | 'partial' | 'unsupported' | 'notApplicable';

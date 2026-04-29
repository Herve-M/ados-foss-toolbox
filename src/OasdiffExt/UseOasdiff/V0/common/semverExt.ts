import * as tl from 'azure-pipelines-task-lib/task';
import * as toolLib from 'azure-pipelines-tool-lib/tool';

// Determines if a version string is a ranged version (e.g., "1.x", "1.*")
/**
 * Determines whether a version string represents a ranged version by checking for
 * the presence of the characters 'x' or '*'.
 *
 * @param version - The version string to inspect.
 * @returns True if the version contains 'x' or '*', otherwise false.
 *
 * @remarks
 * This uses String.prototype.includes, which is case-sensitive: it checks for a lowercase
 * 'x' only (an uppercase 'X' will not be treated as a ranged marker).
 */
export function isRangedVersion(version: string): boolean {
    const v = (version || '').trim().toLowerCase();
    return v.includes('x') || v.includes('*');
}

/**
 * Normalize a version string for comparison/processing.
 *
 * Trims surrounding whitespace, converts to lowercase, and removes a single
 * leading 'v' or 'V' prefix if present. If the input is null or empty, returns
 * an empty string.
 *
 * @param version - The version string to normalize. May be empty, null, or undefined.
 * @returns The normalized version string (trimmed, lowercased, without a leading 'v').
 *
 * @remarks
 * This function does not validate semantic version format or ranges.
 *
 * @example
 * cleanRangedVersion("v1.X ") // returns "1.x"
 */
export function cleanRangedVersion(version: string): string {
    let v = (version || '').trim().toLowerCase();

    if(v.startsWith('v') || v.startsWith('V')) {
        v = v.substring(1);
    }

    tl.debug(`Cleaned ranged version from ${version} to ${v}`);

    return v;
}

/**
 * Normalize a version string for tool usage.
 *
 * If the input is recognized as an explicit version by azure-pipelines-tool-lib.isExplicitVersion,
 * this function delegates to toolLib.cleanVersion; otherwise it falls back to cleanRangedVersion.
 *
 * @param version - The version string to normalize. May be empty, null, or undefined.
 * @returns The cleaned/normalized version string appropriate for downstream tooling.
 *
 * @remarks
 * This function abstracts handling of explicit versus ranged versions so callers need not
 * distinguish them prior to normalization.
 */
export function cleanVersion(version: string): string {
    if(toolLib.isExplicitVersion(version)){
        return toolLib.cleanVersion(version);
    } else {
        return cleanRangedVersion(version);
    }
}

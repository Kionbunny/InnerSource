/**
 * contributorsService.js
 * Service layer for loading, validating, and sorting contributor data from repos.json.
 *
 * Responsibilities:
 *  - Import the static repos.json asset (no API calls).
 *  - Validate the shape of incoming data before use.
 *  - Filter the contributor list for a specific repository by name.
 *  - Sort contributors by commit count (descending) with deterministic tie-breaking.
 *  - Return normalised contributor objects ready for consumption by hooks/components.
 *
 */
// NOTE: If repos.json is replaced by a dynamic data source, refactor this service
// to support async loading. Track in INN-89 follow-up.

import reposData from "../assets/data/repos.json";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Default maximum number of contributors to surface in the UI. Confirm limit with product team. */
const DEFAULT_LIMIT = 10;

// ---------------------------------------------------------------------------
// Validators
// ---------------------------------------------------------------------------

/**
 * Returns true if value is a valid [commitCount, username] contributor tuple.
 * Rejects entries with empty usernames or non-numeric commit counts.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidContributorTuple(value) {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === "number" &&
    Number.isFinite(value[0]) &&
    value[0] >= 0 &&
    typeof value[1] === "string" &&
    value[1].trim().length > 0
  );
}

/**
 * Returns true if value conforms to the minimum repo entry shape.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isRepoEntry(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  return typeof value.name === "string" && value.name.trim().length > 0;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Coerces the imported JSON data into a validated array of repo entry objects.
 * Entries that do not pass the type-guard are dropped silently.
 *
 * @param {unknown} raw
 * @returns {object[]}
 */
function parseRepos(raw) {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter(isRepoEntry);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns the top contributors for a given repository, sorted by commit count
 * in descending order.
 *
 * Tie-breaking strategy: contributors with equal commit counts are sorted
 * alphabetically by username (ascending, locale-aware).
 *
 * @param {string} repoName  - The `name` field of the repository in repos.json (e.g. "domino-jnx").
 *                             Matching is case-insensitive.
 * @param {number} [limit]   - Maximum number of contributors to return. Defaults to DEFAULT_LIMIT (10).
 * @returns {{ username: string, commitCount: number, rank: number }[]}
 */
export function getTopContributors(repoName, limit = DEFAULT_LIMIT) {
  if (
    !repoName ||
    typeof repoName !== "string" ||
    repoName.trim().length === 0
  ) {
    return [];
  }

  const repos = parseRepos(reposData);
  const normalised = repoName.trim().toLowerCase();

  const repo = repos.find((r) => r.name.trim().toLowerCase() === normalised);
  if (!repo) return [];

  const rawContributors = repo.top_contributor;
  if (!Array.isArray(rawContributors) || rawContributors.length === 0) {
    return [];
  }

  // Validate each tuple; drop malformed entries.
  const valid = rawContributors.filter(isValidContributorTuple);
  if (valid.length === 0) return [];

  // Sort: primary key = commit count descending; secondary key = username ascending (tie-break).
  const sorted = [...valid].sort(([aCount, aName], [bCount, bName]) => {
    if (bCount !== aCount) return bCount - aCount;
    return aName.localeCompare(bName, undefined, { sensitivity: "base" });
  });

  return sorted
    .slice(0, Math.max(0, limit))
    .map(([commitCount, username], index) => ({
      username,
      commitCount,
      rank: index + 1,
    }));
}

/**
 * useTopContributors.js
 * Custom React hook that exposes the top contributors for a given repository.
 *
 * Responsibilities:
 *  - Consume getTopContributors from the contributors service.
 *  - Memoize the result to avoid redundant recomputation on unrelated re-renders.
 *  - Provide a clean state surface to consuming components.
 *  - Isolate error handling so components never need to handle service errors directly.
 *
 * NOTE: No PII (usernames, etc.) is logged anywhere in this hook.
 */

import { useMemo } from "react";
import { getTopContributors } from "../services/contributorsService";

/**
 * Returns the top contributors for the specified repository, derived from
 * the static `assets/data/repos.json` file via the contributors service.
 *
 * @param {string}  repoName - The `name` field of the repository (e.g. "domino-jnx").
 * @param {number}  [limit]  - Optional cap on the number of contributors to return. Defaults to 10.
 * @returns {{ contributors: object[], isEmpty: boolean, error: string|null }}
 *
 * @example
 * const { contributors, isEmpty, error } = useTopContributors("domino-jnx");
 */
export function useTopContributors(repoName, limit) {
  return useMemo(() => {
    try {
      const contributors = getTopContributors(repoName, limit);
      return {
        contributors,
        isEmpty: contributors.length === 0,
        error: null,
      };
    } catch {
      // Surface a generic message — do not expose raw error details.
      return {
        contributors: [],
        isEmpty: true,
        error: "Contributor data is currently unavailable.",
      };
    }
  }, [repoName, limit]);
}

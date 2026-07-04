/**
 * TopContributorsList.jsx
 * Renders a ranked list of top contributors for a given repository.
 *
 * Responsibilities (component layer only — no business logic):
 *  - Accept a repository name and optional display limit as props.
 *  - Delegate data loading and sorting to useTopContributors hook.
 *  - Render the ordered contributor list, empty state, or error fallback.
 *
 * Data flow:
 *   repos.json → contributorsService → useTopContributors → TopContributorsList → ContributorItem
 */

import React from "react";
import { FaMedal } from "react-icons/fa";
import { useTopContributors } from "../../../../hooks/useTopContributors";
import ContributorItem from "./ContributorItem";
import styles from "./TopContributorsList.module.css";

/**
 * TopContributorsList — renders a ranked contributor leaderboard for a repository.
 *
 * @param {{ repoName: string, limit?: number }} props
 *   repoName — the `name` field of the repository in repos.json (e.g. "domino-jnx")
 *   limit    — max contributors to display (default: 10)
 *              TODO: Confirm the required default with the product team.
 *
 * @example
 * <TopContributorsList repoName="domino-jnx" limit={5} />
 */
const TopContributorsList = ({ repoName, limit }) => {
  const { contributors, isEmpty, error } = useTopContributors(repoName, limit);

  // ── Error state ──────────────────────────────────────────────────────────
  if (error) {
    return (
      <section className="section" aria-labelledby="top-contributors-heading">
        <h2 className="section-title" id="top-contributors-heading">
          <FaMedal className={styles.medalIcon} aria-hidden="true" />
          Top Contributors
        </h2>
        <div className={styles.errorState} role="alert">
          <p>
            Contributor data is currently unavailable. Please try again later.
          </p>
        </div>
      </section>
    );
  }

  // ── Empty state ───────────────────────────────────────────────────────────
  if (isEmpty) {
    return (
      <section className="section" aria-labelledby="top-contributors-heading">
        <h2 className="section-title" id="top-contributors-heading">
          <FaMedal className={styles.medalIcon} aria-hidden="true" />
          Top Contributors
        </h2>
        <div className={styles.emptyState}>
          <p>No contributor data is available for this repository yet.</p>
        </div>
      </section>
    );
  }

  // ── Populated state ───────────────────────────────────────────────────────
  return (
    <section className="section" aria-labelledby="top-contributors-heading">
      <h2 className="section-title" id="top-contributors-heading">
        <FaMedal className={styles.medalIcon} aria-hidden="true" />
        Top Contributor{contributors.length !== 1 ? "s" : ""}
      </h2>
      <ul
        className={styles.contributorsList}
        aria-label="Top contributors ranked by commit count"
      >
        {contributors.map((contributor, index) => (
          <ContributorItem
            key={contributor.username}
            contributor={contributor}
            animationDelay={index * 0.08}
          />
        ))}
      </ul>
    </section>
  );
};

export default TopContributorsList;

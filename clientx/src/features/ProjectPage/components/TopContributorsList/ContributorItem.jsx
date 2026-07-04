/**
 * ContributorItem.jsx
 * Renders a single contributor row inside the TopContributorsList.
 *
 * Purely presentational — contains no business logic.
 * All data is provided via props by the parent TopContributorsList component.
 */

import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaCodeBranch } from "react-icons/fa";
import styles from "./TopContributorsList.module.css";

/** Emoji medals for the top-3 ranked positions. */
const RANK_MEDALS = {
  1: "🥇",
  2: "🥈",
  3: "🥉",
};

/**
 * A single animated contributor row showing rank, username and commit count.
 *
 * @param {{ contributor: { rank: number, username: string, commitCount: number }, animationDelay?: number }} props
 */
const ContributorItem = ({ contributor, animationDelay = 0 }) => {
  const { rank, username, commitCount } = contributor;
  const medal = RANK_MEDALS[rank];

  // Derive a rank-specific CSS modifier class (rank1 / rank2 / rank3 / rankDefault).
  const rankClass = rank <= 3 ? styles[`rank${rank}`] : styles.rankDefault;

  return (
    <motion.li
      className={`${styles.contributorItem} ${rankClass}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay, duration: 0.3 }}
      whileHover={{ scale: 1.02, y: -3 }}
      aria-label={`Rank ${rank}: ${username}, ${commitCount.toLocaleString()} commits`}
    >
      {/* Rank indicator */}
      <span className={styles.rankBadge} aria-hidden="true">
        {medal != null ? (
          medal
        ) : (
          <span className={styles.rankNumber}>#{rank}</span>
        )}
      </span>

      {/* Contributor details */}
      <span className={styles.contributorInfo}>
        <span className={styles.username}>
          <FaGithub className={styles.githubIcon} aria-hidden="true" />
          {username}
        </span>
        <span className={styles.commits}>
          <FaCodeBranch className={styles.commitIcon} aria-hidden="true" />
          <strong>{commitCount.toLocaleString()}</strong>&nbsp;commits
        </span>
      </span>
    </motion.li>
  );
};

export default ContributorItem;

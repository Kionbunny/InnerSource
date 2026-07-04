import React from "react";
import {
  FaEye,
  FaHistory,
  FaCalendarAlt,
  FaCalendarCheck,
} from "react-icons/fa";
import { MdOutlineStarRate, MdInfoOutline } from "react-icons/md";
import { RiGitForkLine, RiGitPullRequestLine } from "react-icons/ri";
import "./styles/StatsPanel.css";

const StatsPanel = ({ selectedRepo }) => {
  // Helper function to format dates
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Filter the dates into a separate array
  const statsNumbers = [
    {
      icon: <FaHistory size={24} />,
      label: "Commits",
      value: selectedRepo.commit_count,
      color: "#4C9AFF",
    },
    {
      icon: <MdOutlineStarRate size={24} />,
      label: "Stars",
      value: selectedRepo.stargazers_count,
      color: "#FFAB00",
    },
    {
      icon: <RiGitForkLine size={24} />,
      label: "Forks",
      value: selectedRepo.forks_count,
      color: "#36B37E",
    },
    {
      icon: <MdInfoOutline size={24} />,
      label: "Issues",
      value: selectedRepo.open_issues_count,
      color: "#FF5630",
    },
    {
      icon: <RiGitPullRequestLine size={24} />,
      label: "Open PR",
      value: selectedRepo.open_pull_requests || 0,
      color: "#6554C0",
    },
    {
      icon: <FaEye size={24} />,
      label: "Subscribers",
      value: selectedRepo.Hit_count || 0,
      color: "#00B8D9",
    },
  ];

  const statsDates = [
    {
      icon: <FaCalendarAlt size={24} />,
      label: "Created",
      value: formatDate(selectedRepo.created_at),
      color: "#36B37E",
    },
    {
      icon: <FaCalendarCheck size={24} />,
      label: "Updated",
      value: formatDate(selectedRepo.updated_at),
      color: "#4C9AFF",
    },
  ];

  return (
    <div className="stats-panel">
      <h3 className="stats-heading">Project Statistics</h3>
      <div className="stats-container">
        {statsNumbers.map((stat, idx) => (
          <div
            key={idx}
            className="stat-card"
            style={{ borderTop: `3px solid ${stat.color}` }}
          >
            <div className="stat-icon" style={{ color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="date-stats-container">
        {statsDates.map((stat, idx) => (
          <div
            key={idx}
            className="date-card"
            style={{ borderTop: `3px solid ${stat.color}` }}
          >
            <div className="stat-icon" style={{ color: stat.color }}>
              {stat.icon}
            </div>
            <div className="date-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatsPanel;

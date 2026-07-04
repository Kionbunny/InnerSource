import React, { useState } from "react";
import "./Filter.css";
import { FaCode, FaSortAmountDown } from "react-icons/fa";

const Filter = ({ onLanguageChange, onSortChange, languages }) => {
  const [selectedSortOption, setSelectedSortOption] = useState("activity");

  const handleSortChange = (event) => {
    const selectedOption = event.target.value;
    setSelectedSortOption(selectedOption);
    onSortChange(selectedOption);
  };

  return (
    <div className="container-horizontal">
      <div className="filter-group">
        <FaCode style={{ color: " #17697a", fontSize: "1.1rem" }} />
        <div className="filter-title">Tech Stack</div>
        <div className="filter-options language-options">
          <select onChange={onLanguageChange} className="dropdown">
            <option value="all">All Languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang.toLowerCase()}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-group">
        <FaSortAmountDown style={{ color: "#17697a", fontSize: "1.1rem" }} />
        <div className="filter-title">Sort By</div>
        <div className="filter-options sort-options">
          <select
            value={selectedSortOption}
            onChange={handleSortChange}
            className="dropdown"
          >
            <option value="activity">⚡ Activity</option>
            <option value="title">📝 Name</option>
            <option value="star_count">⭐ Stars</option>
            <option value="commit_count">📊 Commits</option>
            <option value="open_issues_count">🐛 Issues</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default Filter;

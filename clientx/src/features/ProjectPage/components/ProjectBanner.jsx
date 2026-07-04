import React from "react";
import "./ProjectBanner.css";
import bannerImage from "../../../assets/images/banner.png";

const ProjectBanner = ({
  projectLogo,
  projectTitle,
  getImageForRepo,
  repoName,
}) => {
  return (
    <div className="project-banner-container">
      <img src={bannerImage} alt="Banner" className="project-banner-image" />
      <div className="project-banner-overlay">
        <div className="project-banner-content">
          <div className="project-banner-logo-container">
            <img
              src={getImageForRepo(repoName)}
              alt={`${projectTitle} logo`}
              className="project-banner-logo"
            />
          </div>
          <div className="project-banner-title-container">
            <h1 className="project-banner-title">{projectTitle}</h1>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectBanner;

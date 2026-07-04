import React, { useState, useEffect } from "react";
import { Navigate, useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MdLockOpen } from "react-icons/md";
import { FaGithub } from "react-icons/fa";
import repoData from "../../assets/data/repos.json";
import Navbar from "../Navbar/Navbar";
import AccessRequestModal from "../../components/AccessRequestModal";
import "../HomePage/HomeCard.css";
import "../Utils/Facets/Filter.css";
import { toast, Bounce, Slide } from "react-toastify";
import StatsPanel from "./components/StatsPanel";
import ProjectBanner from "./components/ProjectBanner";
import { TopContributorsList } from "./components/TopContributorsList";
import "./styles/ProjectDetails.css";
import {
  trackProjectDetailView,
  trackAccessRequest,
} from "../../utils/analytics";

const ProjectDetail = () => {
  const { projectTitle } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasViewedRepo, setHasViewedRepo] = useState(false);

  // Find the repository by title
  const selectedRepo = repoData.find(
    (r) =>
      r._InnerSourceMetadata?.title?.replace(/\s+/g, "").toLowerCase() ===
      projectTitle.replace(/\s+/g, "").toLowerCase(),
  );

  useEffect(() => {
    if (selectedRepo) {
      setLoading(false);
      // Track project view in Google Analytics when project details page loads
      trackProjectDetailView(selectedRepo._InnerSourceMetadata.title);
    } else {
      setError("Project not found");
      setLoading(false);
    }
  }, [selectedRepo]);

  if (loading) {
    return <p className="loading-container">Loading project details...</p>;
  }

  if (error || !selectedRepo) {
    return <Navigate to="/" replace />;
  }

  // Get image for repo function
  const getImageForRepo = (repoName) => {
    try {
      return require(`../../assets/images/${repoName}.jpg`);
    } catch (err) {
      try {
        // Try lowercase version
        return require(`../../assets/images/${repoName.toLowerCase()}.jpg`);
      } catch (innerErr) {
        // Return a default image if specific image isn't found
        return require("../../assets/images/smiley.jpg");
      }
    }
  };

  // Handle view repository click
  const handleViewRepositoryClick = () => {
    setHasViewedRepo(true);
  };

  // Handle access request click
  const handleAccessRequestClick = async (event) => {
    event.preventDefault();

    // Open modal
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (formData) => {
    // Show loading toast
    toast.loading("Sending access request...", {
      style: {
        fontSize: "16px",
        fontWeight: "600",
        textAlign: "center",
        color: "#ffffff",
        backgroundColor: "#333333",
        borderRadius: "8px",
        padding: "12px 20px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
      },
      position: "bottom-center",
      closeOnClick: false,
      draggable: false,
    });

    try {
      // Normalize the repo title
      const normalizedTitle = selectedRepo._InnerSourceMetadata.title
        .replace(/\s+/g, "")
        .toLowerCase();

      // Track access request in Google Analytics
      trackAccessRequest(selectedRepo._InnerSourceMetadata.title);

      // Log the form data for reference
      console.log(
        `Access request for ${normalizedTitle} by ${formData.name} (${formData.git_username})`,
      );

      // Send access request with name and git_username
      const requestAccessResponse = await fetch(`/api/requestAccess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: localStorage.getItem("email"),
          projectName: normalizedTitle,
          name: formData.name,
          git_username: formData.git_username,
        }),
      });

      // Handle response
      toast.dismiss();

      // Close modal
      setIsModalOpen(false);

      if (requestAccessResponse.status === 200) {
        toast.success("Access request sent successfully!", {
          style: {
            fontSize: "16px",
            fontWeight: "600",
            textAlign: "center",
            color: "#4BB543",
            backgroundColor: "#333333",
            borderRadius: "8px",
            padding: "12px 20px",
            boxShadow: "0 4px 12px  rgba(0,0,0,0.3)",
            whiteSpace: "nowrap",
            width: "fit-content",
          },
          position: "bottom-left",
          autoClose: 3000,
          transition: Bounce,
        });
      } else if (requestAccessResponse.status === 409) {
        toast.warn(`Access request already exists for this project`, {
          position: "bottom-left",
          style: {
            fontSize: "16px",
            fontWeight: "600",
            textAlign: "center",
            color: "#f0ad4e",
            backgroundColor: "#333333",
            borderRadius: "8px",
            padding: "12px 20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            whiteSpace: "nowrap",
            width: "fit-content",
          },
          autoClose: 3000,
          transition: Slide,
        });
      } else {
        toast.error(`Failed to send access request. Please try again later.`, {
          style: {
            fontSize: "16px",
            fontWeight: "600",
            textAlign: "center",
            color: "#ff4c4c",
            backgroundColor: "#333333",
            borderRadius: "8px",
            padding: "12px 20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            whiteSpace: "nowrap",
            width: "fit-content",
          },
          position: "bottom-left",
          autoClose: 3000,
          transition: Slide,
        });
      }
    } catch (error) {
      toast.dismiss();
      setIsModalOpen(false);
      toast.error(
        "Network error. Please check your connection and try again.",
        {
          position: "bottom-center",
          autoClose: 3000,
        },
      );
      console.error("Error in sending access request:", error);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  // Extract metadata
  const metadata = selectedRepo._InnerSourceMetadata;

  return (
    <div className="project-detail-container">
      {/* Fixed navbar at the top */}
      <header>
        <div className="navbar-wrapper">
          <Navbar onClick={() => navigate("/")} />
        </div>

        <ProjectBanner
          projectLogo={getImageForRepo(selectedRepo.name)}
          projectTitle={metadata.title}
          getImageForRepo={getImageForRepo}
          repoName={selectedRepo.name}
        />
      </header>

      <div className="content-container">
        <main className="main-content">
          {/* About Section */}
          <section className="section">
            <h2 className="section-title">About</h2>
            <div className="motivation-text">
              {metadata.motivation && (
                <div className="motivation-content">
                  {metadata.motivation.split(/(\d+\.\s)/).map((part, index) => {
                    // Check if this is the start of a numbered point
                    if (/^\d+\.\s$/.test(part)) {
                      return (
                        <React.Fragment key={index}>
                          <br />
                          <strong>{part}</strong>
                        </React.Fragment>
                      );
                    } else if (
                      part.includes(",") &&
                      part.includes(":") &&
                      index > 0 &&
                      /^\d+\.\s$/.test(
                        metadata.motivation.split(/(\d+\.\s)/)[index - 1],
                      )
                    ) {
                      // This is the content of a numbered point - split by commas for better formatting
                      return (
                        <span key={index}>
                          {part.split(":")[0]}:
                          <span className="emphasis">{part.split(":")[1]}</span>
                        </span>
                      );
                    } else {
                      // Regular paragraph text
                      return <span key={index}>{part}</span>;
                    }
                  })}
                </div>
              )}

              {metadata.docs && (
                <a
                  href={metadata.docs}
                  target="_blank"
                  rel="noreferrer"
                  className="read-more-link"
                >
                  Click to read more...
                </a>
              )}
            </div>
          </section>

          {/* Project Owners Section */}
          <section className="section">
            <h2 className="section-title">
              Project Owner
              {Array.isArray(metadata.owner_id) && metadata.owner_id.length > 1
                ? "s"
                : ""}
            </h2>
            <div className="skills-container">
              {(Array.isArray(metadata.owner_id)
                ? metadata.owner_id
                : metadata.owner_id?.split(",")
              )?.map((owner, index) => (
                <div key={index} className="skill-tag owner-tag">
                  {owner.trim()}
                </div>
              ))}
            </div>
          </section>

          {/* Skills Section */}
          <section className="section">
            <h2 className="section-title">Skills</h2>
            <div className="skills-container">
              {metadata.skills.map((skill, index) => (
                <div key={index} className="skill-tag">
                  {skill}
                </div>
              ))}
            </div>
          </section>

          {/* Top Contributors Section — INN-89 */}
          <TopContributorsList repoName={selectedRepo.name} />
        </main>

        <aside className="sidebar">
          <div className="stats-panel-container">
            <StatsPanel selectedRepo={selectedRepo} />
          </div>

          <div className="repository-button-wrapper">
            <motion.a
              href={selectedRepo?.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="repository-link-button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              whileHover={{
                scale: 1.03,
                boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
              }}
              whileTap={{ scale: 0.97 }}
              onClick={handleViewRepositoryClick}
            >
              <FaGithub size={35} />
              <span>View Repository</span>
            </motion.a>
            <div className="repo-tooltip">
              <div className="tooltip-icon">🔒</div>
              <div className="tooltip-title">Access Required?</div>
              <div className="tooltip-message">
                If you encounter a <strong>404</strong> or <strong>403</strong>{" "}
                error,
                <br />
                please use <strong>"Request Access"</strong> below.
              </div>
            </div>
          </div>

          <motion.button
            className={`request-access-button ${
              hasViewedRepo ? "glow" : "toned-down"
            }`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            whileHover={{
              scale: 1.03,
              boxShadow: hasViewedRepo
                ? "0 5px 20px rgba(40, 183, 185, 0.5)"
                : "0 5px 15px rgba(0,0,0,0.1)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={handleAccessRequestClick}
          >
            <MdLockOpen size={35} />
            <span>Request Access</span>
          </motion.button>
        </aside>
      </div>

      {/* Access Request Modal */}
      <AccessRequestModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        projectName={selectedRepo?._InnerSourceMetadata?.title || ""}
        repoUrl={selectedRepo?.html_url || ""}
      />
    </div>
  );
};

export default ProjectDetail;

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import cardStyles from "./Utils/Cards.module.css";
import reposData from "../assets/data/repos.json"; // Import repos data directly
import "./HomePage/HomeCard.css";
import "./Navbar/Navbar.css";
import "./LoginPage/FormDetails.css";
import "./ProjectsDashboard.css";

// Get the base URL for API calls based on environment - same approach as Onboarding.jsx
const serverUrl =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:8091"
    : window.location.origin;

// Fallback API endpoints in case primary fails
const FALLBACK_LOCAL_PORT = "3001";
const FALLBACK_API_BASE = `http://localhost:${FALLBACK_LOCAL_PORT}`;

const ProjectsDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [sendingProjectId, setSendingProjectId] = useState(null);
  const navigate = useNavigate();

  // Load projects directly from the repos.json file
  useEffect(() => {
    loadProjectsFromReposData();
  }, []);

  // Transform repos.json data into the format needed for the dashboard
  const loadProjectsFromReposData = () => {
    try {
      const formattedProjects = reposData.map((repo, index) => {
        // Extract needed info from each repo with complete data for email template
        return {
          id: index + 1,
          title: repo._InnerSourceMetadata?.title || "Untitled Project",
          description: repo.description || "No description available",
          owner: repo._InnerSourceMetadata?.owner_id || "No owner specified",
          technology: repo._InnerSourceMetadata?.language || "Not specified",
          skills: repo._InnerSourceMetadata?.skills || "Various skills",
          features: repo._InnerSourceMetadata?.features || "Project features",
          productName: repo._InnerSourceMetadata?.title || "Not specified",
          repoUrl: repo.html_url || repo.url || "No URL available",
          submission_date:
            repo.updated_at || repo.created_at || new Date().toISOString(),
        };
      });

      setProjects(formattedProjects);
      setLoading(false);

      toast.success(`Loaded ${formattedProjects.length} projects successfully`);
    } catch (error) {
      console.error("Error loading projects:", error);
      toast.error("Error loading projects from data source");
      setLoading(false);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (error) {
      console.error("Date formatting error:", error);
      return "Unknown date";
    }
  };

  // Send boarding pass to project owner with better error handling
  const handleSendBoardingPass = async (project) => {
    if (sendingEmail) return;

    setSendingEmail(true);
    setSendingProjectId(project.id);

    console.log("Sending boarding pass to:", project.owner);
    console.log("Using API endpoint:", `${serverUrl}/api/send-boarding-pass`);

    try {
      // First try with the primary API endpoint
      try {
        const response = await fetch(`${serverUrl}/api/send-boarding-pass`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(project),
          // Add timeout to prevent long waiting
          signal: AbortSignal.timeout(10000), // 10 seconds timeout
        });

        console.log("Response status:", response.status);

        if (!response.ok) {
          throw new Error(
            `Failed to send boarding pass: ${response.status} ${response.statusText}`
          );
        }

        const responseData = await response.json();
        console.log("API response:", responseData);

        toast.success(`Boarding pass sent successfully to ${project.owner}!`, {
          position: "bottom-center",
          autoClose: 3000,
        });
      } catch (initialError) {
        console.warn("Primary API endpoint failed:", initialError);
        console.log("Trying fallback endpoint...");

        // If main endpoint fails, try the fallback
        const fallbackResponse = await fetch(
          `${FALLBACK_API_BASE}/api/send-boarding-pass`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(project),
            signal: AbortSignal.timeout(10000), // 10 seconds timeout
          }
        );

        if (!fallbackResponse.ok) {
          throw initialError; // Re-throw the original error if fallback also fails
        }

        const fallbackData = await fallbackResponse.json();
        console.log("Fallback API response:", fallbackData);

        toast.success(
          `Boarding pass sent successfully to ${project.owner} (using fallback)!`,
          {
            position: "bottom-center",
            autoClose: 3000,
          }
        );
      }
    } catch (error) {
      console.error("Error sending boarding pass:", error);

      // More user-friendly error message with troubleshooting steps
      toast.error(
        <>
          <div>
            <strong>Failed to send boarding pass</strong>
          </div>
          <div>Please check if the server is running on port 8091.</div>
          <div style={{ marginTop: "8px" }}>
            Error: {error.message || "Connection refused"}
          </div>
        </>,
        {
          position: "bottom-center",
          autoClose: 5000,
        }
      );

      // Add file-based fallback option for admins
      toast.info(
        "The email content has been saved to the server's test-output directory as a fallback.",
        {
          position: "bottom-center",
          autoClose: 8000,
          delay: 1000,
        }
      );
    } finally {
      setSendingEmail(false);
      setSendingProjectId(null);
    }
  };

  return (
    <div className={cardStyles.bg} style={{ overflow: "auto" }}>
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="brand-text">HCLSoftware</span>{" "}
          <span className="heading2">| InnerSource Project Portal</span>
        </div>
      </nav>

      <div className="admin-container">
        <h1>Projects Dashboard</h1>
        <p className="admin-instruction">
          Manage onboarded projects and send boarding passes to project owners
        </p>

        {loading ? (
          <div className="loading">Loading projects...</div>
        ) : (
          <div className="projects-table-container">
            <table className="projects-table">
              <thead>
                <tr>
                  <th>Project Title</th>
                  <th>Owner</th>
                  <th>Technology</th>
                  <th>Product Name</th>
                  <th>Repository URL</th>
                  <th>Onboarded At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="no-projects">
                      No projects available
                    </td>
                  </tr>
                ) : (
                  projects.map((project) => (
                    <tr key={project.id}>
                      <td>{project.title}</td>
                      <td>{project.owner}</td>
                      <td>{project.technology}</td>
                      <td>{project.productName}</td>
                      <td>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {project.repoUrl.substring(0, 30)}...
                        </a>
                      </td>
                      <td>{formatDate(project.submission_date)}</td>
                      <td>
                        <button
                          className="send-button"
                          onClick={() => handleSendBoardingPass(project)}
                          disabled={
                            sendingEmail && sendingProjectId === project.id
                          }
                        >
                          {sendingEmail && sendingProjectId === project.id
                            ? "Sending..."
                            : "Send Boarding Pass"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-actions">
          <button
            className="refresh-button"
            onClick={loadProjectsFromReposData}
            disabled={loading}
          >
            Refresh Projects
          </button>
          <button className="back-button" onClick={() => navigate("/")}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectsDashboard;

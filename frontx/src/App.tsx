import {
  BrowserRouter as Router,
  Routes,
  Route,
  useParams,
} from "react-router-dom";
import { useState, useEffect } from "react";
import HomePage from "./pages/HomePage";
import ProjectPage from "./pages/ProjectPage";
import projectService from "./services/projectService";
import "./App.css";
import type { Project } from "./types/Project";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/projects/:projectName"
          element={<ProjectPageContainer />}
        />
      </Routes>
    </Router>
  );
}

// Container component for ProjectPage that handles data fetching
const ProjectPageContainer = () => {
  const { projectName } = useParams<{ projectName: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      if (!projectName) {
        setError("Project name not provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // Remove any colon prefix if present (to handle legacy URLs like :projectName)
        const cleanProjectName = projectName.startsWith(":")
          ? projectName.substring(1)
          : projectName;

        const foundProject = await projectService.getProjectByName(
          cleanProjectName
        );

        if (foundProject) {
          setProject(foundProject);
        } else {
          setError("Project not found");
        }

        setLoading(false);
      } catch (err) {
        console.error("Error fetching project:", err);
        setError("Failed to load project details");
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectName]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-teal-500"></div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl text-gray-800 mb-4">Project Not Found</h2>
          <p className="text-gray-600 mb-6">
            {error ||
              "The project you're looking for doesn't exist or has been removed."}
          </p>
          <a
            href="/"
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
          >
            Return to Homepage
          </a>
        </div>
      </div>
    );
  }

  return <ProjectPage project={project} />;
};

export default App;

import { useNavigate } from "react-router-dom";
import {
  FaStar,
  FaCodeBranch,
  FaUser,
  FaUsers,
  FaExclamationCircle,
  FaCode,
  FaBook,
  FaGithub,
  FaArrowLeft,
  FaLock,
  FaCog,
} from "react-icons/fa";
import type { Project } from "../types/Project";

interface ProjectPageProps {
  project: Project;
}

const ProjectPage: React.FC<ProjectPageProps> = ({ project }) => {
  const navigate = useNavigate();

  // Extract project details with fallbacks
  const projectTitle = project._InnerSourceMetadata?.title || project.name;
  const projectDescription =
    project.description ||
    project._InnerSourceMetadata?.motivation ||
    "No description available";
  const projectLogo =
    project._InnerSourceMetadata?.project_logo ||
    `/assets/images/${project.name}.jpg`;

  // Mock data for language percentages (if real data not available)
  const languageData = [
    {
      name: project.language || "Unknown",
      percentage: 70,
      color: "bg-blue-500",
    },
    { name: "JavaScript", percentage: 20, color: "bg-yellow-500" },
    { name: "HTML/CSS", percentage: 10, color: "bg-green-500" },
  ];

  // Mock data for contributors (use actual data if available)
  const contributors =
    project._InnerSourceMetadata?.contributions?.map((contrib) => ({
      name: contrib,
      avatar: `/assets/images/contributorimg.png`,
    })) || [];

  // Ensure we always include the project owner
  if (!contributors.some((c) => c.name === project.owner.login)) {
    contributors.unshift({
      name: project.owner.login,
      avatar: project.owner.avatar_url,
    });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <nav className="bg-black text-white sticky top-0 z-10 shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <h1 className="text-lg font-bold">
              HCLSoftware{" "}
              <span className="text-teal-400">| InnerSource Portal</span>
            </h1>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <button className="bg-gray-800 px-3 py-1 rounded-md hover:bg-gray-700 transition-colors">
              Dashboard
            </button>
            <button className="bg-gray-800 px-3 py-1 rounded-md hover:bg-gray-700 transition-colors">
              Projects
            </button>
            <button className="bg-gray-800 px-3 py-1 rounded-md hover:bg-gray-700 transition-colors">
              Help
            </button>
          </div>

          <button className="md:hidden text-white focus:outline-none">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              ></path>
            </svg>
          </button>
        </div>
      </nav>

      {/* Back Button */}
      <div className="container mx-auto px-4 py-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <FaArrowLeft className="mr-2" /> Back to Projects
        </button>
      </div>

      {/* Project Header Section */}
      <header className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Project Logo */}
            <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center border">
              <img
                src={projectLogo}
                alt={projectTitle}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to a default image on error
                  (e.target as HTMLImageElement).src =
                    "/assets/images/GitHubCopilot-Extension.jpg";
                }}
              />
            </div>

            {/* Project Info */}
            <div className="flex-grow">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-800">
                  {projectTitle}
                </h1>
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                  {project.language ||
                    project._InnerSourceMetadata?.language ||
                    "N/A"}
                </span>
              </div>

              <p className="text-gray-500 mt-1">
                {project.full_name} • Updated{" "}
                {new Date(project.updated_at).toLocaleDateString()}
              </p>

              <p className="mt-4 text-gray-700">{projectDescription}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {project._InnerSourceMetadata?.skills?.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-md"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="container mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Statistics Section */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <FaCog className="mr-2 text-gray-500" /> Project Statistics
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FaStar className="mr-3 text-yellow-500" />
                <span className="text-gray-700">Stars</span>
              </div>
              <span className="font-semibold">
                {project.stargazers_count.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FaCodeBranch className="mr-3 text-green-500" />
                <span className="text-gray-700">Forks</span>
              </div>
              <span className="font-semibold">
                {project.forks_count.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FaCode className="mr-3 text-blue-500" />
                <span className="text-gray-700">Commits</span>
              </div>
              <span className="font-semibold">
                {(project.commit_count || 0).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FaUsers className="mr-3 text-purple-500" />
                <span className="text-gray-700">Subscribers</span>
              </div>
              <span className="font-semibold">
                {project.subscribers_count.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FaExclamationCircle className="mr-3 text-red-500" />
                <span className="text-gray-700">Open Issues</span>
              </div>
              <span className="font-semibold">
                {project.open_issues_count.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t">
            <a
              href={project.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-gray-800 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors"
            >
              <FaGithub /> View on GitHub
            </a>
          </div>
        </div>

        {/* Contributors Section */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <FaUsers className="mr-2 text-gray-500" /> Contributors
          </h2>

          <div className="space-y-4">
            {contributors.length > 0 ? (
              contributors.map((contributor, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                      src={contributor.avatar}
                      alt={contributor.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/assets/images/contributorimg.png";
                      }}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">
                      {contributor.name}
                    </p>
                    {index === 0 && (
                      <p className="text-xs text-gray-500">Project Owner</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">
                No contributor information available
              </p>
            )}
          </div>

          <div className="mt-6 pt-4 border-t">
            <button className="flex items-center justify-center gap-2 w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded-lg transition-colors">
              <FaUser /> Become a Contributor
            </button>
          </div>
        </div>

        {/* Language Usage Section */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <FaCode className="mr-2 text-gray-500" /> Language Usage
          </h2>

          <div className="space-y-4">
            <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
              {languageData.map((lang, index) => (
                <div
                  key={index}
                  className={`h-full ${lang.color} float-left`}
                  style={{ width: `${lang.percentage}%` }}
                  title={`${lang.name}: ${lang.percentage}%`}
                />
              ))}
            </div>

            <div className="space-y-2 mt-4">
              {languageData.map((lang, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div
                      className={`w-3 h-3 ${lang.color} rounded-full mr-2`}
                    />
                    <span className="text-gray-700">{lang.name}</span>
                  </div>
                  <span className="text-gray-500">{lang.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="font-medium text-gray-800 mb-2">Documentation</h3>
            {project._InnerSourceMetadata?.docs ? (
              <a
                href={project._InnerSourceMetadata.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-blue-600 hover:text-blue-800"
              >
                <FaBook className="mr-2" /> View Documentation
              </a>
            ) : (
              <p className="text-gray-500">No documentation available</p>
            )}
          </div>
        </div>
      </div>

      {/* Action Section */}
      <div className="container mx-auto px-4 py-10 flex justify-center">
        <button className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-8 py-3 rounded-full flex items-center gap-2 transform hover:scale-105 transition-all shadow-md">
          <FaLock /> Request Access to {projectTitle}
        </button>
      </div>
    </div>
  );
};

export default ProjectPage;

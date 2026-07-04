import { useState } from "react";
import {
  FaStar,
  FaCodeBranch,
  FaUsers,
  FaLock,
  FaCompass,
} from "react-icons/fa";
import { MdOutlineErrorOutline } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import type { Project } from "../types/Project";

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const [imageError, setImageError] = useState(false);
  const navigate = useNavigate();

  const projectTitle = project._InnerSourceMetadata?.title || project.name;

  const getImagePath = (): string => {
    if (imageError) {
      return "/assets/images/GitHubCopilot-Extension.jpg";
    }
    return `/assets/images/${project.name}.jpg`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 flex flex-col justify-between hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-5">
          {/* Logo wrapper */}
          <div className="w-35 h-35 flex items-center justify-center rounded-full overflow-hidden border bg-white shadow-sm">
            <img
              className="size-30 shrink-0 w-30 h-30 object-contain max-w-full max-h-full group-hover:rotate-2 transition-transform"
              src={getImagePath()}
              alt={projectTitle}
              onError={() => setImageError(true)}
            />
          </div>

          <div>
            <h3 className="font-bold text-gray-800 text-lg">{projectTitle}</h3>
            <p className="text-xs text-gray-500">
              Last update at{" "}
              {new Date(project.updated_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        {/* Tech badge */}
        <span className="bg-gray-100 px-2 py-1 rounded-md text-xs font-medium text-gray-700 transform transition hover:scale-105 hover:bg-gray-200">
          {project.language || project._InnerSourceMetadata?.language || "N/A"}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 mb-4 line-clamp-3 group-hover:text-gray-800 transition-colors">
        {project._InnerSourceMetadata?.motivation ||
          project.description ||
          "No description available"}
      </p>

      {/* Stats row */}
      <div className="flex justify-between text-sm mb-1">
        <div className="flex items-center gap-1 text-black bg-gray-50 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors">
          <FaStar className="text-yellow-500" /> {project.stargazers_count}
        </div>
        <div className="flex items-center gap-1 text-black bg-gray-50 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors">
          <FaUsers className="text-blue-500" /> {project.subscribers_count || 0}
        </div>
        <div className="flex items-center gap-1 text-black bg-gray-50 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors">
          <FaCodeBranch className="text-green-500" /> {project.forks_count || 0}
        </div>
        <div className="flex items-center gap-1 text-black   bg-gray-50 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors">
          <MdOutlineErrorOutline className="text-gray-500" />{" "}
          {project.open_issues_count || 0}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center border-t pt-5">
        <button
          onClick={() => navigate(`/projects/:${project.name}`)}
          className="flex items-center gap-2 text-teal-700 font-medium text-sm hover:text-teal-900 transition-colors hover:scale-105 transform"
        >
          <FaCompass /> Explore
        </button>
        <button className="flex items-center gap-2 text-teal-700 font-medium text-sm hover:text-teal-900 transition-colors hover:scale-105 transform">
          <FaLock /> Request Access
        </button>
      </div>
    </div>
  );
};

export default ProjectCard;

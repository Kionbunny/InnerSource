import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";
import useProjects from "../hooks/useProjects";

const HomePage = () => {
  // Use our custom hook for projects data
  const { loading, error, filterProjects, getTechStacks } = useProjects();

  // UI State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTechStack, setSelectedTechStack] = useState("All");
  const [sortBy, setSortBy] = useState<"latest" | "stars" | "name">("latest");
  const projectsPerPage = 8;

  // URL parameters for pagination
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1", 10);
  const [currentPage, setCurrentPage] = useState(initialPage);

  // Get filtered and sorted projects using our hook
  const filteredProjects = filterProjects(
    searchTerm,
    selectedTechStack,
    sortBy
  );

  // Get tech stacks for the filter dropdown
  const techStacks = getTechStacks();

  // Calculate pagination values
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const startIndex = (currentPage - 1) * projectsPerPage;
  const currentProjects = filteredProjects.slice(
    startIndex,
    startIndex + projectsPerPage
  );

  // Reset to page 1 on filters change
  useEffect(() => {
    setCurrentPage(1);
    setSearchParams({ page: "1" });
  }, [searchTerm, selectedTechStack, sortBy, setSearchParams]);

  // Sync currentPage to URL
  useEffect(() => {
    setSearchParams({ page: String(currentPage) });
  }, [currentPage, setSearchParams]);

  // Loading state UI
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 animate-pulse">
            Loading incredible projects...
          </p>
        </div>
      </div>
    );
  }

  // Error state UI
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-500">
          <p className="text-xl">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-black text-white flex items-center justify-between px-6 py-3 shadow-md sticky top-0 z-10 animate-fadeIn">
        <h1 className="text-lg font-bold">
          HCLSoftware{" "}
          <span className="text-teal-400 hover:text-teal-300 transition-colors cursor-pointer">
            | InnerSource Project Portal
          </span>
        </h1>

        <div className="flex items-center gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search for Projects"
              className="px-3 py-1 rounded-md text-black focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            )}
          </div>
          <button className="bg-gray-800 px-3 py-1 rounded-md hover:bg-gray-700 transition-colors hover:shadow-md">
            Add New Project
          </button>
          <button className="bg-gray-800 px-3 py-1 rounded-md hover:bg-gray-700 transition-colors hover:shadow-md">
            Help
          </button>
          <button className="bg-gray-800 px-3 py-1 rounded-md hover:bg-gray-700 transition-colors hover:shadow-md">
            Logout
          </button>
        </div>
      </header>

      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-14 text-center shadow-lg relative overflow-hidden animate-fadeIn">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative z-10 max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold mb-4 animate-fadeInUp">
            Welcome to the InnerSource Project Portal
          </h2>
          <p className="text-xl opacity-90 animate-fadeInUp animation-delay-200">
            Discover, collaborate, and innovate with HCLSoftware's inner source
            projects
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="container mx-auto px-10 py-8 flex flex-col md:flex-row justify-between items-center gap-4 animate-fadeInUp animation-delay-300">
        <p className="text-gray-700 font-medium flex items-center">
          <span className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full font-semibold">
            Projects: {filteredProjects.length}
          </span>
        </p>
        <div className="flex gap-3">
          <select
            className="p-2 rounded-md border text-black border-gray-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
            value={selectedTechStack}
            onChange={(e) => setSelectedTechStack(e.target.value)}
          >
            <option value="All">Tech Stack: All</option>
            {techStacks
              .filter((stack) => stack !== "All")
              .map((stack) => (
                <option key={stack} value={stack}>
                  {stack}
                </option>
              ))}
          </select>
          <select
            className="p-2 rounded-md border text-black border-gray-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "latest" | "stars" | "name")
            }
          >
            <option value="latest">Sort By: Latest</option>
            <option value="stars">Sort By: Stars</option>
            <option value="name">Sort By: Name</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="container mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 animate-fadeInUp animation-delay-400">
        {currentProjects.length > 0 ? (
          currentProjects.map((project, index) => (
            <div
              key={project.name}
              className={`animate-fadeInUp`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <ProjectCard project={project} />
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 animate-fadeIn">
              No projects found matching your criteria.
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredProjects.length > 0 && (
        <div className="flex justify-center items-center gap-4 py-10 animate-fadeInUp animation-delay-500">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className={`px-6 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 ${
              currentPage === 1
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-teal-600 text-white hover:bg-teal-700 hover:shadow-md"
            }`}
          >
            <span>←</span> Previous
          </button>
          <span className="text-gray-700 bg-white px-4 py-2 rounded-lg shadow-sm border">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
            className={`px-6 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 ${
              currentPage === totalPages || totalPages === 0
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-teal-600 text-white hover:bg-teal-700 hover:shadow-md"
            }`}
          >
            Next <span>→</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default HomePage;

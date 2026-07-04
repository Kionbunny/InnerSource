import { useState, useEffect } from "react";
import type { Project } from "../types/Project";
import projectService from "../services/projectService";

/**
 * Custom hook for fetching and managing projects data
 * This hook centralizes the data fetching logic and state management
 */
export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const data = await projectService.getProjects();
        setProjects(data);
        setLoading(false);
      } catch (err) {
        console.error("Error in useProjects hook:", err);
        setError("Failed to load projects. Please try again.");
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  /**
   * Function to filter projects based on search term and tech stack
   */
  const filterProjects = (
    searchTerm: string = "",
    techStack: string = "All",
    sortOption: "latest" | "stars" | "name" = "latest"
  ) => {
    const filtered = projects.filter((project) => {
      const searchMatch = searchTerm
        ? project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (project.description &&
            project.description
              .toLowerCase()
              .includes(searchTerm.toLowerCase()))
        : true;

      const techStackMatch =
        techStack === "All"
          ? true
          : project.language === techStack ||
            project._InnerSourceMetadata?.language === techStack;

      return searchMatch && techStackMatch;
    });

    // Sort the filtered projects
    return filtered.sort((a, b) => {
      switch (sortOption) {
        case "stars":
          return b.stargazers_count - a.stargazers_count;
        case "name":
          return a.name.localeCompare(b.name);
        case "latest":
        default:
          return (
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
          );
      }
    });
  };

  /**
   * Get all unique tech stacks/languages from projects
   */
  const getTechStacks = (): string[] => {
    return [
      "All",
      ...Array.from(
        new Set(
          projects
            .map((p) => p.language || p._InnerSourceMetadata?.language)
            .filter(Boolean)
        )
      ),
    ] as string[];
  };

  return {
    projects,
    loading,
    error,
    filterProjects,
    getTechStacks,
  };
};

export default useProjects;

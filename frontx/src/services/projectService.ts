import type { Project } from "../types/Project";

/**
 * Service for fetching project data
 * This layer abstracts the data source and can be updated to use a backend API
 * without changing the UI components
 */
export const projectService = {
  /**
   * Fetches all projects
   * @returns Promise resolving to an array of Project objects
   */
  getProjects: async (): Promise<Project[]> => {
    try {
      // Currently fetching from local JSON file
      // This can be replaced with an API call in the future
      const response = await fetch("/assets/data/repos.json");

      if (!response.ok) {
        throw new Error(
          `Failed to fetch projects: ${response.status} ${response.statusText}`
        );
      }

      const data: Project[] = await response.json();
      return data;
    } catch (error) {
      console.error("Error in projectService.getProjects:", error);
      throw error; // Re-throw to allow components to handle errors
    }
  },

  /**
   * Gets a single project by name
   * @param name - The project name to search for
   * @returns Promise resolving to a Project object or undefined if not found
   */
  getProjectByName: async (name: string): Promise<Project | undefined> => {
    try {
      const projects = await projectService.getProjects();
      return projects.find(
        (p) => p.name === name || p._InnerSourceMetadata?.title === name
      );
    } catch (error) {
      console.error(
        `Error in projectService.getProjectByName for "${name}":`,
        error
      );
      throw error;
    }
  },

  /**
   * Gets projects filtered by language
   * @param language - The language to filter by
   * @returns Promise resolving to filtered Project array
   */
  getProjectsByLanguage: async (language: string): Promise<Project[]> => {
    try {
      const projects = await projectService.getProjects();
      return projects.filter(
        (p) =>
          p.language === language ||
          p._InnerSourceMetadata?.language === language
      );
    } catch (error) {
      console.error(
        `Error in projectService.getProjectsByLanguage for "${language}":`,
        error
      );
      throw error;
    }
  },
};

export default projectService;

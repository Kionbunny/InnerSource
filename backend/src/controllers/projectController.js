const ProjectModel = require("../models/ProjectModel");
const ProjectOwnerModel = require("../models/ProjectOwnerModel");
const ContributorModel = require("../models/ContributorModel");
const {
  sendSuccess,
  sendError,
  getPaginationMeta,
} = require("../utils/helpers");
const logger = require("../utils/logger");

/**
 * Create a new project
 */
exports.createProject = async (req, res, next) => {
  try {
    const {
      title,
      about,
      repoUrl,
      docUrl,
      projectLogoUrl,
      defaultBranch,
      techStack,
      sourceHost,
      ownerUserIds,
    } = req.body;

    // Create project
    const projectData = {
      title,
      about,
      repoUrl,
      docUrl,
      projectLogoUrl,
      defaultBranch,
      techStack,
      sourceHost: sourceHost || "Git",
    };

    const project = await ProjectModel.create(projectData);

    // Add owners
    if (ownerUserIds && Array.isArray(ownerUserIds)) {
      for (const ownerId of ownerUserIds) {
        await ProjectOwnerModel.create(project.project_id, ownerId);
      }
    }

    logger.info(`Project created: ${project.project_id}`);

    return sendSuccess(res, 201, "Project created successfully", project);
  } catch (error) {
    next(error);
  }
};

/**
 * Get project by ID with full details
 */
exports.getProjectById = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await ProjectModel.getStats(projectId);

    if (!project) {
      return sendError(res, 404, "Project not found");
    }

    // Get owners
    const owners = await ProjectOwnerModel.getByProject(projectId);

    // Get contributors
    const contributors = await ContributorModel.getByProject(projectId, true);

    return sendSuccess(res, 200, "Project retrieved", {
      ...project,
      owners,
      contributors,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List projects with pagination and filters
 */
exports.listProjects = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      sourceHost,
      techStack,
      sortBy,
      sortOrder,
    } = req.query;

    const filters = {
      search,
      sourceHost,
      techStack,
      sortBy,
      sortOrder,
    };

    const result = await ProjectModel.list(
      parseInt(page),
      parseInt(limit),
      filters
    );

    const meta = getPaginationMeta(result.total, page, limit);

    return sendSuccess(res, 200, "Projects retrieved", result.data, meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Search projects (full-text search)
 */
exports.searchProjects = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    if (!q) {
      return sendError(res, 400, "Search query is required");
    }

    const projects = await ProjectModel.search(
      q,
      parseInt(page),
      parseInt(limit)
    );

    return sendSuccess(res, 200, "Search results", projects);
  } catch (error) {
    next(error);
  }
};

/**
 * Update project
 */
exports.updateProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated directly
    delete updateData.project_id;
    delete updateData.created_at;

    const updatedProject = await ProjectModel.update(projectId, updateData);

    if (!updatedProject) {
      return sendError(res, 404, "Project not found");
    }

    logger.info(`Project updated: ${projectId}`);

    return sendSuccess(
      res,
      200,
      "Project updated successfully",
      updatedProject
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete project
 */
exports.deleteProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const deleted = await ProjectModel.delete(projectId);

    if (!deleted) {
      return sendError(res, 404, "Project not found");
    }

    logger.info(`Project deleted: ${projectId}`);

    return sendSuccess(res, 200, "Project deleted successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get trending projects
 */
exports.getTrendingProjects = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const projects = await ProjectModel.getTrending(parseInt(limit));

    return sendSuccess(res, 200, "Trending projects retrieved", projects);
  } catch (error) {
    next(error);
  }
};

/**
 * Get project owners
 */
exports.getProjectOwners = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const owners = await ProjectOwnerModel.getByProject(projectId);

    return sendSuccess(res, 200, "Project owners retrieved", owners);
  } catch (error) {
    next(error);
  }
};

/**
 * Add project owner
 */
exports.addProjectOwner = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.body;

    // Check if already owner
    const isOwner = await ProjectOwnerModel.isOwner(projectId, userId);

    if (isOwner) {
      return sendError(res, 409, "User is already an owner of this project");
    }

    const owner = await ProjectOwnerModel.create(projectId, userId);

    logger.info(`Owner added to project: ${projectId}, User: ${userId}`);

    return sendSuccess(res, 201, "Owner added successfully", owner);
  } catch (error) {
    next(error);
  }
};

/**
 * Remove project owner
 */
exports.removeProjectOwner = async (req, res, next) => {
  try {
    const { projectId, userId } = req.params;

    const removed = await ProjectOwnerModel.deleteByProjectAndUser(
      projectId,
      userId
    );

    if (!removed) {
      return sendError(res, 404, "Owner not found");
    }

    logger.info(`Owner removed from project: ${projectId}, User: ${userId}`);

    return sendSuccess(res, 200, "Owner removed successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get project contributors
 */
exports.getProjectContributors = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { activeOnly = "true" } = req.query;

    const contributors = await ContributorModel.getByProject(
      projectId,
      activeOnly === "true"
    );

    return sendSuccess(
      res,
      200,
      "Project contributors retrieved",
      contributors
    );
  } catch (error) {
    next(error);
  }
};

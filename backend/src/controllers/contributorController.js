const ContributorModel = require("../models/ContributorModel");
const { AppError } = require("../middlewares/errorHandler");
const logger = require("../utils/logger");

/**
 * Update contributor commit count by project_id and git_username
 */
exports.updateCommitCount = async (req, res, next) => {
  try {
    const { project_id, git_username, commit_count } = req.body;

    // Validation
    if (!project_id || !git_username || commit_count === undefined) {
      throw new AppError(
        "Missing required fields: project_id, git_username, and commit_count are required",
        400
      );
    }

    // Validate data types
    if (typeof project_id !== "number" || project_id <= 0) {
      throw new AppError("project_id must be a positive number", 400);
    }

    if (typeof git_username !== "string" || git_username.trim() === "") {
      throw new AppError("git_username must be a non-empty string", 400);
    }

    if (typeof commit_count !== "number" || commit_count < 0) {
      throw new AppError("commit_count must be a non-negative number", 400);
    }

    // Update contributor commit count
    const result = await ContributorModel.updateCommitCountByUsername(
      project_id,
      git_username.trim(),
      commit_count
    );

    logger.info(
      `Updated commit count for ${git_username} in project ${project_id}: ${commit_count} commits`
    );

    res.status(200).json({
      success: true,
      message: "Contributor commit count updated successfully",
      data: result,
    });
  } catch (error) {
    if (error.message.includes("not found")) {
      next(new AppError(error.message, 404));
    } else {
      next(error);
    }
  }
};

/**
 * Bulk update contributor commit counts
 */
exports.bulkUpdateCommitCounts = async (req, res, next) => {
  try {
    const { updates } = req.body;

    // Validation
    if (!updates || !Array.isArray(updates) || updates.length === 0) {
      throw new AppError(
        "Missing or invalid 'updates' field: must be a non-empty array",
        400
      );
    }

    // Validate each update entry
    for (let i = 0; i < updates.length; i++) {
      const update = updates[i];

      if (
        !update.project_id ||
        !update.git_username ||
        update.commit_count === undefined
      ) {
        throw new AppError(
          `Invalid entry at index ${i}: project_id, git_username, and commit_count are required`,
          400
        );
      }

      if (typeof update.project_id !== "number" || update.project_id <= 0) {
        throw new AppError(
          `Invalid entry at index ${i}: project_id must be a positive number`,
          400
        );
      }

      if (
        typeof update.git_username !== "string" ||
        update.git_username.trim() === ""
      ) {
        throw new AppError(
          `Invalid entry at index ${i}: git_username must be a non-empty string`,
          400
        );
      }

      if (typeof update.commit_count !== "number" || update.commit_count < 0) {
        throw new AppError(
          `Invalid entry at index ${i}: commit_count must be a non-negative number`,
          400
        );
      }
    }

    // Perform bulk update
    const results = await ContributorModel.bulkUpdateCommitCounts(updates);

    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.filter((r) => !r.success).length;

    logger.info(
      `Bulk update completed: ${successCount} successful, ${failureCount} failed`
    );

    res.status(200).json({
      success: true,
      message: `Bulk update completed: ${successCount} successful, ${failureCount} failed`,
      data: {
        total: results.length,
        successful: successCount,
        failed: failureCount,
        results: results,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get contributors for a project
 */
exports.getProjectContributors = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { activeOnly = "true" } = req.query;

    if (!projectId || isNaN(projectId)) {
      throw new AppError("Invalid project ID", 400);
    }

    const contributors = await ContributorModel.getByProject(
      parseInt(projectId),
      activeOnly === "true" || activeOnly === true
    );

    res.status(200).json({
      success: true,
      message: "Contributors retrieved successfully",
      data: contributors,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single contributor by ID
 */
exports.getContributorById = async (req, res, next) => {
  try {
    const { contributorId } = req.params;

    if (!contributorId || isNaN(contributorId)) {
      throw new AppError("Invalid contributor ID", 400);
    }

    const contributor = await ContributorModel.getById(parseInt(contributorId));

    if (!contributor) {
      throw new AppError("Contributor not found", 404);
    }

    res.status(200).json({
      success: true,
      message: "Contributor retrieved successfully",
      data: contributor,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add contributor to project
 */
exports.addContributor = async (req, res, next) => {
  try {
    const { projectId, userId, contributionRole = "Contributor" } = req.body;

    if (!projectId || !userId) {
      throw new AppError("projectId and userId are required", 400);
    }

    // Check if contributor already exists
    const existingContributorId = await ContributorModel.exists(
      parseInt(projectId),
      parseInt(userId)
    );

    if (existingContributorId) {
      throw new AppError("User is already a contributor to this project", 409);
    }

    const contributorData = {
      projectId: parseInt(projectId),
      userId: parseInt(userId),
      contributionRole,
      commitCount: 0,
    };

    const contributor = await ContributorModel.create(contributorData);

    logger.info(`Added contributor: user ${userId} to project ${projectId}`);

    res.status(201).json({
      success: true,
      message: "Contributor added successfully",
      data: contributor,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle contributor active status
 */
exports.toggleContributorStatus = async (req, res, next) => {
  try {
    const { contributorId } = req.params;
    const { active_status } = req.body;

    if (!contributorId || isNaN(contributorId)) {
      throw new AppError("Invalid contributor ID", 400);
    }

    if (active_status === undefined || typeof active_status !== "boolean") {
      throw new AppError("active_status must be a boolean", 400);
    }

    const result = await ContributorModel.toggleStatus(
      parseInt(contributorId),
      active_status
    );

    if (!result) {
      throw new AppError("Contributor not found", 404);
    }

    logger.info(
      `Toggled contributor ${contributorId} status to ${active_status}`
    );

    res.status(200).json({
      success: true,
      message: "Contributor status updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove contributor from project
 */
exports.removeContributor = async (req, res, next) => {
  try {
    const { contributorId } = req.params;

    if (!contributorId || isNaN(contributorId)) {
      throw new AppError("Invalid contributor ID", 400);
    }

    const success = await ContributorModel.delete(parseInt(contributorId));

    if (!success) {
      throw new AppError("Contributor not found", 404);
    }

    logger.info(`Removed contributor ${contributorId}`);

    res.status(200).json({
      success: true,
      message: "Contributor removed successfully",
    });
  } catch (error) {
    next(error);
  }
};

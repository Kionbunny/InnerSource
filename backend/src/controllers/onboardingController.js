const OnboardingRequestModel = require("../models/OnboardingRequestModel");
const ProjectModel = require("../models/ProjectModel");
const ProjectOwnerModel = require("../models/ProjectOwnerModel");
const UserModel = require("../models/UserModel");
const {
  sendSuccess,
  sendError,
  getPaginationMeta,
} = require("../utils/helpers");
const logger = require("../utils/logger");

/**
 * Create onboarding request
 */
exports.createOnboardingRequest = async (req, res, next) => {
  try {
    const {
      projectTitle,
      projectSourceHost,
      projectRepoUrl,
      projectDefaultBranch,
      about,
      projectLogoUrl,
      techStack,
      docUrl,
      ownerGitIds,
      projectTags,
    } = req.body;

    const requestedByUserId = req.user.userId;

    // Basic URL validation
    if (projectRepoUrl) {
      try {
        new URL(projectRepoUrl);
      } catch (error) {
        return sendError(res, 400, "Invalid repository URL format");
      }
    }

    const requestData = {
      requestedByUserId,
      projectTitle,
      projectSourceHost,
      projectRepoUrl,
      projectDefaultBranch,
      about,
      projectLogoUrl,
      techStack,
      docUrl,
      ownerGitIds,
      projectTags,
    };

    const request = await OnboardingRequestModel.create(requestData);

    logger.info(`Onboarding request created: ${request.onboard_request_id}`);

    return sendSuccess(
      res,
      201,
      "Onboarding request submitted successfully",
      request
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get onboarding request by ID
 */
exports.getOnboardingRequestById = async (req, res, next) => {
  try {
    const { requestId } = req.params;

    const request = await OnboardingRequestModel.findById(requestId);

    if (!request) {
      return sendError(res, 404, "Onboarding request not found");
    }

    return sendSuccess(res, 200, "Onboarding request retrieved", request);
  } catch (error) {
    next(error);
  }
};

/**
 * List onboarding requests
 */
exports.listOnboardingRequests = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      requestedByUserId,
      search,
    } = req.query;

    const filters = {};
    if (status) filters.status = status;
    if (requestedByUserId) filters.requestedByUserId = requestedByUserId;
    if (search) filters.search = search;

    const result = await OnboardingRequestModel.list(
      parseInt(page),
      parseInt(limit),
      filters
    );

    const meta = getPaginationMeta(result.total, page, limit);

    return sendSuccess(
      res,
      200,
      "Onboarding requests retrieved",
      result.data,
      meta
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's onboarding requests
 */
exports.getUserOnboardingRequests = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20, status } = req.query;

    const filters = { requestedByUserId: userId };
    if (status) filters.status = status;

    const result = await OnboardingRequestModel.list(
      parseInt(page),
      parseInt(limit),
      filters
    );

    const meta = getPaginationMeta(result.total, page, limit);

    return sendSuccess(
      res,
      200,
      "Your onboarding requests retrieved",
      result.data,
      meta
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Approve onboarding request (admin only)
 */
exports.approveOnboardingRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const { adminRemarks } = req.body;
    const reviewedByAdminId = req.user.userId;

    const request = await OnboardingRequestModel.findById(requestId);

    if (!request) {
      return sendError(res, 404, "Onboarding request not found");
    }

    if (request.status !== "pending") {
      return sendError(res, 400, "Request has already been processed");
    }

    // Create the project
    const projectData = {
      title: request.project_title,
      about: request.about,
      repoUrl: request.project_repo_url,
      docUrl: request.doc_url,
      projectLogoUrl: request.project_logo_url,
      defaultBranch: request.project_default_branch,
      techStack: request.tech_stack,
      sourceHost: request.project_source_host,
    };

    const project = await ProjectModel.create(projectData);

    // Add requester as owner
    await ProjectOwnerModel.create(
      project.project_id,
      request.requested_by_user_id
    );

    // Add additional owners from owner_git_ids
    if (request.owner_git_ids) {
      const gitIds = request.owner_git_ids.split(",").map((id) => id.trim());

      for (const gitId of gitIds) {
        const user = await UserModel.findByGitUsername(gitId);
        if (user) {
          await ProjectOwnerModel.create(project.project_id, user.user_id);
        }
      }
    }

    // Update onboarding request
    const updatedRequest = await OnboardingRequestModel.review(
      requestId,
      reviewedByAdminId,
      "approved",
      adminRemarks
    );

    logger.info(
      `Onboarding request approved: ${requestId}, Project created: ${project.project_id}`
    );

    return sendSuccess(
      res,
      200,
      "Onboarding request approved and project created",
      {
        request: updatedRequest,
        project,
      }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Reject onboarding request (admin only)
 */
exports.rejectOnboardingRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const { adminRemarks } = req.body;
    const reviewedByAdminId = req.user.userId;

    const request = await OnboardingRequestModel.findById(requestId);

    if (!request) {
      return sendError(res, 404, "Onboarding request not found");
    }

    if (request.status !== "pending") {
      return sendError(res, 400, "Request has already been processed");
    }

    const updatedRequest = await OnboardingRequestModel.review(
      requestId,
      reviewedByAdminId,
      "rejected",
      adminRemarks
    );

    logger.info(`Onboarding request rejected: ${requestId}`);

    return sendSuccess(res, 200, "Onboarding request rejected", updatedRequest);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete onboarding request
 */
exports.deleteOnboardingRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;

    const deleted = await OnboardingRequestModel.delete(requestId);

    if (!deleted) {
      return sendError(res, 404, "Onboarding request not found");
    }

    logger.info(`Onboarding request deleted: ${requestId}`);

    return sendSuccess(res, 200, "Onboarding request deleted successfully");
  } catch (error) {
    next(error);
  }
};

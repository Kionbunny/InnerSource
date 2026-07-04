const AccessRequestModel = require("../models/AccessRequestModel");
const ContributorModel = require("../models/ContributorModel");
const {
  sendSuccess,
  sendError,
  getPaginationMeta,
} = require("../utils/helpers");
const logger = require("../utils/logger");

/**
 * Create access request
 */
exports.createAccessRequest = async (req, res, next) => {
  try {
    const { projectId, requestType, remarks } = req.body;
    const userId = req.user.userId;

    // Validate request type
    if (!["contribute", "use"].includes(requestType)) {
      return sendError(
        res,
        400,
        'Invalid request type. Must be "contribute" or "use"'
      );
    }

    // Check for pending request
    const hasPending = await AccessRequestModel.hasPendingRequest(
      projectId,
      userId,
      requestType
    );

    if (hasPending) {
      return sendError(
        res,
        409,
        "You already have a pending request for this project"
      );
    }

    const requestData = {
      projectId,
      userId,
      requestType,
      remarks,
    };

    const request = await AccessRequestModel.create(requestData);

    logger.info(`Access request created: ${request.request_id}`);

    return sendSuccess(
      res,
      201,
      "Access request created successfully",
      request
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get access request by ID
 */
exports.getAccessRequestById = async (req, res, next) => {
  try {
    const { requestId } = req.params;

    const request = await AccessRequestModel.findById(requestId);

    if (!request) {
      return sendError(res, 404, "Access request not found");
    }

    return sendSuccess(res, 200, "Access request retrieved", request);
  } catch (error) {
    next(error);
  }
};

/**
 * List access requests
 */
exports.listAccessRequests = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      projectId,
      userId,
      status,
      requestType,
    } = req.query;

    const filters = {};
    if (projectId) filters.projectId = projectId;
    if (userId) filters.userId = userId;
    if (status) filters.status = status;
    if (requestType) filters.requestType = requestType;

    const result = await AccessRequestModel.list(
      parseInt(page),
      parseInt(limit),
      filters
    );

    const meta = getPaginationMeta(result.total, page, limit);

    return sendSuccess(
      res,
      200,
      "Access requests retrieved",
      result.data,
      meta
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's access requests
 */
exports.getUserAccessRequests = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20, status } = req.query;

    const filters = { userId };
    if (status) filters.status = status;

    const result = await AccessRequestModel.list(
      parseInt(page),
      parseInt(limit),
      filters
    );

    const meta = getPaginationMeta(result.total, page, limit);

    return sendSuccess(
      res,
      200,
      "Your access requests retrieved",
      result.data,
      meta
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Approve access request (admin/owner only)
 */
exports.approveAccessRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const { remarks } = req.body;

    const request = await AccessRequestModel.findById(requestId);

    if (!request) {
      return sendError(res, 404, "Access request not found");
    }

    if (request.status !== "pending") {
      return sendError(res, 400, "Request has already been processed");
    }

    // Update request status
    const updatedRequest = await AccessRequestModel.updateStatus(
      requestId,
      "approved",
      remarks
    );

    // If request type is 'contribute', add user as contributor
    if (request.request_type === "contribute") {
      const contributorData = {
        projectId: request.project_id,
        userId: request.user_id,
        contributionRole: "contributor",
        commitCount: 0,
      };

      await ContributorModel.create(contributorData);
    }

    logger.info(`Access request approved: ${requestId}`);

    return sendSuccess(res, 200, "Access request approved", updatedRequest);
  } catch (error) {
    next(error);
  }
};

/**
 * Reject access request (admin/owner only)
 */
exports.rejectAccessRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const { remarks } = req.body;

    const request = await AccessRequestModel.findById(requestId);

    if (!request) {
      return sendError(res, 404, "Access request not found");
    }

    if (request.status !== "pending") {
      return sendError(res, 400, "Request has already been processed");
    }

    const updatedRequest = await AccessRequestModel.updateStatus(
      requestId,
      "rejected",
      remarks
    );

    logger.info(`Access request rejected: ${requestId}`);

    return sendSuccess(res, 200, "Access request rejected", updatedRequest);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete access request
 */
exports.deleteAccessRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;

    const deleted = await AccessRequestModel.delete(requestId);

    if (!deleted) {
      return sendError(res, 404, "Access request not found");
    }

    logger.info(`Access request deleted: ${requestId}`);

    return sendSuccess(res, 200, "Access request deleted successfully");
  } catch (error) {
    next(error);
  }
};

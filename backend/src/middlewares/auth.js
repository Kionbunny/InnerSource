const { extractToken, verifyAccessToken } = require("../utils/auth");
const { sendError } = require("../utils/helpers");
const logger = require("../utils/logger");

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return sendError(res, 401, "Authentication required");
    }

    const decoded = verifyAccessToken(token);

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name,
    };

    next();
  } catch (error) {
    logger.error("Authentication error:", error);
    return sendError(res, 401, "Invalid or expired token");
  }
};

/**
 * Authorization middleware for admin-only routes
 */
const authorizeAdmin = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 401, "Authentication required");
  }

  if (req.user.role !== "admin") {
    return sendError(res, 403, "Access denied. Admin privileges required.");
  }

  next();
};

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't require authentication
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (token) {
      try {
        const decoded = verifyAccessToken(token);
        req.user = {
          userId: decoded.userId,
          email: decoded.email,
          role: decoded.role,
          name: decoded.name,
        };
      } catch (error) {
        // Token is invalid, but we don't fail the request
        logger.warn("Invalid token in optional auth:", error.message);
      }
    }

    next();
  } catch (error) {
    logger.error("Optional auth error:", error);
    next();
  }
};

/**
 * Check if user is project owner or admin
 */
const authorizeProjectOwner = (projectIdParam = "projectId") => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return sendError(res, 401, "Authentication required");
      }

      // Admins can access everything
      if (req.user.role === "admin") {
        return next();
      }

      const projectId = req.params[projectIdParam] || req.body.projectId;

      if (!projectId) {
        return sendError(res, 400, "Project ID is required");
      }

      // Check if user is project owner
      // This would need to query the database
      // For now, we'll pass through and let the controller handle it
      req.checkOwnership = true;
      req.targetProjectId = projectId;

      next();
    } catch (error) {
      logger.error("Authorization error:", error);
      return sendError(res, 500, "Authorization check failed");
    }
  };
};

module.exports = {
  authenticate,
  authorizeAdmin,
  optionalAuth,
  authorizeProjectOwner,
};

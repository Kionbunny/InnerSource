const UserModel = require("../models/UserModel");
const {
  sendSuccess,
  sendError,
  getPaginationMeta,
} = require("../utils/helpers");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/auth");
const logger = require("../utils/logger");

/**
 * User Controller
 * Handles all user-related operations
 */

/**
 * Register a new user
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, gitUsername } = req.body;

    // Check if user already exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      return sendError(res, 409, "User with this email already exists");
    }

    // Create user
    const userData = {
      name,
      email,
      gitUsername,
      role: "user",
    };

    const user = await UserModel.create(userData);

    logger.info(`New user registered: ${email}`);

    return sendSuccess(res, 201, "User registered successfully", {
      userId: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * User login
 */
exports.login = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Find user by email
    const user = await UserModel.findByEmail(email);

    if (!user) {
      return sendError(res, 404, "User not found");
    }

    // Generate tokens
    const tokenPayload = {
      userId: user.user_id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    logger.info(`User logged in: ${email}`);

    return sendSuccess(res, 200, "Login successful", {
      user: {
        userId: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        gitUsername: user.git_username,
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const user = await UserModel.findById(userId);

    if (!user) {
      return sendError(res, 404, "User not found");
    }

    return sendSuccess(res, 200, "User profile retrieved", {
      userId: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      gitUsername: user.git_username,
      createdAt: user.created_at,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { name, gitUsername } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (gitUsername) updateData.git_username = gitUsername;

    const updatedUser = await UserModel.update(userId, updateData);

    if (!updatedUser) {
      return sendError(res, 404, "User not found");
    }

    logger.info(`User profile updated: ${userId}`);

    return sendSuccess(res, 200, "Profile updated successfully", {
      userId: updatedUser.user_id,
      name: updatedUser.name,
      email: updatedUser.email,
      gitUsername: updatedUser.git_username,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's projects (owned and contributed)
 */
exports.getUserProjects = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const projects = await UserModel.getUserProjects(userId);

    return sendSuccess(res, 200, "User projects retrieved", projects);
  } catch (error) {
    next(error);
  }
};

/**
 * List all users (admin only)
 */
exports.listUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;

    const filters = {};
    if (role) filters.role = role;
    if (search) filters.search = search;

    const result = await UserModel.list(
      parseInt(page),
      parseInt(limit),
      filters
    );

    const meta = getPaginationMeta(result.total, page, limit);

    return sendSuccess(res, 200, "Users retrieved", result.data, meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Get user by ID (admin only)
 */
exports.getUserById = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await UserModel.findById(parseInt(userId));

    if (!user) {
      return sendError(res, 404, "User not found");
    }

    return sendSuccess(res, 200, "User retrieved", {
      userId: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      gitUsername: user.git_username,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user role (admin only)
 */
exports.updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return sendError(res, 400, 'Invalid role. Must be "user" or "admin"');
    }

    const updatedUser = await UserModel.update(parseInt(userId), { role });

    if (!updatedUser) {
      return sendError(res, 404, "User not found");
    }

    logger.info(`User role updated: ${userId} to ${role}`);

    return sendSuccess(res, 200, "User role updated", {
      userId: updatedUser.user_id,
      role: updatedUser.role,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user (admin only)
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const deleted = await UserModel.delete(parseInt(userId));

    if (!deleted) {
      return sendError(res, 404, "User not found");
    }

    logger.info(`User deleted: ${userId}`);

    return sendSuccess(res, 200, "User deleted successfully");
  } catch (error) {
    next(error);
  }
};

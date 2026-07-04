const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const userController = require("../controllers/userController");
const { authenticate, authorizeAdmin } = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");

/**
 * @route   POST /api/v1/users/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("gitUsername").optional().trim(),
    validate,
  ],
  userController.register
);

/**
 * @route   POST /api/v1/users/login
 * @desc    User login
 * @access  Public
 */
router.post(
  "/login",
  [body("email").isEmail().withMessage("Valid email is required"), validate],
  userController.login
);

/**
 * @route   GET /api/v1/users/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get("/profile", authenticate, userController.getProfile);

/**
 * @route   PUT /api/v1/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put(
  "/profile",
  authenticate,
  [
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Name cannot be empty"),
    body("gitUsername").optional().trim(),
    validate,
  ],
  userController.updateProfile
);

/**
 * @route   GET /api/v1/users/projects
 * @desc    Get current user's projects
 * @access  Private
 */
router.get("/projects", authenticate, userController.getUserProjects);

/**
 * @route   GET /api/v1/users
 * @desc    List all users (admin only)
 * @access  Private (Admin)
 */
router.get("/", authenticate, authorizeAdmin, userController.listUsers);

/**
 * @route   GET /api/v1/users/:userId
 * @desc    Get user by ID (admin only)
 * @access  Private (Admin)
 */
router.get(
  "/:userId",
  authenticate,
  authorizeAdmin,
  userController.getUserById
);

/**
 * @route   PUT /api/v1/users/:userId/role
 * @desc    Update user role (admin only)
 * @access  Private (Admin)
 */
router.put(
  "/:userId/role",
  authenticate,
  authorizeAdmin,
  [
    body("role")
      .isIn(["user", "admin"])
      .withMessage('Role must be "user" or "admin"'),
    validate,
  ],
  userController.updateUserRole
);

/**
 * @route   DELETE /api/v1/users/:userId
 * @desc    Delete user (admin only)
 * @access  Private (Admin)
 */
router.delete(
  "/:userId",
  authenticate,
  authorizeAdmin,
  userController.deleteUser
);

module.exports = router;

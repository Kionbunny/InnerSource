const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const projectController = require("../controllers/projectController");
const { authenticate, authorizeAdmin } = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");

/**
 * @route   GET /api/v1/projects
 * @desc    List all projects with filters
 * @access  Public
 */
router.get("/", projectController.listProjects);

/**
 * @route   GET /api/v1/projects/search
 * @desc    Full-text search projects
 * @access  Public
 */
router.get("/search", projectController.searchProjects);

/**
 * @route   GET /api/v1/projects/trending
 * @desc    Get trending projects
 * @access  Public
 */
router.get("/trending", projectController.getTrendingProjects);

/**
 * @route   POST /api/v1/projects
 * @desc    Create a new project
 * @access  Private (Admin)
 */
router.post(
  "/",
  authenticate,
  authorizeAdmin,
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("about").optional().trim(),
    body("repoUrl")
      .optional()
      .trim()
      .isURL()
      .withMessage("Valid repository URL required"),
    body("docUrl")
      .optional()
      .trim()
      .isURL()
      .withMessage("Valid documentation URL required"),
    body("projectLogoUrl")
      .optional()
      .trim()
      .isURL()
      .withMessage("Valid logo URL required"),
    body("defaultBranch").optional().trim(),
    body("techStack").optional().trim(),
    body("sourceHost").optional().trim(),
    body("ownerUserIds")
      .optional()
      .isArray()
      .withMessage("Owner IDs must be an array"),
    validate,
  ],
  projectController.createProject
);

/**
 * @route   GET /api/v1/projects/:projectId
 * @desc    Get project by ID with full details
 * @access  Public
 */
router.get("/:projectId", projectController.getProjectById);

/**
 * @route   PUT /api/v1/projects/:projectId
 * @desc    Update project
 * @access  Private (Admin or Owner)
 */
router.put(
  "/:projectId",
  authenticate,
  authorizeAdmin,
  [
    body("title")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Title cannot be empty"),
    body("about").optional().trim(),
    body("repoUrl")
      .optional()
      .trim()
      .isURL()
      .withMessage("Valid repository URL required"),
    body("docUrl")
      .optional()
      .trim()
      .isURL()
      .withMessage("Valid documentation URL required"),
    body("projectLogoUrl")
      .optional()
      .trim()
      .isURL()
      .withMessage("Valid logo URL required"),
    body("defaultBranch").optional().trim(),
    body("techStack").optional().trim(),
    validate,
  ],
  projectController.updateProject
);

/**
 * @route   DELETE /api/v1/projects/:projectId
 * @desc    Delete project
 * @access  Private (Admin)
 */
router.delete(
  "/:projectId",
  authenticate,
  authorizeAdmin,
  projectController.deleteProject
);

/**
 * @route   GET /api/v1/projects/:projectId/owners
 * @desc    Get project owners
 * @access  Public
 */
router.get("/:projectId/owners", projectController.getProjectOwners);

/**
 * @route   POST /api/v1/projects/:projectId/owners
 * @desc    Add project owner
 * @access  Private (Admin)
 */
router.post(
  "/:projectId/owners",
  authenticate,
  authorizeAdmin,
  [body("userId").isInt().withMessage("Valid user ID is required"), validate],
  projectController.addProjectOwner
);

/**
 * @route   DELETE /api/v1/projects/:projectId/owners/:userId
 * @desc    Remove project owner
 * @access  Private (Admin)
 */
router.delete(
  "/:projectId/owners/:userId",
  authenticate,
  authorizeAdmin,
  projectController.removeProjectOwner
);

/**
 * @route   GET /api/v1/projects/:projectId/contributors
 * @desc    Get project contributors
 * @access  Public
 */
router.get(
  "/:projectId/contributors",
  projectController.getProjectContributors
);

module.exports = router;

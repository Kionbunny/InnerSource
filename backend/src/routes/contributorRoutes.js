const express = require("express");
const router = express.Router();
const contributorController = require("../controllers/contributorController");
const { authenticate, authorizeAdmin } = require("../middlewares/auth");

/**
 * @route   PATCH /api/v1/contributors/commit-count
 * @desc    Update contributor commit count by project_id and git_username
 * @access  Protected
 */
router.patch(
  "/commit-count",
  authenticate,
  contributorController.updateCommitCount
);

/**
 * @route   POST /api/v1/contributors/bulk-update
 * @desc    Bulk update contributor commit counts
 * @access  Protected
 */
router.post(
  "/bulk-update",
  authenticate,
  contributorController.bulkUpdateCommitCounts
);

/**
 * @route   GET /api/v1/contributors/project/:projectId
 * @desc    Get all contributors for a project
 * @access  Public
 */
router.get("/project/:projectId", contributorController.getProjectContributors);

/**
 * @route   GET /api/v1/contributors/:contributorId
 * @desc    Get a single contributor by ID
 * @access  Public
 */
router.get("/:contributorId", contributorController.getContributorById);

/**
 * @route   POST /api/v1/contributors
 * @desc    Add a contributor to a project
 * @access  Protected (Admin/Owner)
 */
router.post(
  "/",
  authenticate,
  authorizeAdmin,
  contributorController.addContributor
);

/**
 * @route   PATCH /api/v1/contributors/:contributorId/status
 * @desc    Toggle contributor active status
 * @access  Protected (Admin/Owner)
 */
router.patch(
  "/:contributorId/status",
  authenticate,
  authorizeAdmin,
  contributorController.toggleContributorStatus
);

/**
 * @route   DELETE /api/v1/contributors/:contributorId
 * @desc    Remove a contributor from a project
 * @access  Protected (Admin/Owner)
 */
router.delete(
  "/:contributorId",
  authenticate,
  authorizeAdmin,
  contributorController.removeContributor
);

module.exports = router;

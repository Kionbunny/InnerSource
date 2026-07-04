const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const onboardingController = require("../controllers/onboardingController");
const { authenticate, authorizeAdmin } = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");

/**
 * @route   POST /api/v1/onboarding
 * @desc    Create onboarding request
 * @access  Private
 */
router.post(
  "/",
  authenticate,
  [
    body("projectTitle")
      .trim()
      .notEmpty()
      .withMessage("Project title is required"),
    body("projectSourceHost")
      .trim()
      .notEmpty()
      .withMessage("Source host is required"),
    body("projectRepoUrl")
      .trim()
      .isURL()
      .withMessage("Valid repository URL is required"),
    body("projectDefaultBranch").optional().trim(),
    body("about").optional().trim(),
    body("projectLogoUrl")
      .optional()
      .trim()
      .isURL()
      .withMessage("Valid logo URL required"),
    body("techStack").optional().trim(),
    body("docUrl")
      .optional()
      .trim()
      .isURL()
      .withMessage("Valid documentation URL required"),
    body("ownerGitIds").optional().trim(),
    body("projectTags").optional().trim(),
    validate,
  ],
  onboardingController.createOnboardingRequest
);

/**
 * @route   GET /api/v1/onboarding/me
 * @desc    Get current user's onboarding requests
 * @access  Private
 */
router.get("/me", authenticate, onboardingController.getUserOnboardingRequests);

/**
 * @route   GET /api/v1/onboarding
 * @desc    List all onboarding requests (admin only)
 * @access  Private (Admin)
 */
router.get(
  "/",
  authenticate,
  authorizeAdmin,
  onboardingController.listOnboardingRequests
);

/**
 * @route   GET /api/v1/onboarding/:requestId
 * @desc    Get onboarding request by ID
 * @access  Private
 */
router.get(
  "/:requestId",
  authenticate,
  onboardingController.getOnboardingRequestById
);

/**
 * @route   POST /api/v1/onboarding/:requestId/approve
 * @desc    Approve onboarding request and create project
 * @access  Private (Admin)
 */
router.post(
  "/:requestId/approve",
  authenticate,
  authorizeAdmin,
  [body("adminRemarks").optional().trim(), validate],
  onboardingController.approveOnboardingRequest
);

/**
 * @route   POST /api/v1/onboarding/:requestId/reject
 * @desc    Reject onboarding request
 * @access  Private (Admin)
 */
router.post(
  "/:requestId/reject",
  authenticate,
  authorizeAdmin,
  [body("adminRemarks").optional().trim(), validate],
  onboardingController.rejectOnboardingRequest
);

/**
 * @route   DELETE /api/v1/onboarding/:requestId
 * @desc    Delete onboarding request
 * @access  Private (Admin or Request Owner)
 */
router.delete(
  "/:requestId",
  authenticate,
  onboardingController.deleteOnboardingRequest
);

module.exports = router;

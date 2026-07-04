const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const accessRequestController = require("../controllers/accessRequestController");
const { authenticate, authorizeAdmin } = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");

/**
 * @route   POST /api/v1/access-requests
 * @desc    Create access request
 * @access  Private
 */
router.post(
  "/",
  authenticate,
  [
    body("projectId").isInt().withMessage("Valid project ID is required"),
    body("requestType")
      .isIn(["contribute", "use"])
      .withMessage('Request type must be "contribute" or "use"'),
    body("remarks").optional().trim(),
    validate,
  ],
  accessRequestController.createAccessRequest
);

/**
 * @route   GET /api/v1/access-requests/me
 * @desc    Get current user's access requests
 * @access  Private
 */
router.get("/me", authenticate, accessRequestController.getUserAccessRequests);

/**
 * @route   GET /api/v1/access-requests
 * @desc    List all access requests (admin only)
 * @access  Private (Admin)
 */
router.get(
  "/",
  authenticate,
  authorizeAdmin,
  accessRequestController.listAccessRequests
);

/**
 * @route   GET /api/v1/access-requests/:requestId
 * @desc    Get access request by ID
 * @access  Private
 */
router.get(
  "/:requestId",
  authenticate,
  accessRequestController.getAccessRequestById
);

/**
 * @route   POST /api/v1/access-requests/:requestId/approve
 * @desc    Approve access request
 * @access  Private (Admin or Project Owner)
 */
router.post(
  "/:requestId/approve",
  authenticate,
  authorizeAdmin,
  [body("remarks").optional().trim(), validate],
  accessRequestController.approveAccessRequest
);

/**
 * @route   POST /api/v1/access-requests/:requestId/reject
 * @desc    Reject access request
 * @access  Private (Admin or Project Owner)
 */
router.post(
  "/:requestId/reject",
  authenticate,
  authorizeAdmin,
  [body("remarks").optional().trim(), validate],
  accessRequestController.rejectAccessRequest
);

/**
 * @route   DELETE /api/v1/access-requests/:requestId
 * @desc    Delete access request
 * @access  Private (Admin or Request Owner)
 */
router.delete(
  "/:requestId",
  authenticate,
  accessRequestController.deleteAccessRequest
);

module.exports = router;

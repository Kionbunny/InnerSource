const { validationResult } = require("express-validator");
const { sendError } = require("../utils/helpers");

/**
 * Validate request using express-validator
 * Checks for validation errors and returns formatted response
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value,
    }));

    return sendError(res, 400, "Validation failed", formattedErrors);
  }

  next();
};

module.exports = { validate };

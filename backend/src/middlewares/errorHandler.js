const logger = require("../utils/logger");
const { sendError } = require("../utils/helpers");

/**
 * Custom error class for application errors
 */
class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, _next) => {
  const error = { ...err };
  error.message = err.message;
  error.stack = err.stack;

  // Log error
  logger.error("Error:", {
    message: error.message,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    user: req.user?.userId,
  });

  // SQL Server errors
  if (err.name === "RequestError") {
    error.message = "Database query error";
    error.statusCode = 400;
  }

  // SQL Server connection errors
  if (err.name === "ConnectionError") {
    error.message = "Database connection error";
    error.statusCode = 503;
  }

  // Validation errors
  if (err.name === "ValidationError") {
    error.message = "Validation failed";
    error.statusCode = 400;
    error.errors = err.errors;
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    error.message = "Invalid token";
    error.statusCode = 401;
  }

  if (err.name === "TokenExpiredError") {
    error.message = "Token expired";
    error.statusCode = 401;
  }

  // Duplicate key error
  if (err.number === 2627 || err.number === 2601) {
    error.message = "Duplicate entry. Resource already exists.";
    error.statusCode = 409;
  }

  // Foreign key constraint error
  if (err.number === 547) {
    error.message =
      "Referenced resource not found or cannot delete due to dependencies.";
    error.statusCode = 400;
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal Server Error";

  // Send error response
  return sendError(
    res,
    statusCode,
    message,
    process.env.NODE_ENV === "development"
      ? { stack: error.stack, ...error.errors }
      : error.errors
  );
};

/**
 * Handle 404 errors
 */
const notFound = (req, res, next) => {
  const error = new AppError(`Route not found: ${req.originalUrl}`, 404);
  next(error);
};

/**
 * Async handler wrapper to catch errors in async route handlers
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  AppError,
  errorHandler,
  notFound,
  asyncHandler,
};

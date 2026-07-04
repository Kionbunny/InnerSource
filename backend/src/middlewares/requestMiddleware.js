const crypto = require("crypto");

/**
 * Add request ID to all requests for tracing
 */
const requestId = (req, res, next) => {
  req.id = req.headers["x-request-id"] || crypto.randomUUID();
  res.setHeader("X-Request-ID", req.id);
  next();
};

/**
 * Add security headers
 */
const securityHeaders = (req, res, next) => {
  // Remove X-Powered-By header
  res.removeHeader("X-Powered-By");

  // Add security headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );

  next();
};

/**
 * Request timeout middleware
 */
const timeout = (seconds = 30) => {
  return (req, res, next) => {
    req.setTimeout(seconds * 1000);
    res.setTimeout(seconds * 1000);
    next();
  };
};

module.exports = {
  requestId,
  securityHeaders,
  timeout,
};

const logger = require("./logger");

/**
 * Validate required environment variables
 */
const validateEnv = () => {
  const required = [
    "NODE_ENV",
    "PORT",
    "DB_SERVER",
    "DB_NAME",
    "DB_USER",
    "DB_PASSWORD",
    "JWT_SECRET",
    "JWT_EXPIRE",
  ];

  const missing = [];
  const warnings = [];

  // Check required variables
  required.forEach((key) => {
    if (!process.env[key]) {
      missing.push(key);
    }
  });

  if (missing.length > 0) {
    logger.error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }

  // Check optional but recommended variables
  const recommended = ["ALLOWED_ORIGINS", "LOG_LEVEL"];

  recommended.forEach((key) => {
    if (!process.env[key]) {
      warnings.push(key);
    }
  });

  if (warnings.length > 0) {
    logger.warn(
      `Missing recommended environment variables: ${warnings.join(", ")}`
    );
  }

  // Validate specific values
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    logger.warn(
      "JWT_SECRET should be at least 32 characters long for security"
    );
  }

  logger.info("Environment variables validated successfully");
};

/**
 * Get environment-specific configuration
 */
const getEnvironmentConfig = () => {
  const env = process.env.NODE_ENV || "development";

  const configs = {
    development: {
      logLevel: "debug",
      enableQueryLogging: true,
      enableStackTrace: true,
    },
    test: {
      logLevel: "error",
      enableQueryLogging: false,
      enableStackTrace: false,
    },
    staging: {
      logLevel: "info",
      enableQueryLogging: true,
      enableStackTrace: true,
    },
    production: {
      logLevel: "error",
      enableQueryLogging: false,
      enableStackTrace: false,
    },
  };

  return configs[env] || configs.development;
};

module.exports = {
  validateEnv,
  getEnvironmentConfig,
};

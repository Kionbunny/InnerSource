require("dotenv").config();
const app = require("./src/app");
const database = require("./src/config/database");
const config = require("./src/config");
const logger = require("./src/utils/logger");
const { validateEnv } = require("./src/utils/envValidator");

const PORT = config.server.port;

/**
 * Start the server
 */
async function startServer() {
  try {
    // Validate environment variables
    validateEnv();

    // Connect to database
    await database.connect();
    logger.info("Database connection established");

    // Start listening
    app.listen(PORT, () => {
      logger.info(
        `Server running in ${config.server.env} mode on port ${PORT}`
      );
      logger.info(`API Version: ${config.server.apiVersion}`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
}

/**
 * Handle graceful shutdown
 */
process.on("SIGTERM", async () => {
  logger.info("SIGTERM signal received: closing HTTP server");
  await database.disconnect();
  process.exit(0);
});

process.on("SIGINT", async () => {
  logger.info("SIGINT signal received: closing HTTP server");
  await database.disconnect();
  process.exit(0);
});

/**
 * Handle unhandled promise rejections
 */
process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection at:", promise, "reason:", reason);
});

/**
 * Handle uncaught exceptions
 */
process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});

// Start the server
startServer();

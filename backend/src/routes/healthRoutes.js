const express = require("express");
const router = express.Router();
const database = require("../config/database");
const config = require("../config");

/**
 * Basic health check
 * GET /health
 */
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
    environment: config.server.env,
    version: config.server.apiVersion,
    uptime: process.uptime(),
  });
});

/**
 * Detailed health check with database connectivity
 * GET /health/ready
 */
router.get("/ready", async (req, res) => {
  const health = {
    status: "ok",
    timestamp: new Date().toISOString(),
    checks: {
      server: "ok",
      database: "unknown",
    },
  };

  try {
    // Check database connection
    const pool = database.getPool();
    if (pool && pool.connected) {
      // Try a simple query
      await database.query("SELECT 1 as test");
      health.checks.database = "ok";
    } else {
      health.checks.database = "disconnected";
      health.status = "degraded";
    }
  } catch (error) {
    health.checks.database = "error";
    health.status = "unhealthy";
  }

  const statusCode = health.status === "ok" ? 200 : 503;
  res.status(statusCode).json(health);
});

/**
 * Liveness probe
 * GET /health/live
 */
router.get("/live", (req, res) => {
  res.status(200).json({
    status: "alive",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const config = require("./config");
const logger = require("./utils/logger");
const { errorHandler, notFound } = require("./middlewares/errorHandler");

// Import routes
const healthRoutes = require("./routes/healthRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const accessRequestRoutes = require("./routes/accessRequestRoutes");
const onboardingRoutes = require("./routes/onboardingRoutes");
const contributorRoutes = require("./routes/contributorRoutes");

// Create Express app
const app = express();

// Trust proxy
app.set("trust proxy", 1);

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: config.cors.origins,
    credentials: true,
  })
);

// Compression middleware
app.use(compression());

// Body parser middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// HTTP request logger
if (config.server.env === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined", { stream: logger.stream }));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", limiter);

// Health check routes (no rate limiting)
app.use("/health", healthRoutes);

// API Routes
const apiVersion = config.server.apiVersion;

app.use(`/api/${apiVersion}/users`, userRoutes);
app.use(`/api/${apiVersion}/projects`, projectRoutes);
app.use(`/api/${apiVersion}/access-requests`, accessRequestRoutes);
app.use(`/api/${apiVersion}/onboarding`, onboardingRoutes);
app.use(`/api/${apiVersion}/contributors`, contributorRoutes);

// Welcome route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to InnerSource Portal API",
    version: apiVersion,
    documentation: "/api/docs",
    health: "/health",
  });
});

// Handle 404 errors
app.use(notFound);

// Global error handler
app.use(errorHandler);

module.exports = app;

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
// const { Pool } = require("pg");
require("dotenv").config();
const nocache = require("nocache");
const fs = require("fs");
const sendProjectOnboardingEmail = require("./projectOnboardingEmailNotification");
const sendOnboardingRequestEmail = require("./onboardingRequestNotification");
const sendEmailNotification = require("./emailNotification");
const { sendContributorMail, sendOwnerMail } = require("./mailer");
// Use path.dirname() directly with __dirname
// __dirname is already available in CommonJS modules
// const __dirname = path.resolve();
// Safe absolute path
const reposDataFilePath = path.join(
  __dirname,
  "assets",
  "data",
  "reposv7.json",
);

// Initialize Express app and configuration
const app = express();
const port = process.env.SERVER_PORT || 8091; // Updated to use port 8091 by default
let dbConnected = false;

// Setup middleware
app.use(nocache());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Enhanced CORS configuration to ensure React app can connect
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:8090",
      "http://localhost:8091",
      "http://localhost:8080",
      "https://innersourceportal.hcl-software.com",
      "http://localhost:3001/login",
      process.env.ALLOWED_ORIGIN || "*",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    optionsSuccessStatus: 200,
  }),
);

// Static file serving
app.use(express.static(__dirname));

// Cache control headers
app.use((req, res, next) => {
  res.set({
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    Pragma: "no-cache",
    Expires: "0",
    "Surrogate-Control": "no-store",
  });
  next();
});

// Block manifest.json requests
app.use("/manifest.json", (req, res) => res.status(404).send("Not Found"));
// console.log("DB_USER:", process.env.DB_USER);
// console.log("DB_HOST:", process.env.DB_HOST);
// console.log("DB_DATABASE:", process.env.DB_DATABASE);
// console.log("DB_PASSWORD:", process.env.DB_PASSWORD);
// console.log("DB_PORT:", process.env.DB_PORT);
// console.log(process.env.DB_USER);
// Database configuration
// const pool = new Pool({
//   user: process.env.DB_USER,
//   host: process.env.DB_HOST,
//   database: process.env.DB_DATABASE,
//   password: process.env.DB_PASSWORD,
//   port: process.env.DB_PORT,
// });

// Database table creation queries
/*
const tableQueries = {
  contributorData: `
    CREATE TABLE IF NOT EXISTS contributor_data (
      id SERIAL PRIMARY KEY,
      employeeName VARCHAR(255),
      projects VARCHAR(255),
      hclEmail VARCHAR(255),
      baseLocation VARCHAR(255),
      projectContribution VARCHAR(255),
      primarySkills VARCHAR(255),
      secondarySkills VARCHAR(255),
      owner_id VARCHAR(255),
      weeklyHours VARCHAR(50),
      reminder_count INTEGER DEFAULT 0,
      request_status VARCHAR(255) DEFAULT 'pending',
      UNIQUE (hclEmail, projectContribution)
    )
  `,
  projectOnboarding: `
    CREATE TABLE IF NOT EXISTS project_onboarding_data (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      skills TEXT NOT NULL,
      features TEXT NOT NULL,
      owner VARCHAR(255) NOT NULL,
      repoUrl VARCHAR(255) NOT NULL,
      technology VARCHAR(255) NOT NULL,
      productName VARCHAR(255) NOT NULL,
      productTeam VARCHAR(255),
      submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `,
  projectHitCounter: `
    CREATE TABLE IF NOT EXISTS ProjectHitCounter (
      repo_name VARCHAR(255) PRIMARY KEY,
      hit_count INTEGER DEFAULT 0
    )
  `,
  contributorRequest: `
  CREATE TABLE contributor_requests (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    requested_at TIMESTAMP DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'pending',
    CONSTRAINT unique_request UNIQUE (email, project_name)
  )`,
  projects: `
  CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    about TEXT,
    doc_url TEXT,
    owners TEXT[] NOT NULL,
    tech_stack TEXT[],
    stars INTEGER DEFAULT 0,
    forks INTEGER DEFAULT 0,
    subscribers INTEGER DEFAULT 0,
    open_issues INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,
};
*/

// Connect to database and create tables if they don't exist
/*
async function initializeDatabase() {
  try {
    const client = await pool.connect();
    console.log("Connected to PostgreSQL database");
    dbConnected = true;

    try {
      // Create all tables in sequence
      for (const [tableName, query] of Object.entries(tableQueries)) {
        await client.query(query);
        console.log(`${tableName} table created or already exists`);
      }
    } catch (error) {
      console.error("Error creating tables:", error);
    } finally {
      client.release();
    }
  } catch (err) {
    console.error("Database connection error:", err);
    dbConnected = false;
  }
}
*/

// Initialize database connection and tables
// initializeDatabase();

// Helper function to save data to file when DB is unavailable
async function saveToFile(data, prefix) {
  const dir = path.join(__dirname, "form-submissions");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filePath = path.join(dir, `${prefix}-${timestamp}.json`);

  await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2));
  return filePath;
}

// Define admin emails
const ADMIN_EMAILS = [
  "innersource.portal@hcl-software.com", // Primary admin email
];

// Check if an email is admin
const isAdminEmail = (email) =>
  ADMIN_EMAILS.some(
    (adminEmail) => adminEmail.toLowerCase() === email?.toLowerCase(),
  );

// Routes
app.get("/", (req, res) => {
  res.send("Server is running on this port");
});

// Project hit tracking
/*
app.post("/api/increment-hit", async (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, error: "Title is required" });
  }

  try {
    // Increment the hit count in the PostgreSQL table
    await pool.query(
      `INSERT INTO ProjectHitCounter (repo_name, hit_count)
       VALUES ($1, 1)
       ON CONFLICT (repo_name)
       DO UPDATE SET hit_count = ProjectHitCounter.hit_count + 1`,
      [title]
    );

    // Fetch the updated hit count
    const result = await pool.query(
      "SELECT hit_count FROM ProjectHitCounter WHERE repo_name = $1",
      [title]
    );

    res.status(200).json({
      success: true,
      hitCount: result.rows[0].hit_count,
    });
  } catch (error) {
    console.error("Error incrementing hit count:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
});
*/

/*
app.get("/api/hit-counts", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM ProjectHitCounter");
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error retrieving hit counts:", error);
    res.status(500).json({ error: "Failed to retrieve hit counts" });
  }
});
*/

// Project onboarding endpoint - stores project data in database
app.post("/api/onboarddata", async (req, res) => {
  const formData = req.body;

  if (!formData) {
    return res.status(400).json({ error: "No form data received" });
  }

  // Validate required fields
  const mandatoryFields = [
    "title",
    "description",
    "skills",
    "features",
    "owner",
    "repoUrl",
    "technology",
    "productName",
  ];

  const missingFields = mandatoryFields.filter((field) => !formData[field]);
  if (missingFields.length > 0) {
    return res.status(400).json({
      error: `Missing required fields: ${missingFields.join(", ")}`,
    });
  }

  // Handle case when database is not connected
  // if (!dbConnected) {
  try {
    const filePath = await saveToFile(formData, "onboard");

    // Email is already sent by the /api/send-onboarding-request endpoint
    // No need to send it again here
    return res.status(200).json({
      message: "Form submitted successfully (saved to file)",
      warning: "Database is currently unavailable, but form was processed",
    });
  } catch (error) {
    console.error("Error saving form data to file:", error);
    return res.status(500).json({ error: "Failed to process form submission" });
  }
  // }

  // Extract form data and provide defaults for optional fields
  const {
    title,
    description,
    skills,
    features,
    owner,
    repoUrl,
    technology,
    productName,
    productTeam = "",
  } = formData;

  /*
  try {
    // Store project in database
    const insertQuery = `
      INSERT INTO project_onboarding_data (
        title, description, skills, features, owner, 
        repoUrl, technology, productName, productTeam
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      title,
      description,
      skills,
      features,
      owner,
      repoUrl,
      technology,
      productName,
      productTeam,
    ];

    const queryResult = await pool.query(insertQuery, values);

    // Email is now sent only by the /api/send-onboarding-request endpoint
    // Removed duplicate email sending from here

    return res.status(200).json({
      message: "Submission successful",
      data: queryResult.rows[0],
    });
  } catch (error) {
    console.error("Database error:", error);

    // Better error handling for duplicate entries
    const statusCode = error.message?.includes("duplicate") ? 409 : 500;
    const errorMessage =
      statusCode === 409
        ? "This project has already been submitted"
        : "Submission failed";

    return res.status(statusCode).json({ error: errorMessage });
  }
  */
});

// Send onboarding request notification
app.post("/api/send-onboarding-request", async (req, res) => {
  const formData = req.body;

  if (!formData) {
    return res.status(400).json({
      success: false,
      error: "No form data provided",
    });
  }

  // Validate required fields
  const requiredFields = ["title", "description", "owner"];
  const missingFields = requiredFields.filter((field) => !formData[field]);

  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      error: `Missing required fields: ${missingFields.join(", ")}`,
    });
  }

  try {
    // Send email notification (only place where email is sent now)
    const emailSent = await sendOnboardingRequestEmail(formData);

    return res.status(emailSent ? 200 : 500).json({
      success: emailSent,
      message: emailSent
        ? "Onboarding request notification sent successfully"
        : "Failed to send onboarding request notification",
    });
  } catch (error) {
    console.error("Error sending onboarding request:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to send onboarding request: " + error.message,
    });
  }
});

// Check if user is an admin
app.post("/api/check-admin", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, error: "Email is required" });
  }

  res.json({ success: true, isAdmin: isAdminEmail(email) });
});

// Fetch all projects
/*
app.get("/api/projects", async (req, res) => {
  if (!dbConnected) {
    return res.status(503).json({
      error: "Database not available",
      message: "Cannot fetch projects as database connection is not available",
    });
  }

  try {
    const data = await pool.query(
      "SELECT * FROM project_onboarding_data ORDER BY submission_date DESC"
    );
    res.status(200).json(data.rows);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});
*/

// Send boarding pass emails - improved error handling and response format
app.post("/api/send-boarding-pass", async (req, res) => {
  console.log("Boarding pass request received", {
    headers: req.headers["content-type"],
    body:
      typeof req.body === "object"
        ? "Object received"
        : "No body or wrong format",
    ip: req.ip,
  });

  const projectData = req.body;

  if (!projectData || !projectData.title || !projectData.owner) {
    return res.status(400).json({
      success: false,
      error: "Missing required project data (title and owner are required)",
      received: projectData || "No data",
    });
  }

  try {
    // Call the updated email function which returns more detailed response
    const result = await sendProjectOnboardingEmail(projectData);

    // Always return a 200 status if we have file paths, even if email sending failed
    return res.status(200).json({
      success: true,
      emailSent: result.emailSent || false,
      message: result.message || "Operation completed",
      files: result.files || {},
      error: result.error || null,
    });
  } catch (error) {
    console.error("Error sending boarding pass:", error);
    return res.status(500).json({
      success: false,
      error: "Server error while sending boarding pass: " + error.message,
    });
  }
});

//New contributor form submission
// POST API: Request Access
app.post("/api/requestAccess", async (req, res) => {
  const { email, projectName, name, git_username } = req.body;

  if (!email || !projectName) {
    return res
      .status(400)
      .json({ error: "Email and project name are required" });
  }

  try {
    // Ensure reposData file exists
    if (!fs.existsSync(reposDataFilePath)) {
      return res.status(500).json({ error: "reposData.json file not found" });
    }

    // Load repos data
    const reposData = JSON.parse(fs.readFileSync(reposDataFilePath, "utf8"));

    // Normalize helper (lowercase + remove spaces)
    const normalize = (str) => str?.toLowerCase().replace(/\s+/g, "");

    // Find project by title
    const project = reposData.find(
      (p) =>
        normalize(p._InnerSourceMetadata?.title) === normalize(projectName),
    );

    if (!project) {
      return res
        .status(404)
        .json({ error: `Project '${projectName}' not found` });
    }

    // Ensure contributors exists
    if (!Array.isArray(project.contributors)) {
      project.contributors = [];
    }

    // Prevent duplicates
    if (project.contributors.includes(email)) {
      return res
        .status(409)
        .json({ message: "Email already a contributor for this project" });
    }

    // Add contributor
    project.contributors.push(email);

    // Save reposData back
    fs.writeFileSync(reposDataFilePath, JSON.stringify(reposData, null, 2));

    // Get owner email (may be missing)
    const ownerEmail = project._InnerSourceMetadata?.owner_id;

    await sendContributorMail(
      name,
      git_username,
      email,
      project._InnerSourceMetadata?.title || "Unknown Project",
    );

    if (ownerEmail) {
      await sendOwnerMail(
        ownerEmail,
        name,
        git_username,
        email,
        project._InnerSourceMetadata?.title,
      );
    }

    // Send emails (safe: owner email optional)
    // await Promise.all([
    //   sendContributorMail(
    //     email,
    //     project._InnerSourceMetadata?.title || "Unknown Project"
    //   ),
    //   ownerEmail
    //     ? sendOwnerMail(ownerEmail, email, project._InnerSourceMetadata?.title)
    //     : Promise.resolve(),
    // ]);

    res.status(200).json({
      message:
        "Contributor added, acknowledgment sent, owner notified (if owner email found)",
      project,
    });
  } catch (error) {
    console.error("❌ Error processing request:", error.message, error.stack);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

app.delete("/api/contributors", async (req, res) => {
  const { email, projectName } = req.body;

  if (!email || !projectName) {
    return res
      .status(400)
      .json({ error: "Email and project name are required" });
  }

  try {
    // Ensure reposData file exists
    if (!fs.existsSync(reposDataFilePath)) {
      return res.status(500).json({ error: "reposData.json file not found" });
    }

    // Load repos data
    const reposData = JSON.parse(fs.readFileSync(reposDataFilePath, "utf8"));

    // Normalize helper (lowercase + remove spaces)
    const normalize = (str) => str?.toLowerCase().replace(/\s+/g, "");

    // Find project by title
    const project = reposData.find(
      (p) =>
        normalize(p._InnerSourceMetadata?.title) === normalize(projectName),
    );

    if (!project) {
      return res
        .status(404)
        .json({ error: `Project '${projectName}' not found` });
    }

    // Ensure contributors exists
    if (!Array.isArray(project.contributors)) {
      project.contributors = [];
    }

    // Check if contributor exists
    const contributorIndex = project.contributors.indexOf(email);
    if (contributorIndex === -1) {
      return res
        .status(404)
        .json({ message: "Contributor not found for this project" });
    }

    // Remove contributor
    project.contributors.splice(contributorIndex, 1);

    // Save reposData back
    fs.writeFileSync(reposDataFilePath, JSON.stringify(reposData, null, 2));

    res.status(200).json({
      message: `Contributor '${email}' removed from project '${projectName}'`,
      project,
    });
  } catch (error) {
    console.error("❌ Error deleting contributor:", error.message, error.stack);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Contributor form submissions
app.post("/api/submitform", async (req, res) => {
  const formData = req.body;

  if (!formData) {
    return res.status(400).json({ error: "No form data received" });
  }

  // Validate required fields
  const mandatoryFields = [
    "employeeName",
    "projects",
    "hclEmail",
    "projectContribution",
    "primarySkills",
    "owner_id",
  ];

  const missingFields = mandatoryFields.filter((field) => !formData[field]);
  if (missingFields.length > 0) {
    return res.status(400).json({
      error: `Missing required fields: ${missingFields.join(", ")}`,
    });
  }

  // Handle case when database is not connected
  // if (!dbConnected) {
  try {
    // Send email notification regardless of database connection
    const emailSent = await sendEmailNotification(formData);

    return res.status(emailSent ? 200 : 500).json({
      message: emailSent
        ? "Form submitted successfully. Email notification sent."
        : "Failed to send email notification",
      warning: "Database is currently unavailable, but form was processed",
    });
  } catch (error) {
    console.error("Error processing form submission:", error);
    return res.status(500).json({ error: "Failed to process form submission" });
  }
  // // }

  /*
  try {
    // Check for existing entries to notify user but still allow submission
    const checkResult = await pool.query(
      "SELECT * FROM contributor_data WHERE hclEmail = $1 AND projectContribution = $2",
      [formData.hclEmail, formData.projectContribution]
    );

    let alreadySubmitted = false;
    if (checkResult.rowCount > 0) {
      alreadySubmitted = true;
      // We don't return an error here anymore, we just note that it's already been submitted
    }

    // Prepare form data with defaults for optional fields
    const values = [
      formData.employeeName,
      formData.projects,
      formData.hclEmail,
      formData.baseLocation || "",
      formData.projectContribution,
      formData.primarySkills,
      formData.secondarySkills || "",
      formData.owner_id,
      formData.weeklyHours || "",
    ];

    // Store in database
    const queryResult = await pool.query(
      `
      INSERT INTO contributor_data (
        employeeName, projects, hclEmail, baseLocation, projectContribution, 
        primarySkills, secondarySkills, owner_id, weeklyHours
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `,
      values
    );

    // Send email notification
    const emailSent = await sendEmailNotification(formData);

    return res.status(200).json({
      message: alreadySubmitted
        ? "You have already submitted a request for this project, but your new submission was accepted"
        : emailSent
        ? "Submission successful"
        : "Submission successful, but email notification failed",
      data: queryResult.rows[0],
      previouslySubmitted: alreadySubmitted,
    });
  } catch (error) {
    console.error("Database error:", error);

    // Remove duplicate check here and handle unique constraint differently
    // Allow submission regardless of previous submissions
    if (error.code === "23505") {
      // Unique constraint violation code
      // Try to insert again with a modified unique identifier (e.g. timestamp)
      try {
        const timestamp = new Date().getTime();
        const modifiedEmail = `${formData.hclEmail}#${timestamp}`;

        const values = [
          formData.employeeName,
          formData.projects,
          modifiedEmail, // Use modified email for uniqueness
          formData.baseLocation || "",
          formData.projectContribution,
          formData.primarySkills,
          formData.secondarySkills || "",
          formData.owner_id,
          formData.weeklyHours || "",
        ];

        const queryResult = await pool.query(
          `
          INSERT INTO contributor_data (
            employeeName, projects, hclEmail, baseLocation, projectContribution, 
            primarySkills, secondarySkills, owner_id, weeklyHours
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING *
        `,
          values
        );

        // Send email notification
        const emailSent = await sendEmailNotification(formData);

        return res.status(200).json({
          message:
            "You have already submitted a request for this project, but your new submission was accepted",
          data: queryResult.rows[0],
          previouslySubmitted: true,
        });
      } catch (innerError) {
        console.error("Failed to handle duplicate submission:", innerError);
        return res
          .status(500)
          .json({ error: "Failed to process duplicate submission" });
      }
    }

    return res
      .status(500)
      .json({ error: "Submission failed: " + error.message });
  }
  */
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

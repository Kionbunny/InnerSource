const fs = require("fs");
const path = require("path");
const database = require("./database");
const logger = require("../utils/logger");

/**
 * Database Migration Script
 * Executes the schema.sql file to create all tables
 */
async function runMigration() {
  try {
    logger.info("Starting database migration...");

    // Read the schema file
    const schemaPath = path.join(
      __dirname,
      "../../..",
      "database",
      "view_project.sql"
    );

    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at: ${schemaPath}`);
    }

    const schema = fs.readFileSync(schemaPath, "utf8");

    // Split the schema into individual statements
    // Remove comments and split by GO statements
    const statements = schema
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n")
      .split(/\bGO\b/i)
      .map((stmt) => stmt.trim())
      .filter((stmt) => stmt.length > 0);

    // Connect to database
    await database.connect();

    logger.info(`Executing ${statements.length} SQL statements...`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      try {
        logger.info(`Executing statement ${i + 1}/${statements.length}`);
        await database.query(statements[i]);
      } catch (error) {
        // Some statements might fail if tables already exist
        if (error.message.includes("already exists")) {
          logger.warn(`Statement ${i + 1} skipped (already exists)`);
        } else {
          logger.error(`Error in statement ${i + 1}:`, error.message);
          // Continue with other statements
        }
      }
    }

    logger.info("Database migration completed successfully");
    process.exit(0);
  } catch (error) {
    logger.error("Migration failed:", error);
    process.exit(1);
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  runMigration();
}

module.exports = runMigration;

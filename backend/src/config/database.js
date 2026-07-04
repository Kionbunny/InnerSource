const sql = require("mssql");
const config = require("./index");
const logger = require("../utils/logger");

class Database {
  constructor() {
    this.pool = null;
    this.config = config.database;
  }

  async connect() {
    try {
      if (this.pool) {
        return this.pool;
      }

      logger.info("Connecting to Azure SQL Database...");
      this.pool = await sql.connect(this.config);

      logger.info("Database connected successfully");

      // Handle connection errors
      this.pool.on("error", (err) => {
        logger.error("Database pool error:", err);
      });

      return this.pool;
    } catch (error) {
      logger.error("Database connection failed:", error);
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.pool) {
        await this.pool.close();
        this.pool = null;
        logger.info("Database disconnected");
      }
    } catch (error) {
      logger.error("Error disconnecting from database:", error);
      throw error;
    }
  }

  async query(queryString, params = {}) {
    try {
      const pool = await this.connect();
      const request = pool.request();

      // Add parameters to the request
      Object.keys(params).forEach((key) => {
        request.input(key, params[key]);
      });

      const result = await request.query(queryString);
      return result;
    } catch (error) {
      logger.error("Database query error:", error);
      throw error;
    }
  }

  async execute(procedureName, params = {}) {
    try {
      const pool = await this.connect();
      const request = pool.request();

      // Add parameters to the request
      Object.keys(params).forEach((key) => {
        request.input(key, params[key]);
      });

      const result = await request.execute(procedureName);
      return result;
    } catch (error) {
      logger.error("Stored procedure execution error:", error);
      throw error;
    }
  }

  getPool() {
    return this.pool;
  }

  // Helper method to execute parameterized queries safely
  async executeQuery(queryString, inputs = []) {
    try {
      const pool = await this.connect();
      const request = pool.request();

      // Add typed inputs
      inputs.forEach((input) => {
        if (input.type) {
          request.input(input.name, input.type, input.value);
        } else {
          request.input(input.name, input.value);
        }
      });

      const result = await request.query(queryString);
      return result;
    } catch (error) {
      logger.error("Execute query error:", error);
      throw error;
    }
  }

  // Transaction support
  async beginTransaction() {
    try {
      const pool = await this.connect();
      const transaction = new sql.Transaction(pool);
      await transaction.begin();
      return transaction;
    } catch (error) {
      logger.error("Begin transaction error:", error);
      throw error;
    }
  }

  async commitTransaction(transaction) {
    try {
      await transaction.commit();
    } catch (error) {
      logger.error("Commit transaction error:", error);
      throw error;
    }
  }

  async rollbackTransaction(transaction) {
    try {
      await transaction.rollback();
    } catch (error) {
      logger.error("Rollback transaction error:", error);
      throw error;
    }
  }
}

// Export singleton instance
const database = new Database();

module.exports = database;
module.exports.sql = sql;

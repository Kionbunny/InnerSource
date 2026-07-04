const config = require("../config");

/**
 * Build pagination object for SQL queries
 * @param {number} page - Current page number (1-based)
 * @param {number} limit - Items per page
 * @returns {object} - Pagination object with offset and limit
 */
const getPagination = (page = 1, limit) => {
  const pageSize = Math.min(
    limit || config.pagination.defaultPageSize,
    config.pagination.maxPageSize
  );
  const currentPage = Math.max(1, parseInt(page, 10));
  const offset = (currentPage - 1) * pageSize;

  return {
    limit: pageSize,
    offset,
    page: currentPage,
  };
};

/**
 * Build pagination metadata for API responses
 * @param {number} totalCount - Total number of records
 * @param {number} page - Current page number
 * @param {number} limit - Items per page
 * @returns {object} - Pagination metadata
 */
const getPaginationMeta = (totalCount, page, limit) => {
  const pageSize = Math.min(
    limit || config.pagination.defaultPageSize,
    config.pagination.maxPageSize
  );
  const currentPage = Math.max(1, parseInt(page, 10));
  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    currentPage,
    pageSize,
    totalPages,
    totalCount,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  };
};

/**
 * Format API success response
 * @param {object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Success message
 * @param {any} data - Response data
 * @param {object} meta - Additional metadata (pagination, etc.)
 * @returns {object} - Formatted response
 */
const sendSuccess = (
  res,
  statusCode = 200,
  message = "Success",
  data = null,
  meta = null
) => {
  const response = {
    success: true,
    message,
    data,
  };

  if (meta) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

/**
 * Format API error response
 * @param {object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @param {any} errors - Error details
 * @returns {object} - Formatted error response
 */
const sendError = (
  res,
  statusCode = 500,
  message = "Internal Server Error",
  errors = null
) => {
  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

/**
 * Build SQL WHERE clause from filter object
 * @param {object} filters - Filter object
 * @param {array} allowedFields - Allowed filter fields
 * @returns {object} - WHERE clause and parameters
 */
const buildWhereClause = (filters, allowedFields) => {
  const conditions = [];
  const params = {};
  let paramIndex = 0;

  Object.keys(filters).forEach((key) => {
    if (
      allowedFields.includes(key) &&
      filters[key] !== undefined &&
      filters[key] !== null
    ) {
      const paramName = `param${paramIndex++}`;

      // Handle different filter types
      if (typeof filters[key] === "string" && filters[key].includes("%")) {
        conditions.push(`${key} LIKE @${paramName}`);
      } else {
        conditions.push(`${key} = @${paramName}`);
      }

      params[paramName] = filters[key];
    }
  });

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  return { whereClause, params };
};

/**
 * Build SQL ORDER BY clause
 * @param {string} sortBy - Field to sort by
 * @param {string} sortOrder - Sort order (asc/desc)
 * @param {array} allowedFields - Allowed sort fields
 * @param {string} defaultSort - Default sort field
 * @returns {string} - ORDER BY clause
 */
const buildOrderByClause = (
  sortBy,
  sortOrder = "DESC",
  allowedFields = [],
  defaultSort = "created_at"
) => {
  const field = allowedFields.includes(sortBy) ? sortBy : defaultSort;
  const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

  return `ORDER BY ${field} ${order}`;
};

/**
 * Sanitize and validate email
 * @param {string} email - Email address
 * @returns {string|null} - Sanitized email or null
 */
const sanitizeEmail = (email) => {
  if (!email || typeof email !== "string") {
    return null;
  }

  const trimmed = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(trimmed) ? trimmed : null;
};

/**
 * Convert database record to camelCase
 * @param {object} record - Database record with snake_case fields
 * @returns {object} - Record with camelCase fields
 */
const toCamelCase = (record) => {
  if (!record || typeof record !== "object") {
    return record;
  }

  const camelCased = {};

  Object.keys(record).forEach((key) => {
    const camelKey = key.replace(/_([a-z])/g, (match, letter) =>
      letter.toUpperCase()
    );
    camelCased[camelKey] = record[key];
  });

  return camelCased;
};

/**
 * Convert array of database records to camelCase
 * @param {array} records - Array of database records
 * @returns {array} - Array of camelCase records
 */
const toCamelCaseArray = (records) => {
  if (!Array.isArray(records)) {
    return records;
  }

  return records.map((record) => toCamelCase(record));
};

module.exports = {
  getPagination,
  getPaginationMeta,
  sendSuccess,
  sendError,
  buildWhereClause,
  buildOrderByClause,
  sanitizeEmail,
  toCamelCase,
  toCamelCaseArray,
};

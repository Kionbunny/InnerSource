const database = require("../config/database");
const { sql } = database;

class UserModel {
  /**
   * Create a new user
   */
  static async create(userData) {
    const { name, email, role = "user", gitUsername } = userData;

    const query = `
      INSERT INTO users (name, email, role, git_username)
      OUTPUT INSERTED.*
      VALUES (@name, @email, @role, @gitUsername)
    `;

    const result = await database.executeQuery(query, [
      { name: "name", type: sql.NVarChar(150), value: name },
      { name: "email", type: sql.NVarChar(255), value: email },
      { name: "role", type: sql.NVarChar(50), value: role },
      { name: "gitUsername", type: sql.NVarChar(100), value: gitUsername },
    ]);

    return result.recordset[0];
  }

  /**
   * Find user by ID
   */
  static async findById(userId) {
    const query = `
      SELECT * FROM users WHERE user_id = @userId
    `;

    const result = await database.executeQuery(query, [
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Find user by email
   */
  static async findByEmail(email) {
    const query = `
      SELECT * FROM users WHERE email = @email
    `;

    const result = await database.executeQuery(query, [
      { name: "email", type: sql.NVarChar(255), value: email },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Find user by git username
   */
  static async findByGitUsername(gitUsername) {
    const query = `
      SELECT * FROM users WHERE git_username = @gitUsername
    `;

    const result = await database.executeQuery(query, [
      { name: "gitUsername", type: sql.NVarChar(100), value: gitUsername },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Update user
   */
  static async update(userId, userData) {
    const updates = [];
    const inputs = [];
    let paramIndex = 0;

    Object.keys(userData).forEach((key) => {
      if (userData[key] !== undefined) {
        const paramName = `param${paramIndex++}`;
        updates.push(`${key} = @${paramName}`);
        inputs.push({ name: paramName, value: userData[key] });
      }
    });

    if (updates.length === 0) {
      return null;
    }

    updates.push("updated_at = SYSUTCDATETIME()");

    const query = `
      UPDATE users
      SET ${updates.join(", ")}
      OUTPUT INSERTED.*
      WHERE user_id = @userId
    `;

    inputs.push({ name: "userId", type: sql.Int, value: userId });

    const result = await database.executeQuery(query, inputs);

    return result.recordset[0] || null;
  }

  /**
   * Delete user
   */
  static async delete(userId) {
    const query = `
      DELETE FROM users WHERE user_id = @userId
    `;

    const result = await database.executeQuery(query, [
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.rowsAffected[0] > 0;
  }

  /**
   * List all users with pagination
   */
  static async list(page = 1, limit = 20, filters = {}) {
    const offset = (page - 1) * limit;
    const whereConditions = [];
    const inputs = [];

    // Add filters
    if (filters.role) {
      whereConditions.push("role = @role");
      inputs.push({
        name: "role",
        type: sql.NVarChar(50),
        value: filters.role,
      });
    }

    if (filters.search) {
      whereConditions.push(
        "(name LIKE @search OR email LIKE @search OR git_username LIKE @search)"
      );
      inputs.push({
        name: "search",
        type: sql.NVarChar(255),
        value: `%${filters.search}%`,
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total FROM users ${whereClause}
    `;

    const countResult = await database.executeQuery(countQuery, inputs);
    const total = countResult.recordset[0].total;

    // Get paginated data
    const dataQuery = `
      SELECT *
      FROM users
      ${whereClause}
      ORDER BY created_at DESC
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `;

    inputs.push({ name: "offset", type: sql.Int, value: offset });
    inputs.push({ name: "limit", type: sql.Int, value: limit });

    const result = await database.executeQuery(dataQuery, inputs);

    return {
      data: result.recordset,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get user's projects (as owner or contributor)
   */
  static async getUserProjects(userId) {
    const query = `
      SELECT DISTINCT p.*, 
        CASE 
          WHEN po.user_id IS NOT NULL THEN 'owner'
          WHEN pc.user_id IS NOT NULL THEN 'contributor'
          ELSE NULL
        END as user_role
      FROM projects p
      LEFT JOIN project_owners po ON p.project_id = po.project_id AND po.user_id = @userId
      LEFT JOIN project_contributors pc ON p.project_id = pc.project_id AND pc.user_id = @userId
      WHERE po.user_id IS NOT NULL OR pc.user_id IS NOT NULL
      ORDER BY p.created_at DESC
    `;

    const result = await database.executeQuery(query, [
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.recordset;
  }
}

module.exports = UserModel;

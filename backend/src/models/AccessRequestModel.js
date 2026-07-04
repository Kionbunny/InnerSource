const database = require("../config/database");
const { sql } = database;

class AccessRequestModel {
  /**
   * Create a new access request
   */
  static async create(requestData) {
    const { projectId, userId, requestType, remarks } = requestData;

    const query = `
      INSERT INTO project_access_requests (
        project_id, user_id, request_type, remarks, status
      )
      OUTPUT INSERTED.*
      VALUES (@projectId, @userId, @requestType, @remarks, 'pending')
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
      { name: "requestType", type: sql.NVarChar(50), value: requestType },
      { name: "remarks", type: sql.NVarChar(500), value: remarks },
    ]);

    return result.recordset[0];
  }

  /**
   * Find request by ID
   */
  static async findById(requestId) {
    const query = `
      SELECT
        par.*,
        u.name as user_name,
        u.email as user_email,
        p.title as project_title
      FROM project_access_requests par
      JOIN users u ON par.user_id = u.user_id
      JOIN projects p ON par.project_id = p.project_id
      WHERE par.request_id = @requestId
    `;

    const result = await database.executeQuery(query, [
      { name: "requestId", type: sql.Int, value: requestId },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * List access requests with filters
   */
  static async list(page = 1, limit = 20, filters = {}) {
    const offset = (page - 1) * limit;
    const whereConditions = [];
    const inputs = [];

    if (filters.projectId) {
      whereConditions.push("par.project_id = @projectId");
      inputs.push({
        name: "projectId",
        type: sql.BigInt,
        value: filters.projectId,
      });
    }

    if (filters.userId) {
      whereConditions.push("par.user_id = @userId");
      inputs.push({ name: "userId", type: sql.Int, value: filters.userId });
    }

    if (filters.status) {
      whereConditions.push("par.status = @status");
      inputs.push({
        name: "status",
        type: sql.NVarChar(50),
        value: filters.status,
      });
    }

    if (filters.requestType) {
      whereConditions.push("par.request_type = @requestType");
      inputs.push({
        name: "requestType",
        type: sql.NVarChar(50),
        value: filters.requestType,
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM project_access_requests par
      ${whereClause}
    `;

    const countResult = await database.executeQuery(countQuery, inputs);
    const total = countResult.recordset[0].total;

    // Get paginated data
    const dataQuery = `
      SELECT
        par.*,
        u.name as user_name,
        u.email as user_email,
        p.title as project_title
      FROM project_access_requests par
      JOIN users u ON par.user_id = u.user_id
      JOIN projects p ON par.project_id = p.project_id
      ${whereClause}
      ORDER BY par.requested_on DESC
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
   * Update request status (approve/reject)
   */
  static async updateStatus(requestId, status, adminRemarks = null) {
    const query = `
      UPDATE project_access_requests
      SET
        status = @status,
        resolved_on = SYSUTCDATETIME(),
        remarks = COALESCE(@adminRemarks, remarks),
        updated_at = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE request_id = @requestId
    `;

    const result = await database.executeQuery(query, [
      { name: "requestId", type: sql.Int, value: requestId },
      { name: "status", type: sql.NVarChar(50), value: status },
      { name: "adminRemarks", type: sql.NVarChar(500), value: adminRemarks },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Check if user has pending request for project
   */
  static async hasPendingRequest(projectId, userId, requestType) {
    const query = `
      SELECT COUNT(*) as count
      FROM project_access_requests
      WHERE project_id = @projectId
        AND user_id = @userId
        AND request_type = @requestType
        AND status = 'pending'
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
      { name: "requestType", type: sql.NVarChar(50), value: requestType },
    ]);

    return result.recordset[0].count > 0;
  }

  /**
   * Delete access request
   */
  static async delete(requestId) {
    const query = `
      DELETE FROM project_access_requests WHERE request_id = @requestId
    `;

    const result = await database.executeQuery(query, [
      { name: "requestId", type: sql.Int, value: requestId },
    ]);

    return result.rowsAffected[0] > 0;
  }
}

module.exports = AccessRequestModel;

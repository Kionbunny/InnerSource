const database = require("../config/database");
const { sql } = database;

class OnboardingRequestModel {
  /**
   * Create a new onboarding request
   */
  static async create(requestData) {
    const {
      requestedByUserId,
      projectTitle,
      projectSourceHost,
      projectRepoUrl,
      projectDefaultBranch,
      about,
      projectLogoUrl,
      techStack,
      docUrl,
      ownerGitIds,
      projectTags,
    } = requestData;

    const query = `
      INSERT INTO project_onboard_requests (
        requested_by_user_id, project_title, project_source_host, project_repo_url,
        project_default_branch, about, project_logo_url, tech_stack, doc_url,
        owner_git_ids, project_tags, status
      )
      OUTPUT INSERTED.*
      VALUES (
        @requestedByUserId, @projectTitle, @projectSourceHost, @projectRepoUrl,
        @projectDefaultBranch, @about, @projectLogoUrl, @techStack, @docUrl,
        @ownerGitIds, @projectTags, 'pending'
      )
    `;

    const result = await database.executeQuery(query, [
      { name: "requestedByUserId", type: sql.Int, value: requestedByUserId },
      { name: "projectTitle", type: sql.NVarChar(200), value: projectTitle },
      {
        name: "projectSourceHost",
        type: sql.NVarChar(100),
        value: projectSourceHost,
      },
      {
        name: "projectRepoUrl",
        type: sql.NVarChar(500),
        value: projectRepoUrl,
      },
      {
        name: "projectDefaultBranch",
        type: sql.NVarChar(100),
        value: projectDefaultBranch,
      },
      { name: "about", type: sql.NVarChar(sql.MAX), value: about },
      {
        name: "projectLogoUrl",
        type: sql.NVarChar(500),
        value: projectLogoUrl,
      },
      { name: "techStack", type: sql.NVarChar(255), value: techStack },
      { name: "docUrl", type: sql.NVarChar(500), value: docUrl },
      { name: "ownerGitIds", type: sql.NVarChar(500), value: ownerGitIds },
      { name: "projectTags", type: sql.NVarChar(500), value: projectTags },
    ]);

    return result.recordset[0];
  }

  /**
   * Find onboarding request by ID
   */
  static async findById(onboardRequestId) {
    const query = `
      SELECT
        por.*,
        u.name as requester_name,
        u.email as requester_email,
        admin.name as reviewer_name
      FROM project_onboard_requests por
      JOIN users u ON por.requested_by_user_id = u.user_id
      LEFT JOIN users admin ON por.reviewed_by_admin_id = admin.user_id
      WHERE por.onboard_request_id = @onboardRequestId
    `;

    const result = await database.executeQuery(query, [
      { name: "onboardRequestId", type: sql.Int, value: onboardRequestId },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * List onboarding requests with filters
   */
  static async list(page = 1, limit = 20, filters = {}) {
    const offset = (page - 1) * limit;
    const whereConditions = [];
    const inputs = [];

    if (filters.status) {
      whereConditions.push("por.status = @status");
      inputs.push({
        name: "status",
        type: sql.NVarChar(50),
        value: filters.status,
      });
    }

    if (filters.requestedByUserId) {
      whereConditions.push("por.requested_by_user_id = @requestedByUserId");
      inputs.push({
        name: "requestedByUserId",
        type: sql.Int,
        value: filters.requestedByUserId,
      });
    }

    if (filters.search) {
      whereConditions.push(
        "(por.project_title LIKE @search OR por.about LIKE @search)"
      );
      inputs.push({
        name: "search",
        type: sql.NVarChar(500),
        value: `%${filters.search}%`,
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM project_onboard_requests por
      ${whereClause}
    `;

    const countResult = await database.executeQuery(countQuery, inputs);
    const total = countResult.recordset[0].total;

    // Get paginated data
    const dataQuery = `
      SELECT
        por.*,
        u.name as requester_name,
        u.email as requester_email,
        admin.name as reviewer_name
      FROM project_onboard_requests por
      JOIN users u ON por.requested_by_user_id = u.user_id
      LEFT JOIN users admin ON por.reviewed_by_admin_id = admin.user_id
      ${whereClause}
      ORDER BY por.submitted_on DESC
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
   * Review onboarding request (approve/reject)
   */
  static async review(
    onboardRequestId,
    reviewedByAdminId,
    status,
    adminRemarks
  ) {
    const query = `
      UPDATE project_onboard_requests
      SET
        status = @status,
        reviewed_by_admin_id = @reviewedByAdminId,
        reviewed_on = SYSUTCDATETIME(),
        admin_remarks = @adminRemarks,
        updated_at = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE onboard_request_id = @onboardRequestId
    `;

    const result = await database.executeQuery(query, [
      { name: "onboardRequestId", type: sql.Int, value: onboardRequestId },
      { name: "reviewedByAdminId", type: sql.Int, value: reviewedByAdminId },
      { name: "status", type: sql.NVarChar(50), value: status },
      { name: "adminRemarks", type: sql.NVarChar(500), value: adminRemarks },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Delete onboarding request
   */
  static async delete(onboardRequestId) {
    const query = `
      DELETE FROM project_onboard_requests WHERE onboard_request_id = @onboardRequestId
    `;

    const result = await database.executeQuery(query, [
      { name: "onboardRequestId", type: sql.Int, value: onboardRequestId },
    ]);

    return result.rowsAffected[0] > 0;
  }
}

module.exports = OnboardingRequestModel;

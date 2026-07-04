const database = require("../config/database");
const { sql } = database;

class ProjectModel {
  /**
   * Create a new project
   */
  static async create(projectData) {
    const {
      title,
      about,
      repoUrl,
      docUrl,
      projectLogoUrl,
      defaultBranch,
      techStack,
      sourceHost,
    } = projectData;

    const query = `
      INSERT INTO projects (
        title, about, repo_url, doc_url, project_logo_url,
        default_branch, tech_stack, source_host
      )
      OUTPUT INSERTED.*
      VALUES (
        @title, @about, @repoUrl, @docUrl, @projectLogoUrl,
        @defaultBranch, @techStack, @sourceHost
      )
    `;

    const result = await database.executeQuery(query, [
      { name: "title", type: sql.NVarChar(200), value: title },
      { name: "about", type: sql.NVarChar(sql.MAX), value: about },
      { name: "repoUrl", type: sql.NVarChar(255), value: repoUrl },
      { name: "docUrl", type: sql.NVarChar(500), value: docUrl },
      {
        name: "projectLogoUrl",
        type: sql.NVarChar(500),
        value: projectLogoUrl,
      },
      { name: "defaultBranch", type: sql.NVarChar(100), value: defaultBranch },
      { name: "techStack", type: sql.NVarChar(255), value: techStack },
      { name: "sourceHost", type: sql.NVarChar(100), value: sourceHost },
    ]);

    return result.recordset[0];
  }

  /**
   * Find project by ID
   */
  static async findById(projectId) {
    const query = `
      SELECT * FROM projects WHERE project_id = @projectId
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Update project
   */
  static async update(projectId, projectData) {
    const updates = [];
    const inputs = [];

    const allowedFields = [
      "title",
      "about",
      "repo_url",
      "doc_url",
      "project_logo_url",
      "default_branch",
      "tech_stack",
      "source_host",
      "stars_count",
      "fork_count",
      "commit_count",
      "open_issues_count",
      "open_pull_requests",
      "subscriber_count",
      "last_updated_at",
    ];

    Object.keys(projectData).forEach((key) => {
      if (allowedFields.includes(key) && projectData[key] !== undefined) {
        updates.push(`${key} = @${key}`);
        inputs.push({ name: key, value: projectData[key] });
      }
    });

    if (updates.length === 0) {
      return null;
    }

    updates.push("updated_at = SYSUTCDATETIME()");

    const query = `
      UPDATE projects
      SET ${updates.join(", ")}
      OUTPUT INSERTED.*
      WHERE project_id = @projectId
    `;

    inputs.push({ name: "projectId", type: sql.BigInt, value: projectId });

    const result = await database.executeQuery(query, inputs);

    return result.recordset[0] || null;
  }

  /**
   * Delete project
   */
  static async delete(projectId) {
    const query = `
      DELETE FROM projects WHERE project_id = @projectId
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
    ]);

    return result.rowsAffected[0] > 0;
  }

  /**
   * List projects with pagination and filters
   */
  static async list(page = 1, limit = 20, filters = {}) {
    const offset = (page - 1) * limit;
    const whereConditions = [];
    const inputs = [];

    // Add filters
    if (filters.search) {
      whereConditions.push(
        "(title LIKE @search OR about LIKE @search OR tech_stack LIKE @search)"
      );
      inputs.push({
        name: "search",
        type: sql.NVarChar(500),
        value: `%${filters.search}%`,
      });
    }

    if (filters.sourceHost) {
      whereConditions.push("source_host = @sourceHost");
      inputs.push({
        name: "sourceHost",
        type: sql.NVarChar(100),
        value: filters.sourceHost,
      });
    }

    if (filters.techStack) {
      whereConditions.push("tech_stack LIKE @techStack");
      inputs.push({
        name: "techStack",
        type: sql.NVarChar(255),
        value: `%${filters.techStack}%`,
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Determine sort order
    const sortField = filters.sortBy || "created_at";
    const sortOrder = filters.sortOrder === "asc" ? "ASC" : "DESC";
    const allowedSortFields = [
      "created_at",
      "title",
      "stars_count",
      "fork_count",
      "last_updated_at",
    ];
    const orderBy = allowedSortFields.includes(sortField)
      ? sortField
      : "created_at";

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total FROM projects ${whereClause}
    `;

    const countResult = await database.executeQuery(countQuery, inputs);
    const total = countResult.recordset[0].total;

    // Get paginated data
    const dataQuery = `
      SELECT *
      FROM projects
      ${whereClause}
      ORDER BY ${orderBy} ${sortOrder}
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
   * Search projects using full-text search
   */
  static async search(searchTerm, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const query = `
      SELECT p.*, KEY_TBL.RANK
      FROM projects p
      INNER JOIN FREETEXTTABLE(projects, (title, about), @searchTerm) AS KEY_TBL
        ON p.project_id = KEY_TBL.[KEY]
      ORDER BY KEY_TBL.RANK DESC
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `;

    const result = await database.executeQuery(query, [
      { name: "searchTerm", type: sql.NVarChar(500), value: searchTerm },
      { name: "offset", type: sql.Int, value: offset },
      { name: "limit", type: sql.Int, value: limit },
    ]);

    return result.recordset;
  }

  /**
   * Get project statistics
   */
  static async getStats(projectId) {
    const query = `
      SELECT
        p.*,
        (SELECT COUNT(*) FROM project_contributors WHERE project_id = p.project_id AND active_status = 1) as active_contributors,
        (SELECT COUNT(*) FROM project_owners WHERE project_id = p.project_id) as owners_count,
        (SELECT COUNT(*) FROM project_views WHERE project_id = p.project_id) as total_views
      FROM projects p
      WHERE p.project_id = @projectId
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Get trending/popular projects
   */
  static async getTrending(limit = 10) {
    const query = `
      SELECT TOP (@limit) *
      FROM projects
      WHERE last_updated_at >= DATEADD(day, -30, GETUTCDATE())
      ORDER BY stars_count DESC, fork_count DESC, commit_count DESC
    `;

    const result = await database.executeQuery(query, [
      { name: "limit", type: sql.Int, value: limit },
    ]);

    return result.recordset;
  }

  /**
   * Update project GitHub stats
   */
  static async updateStats(projectId, stats) {
    const query = `
      UPDATE projects
      SET
        stars_count = @starsCount,
        fork_count = @forkCount,
        commit_count = @commitCount,
        open_issues_count = @openIssuesCount,
        open_pull_requests = @openPullRequests,
        subscriber_count = @subscriberCount,
        last_updated_at = SYSUTCDATETIME(),
        updated_at = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE project_id = @projectId
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "starsCount", type: sql.Int, value: stats.starsCount || 0 },
      { name: "forkCount", type: sql.Int, value: stats.forkCount || 0 },
      { name: "commitCount", type: sql.Int, value: stats.commitCount || 0 },
      {
        name: "openIssuesCount",
        type: sql.Int,
        value: stats.openIssuesCount || 0,
      },
      {
        name: "openPullRequests",
        type: sql.Int,
        value: stats.openPullRequests || 0,
      },
      {
        name: "subscriberCount",
        type: sql.Int,
        value: stats.subscriberCount || 0,
      },
    ]);

    return result.recordset[0] || null;
  }
}

module.exports = ProjectModel;

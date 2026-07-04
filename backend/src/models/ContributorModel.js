const database = require("../config/database");
const { sql } = database;

class ContributorModel {
  /**
   * Add contributor to project
   */
  static async create(contributorData) {
    const { projectId, userId, contributionRole, commitCount } =
      contributorData;

    const query = `
      INSERT INTO project_contributors (
        project_id, user_id, contribution_role, commit_count, active_status
      )
      OUTPUT INSERTED.*
      VALUES (@projectId, @userId, @contributionRole, @commitCount, 1)
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
      {
        name: "contributionRole",
        type: sql.NVarChar(100),
        value: contributionRole,
      },
      { name: "commitCount", type: sql.Int, value: commitCount || 0 },
    ]);

    return result.recordset[0];
  }

  /**
   * Get contributors for a project
   */
  static async getByProject(projectId, activeOnly = false) {
    const activeFilter = activeOnly ? "AND pc.active_status = 1" : "";

    const query = `
      SELECT
        pc.*,
        u.name as user_name,
        u.email as user_email,
        u.git_username
      FROM project_contributors pc
      JOIN users u ON pc.user_id = u.user_id
      WHERE pc.project_id = @projectId ${activeFilter}
      ORDER BY pc.commit_count DESC, pc.created_at DESC
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
    ]);

    return result.recordset;
  }

  /**
   * Update contributor stats
   */
  static async updateStats(contributorId, stats) {
    const query = `
      UPDATE project_contributors
      SET
        commit_count = @commitCount,
        last_commit_date = @lastCommitDate,
        updated_at = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE contributor_id = @contributorId
    `;

    const result = await database.executeQuery(query, [
      { name: "contributorId", type: sql.Int, value: contributorId },
      { name: "commitCount", type: sql.Int, value: stats.commitCount },
      {
        name: "lastCommitDate",
        type: sql.DateTime2,
        value: stats.lastCommitDate,
      },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Toggle contributor active status
   */
  static async toggleStatus(contributorId, activeStatus) {
    const query = `
      UPDATE project_contributors
      SET active_status = @activeStatus, updated_at = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE contributor_id = @contributorId
    `;

    const result = await database.executeQuery(query, [
      { name: "contributorId", type: sql.Int, value: contributorId },
      { name: "activeStatus", type: sql.Bit, value: activeStatus },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Remove contributor
   */
  static async delete(contributorId) {
    const query = `
      DELETE FROM project_contributors WHERE contributor_id = @contributorId
    `;

    const result = await database.executeQuery(query, [
      { name: "contributorId", type: sql.Int, value: contributorId },
    ]);

    return result.rowsAffected[0] > 0;
  }

  /**
   * Check if user is contributor
   */
  static async isContributor(projectId, userId) {
    const query = `
      SELECT COUNT(*) as count
      FROM project_contributors
      WHERE project_id = @projectId AND user_id = @userId AND active_status = 1
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.recordset[0].count > 0;
  }

  /**
   * Get contributor by ID
   */
  static async getById(contributorId) {
    const query = `
      SELECT
        pc.*,
        u.name as user_name,
        u.email as user_email,
        u.git_username,
        p.title as project_title
      FROM project_contributors pc
      JOIN users u ON pc.user_id = u.user_id
      JOIN projects p ON pc.project_id = p.project_id
      WHERE pc.contributor_id = @contributorId
    `;

    const result = await database.executeQuery(query, [
      { name: "contributorId", type: sql.Int, value: contributorId },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Check if contributor exists
   */
  static async exists(projectId, userId) {
    const query = `
      SELECT contributor_id
      FROM project_contributors
      WHERE project_id = @projectId AND user_id = @userId
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.recordset.length > 0
      ? result.recordset[0].contributor_id
      : null;
  }

  /**
   * Update commit count by project_id and github_username
   */
  static async updateCommitCountByUsername(
    projectId,
    gitUsername,
    commitCount
  ) {
    // First, find the user by git_username
    const userQuery = `
      SELECT user_id FROM users WHERE git_username = @gitUsername
    `;

    const userResult = await database.executeQuery(userQuery, [
      { name: "gitUsername", type: sql.NVarChar(100), value: gitUsername },
    ]);

    if (!userResult.recordset || userResult.recordset.length === 0) {
      throw new Error(`User with git_username '${gitUsername}' not found`);
    }

    const userId = userResult.recordset[0].user_id;

    // Now update or insert the contributor record
    const query = `
      MERGE project_contributors AS target
      USING (SELECT @projectId AS project_id, @userId AS user_id) AS source
      ON target.project_id = source.project_id AND target.user_id = source.user_id
      WHEN MATCHED THEN
        UPDATE SET
          commit_count = @commitCount,
          last_commit_date = SYSUTCDATETIME(),
          updated_at = SYSUTCDATETIME()
      WHEN NOT MATCHED THEN
        INSERT (project_id, user_id, commit_count, last_commit_date, active_status, created_at, updated_at)
        VALUES (@projectId, @userId, @commitCount, SYSUTCDATETIME(), 1, SYSUTCDATETIME(), SYSUTCDATETIME())
      OUTPUT inserted.contributor_id, inserted.project_id, inserted.user_id,
             inserted.commit_count, inserted.last_commit_date, inserted.active_status;
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
      { name: "commitCount", type: sql.Int, value: commitCount },
    ]);

    return result.recordset[0] || null;
  }

  /**
   * Bulk update commit counts for multiple contributors
   */
  static async bulkUpdateCommitCounts(updates) {
    const results = [];

    for (const update of updates) {
      try {
        const result = await this.updateCommitCountByUsername(
          update.project_id,
          update.git_username,
          update.commit_count
        );
        results.push({
          success: true,
          project_id: update.project_id,
          git_username: update.git_username,
          data: result,
        });
      } catch (error) {
        results.push({
          success: false,
          project_id: update.project_id,
          git_username: update.git_username,
          error: error.message,
        });
      }
    }

    return results;
  }
}

module.exports = ContributorModel;

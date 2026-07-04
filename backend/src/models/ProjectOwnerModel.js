const database = require("../config/database");
const { sql } = database;

class ProjectOwnerModel {
  /**
   * Add owner to project
   */
  static async create(projectId, userId) {
    const query = `
      INSERT INTO project_owners (project_id, user_id)
      OUTPUT INSERTED.*
      VALUES (@projectId, @userId)
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.recordset[0];
  }

  /**
   * Get owners for a project
   */
  static async getByProject(projectId) {
    const query = `
      SELECT
        po.*,
        u.name as owner_name,
        u.email as owner_email,
        u.git_username
      FROM project_owners po
      JOIN users u ON po.user_id = u.user_id
      WHERE po.project_id = @projectId
      ORDER BY po.assigned_on ASC
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
    ]);

    return result.recordset;
  }

  /**
   * Get projects owned by user
   */
  static async getByUser(userId) {
    const query = `
      SELECT
        p.*,
        po.assigned_on
      FROM projects p
      JOIN project_owners po ON p.project_id = po.project_id
      WHERE po.user_id = @userId
      ORDER BY po.assigned_on DESC
    `;

    const result = await database.executeQuery(query, [
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.recordset;
  }

  /**
   * Check if user is owner of project
   */
  static async isOwner(projectId, userId) {
    const query = `
      SELECT COUNT(*) as count
      FROM project_owners
      WHERE project_id = @projectId AND user_id = @userId
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.recordset[0].count > 0;
  }

  /**
   * Remove owner from project
   */
  static async delete(ownerId) {
    const query = `
      DELETE FROM project_owners WHERE owner_id = @ownerId
    `;

    const result = await database.executeQuery(query, [
      { name: "ownerId", type: sql.Int, value: ownerId },
    ]);

    return result.rowsAffected[0] > 0;
  }

  /**
   * Remove owner by project and user
   */
  static async deleteByProjectAndUser(projectId, userId) {
    const query = `
      DELETE FROM project_owners
      WHERE project_id = @projectId AND user_id = @userId
    `;

    const result = await database.executeQuery(query, [
      { name: "projectId", type: sql.BigInt, value: projectId },
      { name: "userId", type: sql.Int, value: userId },
    ]);

    return result.rowsAffected[0] > 0;
  }
}

module.exports = ProjectOwnerModel;

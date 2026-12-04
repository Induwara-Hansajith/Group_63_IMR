const { sql, getPool } = require('../config/db');
const { TABLES } = require('../config/tableNames');

const REVIEW_COLUMNS = `
  r.ReviewID,
  r.ProjectID,
  p.Title AS ProjectTitle,
  r.ReviewerID,
  COALESCE(rfp.DisplayName, rcp.ContactName, ru.Email) AS ReviewerName,
  r.RevieweeID,
  COALESCE(efp.DisplayName, ecp.ContactName, eu.Email) AS RevieweeName,
  r.Rating,
  r.Comment,
  r.CreatedAt
`;

const REVIEW_JOINS = `
  FROM ${TABLES.REVIEWS} AS r
  INNER JOIN ${TABLES.PROJECTS} AS p ON p.ProjectID = r.ProjectID
  INNER JOIN ${TABLES.USERS} AS ru ON ru.UserID = r.ReviewerID
  LEFT JOIN ${TABLES.FREELANCER_PROFILES} AS rfp ON rfp.UserID = r.ReviewerID
  LEFT JOIN ${TABLES.CLIENT_PROFILES} AS rcp ON rcp.UserID = r.ReviewerID
  INNER JOIN ${TABLES.USERS} AS eu ON eu.UserID = r.RevieweeID
  LEFT JOIN ${TABLES.FREELANCER_PROFILES} AS efp ON efp.UserID = r.RevieweeID
  LEFT JOIN ${TABLES.CLIENT_PROFILES} AS ecp ON ecp.UserID = r.RevieweeID
`;

async function getProjectReviewContext(projectId) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('projectId', sql.BigInt, projectId)
    .query(`
      SELECT
        p.ProjectID,
        p.Title AS ProjectTitle,
        p.ClientID,
        p.Status AS ProjectStatus,
        a.AssignmentID,
        a.FreelancerID,
        a.Status AS AssignmentStatus
      FROM ${TABLES.PROJECTS} AS p
      LEFT JOIN ${TABLES.ASSIGNMENTS} AS a ON a.ProjectID = p.ProjectID
      WHERE p.ProjectID = @projectId
    `);

  return result.recordset[0] || null;
}

async function findReviewByProjectAndReviewer(projectId, reviewerId) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('projectId', sql.BigInt, projectId)
    .input('reviewerId', sql.BigInt, reviewerId)
    .query(`
      SELECT ReviewID, ProjectID, ReviewerID, RevieweeID, Rating, Comment, CreatedAt
      FROM ${TABLES.REVIEWS}
      WHERE ProjectID = @projectId AND ReviewerID = @reviewerId
    `);

  return result.recordset[0] || null;
}

async function findReviewById(reviewId) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('reviewId', sql.BigInt, reviewId)
    .query(`
      SELECT ${REVIEW_COLUMNS}
      ${REVIEW_JOINS}
      WHERE r.ReviewID = @reviewId
    `);

  return result.recordset[0] || null;
}

async function createReview({ projectId, reviewerId, revieweeId, rating, comment }) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('projectId', sql.BigInt, projectId)
    .input('reviewerId', sql.BigInt, reviewerId)
    .input('revieweeId', sql.BigInt, revieweeId)
    .input('rating', sql.TinyInt, rating)
    .input('comment', sql.NVarChar(2000), comment || null)
    .query(`
      INSERT INTO ${TABLES.REVIEWS}
        (ProjectID, ReviewerID, RevieweeID, Rating, Comment)
      OUTPUT INSERTED.*
      VALUES
        (@projectId, @reviewerId, @revieweeId, @rating, @comment)
    `);

  const inserted = result.recordset[0];
  if (!inserted) return null;
  return (await findReviewById(inserted.ReviewID)) || inserted;
}

async function getReviewsForUser(userId) {
  const pool = await getPool();

  const [reviewsResult, summaryResult] = await Promise.all([
    pool
      .request()
      .input('userId', sql.BigInt, userId)
      .query(`
        SELECT ${REVIEW_COLUMNS}
        ${REVIEW_JOINS}
        WHERE r.RevieweeID = @userId
        ORDER BY r.CreatedAt DESC
      `),
    pool
      .request()
      .input('userId', sql.BigInt, userId)
      .query(`
        SELECT
          dbo.fn_UserAverageRating(@userId) AS AverageRating,
          COUNT(*) AS TotalReviews
        FROM ${TABLES.REVIEWS}
        WHERE RevieweeID = @userId
      `),
  ]);

  const summary = summaryResult.recordset[0] || { AverageRating: null, TotalReviews: 0 };

  return {
    userId: Number(userId),
    averageRating: summary.AverageRating !== null ? Number(summary.AverageRating) : null,
    totalReviews: Number(summary.TotalReviews),
    reviews: reviewsResult.recordset,
  };
}

async function getReviewsByReviewer(reviewerId) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('reviewerId', sql.BigInt, reviewerId)
    .query(`
      SELECT ${REVIEW_COLUMNS}
      ${REVIEW_JOINS}
      WHERE r.ReviewerID = @reviewerId
      ORDER BY r.CreatedAt DESC
    `);

  return result.recordset;
}

async function getReviewsForProject(projectId) {
  const pool = await getPool();

  const [reviewsResult, summaryResult] = await Promise.all([
    pool
      .request()
      .input('projectId', sql.BigInt, projectId)
      .query(`
        SELECT ${REVIEW_COLUMNS}
        ${REVIEW_JOINS}
        WHERE r.ProjectID = @projectId
        ORDER BY r.CreatedAt DESC
      `),
    pool
      .request()
      .input('projectId', sql.BigInt, projectId)
      .query(`
        SELECT
          CAST(AVG(CAST(Rating AS DECIMAL(4,2))) AS DECIMAL(3,2)) AS AverageRating,
          COUNT(*) AS TotalReviews
        FROM ${TABLES.REVIEWS}
        WHERE ProjectID = @projectId
      `),
  ]);

  const summary = summaryResult.recordset[0] || { AverageRating: null, TotalReviews: 0 };

  return {
    projectId: Number(projectId),
    averageRating: summary.AverageRating !== null ? Number(summary.AverageRating) : null,
    totalReviews: Number(summary.TotalReviews),
    reviews: reviewsResult.recordset,
  };
}

async function listRecentReviews(limit = 20) {
  const parsed = Number.parseInt(limit, 10);
  const safeLimit = Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, 100) : 20;
  const pool = await getPool();
  const result = await pool
    .request()
    .input('limit', sql.Int, safeLimit)
    .query(`
      SELECT TOP (@limit) ${REVIEW_COLUMNS}
      ${REVIEW_JOINS}
      ORDER BY r.CreatedAt DESC
    `);

  return result.recordset;
}

module.exports = {
  getProjectReviewContext,
  findReviewByProjectAndReviewer,
  findReviewById,
  createReview,
  getReviewsForUser,
  getReviewsByReviewer,
  getReviewsForProject,
  listRecentReviews,
};
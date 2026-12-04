const bcrypt = require("bcryptjs");
const { sql, poolPromise } = require("../../config/db");

const VALID_ROLES = ["freelancer", "client", "admin", "manager"];
const VALID_ACCOUNT_STATUSES = ["active", "suspended", "closed"];
const VALID_AVAILABILITY = ["available", "busy", "unavailable"];

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeOptionalString(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function formatAccountRow(row, skills = []) {
  if (!row) return null;

  const isFreelancer = row.role === "freelancer";
  const isClient = row.role === "client";

  return {
    userId: Number(row.userId),
    email: row.email,
    role: row.role,
    accountStatus: row.accountStatus,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    displayName: row.displayName,
    averageRating: row.averageRating !== null && row.averageRating !== undefined ? Number(row.averageRating) : 0,
    completedProjects: Number(row.completedProjects || 0),
    ...(isFreelancer
      ? {
          biography: row.biography || "",
          bio: row.biography || "",
          experienceYears:
            row.experienceYears !== null && row.experienceYears !== undefined
              ? Number(row.experienceYears)
              : 0,
          hourlyRate:
            row.hourlyRate !== null && row.hourlyRate !== undefined
              ? Number(row.hourlyRate)
              : 0,
          currencyCode: row.currencyCode || "USD",
          availabilityStatus: row.availabilityStatus || "available",
          availability: row.availabilityStatus || "available",
          portfolioURL: row.portfolioURL || "",
          portfolioUrl: row.portfolioURL || "",
          skills,
        }
      : {}),
    ...(isClient
      ? {
          organizationName: row.organizationName || "",
          companyName: row.organizationName || "",
          contactName: row.contactName || row.displayName || "",
          phone: row.phone || "",
          websiteURL: row.websiteURL || "",
          website: row.websiteURL || "",
          billingAddress: row.billingAddress || "",
        }
      : {}),
  };
}

async function getFreelancerSkills(pool, userId) {
  const result = await pool
    .request()
    .input("userId", sql.BigInt, userId)
    .query(`
      SELECT s.SkillName
      FROM dbo.FreelancerSkills AS fs
      INNER JOIN dbo.AISkills AS s ON s.SkillID = fs.SkillID
      WHERE fs.FreelancerID = @userId
      ORDER BY s.SkillName;
    `);

  return result.recordset.map((row) => row.SkillName);
}

async function getMyProfile(userId) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input("UserID", sql.BigInt, userId)
    .execute("dbo.sp_GetAccountOverview");

  const row = result.recordset[0];
  if (!row) {
    throw createHttpError(404, "Account not found.");
  }

  const skills = row.role === "freelancer" ? await getFreelancerSkills(pool, userId) : [];
  return formatAccountRow(row, skills);
}

async function updateMyProfile(userId, role, payload) {
  const pool = await poolPromise;

  if (role === "freelancer") {
    const displayName = normalizeOptionalString(payload.displayName);
    if (!displayName) {
      throw createHttpError(400, "Display name is required.");
    }

    const biography = normalizeOptionalString(payload.biography ?? payload.bio);
    const portfolioURL = normalizeOptionalString(payload.portfolioURL ?? payload.portfolioUrl);
    const currencyCode = normalizeOptionalString(payload.currencyCode)?.toUpperCase() || "USD";
    const availabilityStatus = String(
      payload.availabilityStatus ?? payload.availability ?? "available"
    )
      .trim()
      .toLowerCase();

    if (currencyCode.length !== 3) {
      throw createHttpError(400, "Currency code must be a 3-letter code.");
    }

    if (!VALID_AVAILABILITY.includes(availabilityStatus)) {
      throw createHttpError(400, "Availability must be available, busy, or unavailable.");
    }

    const rawExperience = payload.experienceYears;
    const experienceYears =
      rawExperience === undefined || rawExperience === null || rawExperience === ""
        ? null
        : Number(rawExperience);
    if (experienceYears !== null && (!Number.isFinite(experienceYears) || experienceYears < 0)) {
      throw createHttpError(400, "Experience years must be a non-negative number.");
    }

    const rawHourlyRate = payload.hourlyRate;
    const hourlyRate =
      rawHourlyRate === undefined || rawHourlyRate === null || rawHourlyRate === ""
        ? null
        : Number(rawHourlyRate);
    if (hourlyRate !== null && (!Number.isFinite(hourlyRate) || hourlyRate < 0)) {
      throw createHttpError(400, "Hourly rate must be a non-negative number.");
    }

    const updateResult = await pool
      .request()
      .input("userId", sql.BigInt, userId)
      .input("displayName", sql.NVarChar(120), displayName)
      .input("biography", sql.NVarChar(sql.MAX), biography)
      .input("experienceYears", sql.Decimal(4, 1), experienceYears)
      .input("hourlyRate", sql.Decimal(12, 2), hourlyRate)
      .input("currencyCode", sql.Char(3), currencyCode)
      .input("availabilityStatus", sql.NVarChar(20), availabilityStatus)
      .input("portfolioURL", sql.NVarChar(500), portfolioURL)
      .query(`
        UPDATE dbo.FreelancerProfiles
        SET
          DisplayName = @displayName,
          Biography = @biography,
          ExperienceYears = @experienceYears,
          HourlyRate = @hourlyRate,
          CurrencyCode = @currencyCode,
          AvailabilityStatus = @availabilityStatus,
          PortfolioURL = @portfolioURL,
          UpdatedAt = SYSUTCDATETIME()
        WHERE UserID = @userId;

        UPDATE dbo.Users
        SET UpdatedAt = SYSUTCDATETIME()
        WHERE UserID = @userId;
      `);

    if (updateResult.rowsAffected[0] === 0) {
      throw createHttpError(404, "Freelancer profile not found.");
    }

    return getMyProfile(userId);
  }

  if (role === "client") {
    const contactName = normalizeOptionalString(payload.contactName ?? payload.displayName);
    if (!contactName) {
      throw createHttpError(400, "Contact name is required.");
    }

    const organizationName = normalizeOptionalString(payload.organizationName ?? payload.companyName);
    const phone = normalizeOptionalString(payload.phone);
    const websiteURL = normalizeOptionalString(payload.websiteURL ?? payload.website);
    const billingAddress = normalizeOptionalString(payload.billingAddress);

    const updateResult = await pool
      .request()
      .input("userId", sql.BigInt, userId)
      .input("organizationName", sql.NVarChar(200), organizationName)
      .input("contactName", sql.NVarChar(120), contactName)
      .input("phone", sql.NVarChar(40), phone)
      .input("websiteURL", sql.NVarChar(500), websiteURL)
      .input("billingAddress", sql.NVarChar(500), billingAddress)
      .query(`
        UPDATE dbo.ClientProfiles
        SET
          OrganizationName = @organizationName,
          ContactName = @contactName,
          Phone = @phone,
          WebsiteURL = @websiteURL,
          BillingAddress = @billingAddress,
          UpdatedAt = SYSUTCDATETIME()
        WHERE UserID = @userId;

        UPDATE dbo.Users
        SET UpdatedAt = SYSUTCDATETIME()
        WHERE UserID = @userId;
      `);

    if (updateResult.rowsAffected[0] === 0) {
      throw createHttpError(404, "Client profile not found.");
    }

    return getMyProfile(userId);
  }

  throw createHttpError(400, "Profile editing is available for freelancer and client accounts.");
}

async function getPublicFreelancerProfile(userId) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input("UserID", sql.BigInt, userId)
    .execute("dbo.sp_GetAccountOverview");

  const row = result.recordset[0];
  if (!row || row.role !== "freelancer" || row.accountStatus !== "active") {
    throw createHttpError(404, "Freelancer profile not found.");
  }

  const skills = await getFreelancerSkills(pool, userId);
  const formatted = formatAccountRow(row, skills);
  delete formatted.email;
  return formatted;
}

async function getPublicClientProfile(userId) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input("UserID", sql.BigInt, userId)
    .execute("dbo.sp_GetAccountOverview");

  const row = result.recordset[0];
  if (!row || row.role !== "client" || row.accountStatus !== "active") {
    throw createHttpError(404, "Client profile not found.");
  }

  const formatted = formatAccountRow(row);
  delete formatted.email;
  delete formatted.phone;
  delete formatted.billingAddress;
  return formatted;
}

async function listPublicFreelancers({ q, availability } = {}) {
  const pool = await poolPromise;
  const req = pool.request();
  const conditions = [
    "r.RoleName = N'freelancer'",
    "u.AccountStatus = N'active'",
  ];

  const trimmedQuery = normalizeOptionalString(q);
  if (trimmedQuery) {
    req.input("q", sql.NVarChar(200), `%${trimmedQuery}%`);
    conditions.push(`(
      fp.DisplayName LIKE @q
      OR fp.Biography LIKE @q
      OR EXISTS (
        SELECT 1
        FROM dbo.FreelancerSkills AS fs2
        INNER JOIN dbo.AISkills AS s2 ON s2.SkillID = fs2.SkillID
        WHERE fs2.FreelancerID = u.UserID
          AND s2.SkillName LIKE @q
      )
    )`);
  }

  const normalizedAvailability = normalizeOptionalString(availability)?.toLowerCase();
  if (normalizedAvailability) {
    if (!VALID_AVAILABILITY.includes(normalizedAvailability)) {
      throw createHttpError(400, "Invalid availability filter.");
    }
    req.input("availability", sql.NVarChar(20), normalizedAvailability);
    conditions.push("fp.AvailabilityStatus = @availability");
  }

  const result = await req.query(`
    SELECT
      u.UserID AS userId,
      fp.DisplayName AS displayName,
      fp.Biography AS biography,
      fp.ExperienceYears AS experienceYears,
      fp.HourlyRate AS hourlyRate,
      fp.CurrencyCode AS currencyCode,
      fp.AvailabilityStatus AS availabilityStatus,
      fp.PortfolioURL AS portfolioURL,
      dbo.fn_UserAverageRating(u.UserID) AS averageRating,
      (
        SELECT COUNT(*)
        FROM dbo.ProjectAssignments AS pa
        WHERE pa.FreelancerID = u.UserID
          AND pa.Status = N'completed'
      ) AS completedProjects
    FROM dbo.Users AS u
    INNER JOIN dbo.Roles AS r ON r.RoleID = u.RoleID
    INNER JOIN dbo.FreelancerProfiles AS fp ON fp.UserID = u.UserID
    WHERE ${conditions.join(" AND ")}
    ORDER BY averageRating DESC, fp.DisplayName ASC;
  `);

  const skillsResult = await pool.request().query(`
    SELECT fs.FreelancerID, s.SkillName
    FROM dbo.FreelancerSkills AS fs
    INNER JOIN dbo.AISkills AS s ON s.SkillID = fs.SkillID
    ORDER BY s.SkillName;
  `);

  const skillsByFreelancer = new Map();
  for (const row of skillsResult.recordset) {
    const id = Number(row.FreelancerID);
    if (!skillsByFreelancer.has(id)) {
      skillsByFreelancer.set(id, []);
    }
    skillsByFreelancer.get(id).push(row.SkillName);
  }

  return result.recordset.map((row) => ({
    userId: Number(row.userId),
    displayName: row.displayName,
    biography: row.biography || "",
    bio: row.biography || "",
    experienceYears:
      row.experienceYears !== null && row.experienceYears !== undefined
        ? Number(row.experienceYears)
        : 0,
    hourlyRate:
      row.hourlyRate !== null && row.hourlyRate !== undefined
        ? Number(row.hourlyRate)
        : 0,
    currencyCode: row.currencyCode || "USD",
    availabilityStatus: row.availabilityStatus,
    availability: row.availabilityStatus,
    portfolioURL: row.portfolioURL || "",
    portfolioUrl: row.portfolioURL || "",
    averageRating:
      row.averageRating !== null && row.averageRating !== undefined
        ? Number(row.averageRating)
        : 0,
    completedProjects: Number(row.completedProjects || 0),
    skills: skillsByFreelancer.get(Number(row.userId)) || [],
  }));
}

async function listManagedUsers({ role, status } = {}) {
  const pool = await poolPromise;
  const req = pool.request();
  const conditions = [];

  if (role) {
    const normalizedRole = String(role).trim().toLowerCase();
    if (!VALID_ROLES.includes(normalizedRole)) {
      throw createHttpError(400, "Invalid role filter.");
    }
    req.input("role", sql.NVarChar(30), normalizedRole);
    conditions.push("r.RoleName = @role");
  }

  if (status) {
    const normalizedStatus = String(status).trim().toLowerCase();
    if (!VALID_ACCOUNT_STATUSES.includes(normalizedStatus)) {
      throw createHttpError(400, "Invalid account status filter.");
    }
    req.input("status", sql.NVarChar(20), normalizedStatus);
    conditions.push("u.AccountStatus = @status");
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await req.query(`
    SELECT
      u.UserID AS userId,
      u.Email AS email,
      r.RoleName AS role,
      u.AccountStatus AS accountStatus,
      u.CreatedAt AS createdAt,
      COALESCE(fp.DisplayName, cp.ContactName, u.Email) AS displayName,
      cp.OrganizationName AS organizationName
    FROM dbo.Users AS u
    INNER JOIN dbo.Roles AS r ON r.RoleID = u.RoleID
    LEFT JOIN dbo.FreelancerProfiles AS fp ON fp.UserID = u.UserID
    LEFT JOIN dbo.ClientProfiles AS cp ON cp.UserID = u.UserID
    ${whereClause}
    ORDER BY u.UserID ASC;
  `);

  return result.recordset.map((row) => ({
    ...row,
    userId: Number(row.userId),
  }));
}

async function createManagedUser(payload) {
  const email =
    typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  const role =
    typeof payload.role === "string" ? payload.role.trim().toLowerCase() : "";
  const accountStatus =
    typeof payload.accountStatus === "string"
      ? payload.accountStatus.trim().toLowerCase()
      : "active";

  if (!email || !password || !VALID_ROLES.includes(role)) {
    throw createHttpError(400, "Provide a valid email, password, and role.");
  }

  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw createHttpError(
      400,
      "Password must be at least 12 characters and at most 72 UTF-8 bytes."
    );
  }

  if (!VALID_ACCOUNT_STATUSES.includes(accountStatus)) {
    throw createHttpError(400, "Account status must be active, suspended, or closed.");
  }

  const displayName = normalizeOptionalString(payload.displayName);
  const contactName = normalizeOptionalString(payload.contactName ?? payload.displayName);
  const organizationName = normalizeOptionalString(
    payload.organizationName ?? payload.companyName
  );

  if (role === "freelancer" && !displayName) {
    throw createHttpError(400, "Freelancer accounts require a displayName.");
  }
  if (role === "client" && !contactName) {
    throw createHttpError(400, "Client accounts require a contactName.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const pool = await poolPromise;

  try {
    const result = await pool
      .request()
      .input("RoleName", sql.NVarChar(30), role)
      .input("Email", sql.NVarChar(320), email)
      .input("PasswordHash", sql.NVarChar(255), passwordHash)
      .input("DisplayName", sql.NVarChar(120), displayName)
      .input("ContactName", sql.NVarChar(120), contactName)
      .input("OrganizationName", sql.NVarChar(200), organizationName)
      .input("AccountStatus", sql.NVarChar(20), accountStatus)
      .execute("dbo.sp_CreateUserAccount");

    const created = result.recordset[0];
    return {
      ...created,
      userId: Number(created.userId),
    };
  } catch (error) {
    if (error.number === 2601 || error.number === 2627) {
      throw createHttpError(409, "That email is already registered.");
    }
    throw error;
  }
}

async function updateManagedUserStatus(adminUserId, targetUserId, nextStatus) {
  const status = String(nextStatus || "").trim().toLowerCase();
  if (!VALID_ACCOUNT_STATUSES.includes(status)) {
    throw createHttpError(400, "Account status must be active, suspended, or closed.");
  }

  if (Number(adminUserId) === Number(targetUserId) && status !== "active") {
    throw createHttpError(400, "You cannot suspend or close your own admin account.");
  }

  const pool = await poolPromise;
  const result = await pool
    .request()
    .input("userId", sql.BigInt, targetUserId)
    .input("status", sql.NVarChar(20), status)
    .query(`
      UPDATE dbo.Users
      SET
        AccountStatus = @status,
        UpdatedAt = SYSUTCDATETIME()
      OUTPUT
        INSERTED.UserID AS userId,
        INSERTED.Email AS email,
        INSERTED.AccountStatus AS accountStatus,
        INSERTED.UpdatedAt AS updatedAt
      WHERE UserID = @userId;
    `);

  if (result.recordset.length === 0) {
    throw createHttpError(404, "User account not found.");
  }

  const updated = result.recordset[0];
  return {
    ...updated,
    userId: Number(updated.userId),
  };
}

module.exports = {
  getMyProfile,
  updateMyProfile,
  getPublicFreelancerProfile,
  getPublicClientProfile,
  listPublicFreelancers,
  listManagedUsers,
  createManagedUser,
  updateManagedUserStatus,
};
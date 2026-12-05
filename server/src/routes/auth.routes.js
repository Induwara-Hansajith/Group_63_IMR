const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sql, poolPromise } = require("../config/db");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

function makeToken(user) {
  return jwt.sign(
    {
      userId: user.userId,
      role: user.role,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      subject: String(user.userId),
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    }
  );
}

router.get("/me", requireAuth, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("UserID", sql.BigInt, req.user.userid)
      .execute("dbo.sp_GetAccountOverview");

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Account not found." });
    }

    const account = result.recordset[0];
    return res.json({
      user: {
        ...account,
        userId: Number(account.userId),
      },
    });
  } catch {
    return res.status(500).json({ message: "Could not load account." });
  }
});

router.post("/register", async (req, res) => {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";
  const role =
    typeof req.body.role === "string" ? req.body.role.trim().toLowerCase() : "";
  const profile = req.body.profile || {};

  if (!email || !password || !["freelancer", "client"].includes(role)) {
    return res.status(400).json({
      message: "Provide an email, password, and role of freelancer or client.",
    });
  }

  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      message: "Password must be at least 12 characters and at most 72 UTF-8 bytes.",
    });
  }

  const rawDisplayName =
    typeof profile.displayName === "string"
      ? profile.displayName
      : typeof req.body.displayName === "string"
        ? req.body.displayName
        : "";
  const rawContactName =
    typeof profile.contactName === "string"
      ? profile.contactName
      : typeof req.body.contactName === "string"
        ? req.body.contactName
        : typeof req.body.displayName === "string"
          ? req.body.displayName
          : "";
  const rawOrganizationName =
    typeof profile.organizationName === "string"
      ? profile.organizationName
      : typeof req.body.organizationName === "string"
        ? req.body.organizationName
        : typeof req.body.companyName === "string"
          ? req.body.companyName
          : "";

  if (role === "freelancer" && !rawDisplayName.trim()) {
    return res.status(400).json({
      message: "Freelancers must provide profile.displayName.",
    });
  }

  if (role === "client" && !rawContactName.trim()) {
    return res.status(400).json({
      message: "Clients must provide profile.contactName.",
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const pool = await poolPromise;

    const result = await pool
      .request()
      .input("RoleName", sql.NVarChar(30), role)
      .input("Email", sql.NVarChar(320), email)
      .input("PasswordHash", sql.NVarChar(255), passwordHash)
      .input("DisplayName", sql.NVarChar(120), rawDisplayName.trim() || null)
      .input("ContactName", sql.NVarChar(120), rawContactName.trim() || null)
      .input("OrganizationName", sql.NVarChar(200), rawOrganizationName.trim() || null)
      .input("AccountStatus", sql.NVarChar(20), "active")
      .execute("dbo.sp_CreateUserAccount");

    const created = result.recordset[0];
    const user = {
      userId: Number(created.userId),
      email: created.email,
      role: created.role,
      displayName: created.displayName,
    };

    return res.status(201).json({
      user,
      token: makeToken(user),
    });
  } catch (error) {
    if (error.number === 2601 || error.number === 2627) {
      return res.status(409).json({ message: "That email is already registered." });
    }
    if (error.number === 51005) {
      return res.status(500).json({ message: "Account role is not configured." });
    }
    return res.status(500).json({ message: "Could not create the account." });
  }
});

router.post("/login", async (req, res) => {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("email", sql.NVarChar(320), email)
      .query(`
        SELECT
          u.UserID,
          u.Email,
          u.PasswordHash,
          u.AccountStatus,
          r.RoleName,
          COALESCE(fp.DisplayName, cp.ContactName, u.Email) AS DisplayName
        FROM dbo.Users AS u
        INNER JOIN dbo.Roles AS r ON r.RoleID = u.RoleID
        LEFT JOIN dbo.FreelancerProfiles AS fp ON fp.UserID = u.UserID
        LEFT JOIN dbo.ClientProfiles AS cp ON cp.UserID = u.UserID
        WHERE u.Email = @email;
      `);

    const account = result.recordset[0];

    if (!account || !(await bcrypt.compare(password, account.PasswordHash))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    if (account.AccountStatus !== "active") {
      return res.status(403).json({ message: "This account is not active." });
    }

    const user = {
      userId: Number(account.UserID),
      email: account.Email,
      role: account.RoleName,
      displayName: account.DisplayName,
    };

    return res.json({ user, token: makeToken(user) });
  } catch {
    return res.status(500).json({ message: "Could not sign in." });
  }
});

module.exports = router;
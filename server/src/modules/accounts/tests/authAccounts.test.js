const express = require("express");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = process.env.JWT_SECRET || "member1-test-jwt-secret";

const mockRequest = {
  input: jest.fn().mockReturnThis(),
  execute: jest.fn(),
  query: jest.fn(),
};

jest.mock("../../../config/db", () => ({
  sql: {
    BigInt: "BigInt",
    NVarChar: () => "NVarChar",
  },
  poolPromise: Promise.resolve({
    request: jest.fn(() => mockRequest),
  }),
}));

jest.mock("../accounts.service");

const authRoutes = require("../../../routes/auth.routes");
const accountRoutes = require("../accounts.routes");
const accountsService = require("../accounts.service");

function makeTestApp() {
  const app = express();
  app.use(express.json());
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", authRoutes);
  app.use("/api/accounts", accountRoutes);
  return app;
}

function makeSignedToken({ userId = 1, role = "client", email = "client@example.com" }) {
  return jwt.sign({ userId, role, email }, process.env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: "1h",
  });
}

describe("Member 1 Auth & Accounts API", () => {
  const app = makeTestApp();

  beforeEach(() => {
    jest.clearAllMocks();
    mockRequest.input.mockReturnThis();
  });

  test("GET /api/health returns ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("POST /api/auth/register rejects short password or unsupported role", async () => {
    const badRole = await request(app)
      .post("/api/auth/register")
      .send({ email: "a@b.com", password: "StrongPassword123!", role: "admin" });
    expect(badRole.status).toBe(400);

    const shortPw = await request(app)
      .post("/api/auth/register")
      .send({ email: "a@b.com", password: "short", role: "freelancer", displayName: "Test" });
    expect(shortPw.status).toBe(400);
  });

  test("POST /api/auth/register creates freelancer account and returns JWT", async () => {
    mockRequest.execute.mockResolvedValue({
      recordset: [
        {
          userId: "12",
          email: "new.dev@example.com",
          role: "freelancer",
          displayName: "New Dev",
        },
      ],
    });

    const res = await request(app)
      .post("/api/auth/register")
      .send({
        email: "New.Dev@Example.com",
        password: "StrongPassword123!",
        role: "freelancer",
        profile: { displayName: "New Dev" },
      });

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      userId: 12,
      email: "new.dev@example.com",
      role: "freelancer",
      displayName: "New Dev",
    });
    expect(typeof res.body.token).toBe("string");
  });

  test("POST /api/auth/register returns 409 on duplicate email", async () => {
    mockRequest.execute.mockRejectedValue({ number: 2627 });

    const res = await request(app)
      .post("/api/auth/register")
      .send({
        email: "dup@example.com",
        password: "StrongPassword123!",
        role: "client",
        profile: { contactName: "Client One" },
      });

    expect(res.status).toBe(409);
  });

  test("POST /api/auth/login validates credentials and active status", async () => {
    const hash = await bcrypt.hash("CorrectPass123!", 4);
    mockRequest.query.mockResolvedValue({
      recordset: [
        {
          UserID: "5",
          Email: "client@example.com",
          PasswordHash: hash,
          AccountStatus: "active",
          RoleName: "client",
          DisplayName: "Client Five",
        },
      ],
    });

    const ok = await request(app)
      .post("/api/auth/login")
      .send({ email: "client@example.com", password: "CorrectPass123!" });
    expect(ok.status).toBe(200);
    expect(ok.body.user.userId).toBe(5);
    expect(typeof ok.body.token).toBe("string");

    const bad = await request(app)
      .post("/api/auth/login")
      .send({ email: "client@example.com", password: "WrongPassword!" });
    expect(bad.status).toBe(401);
  });

  test("GET /api/auth/me requires valid Bearer token", async () => {
    const unauth = await request(app).get("/api/auth/me");
    expect(unauth.status).toBe(401);

    mockRequest.execute.mockResolvedValue({
      recordset: [{ userId: 5, email: "client@example.com", role: "client" }],
    });
    const token = makeSignedToken({ userId: 5, role: "client" });
    const ok = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);
    expect(ok.status).toBe(200);
    expect(ok.body.user.userId).toBe(5);
  });

  test("GET & PUT /api/accounts/profile enforce auth and delegate to service", async () => {
    const unauth = await request(app).get("/api/accounts/profile");
    expect(unauth.status).toBe(401);

    accountsService.getMyProfile.mockResolvedValue({ userId: 3, role: "freelancer", displayName: "Ada" });
    accountsService.updateMyProfile.mockResolvedValue({ userId: 3, role: "freelancer", headline: "ML Engineer" });

    const token = makeSignedToken({ userId: 3, role: "freelancer", email: "ada@example.com" });
    const getRes = await request(app)
      .get("/api/accounts/profile")
      .set("Authorization", `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.displayName).toBe("Ada");

    const putRes = await request(app)
      .put("/api/accounts/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ headline: "ML Engineer" });
    expect(putRes.status).toBe(200);
    expect(putRes.body.headline).toBe("ML Engineer");
  });

  test("GET /api/accounts/freelancers returns public directory", async () => {
    accountsService.listPublicFreelancers.mockResolvedValue([{ userId: 3, displayName: "Ada" }]);
    const res = await request(app).get("/api/accounts/freelancers");
    expect(res.status).toBe(200);
    expect(res.body.freelancers).toHaveLength(1);
  });

  test("Admin user routes enforce role permissions", async () => {
    const clientToken = makeSignedToken({ userId: 1, role: "client" });
    const adminToken = makeSignedToken({ userId: 9, role: "admin" });

    const deniedList = await request(app)
      .get("/api/accounts/users")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(deniedList.status).toBe(403);

    accountsService.listManagedUsers.mockResolvedValue([{ userId: 1, role: "client" }]);
    const okList = await request(app)
      .get("/api/accounts/users")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(okList.status).toBe(200);
    expect(okList.body.users).toHaveLength(1);

    accountsService.createManagedUser.mockResolvedValue({ userId: 10, role: "manager", email: "mgr@example.com" });
    const okCreate = await request(app)
      .post("/api/accounts/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ role: "manager", email: "mgr@example.com", password: "StrongPassword123!" });
    expect(okCreate.status).toBe(201);
    expect(okCreate.body.user.role).toBe("manager");

    accountsService.updateManagedUserStatus.mockResolvedValue({ userId: 1, accountStatus: "suspended" });
    const okStatus = await request(app)
      .patch("/api/accounts/users/1/status")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "suspended" });
    expect(okStatus.status).toBe(200);
    expect(okStatus.body.user.accountStatus).toBe("suspended");
  });
});
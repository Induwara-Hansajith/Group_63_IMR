const { sql, poolPromise } = require("../../config/db");

const VALID_BUDGET_TYPES = ["fixed", "hourly"];
const VALID_STATUSES = ["draft", "open", "in_progress", "completed", "cancelled", "closed"];

const BASE_SELECT = `
  SELECT
    p.ProjectID,
    p.ClientID,
    p.Title,
    p.Description,
    p.BudgetType,
    p.BudgetMin,
    p.BudgetMax,
    p.CurrencyCode,
    p.Deadline,
    p.Status,
    p.CreatedAt,
    p.UpdatedAt,
    cp.ContactName AS ClientName,
    cp.OrganizationName AS ClientCompany,
    dbo.fn_UserAverageRating(p.ClientID) AS ClientRating,
    (SELECT COUNT(*) FROM dbo.Proposals AS pr WHERE pr.ProjectID = p.ProjectID) AS ProposalsCount
  FROM dbo.Projects AS p
  INNER JOIN dbo.ClientProfiles AS cp ON cp.UserID = p.ClientID
`;

function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function normalizeOptionalString(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function handleSqlError(res, error, fallbackMessage) {
  if (error.number === 547) {
    return res.status(400).json({ message: "Invalid reference or constraint value." });
  }
  console.error(error);
  return res.status(500).json({ message: fallbackMessage });
}

async function loadProjectExtras(pool, projectIds) {
  if (!projectIds.length) {
    return { skillsByProject: new Map(), deliverablesByProject: new Map(), categoryByProject: new Map() };
  }

  const [skillsRes, reqsRes] = await Promise.all([
    pool.request().query(`
      SELECT prs.ProjectID, s.SkillName, sc.CategoryName
      FROM dbo.ProjectRequiredSkills AS prs
      INNER JOIN dbo.AISkills AS s ON s.SkillID = prs.SkillID
      INNER JOIN dbo.SkillCategories AS sc ON sc.SkillCategoryID = s.SkillCategoryID
      ORDER BY s.SkillName;
    `),
    pool.request().query(`
      SELECT ProjectID, RequirementText
      FROM dbo.ProjectRequirements
      ORDER BY RequirementID;
    `),
  ]);

  const idSet = new Set(projectIds.map(Number));
  const skillsByProject = new Map();
  const deliverablesByProject = new Map();
  const categoryByProject = new Map();

  for (const row of skillsRes.recordset) {
    const pid = Number(row.ProjectID);
    if (!idSet.has(pid)) continue;
    if (!skillsByProject.has(pid)) skillsByProject.set(pid, []);
    skillsByProject.get(pid).push(row.SkillName);
    if (!categoryByProject.has(pid)) categoryByProject.set(pid, row.CategoryName);
  }

  for (const row of reqsRes.recordset) {
    const pid = Number(row.ProjectID);
    if (!idSet.has(pid)) continue;
    if (!deliverablesByProject.has(pid)) deliverablesByProject.set(pid, []);
    deliverablesByProject.get(pid).push(row.RequirementText);
  }

  return { skillsByProject, deliverablesByProject, categoryByProject };
}

const getAllProjects = async (req, res) => {
  try {
    const pool = await poolPromise;
    const request = pool.request();
    const conditions = [];

    const q = normalizeOptionalString(req.query.q ?? req.query.title);
    if (q) {
      request.input("q", sql.NVarChar(200), `%${q}%`);
      conditions.push("(p.Title LIKE @q OR p.Description LIKE @q)");
    }

    const status = normalizeOptionalString(req.query.status)?.toLowerCase();
    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid project status filter." });
      }
      request.input("status", sql.NVarChar(20), status);
      conditions.push("p.Status = @status");
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await request.query(`${BASE_SELECT} ${whereClause} ORDER BY p.ProjectID DESC;`);

    const ids = result.recordset.map((row) => row.ProjectID);
    const { skillsByProject, deliverablesByProject, categoryByProject } = await loadProjectExtras(pool, ids);

    const projects = result.recordset.map((row) => {
      const pid = Number(row.ProjectID);
      return {
        ...row,
        skills: skillsByProject.get(pid) || [],
        deliverables: deliverablesByProject.get(pid) || [],
        category: categoryByProject.get(pid) || "AI",
      };
    });

    return res.status(200).json(projects);
  } catch (error) {
    return handleSqlError(res, error, "Failed to retrieve projects.");
  }
};

const getProjectById = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("id", sql.BigInt, id)
      .query(`${BASE_SELECT} WHERE p.ProjectID = @id;`);

    const project = result.recordset[0];
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    const { skillsByProject, deliverablesByProject, categoryByProject } = await loadProjectExtras(pool, [id]);

    return res.status(200).json({
      ...project,
      skills: skillsByProject.get(id) || [],
      deliverables: deliverablesByProject.get(id) || [],
      category: categoryByProject.get(id) || "AI",
    });
  } catch (error) {
    return handleSqlError(res, error, "Failed to retrieve project.");
  }
};

const createProject = async (req, res) => {
  const clientId =
    req.user?.role === "admin"
      ? parsePositiveInt(req.body.ClientID ?? req.body.clientId ?? req.user?.userid)
      : parsePositiveInt(req.user?.userid ?? req.body.ClientID ?? req.body.clientId);

  if (!clientId) {
    return res.status(401).json({ message: "Authenticated client ID is required." });
  }

  const title = normalizeOptionalString(req.body.title ?? req.body.Title);
  const description = normalizeOptionalString(req.body.description ?? req.body.Description);
  const budgetType = String(req.body.budgetType ?? req.body.BudgetType ?? "fixed").trim().toLowerCase();
  const currencyCode = String(req.body.currency ?? req.body.CurrencyCode ?? "USD").trim().toUpperCase();
  const deadline = normalizeOptionalString(req.body.deadline ?? req.body.Deadline);
  const status = String(req.body.status ?? req.body.Status ?? "open").trim().toLowerCase();

  const rawMin = req.body.budgetMin ?? req.body.BudgetMin;
  const rawMax = req.body.budgetMax ?? req.body.BudgetMax;
  const budgetMin = rawMin === undefined || rawMin === null || rawMin === "" ? null : Number(rawMin);
  const budgetMax = rawMax === undefined || rawMax === null || rawMax === "" ? null : Number(rawMax);

  if (!title || !description) {
    return res.status(400).json({ message: "Title and description are required." });
  }
  if (!VALID_BUDGET_TYPES.includes(budgetType)) {
    return res.status(400).json({ message: "budgetType must be fixed or hourly." });
  }
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid project status." });
  }
  if (currencyCode.length !== 3) {
    return res.status(400).json({ message: "Currency code must be a 3-letter ISO code." });
  }
  if (budgetMin !== null && (!Number.isFinite(budgetMin) || budgetMin < 0)) {
    return res.status(400).json({ message: "budgetMin must be a non-negative number." });
  }
  if (budgetMax !== null && (!Number.isFinite(budgetMax) || budgetMax < 0)) {
    return res.status(400).json({ message: "budgetMax must be a non-negative number." });
  }
  if (budgetMin !== null && budgetMax !== null && budgetMax < budgetMin) {
    return res.status(400).json({ message: "budgetMax cannot be less than budgetMin." });
  }

  const deliverables = Array.isArray(req.body.deliverables) ? req.body.deliverables : [];
  const skills = Array.isArray(req.body.skills) ? req.body.skills : [];

  let tx;
  let txStarted = false;

  try {
    const pool = await poolPromise;
    tx = new sql.Transaction(pool);
    await tx.begin();
    txStarted = true;

    const insertRes = await new sql.Request(tx)
      .input("ClientID", sql.BigInt, clientId)
      .input("Title", sql.NVarChar(200), title)
      .input("Description", sql.NVarChar(sql.MAX), description)
      .input("BudgetType", sql.NVarChar(20), budgetType)
      .input("BudgetMin", sql.Decimal(12, 2), budgetMin)
      .input("BudgetMax", sql.Decimal(12, 2), budgetMax)
      .input("CurrencyCode", sql.Char(3), currencyCode)
      .input("Deadline", sql.Date, deadline)
      .input("Status", sql.NVarChar(20), status)
      .query(`
        INSERT INTO dbo.Projects
          (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
        OUTPUT INSERTED.*
        VALUES
          (@ClientID, @Title, @Description, @BudgetType, @BudgetMin, @BudgetMax, @CurrencyCode, @Deadline, @Status);
      `);

    const created = insertRes.recordset[0];

    for (const item of deliverables) {
      const reqText = normalizeOptionalString(item);
      if (reqText) {
        await new sql.Request(tx)
          .input("ProjectID", sql.BigInt, created.ProjectID)
          .input("RequirementText", sql.NVarChar(2000), reqText)
          .query(`
            INSERT INTO dbo.ProjectRequirements (ProjectID, RequirementType, RequirementText)
            VALUES (@ProjectID, N'deliverable', @RequirementText);
          `);
      }
    }

    if (skills.length > 0) {
      const catalogRes = await new sql.Request(tx).query("SELECT SkillID, SkillName FROM dbo.AISkills;");
      const skillLookup = new Map(
        catalogRes.recordset.map((row) => [row.SkillName.toLowerCase(), row.SkillID])
      );
      const insertedSkillIds = new Set();

      for (const skillItem of skills) {
        const skillName = normalizeOptionalString(skillItem);
        const skillId =
          typeof skillItem === "number"
            ? skillItem
            : skillName
              ? skillLookup.get(skillName.toLowerCase())
              : null;
        if (skillId && !insertedSkillIds.has(skillId)) {
          insertedSkillIds.add(skillId);
          await new sql.Request(tx)
            .input("ProjectID", sql.BigInt, created.ProjectID)
            .input("SkillID", sql.Int, skillId)
            .query(`
              INSERT INTO dbo.ProjectRequiredSkills (ProjectID, SkillID)
              VALUES (@ProjectID, @SkillID);
            `);
        }
      }
    }

    await tx.commit();
    txStarted = false;

    const { skillsByProject, deliverablesByProject, categoryByProject } = await loadProjectExtras(pool, [
      Number(created.ProjectID),
    ]);

    return res.status(201).json({
      ...created,
      skills: skillsByProject.get(Number(created.ProjectID)) || [],
      deliverables: deliverablesByProject.get(Number(created.ProjectID)) || [],
      category: categoryByProject.get(Number(created.ProjectID)) || "AI",
    });
  } catch (error) {
    if (txStarted) {
      await tx.rollback().catch(() => {});
    }
    return handleSqlError(res, error, "Failed to create project.");
  }
};

const updateProject = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const actorId = parsePositiveInt(req.user?.userid);
    const isAdmin = req.user?.role === "admin" ? 1 : 0;

    const title = normalizeOptionalString(req.body.title ?? req.body.Title);
    const description = normalizeOptionalString(req.body.description ?? req.body.Description);
    const rawBudgetType = normalizeOptionalString(req.body.budgetType ?? req.body.BudgetType)?.toLowerCase();
    const rawStatus = normalizeOptionalString(req.body.status ?? req.body.Status)?.toLowerCase();
    const rawCurrency = normalizeOptionalString(req.body.currency ?? req.body.CurrencyCode)?.toUpperCase();
    const deadline = normalizeOptionalString(req.body.deadline ?? req.body.Deadline);

    if (rawBudgetType && !VALID_BUDGET_TYPES.includes(rawBudgetType)) {
      return res.status(400).json({ message: "budgetType must be fixed or hourly." });
    }
    if (rawStatus && !VALID_STATUSES.includes(rawStatus)) {
      return res.status(400).json({ message: "Invalid project status." });
    }
    if (rawCurrency && rawCurrency.length !== 3) {
      return res.status(400).json({ message: "Currency code must be a 3-letter ISO code." });
    }

    const rawMin = req.body.budgetMin ?? req.body.BudgetMin;
    const rawMax = req.body.budgetMax ?? req.body.BudgetMax;
    const budgetMin = rawMin === undefined || rawMin === null || rawMin === "" ? null : Number(rawMin);
    const budgetMax = rawMax === undefined || rawMax === null || rawMax === "" ? null : Number(rawMax);

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("id", sql.BigInt, id)
      .input("clientId", sql.BigInt, actorId || 0)
      .input("isAdmin", sql.Bit, isAdmin)
      .input("hasUser", sql.Bit, actorId ? 1 : 0)
      .input("Title", sql.NVarChar(200), title)
      .input("Description", sql.NVarChar(sql.MAX), description)
      .input("BudgetType", sql.NVarChar(20), rawBudgetType || null)
      .input("BudgetMin", sql.Decimal(12, 2), budgetMin)
      .input("BudgetMax", sql.Decimal(12, 2), budgetMax)
      .input("CurrencyCode", sql.Char(3), rawCurrency || null)
      .input("Deadline", sql.Date, deadline)
      .input("Status", sql.NVarChar(20), rawStatus || null)
      .query(`
        UPDATE dbo.Projects
        SET
          Title = COALESCE(@Title, Title),
          Description = COALESCE(@Description, Description),
          BudgetType = COALESCE(@BudgetType, BudgetType),
          BudgetMin = COALESCE(@BudgetMin, BudgetMin),
          BudgetMax = COALESCE(@BudgetMax, BudgetMax),
          CurrencyCode = COALESCE(@CurrencyCode, CurrencyCode),
          Deadline = COALESCE(@Deadline, Deadline),
          Status = COALESCE(@Status, Status),
          UpdatedAt = SYSUTCDATETIME()
        OUTPUT INSERTED.*
        WHERE ProjectID = @id
          AND (@hasUser = 0 OR @isAdmin = 1 OR ClientID = @clientId);
      `);

    if (!result.recordset[0]) {
      return res.status(404).json({ message: "Project not found or not owned by you." });
    }

    return res.status(200).json(result.recordset[0]);
  } catch (error) {
    return handleSqlError(res, error, "Failed to update project.");
  }
};

const updateProjectStatus = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const status = String(req.body.status ?? req.body.Status ?? "").trim().toLowerCase();
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid project status." });
    }

    const actorId = parsePositiveInt(req.user?.userid);
    const isAdmin = req.user?.role === "admin" ? 1 : 0;

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("id", sql.BigInt, id)
      .input("clientId", sql.BigInt, actorId || 0)
      .input("isAdmin", sql.Bit, isAdmin)
      .input("hasUser", sql.Bit, actorId ? 1 : 0)
      .input("status", sql.NVarChar(20), status)
      .query(`
        UPDATE dbo.Projects
        SET Status = @status, UpdatedAt = SYSUTCDATETIME()
        OUTPUT INSERTED.*
        WHERE ProjectID = @id
          AND (@hasUser = 0 OR @isAdmin = 1 OR ClientID = @clientId);
      `);

    if (!result.recordset[0]) {
      return res.status(404).json({ message: "Project not found or not owned by you." });
    }

    return res.status(200).json(result.recordset[0]);
  } catch (error) {
    return handleSqlError(res, error, "Failed to update project status.");
  }
};

const deleteProject = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const actorId = parsePositiveInt(req.user?.userid);
    const isAdmin = req.user?.role === "admin" ? 1 : 0;

    const pool = await poolPromise;
    const checkRes = await pool
      .request()
      .input("id", sql.BigInt, id)
      .query("SELECT ProjectID, ClientID FROM dbo.Projects WHERE ProjectID = @id;");

    const project = checkRes.recordset[0];
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }
    if (actorId && !isAdmin && Number(project.ClientID) !== actorId) {
      return res.status(403).json({ message: "You can only delete your own projects." });
    }

    const tx = new sql.Transaction(pool);
    await tx.begin();
    try {
      await new sql.Request(tx).input("id", sql.BigInt, id).query(`
        DELETE FROM dbo.ProjectRequiredSkills WHERE ProjectID = @id;
        DELETE FROM dbo.ProjectRequiredServices WHERE ProjectID = @id;
        DELETE FROM dbo.ProjectRequirements WHERE ProjectID = @id;
        DELETE FROM dbo.Projects WHERE ProjectID = @id;
      `);
      await tx.commit();
      return res.status(200).json({ success: true });
    } catch (err) {
      await tx.rollback().catch(() => {});
      if (err.number === 547) {
        return res.status(409).json({ message: "Cannot delete a project with proposals or reviews." });
      }
      throw err;
    }
  } catch (error) {
    return handleSqlError(res, error, "Failed to delete project.");
  }
};

const getProjectSkills = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("id", sql.BigInt, id)
      .query(`
        SELECT s.SkillID, s.SkillName, sc.CategoryName
        FROM dbo.ProjectRequiredSkills AS prs
        INNER JOIN dbo.AISkills AS s ON s.SkillID = prs.SkillID
        INNER JOIN dbo.SkillCategories AS sc ON sc.SkillCategoryID = s.SkillCategoryID
        WHERE prs.ProjectID = @id
        ORDER BY s.SkillName;
      `);

    return res.status(200).json(result.recordset);
  } catch (error) {
    return handleSqlError(res, error, "Failed to retrieve project skills.");
  }
};

const addProjectSkill = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    const skillId = parsePositiveInt(req.body.skillId);
    if (!id || !skillId) {
      return res.status(400).json({ message: "Valid project ID and skillId are required." });
    }

    const actorId = parsePositiveInt(req.user?.userid);
    const isAdmin = req.user?.role === "admin";

    const pool = await poolPromise;
    const projRes = await pool
      .request()
      .input("id", sql.BigInt, id)
      .query("SELECT ClientID FROM dbo.Projects WHERE ProjectID = @id;");

    if (!projRes.recordset[0]) {
      return res.status(404).json({ message: "Project not found." });
    }
    if (actorId && !isAdmin && Number(projRes.recordset[0].ClientID) !== actorId) {
      return res.status(403).json({ message: "You can only update skills on your own projects." });
    }

    await pool
      .request()
      .input("ProjectID", sql.BigInt, id)
      .input("SkillID", sql.Int, skillId)
      .query("INSERT INTO dbo.ProjectRequiredSkills (ProjectID, SkillID) VALUES (@ProjectID, @SkillID);");

    return res.status(201).json({ message: "Skill added to project", projectId: id, skillId });
  } catch (error) {
    if (error.number === 2601 || error.number === 2627) {
      return res.status(409).json({ message: "That skill is already required for this project." });
    }
    return handleSqlError(res, error, "Failed to add project skill.");
  }
};

const searchProjects = getAllProjects;

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  updateProjectStatus,
  deleteProject,
  getProjectSkills,
  addProjectSkill,
  searchProjects,
};
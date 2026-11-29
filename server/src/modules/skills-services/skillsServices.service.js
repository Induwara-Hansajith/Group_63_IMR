const { sql, poolPromise } = require("../../config/db");

function validId(value, name) {
    const id = Number(value);

    if (!Number.isInteger(id) || id <= 0) {
        throw new Error(`Invalid ${name}`);
    }

    return id;
}

// Get all available AI skills
async function getSkills() {
    const pool = await poolPromise;

    const result = await pool.request().query(`
        SELECT
            s.SkillID,
            s.SkillName,
            s.Description,
            c.SkillCategoryID,
            c.CategoryName
        FROM AISkills s
        INNER JOIN SkillCategories c
            ON s.SkillCategoryID = c.SkillCategoryID
        ORDER BY c.CategoryName, s.SkillName
    `);

    return result.recordset;
}

// Get all available AI services
async function getServices() {
    const pool = await poolPromise;

    const result = await pool.request().query(`
        SELECT
            s.ServiceID,
            s.ServiceName,
            s.Description,
            c.ServiceCategoryID,
            c.CategoryName
        FROM AIServices s
        INNER JOIN ServiceCategories c
            ON s.ServiceCategoryID = c.ServiceCategoryID
        ORDER BY c.CategoryName, s.ServiceName
    `);

    return result.recordset;
}

// Get the logged-in freelancer's skills
async function getMySkills(freelancerId) {
    const id = validId(freelancerId, "freelancer ID");
    const pool = await poolPromise;

    const result = await pool.request()
        .input("freelancerId", sql.Int, id)
        .query(`
            SELECT
                fs.SkillID,
                s.SkillName,
                c.CategoryName,
                fs.ProficiencyLevel,
                fs.YearsExperience
            FROM FreelancerSkills fs
            INNER JOIN AISkills s
                ON fs.SkillID = s.SkillID
            INNER JOIN SkillCategories c
                ON s.SkillCategoryID = c.SkillCategoryID
            WHERE fs.FreelancerID = @freelancerId
            ORDER BY s.SkillName
        `);

    return result.recordset;
}

// Add a skill to the logged-in freelancer
async function addMySkill(freelancerId, data) {
    const id = validId(freelancerId, "freelancer ID");
    const skillId = validId(data.skillId, "skill ID");

    const pool = await poolPromise;

    await pool.request()
        .input("freelancerId", sql.Int, id)
        .input("skillId", sql.Int, skillId)
        .input("proficiencyLevel", sql.VarChar(20), data.proficiencyLevel)
        .input("yearsExperience", sql.Decimal(5, 2), data.yearsExperience ?? null)
        .query(`
            INSERT INTO FreelancerSkills
                (FreelancerID, SkillID, ProficiencyLevel, YearsExperience)
            VALUES
                (@freelancerId, @skillId, @proficiencyLevel, @yearsExperience)
        `);

    return { message: "Skill added successfully" };
}

// Update a freelancer's skill
async function updateMySkill(freelancerId, skillId, data) {
    const id = validId(freelancerId, "freelancer ID");
    const skill = validId(skillId, "skill ID");

    const pool = await poolPromise;

    const result = await pool.request()
        .input("freelancerId", sql.Int, id)
        .input("skillId", sql.Int, skill)
        .input("proficiencyLevel", sql.VarChar(20), data.proficiencyLevel)
        .input("yearsExperience", sql.Decimal(5, 2), data.yearsExperience ?? null)
        .query(`
            UPDATE FreelancerSkills
            SET
                ProficiencyLevel = @proficiencyLevel,
                YearsExperience = @yearsExperience
            WHERE FreelancerID = @freelancerId
              AND SkillID = @skillId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new Error("Skill not found");
    }

    return { message: "Skill updated successfully" };
}

// Remove a skill from the freelancer
async function deleteMySkill(freelancerId, skillId) {
    const id = validId(freelancerId, "freelancer ID");
    const skill = validId(skillId, "skill ID");

    const pool = await poolPromise;

    const result = await pool.request()
        .input("freelancerId", sql.Int, id)
        .input("skillId", sql.Int, skill)
        .query(`
            DELETE FROM FreelancerSkills
            WHERE FreelancerID = @freelancerId
              AND SkillID = @skillId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new Error("Skill not found");
    }

    return { message: "Skill removed successfully" };
}

// Get the logged-in freelancer's services
async function getMyServices(freelancerId) {
    const id = validId(freelancerId, "freelancer ID");
    const pool = await poolPromise;

    const result = await pool.request()
        .input("freelancerId", sql.Int, id)
        .query(`
            SELECT
                fs.ServiceID,
                s.ServiceName,
                c.CategoryName,
                fs.StartingPrice,
                fs.CurrencyCode
            FROM FreelancerServices fs
            INNER JOIN AIServices s
                ON fs.ServiceID = s.ServiceID
            INNER JOIN ServiceCategories c
                ON s.ServiceCategoryID = c.ServiceCategoryID
            WHERE fs.FreelancerID = @freelancerId
            ORDER BY s.ServiceName
        `);

    return result.recordset;
}

// Add a service to the logged-in freelancer
async function addMyService(freelancerId, data) {
    const id = validId(freelancerId, "freelancer ID");
    const serviceId = validId(data.serviceId, "service ID");

    const pool = await poolPromise;

    await pool.request()
        .input("freelancerId", sql.Int, id)
        .input("serviceId", sql.Int, serviceId)
        .input("startingPrice", sql.Decimal(10, 2), data.startingPrice ?? null)
        .input("currencyCode", sql.Char(3), data.currencyCode || "USD")
        .query(`
            INSERT INTO FreelancerServices
                (FreelancerID, ServiceID, StartingPrice, CurrencyCode)
            VALUES
                (@freelancerId, @serviceId, @startingPrice, @currencyCode)
        `);

    return { message: "Service added successfully" };
}

// Update a freelancer's service
async function updateMyService(freelancerId, serviceId, data) {
    const id = validId(freelancerId, "freelancer ID");
    const service = validId(serviceId, "service ID");

    const pool = await poolPromise;

    const result = await pool.request()
        .input("freelancerId", sql.Int, id)
        .input("serviceId", sql.Int, service)
        .input("startingPrice", sql.Decimal(10, 2), data.startingPrice ?? null)
        .input("currencyCode", sql.Char(3), data.currencyCode || "USD")
        .query(`
            UPDATE FreelancerServices
            SET
                StartingPrice = @startingPrice,
                CurrencyCode = @currencyCode
            WHERE FreelancerID = @freelancerId
              AND ServiceID = @serviceId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new Error("Service not found");
    }

    return { message: "Service updated successfully" };
}

// Remove a service from the freelancer
async function deleteMyService(freelancerId, serviceId) {
    const id = validId(freelancerId, "freelancer ID");
    const service = validId(serviceId, "service ID");

    const pool = await poolPromise;

    const result = await pool.request()
        .input("freelancerId", sql.Int, id)
        .input("serviceId", sql.Int, service)
        .query(`
            DELETE FROM FreelancerServices
            WHERE FreelancerID = @freelancerId
              AND ServiceID = @serviceId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new Error("Service not found");
    }

    return { message: "Service removed successfully" };
}

// Search freelancers by name, skill, or service
async function searchFreelancers(filters = {}) {
    const search = String(filters.search || "").trim();
    const pool = await poolPromise;

    const result = await pool.request()
        .input("search", sql.NVarChar(100), `%${search}%`)
        .query(`
            SELECT DISTINCT
                fp.UserID AS FreelancerID,
                fp.DisplayName,
                fp.Biography,
                fp.ExperienceYears,
                fp.HourlyRate,
                fp.CurrencyCode,
                fp.AvailabilityStatus
            FROM FreelancerProfiles fp
            LEFT JOIN FreelancerSkills fs
                ON fp.UserID = fs.FreelancerID
            LEFT JOIN AISkills sk
                ON fs.SkillID = sk.SkillID
            LEFT JOIN FreelancerServices fsv
                ON fp.UserID = fsv.FreelancerID
            LEFT JOIN AIServices sv
                ON fsv.ServiceID = sv.ServiceID
            WHERE
                @search = '%%'
                OR fp.DisplayName LIKE @search
                OR sk.SkillName LIKE @search
                OR sv.ServiceName LIKE @search
            ORDER BY fp.DisplayName
        `);

    return result.recordset;
}

module.exports = {
    getSkills,
    getServices,
    getMySkills,
    addMySkill,
    updateMySkill,
    deleteMySkill,
    getMyServices,
    addMyService,
    updateMyService,
    deleteMyService,
    searchFreelancers
};

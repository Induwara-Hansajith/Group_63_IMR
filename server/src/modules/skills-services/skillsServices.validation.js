// Validate skill ID
function validateSkillId(req, res, next) {
    const skillId = Number(req.params.skillId);

    if (!Number.isInteger(skillId) || skillId <= 0) {
        return res.status(400).json({
            message: "Invalid skill ID"
        });
    }

    next();
}

// Validate service ID
function validateServiceId(req, res, next) {
    const serviceId = Number(req.params.serviceId);

    if (!Number.isInteger(serviceId) || serviceId <= 0) {
        return res.status(400).json({
            message: "Invalid service ID"
        });
    }

    next();
}

// Validate data when adding or updating a skill
function validateSkillData(req, res, next) {
    const { skillId, proficiencyLevel, yearsExperience } = req.body;

    const allowedLevels = [
        "beginner",
        "intermediate",
        "advanced",
        "expert"
    ];

    if (
        skillId !== undefined &&
        (!Number.isInteger(Number(skillId)) || Number(skillId) <= 0)
    ) {
        return res.status(400).json({
            message: "Skill ID must be a positive number"
        });
    }

    if (
        typeof proficiencyLevel !== "string" ||
        !allowedLevels.includes(proficiencyLevel.toLowerCase())
    ) {
        return res.status(400).json({
            message: "Proficiency level must be beginner, intermediate, advanced, or expert"
        });
    }

    if (
        yearsExperience !== undefined &&
        yearsExperience !== null &&
        (
            !Number.isFinite(Number(yearsExperience)) ||
            Number(yearsExperience) < 0 ||
            Number(yearsExperience) > 999.99
        )
    ) {
        return res.status(400).json({
            message: "Years of experience must be a non-negative number"
        });
    }

    next();
}

// Validate data when adding or updating a service
function validateServiceData(req, res, next) {
    const { serviceId, startingPrice, currencyCode } = req.body;

    if (
        serviceId !== undefined &&
        (!Number.isInteger(Number(serviceId)) || Number(serviceId) <= 0)
    ) {
        return res.status(400).json({
            message: "Service ID must be a positive number"
        });
    }

    if (
        startingPrice !== undefined &&
        startingPrice !== null &&
        (
            !Number.isFinite(Number(startingPrice)) ||
            Number(startingPrice) < 0 ||
            Number(startingPrice) > 99999999.99
        )
    ) {
        return res.status(400).json({
            message: "Starting price must be a valid non-negative amount"
        });
    }

    if (
        currencyCode !== undefined &&
        (
            typeof currencyCode !== "string" ||
            !/^[A-Za-z]{3}$/.test(currencyCode)
        )
    ) {
        return res.status(400).json({
            message: "Currency code must contain exactly 3 letters"
        });
    }

    next();
}

// Validate freelancer search
function validateFreelancerSearch(req, res, next) {
    const search = req.query.search;

    if (
        search !== undefined &&
        (typeof search !== "string" || search.length > 100)
    ) {
        return res.status(400).json({
            message: "Search must be text with a maximum of 100 characters"
        });
    }

    next();
}

module.exports = {
    validateSkillId,
    validateServiceId,
    validateSkillData,
    validateServiceData,
    validateFreelancerSearch
};

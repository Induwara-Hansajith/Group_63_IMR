const accountsService = require("./accounts.service");

function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function handleError(res, err) {
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error("[Accounts Error]:", err);
  return res.status(500).json({ message: "Internal server error." });
}

async function getMyProfileHandler(req, res) {
  try {
    const profile = await accountsService.getMyProfile(req.user.userid);
    return res.json(profile);
  } catch (err) {
    return handleError(res, err);
  }
}

async function updateMyProfileHandler(req, res) {
  try {
    const updated = await accountsService.updateMyProfile(
      req.user.userid,
      req.user.role,
      req.body || {}
    );
    return res.json(updated);
  } catch (err) {
    return handleError(res, err);
  }
}

async function listFreelancersHandler(req, res) {
  try {
    const freelancers = await accountsService.listPublicFreelancers({
      q: req.query.q,
      availability: req.query.availability,
    });
    return res.json({ freelancers });
  } catch (err) {
    return handleError(res, err);
  }
}

async function getFreelancerProfileHandler(req, res) {
  try {
    const userId = parsePositiveInt(req.params.userId);
    if (!userId) {
      return res.status(400).json({ message: "Invalid freelancer userId." });
    }
    const profile = await accountsService.getPublicFreelancerProfile(userId);
    return res.json(profile);
  } catch (err) {
    return handleError(res, err);
  }
}

async function getClientProfileHandler(req, res) {
  try {
    const userId = parsePositiveInt(req.params.userId);
    if (!userId) {
      return res.status(400).json({ message: "Invalid client userId." });
    }
    const profile = await accountsService.getPublicClientProfile(userId);
    return res.json(profile);
  } catch (err) {
    return handleError(res, err);
  }
}

async function listUsersHandler(req, res) {
  try {
    const users = await accountsService.listManagedUsers({
      role: req.query.role,
      status: req.query.status,
    });
    return res.json({ users });
  } catch (err) {
    return handleError(res, err);
  }
}

async function createUserHandler(req, res) {
  try {
    const user = await accountsService.createManagedUser(req.body || {});
    return res.status(201).json({ user });
  } catch (err) {
    return handleError(res, err);
  }
}

async function updateUserStatusHandler(req, res) {
  try {
    const userId = parsePositiveInt(req.params.userId);
    if (!userId) {
      return res.status(400).json({ message: "Invalid userId." });
    }
    const user = await accountsService.updateManagedUserStatus(
      req.user.userid,
      userId,
      req.body?.status
    );
    return res.json({ user });
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = {
  getMyProfileHandler,
  updateMyProfileHandler,
  listFreelancersHandler,
  getFreelancerProfileHandler,
  getClientProfileHandler,
  listUsersHandler,
  createUserHandler,
  updateUserStatusHandler,
};
function requireRole(...allowedRoles) {
  const normalized = allowedRoles.map((role) => String(role).toLowerCase());

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Sign-in required." });
    }

    if (!normalized.includes(String(req.user.role || "").toLowerCase())) {
      return res.status(403).json({
        message: `Access denied. Allowed roles: ${normalized.join(", ")}.`,
      });
    }

    return next();
  };
}

module.exports = requireRole;
const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return res.status(401).json({ message: "Sign-in required." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const parsedId = Number(payload.sub ?? payload.userId ?? payload.id);

    if (!Number.isInteger(parsedId) || parsedId <= 0 || !payload.role) {
      return res.status(401).json({ message: "Invalid or expired token." });
    }

    req.user = {
      userid: parsedId,
      id: parsedId,
      role: String(payload.role).toLowerCase(),
      email: payload.email || null,
    };
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

module.exports = requireAuth;
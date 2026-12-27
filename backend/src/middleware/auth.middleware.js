import jwt from "jsonwebtoken";

export default function requireCustomer(req, res, next) {
  const token = req.cookies?.elora_session;
  if (!token) {
    return res.status(401).json({ success: false, message: "Please sign in to access your shopping bag." });
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return next(new Error("JWT_SECRET must be configured with at least 32 characters"));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub) {
      return res.status(401).json({ success: false, message: "Your session is invalid. Please sign in again." });
    }
    req.user = { id: String(payload.sub), role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Your session has expired. Please sign in again." });
  }
}

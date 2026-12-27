import { readToken } from "./auth.utils.js";

export default function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7) : "";
    if (!token) return res.status(401).json({ success: false, message: "Please log in to continue." });
    req.user = readToken(token);
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Your session has expired. Please log in again." });
  }
}

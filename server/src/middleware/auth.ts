import type { RequestHandler } from "express";
import { authenticateToken } from "../services/auth.service";
import type { Role } from "../types/api";
import type { AuthUser } from "../types/auth";
import { forbidden, unauthorized } from "../utils/httpError";
import { readBearerToken } from "../utils/jwt";

/** Requires a valid `Authorization: Bearer <token>` header and sets `req.user`. */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = readBearerToken(req.headers.authorization);
  if (!token) throw unauthorized();

  const user = await authenticateToken(token);
  if (!user) throw unauthorized("Invalid or expired token");

  req.user = user;
  next();
};

/** Must run after `authenticate`. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) throw unauthorized();
    if (!roles.includes(req.user.role)) throw forbidden();
    next();
  };
}

/** Returns the authenticated user inside a protected route handler. */
export function currentUser(req: { user?: AuthUser }): AuthUser {
  if (!req.user) throw unauthorized();
  return req.user;
}

import jwt, { type SignOptions } from "jsonwebtoken";
import { config } from "../config";
import type { JwtPayload } from "../types/auth";

const ALGORITHM = "HS256";

export function signToken(userId: string, tokenVersion: number): string {
  return jwt.sign({ ver: tokenVersion }, config.jwtSecret, {
    algorithm: ALGORITHM,
    subject: userId,
    expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"],
  });
}

// Returns null when the token is invalid or expired.
export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, config.jwtSecret, { algorithms: [ALGORITHM] });
    if (typeof decoded !== "object" || typeof decoded.sub !== "string" || typeof decoded.ver !== "number") {
      return null;
    }
    return { sub: decoded.sub, ver: decoded.ver, exp: decoded.exp };
  } catch {
    return null;
  }
}

// "Authorization: Bearer <token>" -> "<token>"
export function readBearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  return scheme?.toLowerCase() === "bearer" && token ? token : null;
}

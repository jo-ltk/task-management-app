import type { Role } from "./api";

/** The authenticated user attached to `req.user` and `socket.data.user`. */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
}

export interface JwtPayload {
  sub: string;
  ver: number;
  exp?: number;
}

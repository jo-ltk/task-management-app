import type { Role } from "./api";

// The logged in user, set on req.user and socket.data.user.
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

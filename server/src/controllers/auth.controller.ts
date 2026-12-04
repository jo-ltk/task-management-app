import type { Request, Response } from "express";
import { currentUser } from "../middleware/auth";
import * as authService from "../services/auth.service";
import { loginSchema } from "../validation/auth.schema";

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);
  const result = await authService.login(email, password);
  res.json({ data: result });
}

export async function me(req: Request, res: Response) {
  res.json({ data: await authService.getCurrentUser(currentUser(req).id) });
}

export async function logout(req: Request, res: Response) {
  await authService.logout(currentUser(req).id);
  res.status(204).end();
}

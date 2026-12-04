import type { Request, Response } from "express";
import { currentUser } from "../middleware/auth";
import * as userService from "../services/user.service";
import { idParams } from "../validation/common";
import {
  createUserSchema,
  updateRoleSchema,
  updateStatusSchema,
  updateUserSchema,
} from "../validation/user.schema";

export async function list(_req: Request, res: Response) {
  res.json({ data: await userService.listUsers() });
}

export async function get(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json({ data: await userService.getUser(id) });
}

export async function create(req: Request, res: Response) {
  const input = createUserSchema.parse(req.body);
  res.status(201).json({ data: await userService.createUser(input) });
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const input = updateUserSchema.parse(req.body);
  res.json({ data: await userService.updateUser(id, input) });
}

export async function updateRole(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const { role } = updateRoleSchema.parse(req.body);
  res.json({ data: await userService.updateUserRole(currentUser(req), id, role) });
}

export async function updateStatus(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const { isActive } = updateStatusSchema.parse(req.body);
  res.json({ data: await userService.setUserActive(currentUser(req), id, isActive) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  await userService.deleteUser(currentUser(req), id);
  res.status(204).end();
}

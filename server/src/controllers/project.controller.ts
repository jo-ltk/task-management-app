import type { Request, Response } from "express";
import { currentUser } from "../middleware/auth";
import * as projectService from "../services/project.service";
import { idParams } from "../validation/common";
import {
  addMemberSchema,
  createProjectSchema,
  memberParams,
  updateProjectSchema,
} from "../validation/project.schema";

export async function list(req: Request, res: Response) {
  res.json({ data: await projectService.listProjects(currentUser(req)) });
}

export async function get(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json({ data: await projectService.getProject(currentUser(req), id) });
}

export async function create(req: Request, res: Response) {
  const input = createProjectSchema.parse(req.body);
  res.status(201).json({ data: await projectService.createProject(currentUser(req), input) });
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const input = updateProjectSchema.parse(req.body);
  res.json({ data: await projectService.updateProject(id, input) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  await projectService.deleteProject(id);
  res.status(204).end();
}

export async function listMembers(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json({ data: await projectService.listMembers(currentUser(req), id) });
}

export async function addMember(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const { userId } = addMemberSchema.parse(req.body);
  res.status(201).json({ data: await projectService.addMember(id, userId) });
}

export async function removeMember(req: Request, res: Response) {
  const { id, userId } = memberParams.parse(req.params);
  await projectService.removeMember(id, userId);
  res.status(204).end();
}

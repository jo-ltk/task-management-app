import type { Request, Response } from "express";
import { currentUser } from "../middleware/auth";
import * as taskService from "../services/task.service";
import { idParams } from "../validation/common";
import {
  assignTaskSchema,
  createTaskSchema,
  listTasksQuerySchema,
  moveTaskSchema,
  taskPriorityBodySchema,
  taskStatusBodySchema,
  updateTaskSchema,
} from "../validation/task.schema";

export async function list(req: Request, res: Response) {
  const filters = listTasksQuerySchema.parse(req.query);
  res.json({ data: await taskService.listTasks(currentUser(req), filters) });
}

export async function get(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json({ data: await taskService.getTask(currentUser(req), id) });
}

export async function create(req: Request, res: Response) {
  const input = createTaskSchema.parse(req.body);
  res.status(201).json({ data: await taskService.createTask(currentUser(req), input) });
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const changes = updateTaskSchema.parse(req.body);
  res.json({ data: await taskService.updateTask(currentUser(req), id, changes) });
}

export async function assign(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const { assigneeId } = assignTaskSchema.parse(req.body);
  res.json({ data: await taskService.assignTask(currentUser(req), id, assigneeId) });
}

export async function changeStatus(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const { status } = taskStatusBodySchema.parse(req.body);
  res.json({ data: await taskService.changeStatus(currentUser(req), id, status) });
}

export async function changePriority(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const { priority } = taskPriorityBodySchema.parse(req.body);
  res.json({ data: await taskService.changePriority(currentUser(req), id, priority) });
}

export async function move(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const { status, position } = moveTaskSchema.parse(req.body);
  res.json({ data: await taskService.moveTask(currentUser(req), id, status, position) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  await taskService.deleteTask(currentUser(req), id);
  res.status(204).end();
}

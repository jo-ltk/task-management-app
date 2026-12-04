import { z } from "zod";
import { idSchema, taskPrioritySchema, taskStatusSchema } from "./common";

const titleSchema = z.string().trim().min(1, "Title is required").max(200);
const descriptionSchema = z.string().trim().max(5000);
const assigneeSchema = idSchema.nullable();
const dueDateSchema = z.iso.date().nullable();

export const createTaskSchema = z.strictObject({
  title: titleSchema,
  description: descriptionSchema.default(""),
  projectId: idSchema,
  status: taskStatusSchema.default("todo"),
  priority: taskPrioritySchema.default("medium"),
  dueDate: dueDateSchema.default(null),
  assigneeId: assigneeSchema.default(null),
});

export const updateTaskSchema = z
  .strictObject({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    dueDate: dueDateSchema.optional(),
    assigneeId: assigneeSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

export const assignTaskSchema = z.strictObject({ assigneeId: assigneeSchema });
export const taskStatusBodySchema = z.strictObject({ status: taskStatusSchema });
export const taskPriorityBodySchema = z.strictObject({ priority: taskPrioritySchema });

/** Move a task to `position` (zero-based) inside the `status` column. */
export const moveTaskSchema = z.strictObject({
  status: taskStatusSchema,
  position: z.number().int().min(0),
});

export const listTasksQuerySchema = z.object({
  projectId: idSchema.optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  // A user id, or "unassigned" for tasks with no assignee.
  assigneeId: z.union([idSchema, z.literal("unassigned")]).optional(),
  search: z.string().trim().max(200).optional(),
});

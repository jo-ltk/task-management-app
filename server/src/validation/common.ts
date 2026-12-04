import { z } from "zod";

export const idSchema = z.uuid({ message: "Invalid id" });

export const idParams = z.object({ id: idSchema });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(255)
  .pipe(z.email({ message: "Invalid email address" }));

// bcrypt only uses the first 72 bytes, so longer passwords are rejected.
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters");

export const roleSchema = z.enum(["admin", "user"]);
export const taskStatusSchema = z.enum(["todo", "in-progress", "completed"]);
export const taskPrioritySchema = z.enum(["low", "medium", "high"]);

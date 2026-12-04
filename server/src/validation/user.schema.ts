import { z } from "zod";
import { emailSchema, passwordSchema, roleSchema } from "./common";

const nameSchema = z.string().trim().min(1, "Name is required").max(100);

export const createUserSchema = z.strictObject({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: roleSchema.default("user"),
});

// Role and active status have their own endpoints so they are checked separately.
export const updateUserSchema = z
  .strictObject({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    password: passwordSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

export const updateRoleSchema = z.strictObject({ role: roleSchema });

export const updateStatusSchema = z.strictObject({ isActive: z.boolean() });

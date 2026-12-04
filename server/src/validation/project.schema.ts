import { z } from "zod";
import { idSchema } from "./common";

const nameSchema = z.string().trim().min(1, "Project name is required").max(100);
const descriptionSchema = z.string().trim().max(1000);

export const createProjectSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema.default(""),
});

export const updateProjectSchema = z
  .strictObject({
    name: nameSchema.optional(),
    description: descriptionSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

export const addMemberSchema = z.strictObject({ userId: idSchema });

export const memberParams = z.object({ id: idSchema, userId: idSchema });

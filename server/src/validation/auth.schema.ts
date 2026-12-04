import { z } from "zod";
import { emailSchema } from "./common";

export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().min(1, "Email is required").max(255),
  password: z.string().min(1, "Password is required").max(72),
});

// Users can change their own name and email. Role, status and password are
// changed by an admin through /users.
export const updateProfileSchema = z
  .strictObject({
    name: z.string().trim().min(1, "Name is required").max(100).optional(),
    email: emailSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

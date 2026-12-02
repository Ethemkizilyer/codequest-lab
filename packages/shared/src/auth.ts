import { z } from "zod";

export const registerUserSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),

  password: z
    .string()
    .min(8)
    .max(72),

  displayName: z
    .string()
    .trim()
    .min(2)
    .max(50),
});

export const loginUserSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
 
  password: z
    .string()
    .min(1)
    .max(72),
});
 
export type LoginUserInput = z.infer<typeof loginUserSchema>;

export type RegisterUserInput = z.infer<typeof registerUserSchema>;

export const roleSchema = z.enum(["USER", "ADMIN"]);

export const publicUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  displayName: z.string(),
  role: roleSchema,
  createdAt: z.string().datetime(),
});

export const loginResponseSchema = z.object({
  data: z.object({
    accessToken: z.string().min(1),
    user: publicUserSchema,
  }),
});

export type LoginResponse = z.infer<
  typeof loginResponseSchema
>;
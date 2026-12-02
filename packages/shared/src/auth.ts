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

export const publicUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  displayName: z.string(),
  role: z.enum(["USER", "ADMIN"]),
  createdAt: z.string().datetime(),
});

export const authResponseSchema = z.object({
  data: z.object({
    accessToken: z.string(),
    user: publicUserSchema,
  }),
});

export const currentUserResponseSchema = z.object({
  data: publicUserSchema,
});

export type PublicUser = z.infer<typeof publicUserSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;
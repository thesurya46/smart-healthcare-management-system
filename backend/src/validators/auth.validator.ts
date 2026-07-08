import { z } from 'zod';
import { passwordSchema } from './common';

export const registerSchema = z.object({
  body: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(7).optional(),
    password: passwordSchema,
    role: z.enum(['ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT']).default('PATIENT'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const tokenSchema = z.object({ body: z.object({ token: z.string().min(1) }) });

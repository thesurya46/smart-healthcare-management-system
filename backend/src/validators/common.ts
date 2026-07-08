import { z } from 'zod';

export const cuid = z.string().cuid();
export const passwordSchema = z
  .string()
  .min(8)
  .regex(/[A-Z]/, 'Must include uppercase')
  .regex(/[a-z]/, 'Must include lowercase')
  .regex(/[0-9]/, 'Must include number')
  .regex(/[^A-Za-z0-9]/, 'Must include special character');

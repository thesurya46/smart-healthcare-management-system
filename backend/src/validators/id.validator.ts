import { z } from 'zod';

export const idParamSchema = z.object({ params: z.object({ id: z.string().cuid() }), body: z.object({}).passthrough(), query: z.object({}).passthrough() });

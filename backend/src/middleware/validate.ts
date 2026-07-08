import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

export const validate = (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
  if (!result.success) {
    return res.status(422).json({ success: false, message: 'Validation error', errors: result.error.flatten() });
  }
  req.body = (result.data as { body: unknown }).body;
  return next();
};

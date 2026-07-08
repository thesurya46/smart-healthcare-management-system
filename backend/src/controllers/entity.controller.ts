import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { asyncHandler } from '../utils/asyncHandler';
import { success } from '../utils/response';
import { crudService } from '../services/crud.service';

export const entityController = (model: keyof PrismaClient, include?: object) => ({
  list: asyncHandler(async (_req: Request, res: Response) => {
    const data = await crudService.list(model, include);
    success(res, 200, `${String(model)} list`, data);
  }),
  get: asyncHandler(async (req: Request, res: Response) => {
    const data = await crudService.get(model, String(req.params.id), include);
    success(res, 200, `${String(model)} details`, data);
  }),
  create: asyncHandler(async (req: Request, res: Response) => {
    const data = await crudService.create(model, req.body, include);
    success(res, 201, `${String(model)} created`, data);
  }),
  update: asyncHandler(async (req: Request, res: Response) => {
    const data = await crudService.update(model, String(req.params.id), req.body, include);
    success(res, 200, `${String(model)} updated`, data);
  }),
  remove: asyncHandler(async (req: Request, res: Response) => {
    await crudService.remove(model, String(req.params.id));
    success(res, 200, `${String(model)} deleted`);
  }),
});

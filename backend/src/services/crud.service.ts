import { PrismaClient } from '@prisma/client';
import { ApiError } from '../utils/ApiError';

const prisma = new PrismaClient();

export const crudService = {
  list: (model: keyof PrismaClient, include?: object) => (prisma[model] as any).findMany({ include }),
  get: async (model: keyof PrismaClient, id: string, include?: object) => {
    const row = await (prisma[model] as any).findUnique({ where: { id }, include });
    if (!row) throw new ApiError(404, `${String(model)} not found`);
    return row;
  },
  create: (model: keyof PrismaClient, data: any, include?: object) => (prisma[model] as any).create({ data, include }),
  update: async (model: keyof PrismaClient, id: string, data: any, include?: object) => {
    await crudService.get(model, id);
    return (prisma[model] as any).update({ where: { id }, data, include });
  },
  remove: async (model: keyof PrismaClient, id: string) => {
    await crudService.get(model, id);
    return (prisma[model] as any).delete({ where: { id } });
  },
};

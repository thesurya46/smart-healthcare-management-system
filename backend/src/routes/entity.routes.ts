import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { entityController } from '../controllers/entity.controller';
import { authenticate } from '../middleware/auth';

export const createEntityRouter = (model: keyof PrismaClient, include?: object) => {
  const c = entityController(model, include);
  const router = Router();

  router.use(authenticate);
  router.get('/', c.list);
  router.post('/', c.create);
  router.get('/:id', c.get);
  router.patch('/:id', c.update);
  router.delete('/:id', c.remove);

  return router;
};

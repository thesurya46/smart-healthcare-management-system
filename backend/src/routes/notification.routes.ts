import { Router } from 'express';
import { createNotification, listNotifications, markNotificationRead } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.post('/', createNotification);
router.get('/', listNotifications);
router.get('/user/:userId', listNotifications);
router.patch('/:id/read', markNotificationRead);

export default router;

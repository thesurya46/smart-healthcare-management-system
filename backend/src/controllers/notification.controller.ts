import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { transporter } from '../config/mailer';
import { asyncHandler } from '../utils/asyncHandler';
import { success } from '../utils/response';
import { io } from '../sockets';

export const createNotification = asyncHandler(async (req: Request, res: Response) => {
  const notification = await prisma.notification.create({ data: req.body });
  io.to(req.body.userId).emit('notification', notification);
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: req.body.email || process.env.SMTP_FROM,
    subject: req.body.title,
    text: req.body.message,
  }).catch(() => undefined);
  success(res, 201, 'Notification sent', notification);
});

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.params.userId ? String(req.params.userId) : undefined;
  const data = await prisma.notification.findMany({ where: userId ? { userId } : undefined });
  success(res, 200, 'Notifications fetched', data);
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  const data = await prisma.notification.update({ where: { id: String(req.params.id) }, data: { readAt: new Date() } });
  success(res, 200, 'Notification marked read', data);
});

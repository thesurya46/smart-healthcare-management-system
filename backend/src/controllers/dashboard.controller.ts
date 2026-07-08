import { Request, Response } from 'express';
import { AppointmentStatus, BillStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';
import { success } from '../utils/response';

export const dashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const [totalPatients, totalDoctors, activeDoctors, pendingBills, todaysAppointments, paidBills] = await Promise.all([
    prisma.patient.count(),
    prisma.doctor.count(),
    prisma.doctor.count({ where: { isActive: true } }),
    prisma.bill.count({ where: { status: { in: [BillStatus.PENDING, BillStatus.PARTIALLY_PAID] } } }),
    prisma.appointment.count({
      where: {
        appointmentDate: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lt: new Date(new Date().setHours(23, 59, 59, 999)),
        },
        status: { not: AppointmentStatus.CANCELLED },
      },
    }),
    prisma.bill.aggregate({ where: { status: BillStatus.PAID }, _sum: { amount: true } }),
  ]);

  success(res, 200, 'Dashboard stats', {
    totalPatients,
    totalDoctors,
    todaysAppointments,
    revenue: Number(paidBills._sum.amount || 0),
    pendingBills,
    activeDoctors,
  });
});

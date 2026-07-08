import { AppointmentStatus } from '@prisma/client';
import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';
import { success } from '../utils/response';

export const bookAppointment = asyncHandler(async (req: Request, res: Response) => {
  const data = await prisma.appointment.create({ data: req.body });
  success(res, 201, 'Appointment booked', data);
});

export const listAppointments = asyncHandler(async (_req: Request, res: Response) => {
  const data = await prisma.appointment.findMany({ include: { patient: true, doctor: true } });
  success(res, 200, 'Appointments fetched', data);
});

export const updateAppointmentStatus = asyncHandler(async (req: Request, res: Response) => {
  const data = await prisma.appointment.update({ where: { id: String(req.params.id) }, data: { status: req.body.status as AppointmentStatus } });
  success(res, 200, 'Appointment status updated', data);
});

export const cancelAppointment = asyncHandler(async (req: Request, res: Response) => {
  const data = await prisma.appointment.update({ where: { id: String(req.params.id) }, data: { status: AppointmentStatus.CANCELLED } });
  success(res, 200, 'Appointment cancelled', data);
});

export const rescheduleAppointment = asyncHandler(async (req: Request, res: Response) => {
  const data = await prisma.appointment.update({
    where: { id: String(req.params.id) },
    data: { status: AppointmentStatus.RESCHEDULED, appointmentDate: new Date(req.body.appointmentDate) },
  });
  success(res, 200, 'Appointment rescheduled', data);
});

export const doctorAvailability = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await prisma.doctor.findUnique({ where: { id: String(req.params.id) } });
  success(res, 200, 'Doctor availability', { availability: doctor?.availability || {} });
});

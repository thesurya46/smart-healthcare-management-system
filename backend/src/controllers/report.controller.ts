import path from 'path';
import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';
import { success } from '../utils/response';

export const uploadReport = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'File required' });
  const data = await prisma.medicalReport.create({
    data: {
      patientId: req.body.patientId,
      doctorId: req.body.doctorId,
      title: req.body.title,
      description: req.body.description,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
    },
  });
  success(res, 201, 'Medical report uploaded', data);
});

export const listReports = asyncHandler(async (_req: Request, res: Response) => {
  const data = await prisma.medicalReport.findMany();
  success(res, 200, 'Medical reports fetched', data);
});

export const downloadReport = asyncHandler(async (req: Request, res: Response) => {
  const report = await prisma.medicalReport.findUnique({ where: { id: String(req.params.id) } });
  if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
  return res.download(path.resolve(report.filePath));
});

export const deleteReport = asyncHandler(async (req: Request, res: Response) => {
  await prisma.medicalReport.delete({ where: { id: String(req.params.id) } });
  success(res, 200, 'Report deleted');
});

import PDFDocument from 'pdfkit';
import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';
import { success } from '../utils/response';

export const createPrescription = asyncHandler(async (req: Request, res: Response) => {
  const { items, ...rest } = req.body;
  const data = await prisma.prescription.create({
    data: {
      ...rest,
      items: {
        create: items || [],
      },
    },
    include: { items: true },
  });
  success(res, 201, 'Prescription created', data);
});

export const updatePrescription = asyncHandler(async (req: Request, res: Response) => {
  const data = await prisma.prescription.update({ where: { id: String(req.params.id) }, data: req.body });
  success(res, 200, 'Prescription updated', data);
});

export const listPrescriptions = asyncHandler(async (_req: Request, res: Response) => {
  const data = await prisma.prescription.findMany({ include: { items: { include: { medicine: true } } } });
  success(res, 200, 'Prescriptions fetched', data);
});

export const downloadPrescriptionPdf = asyncHandler(async (req: Request, res: Response) => {
  const prescription: any = await prisma.prescription.findUnique({
    where: { id: String(req.params.id) },
    include: { items: { include: { medicine: true } }, patient: { include: { user: true } }, doctor: { include: { user: true } } },
  });

  if (!prescription) {
    return res.status(404).json({ success: false, message: 'Prescription not found' });
  }

  const doc = new PDFDocument();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=prescription-${prescription.id}.pdf`);
  doc.pipe(res);
  doc.fontSize(18).text('Prescription');
  doc.moveDown().fontSize(12).text(`Patient: ${prescription.patient.user.fullName}`);
  doc.text(`Doctor: ${prescription.doctor.user.fullName}`);
  doc.text(`Diagnosis: ${prescription.diagnosis}`);
  doc.moveDown().text('Medicines:');
  prescription.items.forEach((item: any) => doc.text(`- ${item.medicine.name} | ${item.dosage}`));
  doc.end();
});

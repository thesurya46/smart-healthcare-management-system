import PDFDocument from 'pdfkit';
import { Request, Response } from 'express';
import { BillStatus, PaymentStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';
import { success } from '../utils/response';

export const createBill = asyncHandler(async (req: Request, res: Response) => {
  const bill = await prisma.bill.create({ data: req.body });
  success(res, 201, 'Bill created', bill);
});

export const listBills = asyncHandler(async (_req: Request, res: Response) => {
  const bills = await prisma.bill.findMany({ include: { payments: true } });
  success(res, 200, 'Bills fetched', bills);
});

export const updateBill = asyncHandler(async (req: Request, res: Response) => {
  const bill = await prisma.bill.update({ where: { id: String(req.params.id) }, data: req.body });
  success(res, 200, 'Bill updated', bill);
});

export const invoicePdf = asyncHandler(async (req: Request, res: Response) => {
  const bill: any = await prisma.bill.findUnique({ where: { id: String(req.params.id) }, include: { patient: { include: { user: true } }, payments: true } });
  if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });

  const doc = new PDFDocument();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=bill-${bill.id}.pdf`);
  doc.pipe(res);
  doc.fontSize(18).text('Invoice');
  doc.moveDown().fontSize(12).text(`Patient: ${bill.patient.user.fullName}`);
  doc.text(`Amount: ${bill.amount}`);
  doc.text(`Tax: ${bill.tax}`);
  doc.text(`Discount: ${bill.discount}`);
  doc.text(`Status: ${bill.status}`);
  doc.end();
});

export const recordPayment = asyncHandler(async (req: Request, res: Response) => {
  const payment = await prisma.payment.create({ data: req.body });
  const payments = await prisma.payment.findMany({ where: { billId: req.body.billId, status: PaymentStatus.SUCCESS } });
  const paid = payments.reduce((acc, p) => acc + Number(p.amount), 0);
  const bill = await prisma.bill.findUnique({ where: { id: req.body.billId } });
  if (bill) {
    const status = paid >= Number(bill.amount) ? BillStatus.PAID : BillStatus.PARTIALLY_PAID;
    await prisma.bill.update({ where: { id: bill.id }, data: { status } });
  }
  success(res, 201, 'Payment recorded', payment);
});

export const paymentHistory = asyncHandler(async (req: Request, res: Response) => {
  const payments = await prisma.payment.findMany({ where: { billId: String(req.params.id) } });
  success(res, 200, 'Payment history fetched', payments);
});

import { Router } from 'express';
import {
  createBill,
  invoicePdf,
  listBills,
  paymentHistory,
  recordPayment,
  updateBill,
} from '../controllers/billing.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/bills', listBills);
router.post('/bills', createBill);
router.patch('/bills/:id', updateBill);
router.get('/bills/:id/pdf', invoicePdf);
router.post('/payments', recordPayment);
router.get('/payments/:id/history', paymentHistory);

export default router;

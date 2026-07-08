import { Router } from 'express';
import {
  createPrescription,
  downloadPrescriptionPdf,
  listPrescriptions,
  updatePrescription,
} from '../controllers/prescription.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', listPrescriptions);
router.post('/', createPrescription);
router.patch('/:id', updatePrescription);
router.get('/:id/pdf', downloadPrescriptionPdf);

export default router;

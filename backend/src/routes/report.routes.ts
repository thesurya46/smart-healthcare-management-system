import { Router } from 'express';
import { deleteReport, downloadReport, listReports, uploadReport } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();
router.use(authenticate);
router.get('/', listReports);
router.post('/', upload.single('file'), uploadReport);
router.get('/:id/download', downloadReport);
router.delete('/:id', deleteReport);

export default router;

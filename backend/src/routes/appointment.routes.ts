import { Router } from 'express';
import {
  bookAppointment,
  cancelAppointment,
  doctorAvailability,
  listAppointments,
  rescheduleAppointment,
  updateAppointmentStatus,
} from '../controllers/appointment.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', listAppointments);
router.post('/book', bookAppointment);
router.patch('/:id/status', updateAppointmentStatus);
router.patch('/:id/cancel', cancelAppointment);
router.patch('/:id/reschedule', rescheduleAppointment);
router.get('/doctor/:id/availability', doctorAvailability);

export default router;

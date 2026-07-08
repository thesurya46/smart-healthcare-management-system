import { Router } from 'express';
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  refresh,
  register,
  resetPassword,
  verifyEmail,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema, tokenSchema } from '../validators/auth.validator';

const router = Router();
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', validate(tokenSchema), refresh);
router.post('/logout', validate(tokenSchema), logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/verify-email', validate(tokenSchema), verifyEmail);
router.post('/change-password', authenticate, changePassword);

export default router;

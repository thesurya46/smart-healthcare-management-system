import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const signAccessToken = (payload: { id: string; role: string }) =>
  jwt.sign(payload, env.jwtAccessSecret, { expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'] });

export const signRefreshToken = (payload: { id: string; role: string }) =>
  jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'] });

export const verifyAccessToken = (token: string) => jwt.verify(token, env.jwtAccessSecret) as { id: string; role: string };

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, env.jwtRefreshSecret) as { id: string; role: string; exp: number };

export const hashToken = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

export const randomToken = () => crypto.randomBytes(32).toString('hex');

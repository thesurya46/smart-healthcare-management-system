import bcrypt from 'bcrypt';
import { RoleName } from '@prisma/client';
import { prisma } from '../config/db';
import { transporter } from '../config/mailer';
import { ApiError } from '../utils/ApiError';
import { hashToken, randomToken, signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';

const buildTokenResponse = async (userId: string, role: string) => {
  const accessToken = signAccessToken({ id: userId, role });
  const refreshToken = signRefreshToken({ id: userId, role });
  const decoded = verifyRefreshToken(refreshToken);
  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date((decoded as { exp: number }).exp * 1000),
    },
  });
  return { accessToken, refreshToken };
};

export const authService = {
  async register(data: { fullName: string; email: string; phone?: string; password: string; role: RoleName }) {
    const role = await prisma.role.findUnique({ where: { name: data.role } });
    if (!role) throw new ApiError(400, 'Role not configured');

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new ApiError(409, 'Email already exists');

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        passwordHash,
        roleId: role.id,
      },
      include: { role: true },
    });

    const verificationToken = randomToken();
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(verificationToken),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
      },
    });

    await transporter.sendMail({
      to: user.email,
      from: process.env.SMTP_FROM,
      subject: 'Verify your email',
      text: `Verification token: ${verificationToken}`,
    }).catch(() => undefined);

    const tokens = await buildTokenResponse(user.id, user.role.name);

    return { user, ...tokens };
  },

  async login(data: { email: string; password: string }) {
    const user = await prisma.user.findUnique({ where: { email: data.email }, include: { role: true } });
    if (!user) throw new ApiError(401, 'Invalid credentials');
    const ok = await bcrypt.compare(data.password, user.passwordHash);
    if (!ok) throw new ApiError(401, 'Invalid credentials');
    const tokens = await buildTokenResponse(user.id, user.role.name);
    return { user, ...tokens };
  },

  async refresh(token: string) {
    const payload = verifyRefreshToken(token);
    const saved = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!saved || saved.revokedAt || saved.expiresAt < new Date()) {
      throw new ApiError(401, 'Invalid refresh token');
    }
    return buildTokenResponse(payload.id, payload.role);
  },

  async logout(token: string) {
    await prisma.refreshToken.updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
  },

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return;
    const raw = randomToken();
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(raw),
        expiresAt: new Date(Date.now() + 1000 * 60 * 30),
      },
    });
    await transporter.sendMail({
      to: user.email,
      from: process.env.SMTP_FROM,
      subject: 'Password reset',
      text: `Reset token: ${raw}`,
    }).catch(() => undefined);
  },

  async resetPassword(token: string, password: string) {
    const tokenHash = hashToken(token);
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!record || record.usedAt || record.expiresAt < new Date()) throw new ApiError(400, 'Token invalid or expired');
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.update({ where: { id: record.userId }, data: { passwordHash } });
    await prisma.passwordResetToken.update({ where: { tokenHash }, data: { usedAt: new Date() } });
  },

  async verifyEmail(token: string) {
    const tokenHash = hashToken(token);
    const record = await prisma.emailVerificationToken.findUnique({ where: { tokenHash } });
    if (!record || record.verifiedAt || record.expiresAt < new Date()) throw new ApiError(400, 'Token invalid or expired');
    await prisma.user.update({ where: { id: record.userId }, data: { emailVerified: true } });
    await prisma.emailVerificationToken.update({ where: { tokenHash }, data: { verifiedAt: new Date() } });
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new ApiError(404, 'User not found');
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) throw new ApiError(400, 'Current password is incorrect');
    await prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(newPassword, 10) } });
  },
};

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { AuditService } from '../audit-logs/audit.service';

export class AuthService {
  static async login(email: string, passwordPlain: string, ipAddress?: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
        driver: {
          include: {
            customPermissions: { include: { permission: true } },
          },
        },
        party: true,
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(passwordPlain, user.passwordHash);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user.id, roleType: user.role.roleType },
      env.JWT_ACCESS_SECRET,
      { expiresIn: env.JWT_ACCESS_EXPIRES_IN as any }
    );

    const refreshTokenPlain = crypto.randomBytes(40).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(refreshTokenPlain).digest('hex');

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    await AuditService.log({
      userId: user.id,
      action: 'LOGIN',
      entity: 'USER',
      entityId: user.id,
      ipAddress,
    });

    // Extract permissions
    const permissionCodes = new Set<string>();
    user.role.permissions.forEach((rp) => permissionCodes.add(rp.permission.code));
    if (user.driver) {
      user.driver.customPermissions.forEach((dp) => {
        if (dp.isAllowed) permissionCodes.add(dp.permission.code);
        else permissionCodes.delete(dp.permission.code);
      });
    }

    return {
      accessToken,
      refreshToken: refreshTokenPlain,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role.name,
        roleType: user.role.roleType,
        partyId: user.partyId,
        party: user.party,
        driverId: user.driver?.id || null,
        permissions: Array.from(permissionCodes),
      },
    };
  }

  static async refreshToken(refreshTokenPlain: string) {
    const tokenHash = crypto.createHash('sha256').update(refreshTokenPlain).digest('hex');

    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { include: { role: true } } },
    });

    if (!storedToken || storedToken.revoked || storedToken.expiresAt < new Date()) {
      throw ApiError.unauthorized('Refresh token is invalid or expired');
    }

    // Rotate token
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revoked: true },
    });

    const newAccessToken = jwt.sign(
      { userId: storedToken.userId, roleType: storedToken.user.role.roleType },
      env.JWT_ACCESS_SECRET,
      { expiresIn: env.JWT_ACCESS_EXPIRES_IN as any }
    );

    const newRefreshTokenPlain = crypto.randomBytes(40).toString('hex');
    const newTokenHash = crypto.createHash('sha256').update(newRefreshTokenPlain).digest('hex');

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId: storedToken.userId,
        tokenHash: newTokenHash,
        expiresAt,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshTokenPlain,
    };
  }

  static async logout(refreshTokenPlain?: string, userId?: string) {
    if (refreshTokenPlain) {
      const tokenHash = crypto.createHash('sha256').update(refreshTokenPlain).digest('hex');
      await prisma.refreshToken.updateMany({
        where: { tokenHash },
        data: { revoked: true },
      });
    } else if (userId) {
      await prisma.refreshToken.updateMany({
        where: { userId },
        data: { revoked: true },
      });
    }
    return true;
  }
}

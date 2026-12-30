import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';
import { prisma } from '../config/database';

export interface AuthUser {
  id: string;
  email: string;
  roleId: string;
  roleType: string;
  partyId?: string | null;
  driverId?: string | null;
  permissions: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('No authorization token provided');
    }

    const token = authHeader.split(' ')[1];
    let decoded: any;
    try {
      decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        throw ApiError.unauthorized('Token expired');
      }
      throw ApiError.unauthorized('Invalid token');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
        driver: {
          include: {
            customPermissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw ApiError.unauthorized('User not found or account deactivated');
    }

    // Aggregate system role permissions
    const permissionSet = new Set<string>();
    user.role.permissions.forEach((rp) => permissionSet.add(rp.permission.code));

    // If driver, apply driver-specific custom permissions (allow or deny)
    if (user.driver) {
      user.driver.customPermissions.forEach((dp) => {
        if (dp.isAllowed) {
          permissionSet.add(dp.permission.code);
        } else {
          permissionSet.delete(dp.permission.code);
        }
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      roleId: user.roleId,
      roleType: user.role.roleType,
      partyId: user.partyId,
      driverId: user.driver?.id || null,
      permissions: Array.from(permissionSet),
    };

    next();
  } catch (error) {
    next(error);
  }
};

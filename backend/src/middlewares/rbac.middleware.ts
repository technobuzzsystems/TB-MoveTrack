import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    if (!allowedRoles.includes(req.user.roleType)) {
      return next(ApiError.forbidden(`Access restricted to roles: ${allowedRoles.join(', ')}`));
    }

    return next();
  };
};

export const requirePermission = (permissionCode: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    // ADMIN and OWNER bypass specific permission checks
    if (['ADMIN', 'OWNER'].includes(req.user.roleType)) {
      return next();
    }

    if (!req.user.permissions.includes(permissionCode)) {
      return next(ApiError.forbidden(`Missing required permission: ${permissionCode}`));
    }

    return next();
  };
};

/**
 * Customer / Party isolation guard.
 * Automatically injects partyId filter or blocks customer from accessing other party records.
 */
export const requireCustomerIsolation = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(ApiError.unauthorized());
  }

  if (req.user.roleType === 'PARTY') {
    if (!req.user.partyId) {
      return next(ApiError.forbidden('Customer portal user has no linked Party record'));
    }
    // Inject party filter onto query and params
    req.query.partyId = req.user.partyId;
  }

  return next();
};

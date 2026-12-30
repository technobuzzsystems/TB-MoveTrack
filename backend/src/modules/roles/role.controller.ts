import { Request, Response } from 'express';
import { RolePermissionService } from './role.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';

export class RolePermissionController {
  static listRoles = asyncHandler(async (req: Request, res: Response) => {
    const roles = await RolePermissionService.listRoles();
    return ApiResponse.success(res, 'Roles retrieved', roles);
  });

  static listPermissions = asyncHandler(async (req: Request, res: Response) => {
    const permissions = await RolePermissionService.listPermissions();
    return ApiResponse.success(res, 'Permissions retrieved', permissions);
  });

  static createRole = asyncHandler(async (req: Request, res: Response) => {
    const role = await RolePermissionService.createRole(req.body);
    return ApiResponse.created(res, 'Role created', role);
  });

  static updatePermissions = asyncHandler(async (req: Request, res: Response) => {
    const role = await RolePermissionService.updateRolePermissions(req.params.id, req.body.permissionIds);
    return ApiResponse.success(res, 'Role permissions updated', role);
  });
}

import { Request, Response } from 'express';
import { UserService } from './user.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class UserController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;
    const roleId = req.query.roleId as string;
    const { total, users } = await UserService.list({ skip, limit, search, roleId });
    return ApiResponse.paginated(res, 'Users retrieved successfully', users, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.getById(req.params.id);
    return ApiResponse.success(res, 'User retrieved successfully', user);
  });

  static create = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.create({
      ...req.body,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'User created successfully', user);
  });

  static update = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.update(req.params.id, req.body, req.user?.id);
    return ApiResponse.success(res, 'User updated successfully', user);
  });
}

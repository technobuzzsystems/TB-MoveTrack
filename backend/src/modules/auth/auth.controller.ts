import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';

export class AuthController {
  static login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
    const result = await AuthService.login(email, password, ipAddress);
    return ApiResponse.success(res, 'Login successful', result);
  });

  static refresh = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const result = await AuthService.refreshToken(refreshToken);
    return ApiResponse.success(res, 'Token refreshed successfully', result);
  });

  static logout = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    await AuthService.logout(refreshToken, req.user?.id);
    return ApiResponse.success(res, 'Logged out successfully');
  });

  static me = asyncHandler(async (req: Request, res: Response) => {
    return ApiResponse.success(res, 'Current user profile', req.user);
  });
}

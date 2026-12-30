import { Response } from 'express';

export class ApiResponse {
  static success<T>(res: Response, message: string, data?: T, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  static created<T>(res: Response, message: string, data?: T) {
    return this.success(res, message, data, 201);
  }

  static paginated<T>(
    res: Response,
    message: string,
    data: T[],
    pagination: { page: number; limit: number; total: number; totalPages: number }
  ) {
    return res.status(200).json({
      success: true,
      message,
      data,
      pagination,
    });
  }
}

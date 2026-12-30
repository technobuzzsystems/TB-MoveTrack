import bcrypt from 'bcryptjs';
import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { AuditService } from '../audit-logs/audit.service';

export class UserService {
  static async list(params: { skip: number; limit: number; roleId?: string; search?: string }) {
    const where: any = {};
    if (params.roleId) where.roleId = params.roleId;
    if (params.search) {
      where.OR = [
        { fullName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { phoneNumber: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: { role: true, party: true, driver: true },
      }),
    ]);

    return { total, users };
  }

  static async getById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: { role: true, party: true, driver: true },
    });
    if (!user) throw ApiError.notFound('User not found');
    return user;
  }

  static async create(data: {
    email: string;
    passwordPlain: string;
    fullName: string;
    phoneNumber?: string;
    roleId: string;
    partyId?: string;
    currentUserId?: string;
  }) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw ApiError.conflict('User with this email already exists');

    const passwordHash = await bcrypt.hash(data.passwordPlain, 10);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        roleId: data.roleId,
        partyId: data.partyId || null,
      },
      include: { role: true },
    });

    await AuditService.log({
      userId: data.currentUserId,
      action: 'CREATE',
      entity: 'USER',
      entityId: user.id,
      diffJson: { email: user.email, role: user.role.name },
    });

    return user;
  }

  static async update(id: string, data: any, currentUserId?: string) {
    if (data.passwordPlain) {
      data.passwordHash = await bcrypt.hash(data.passwordPlain, 10);
      delete data.passwordPlain;
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      include: { role: true },
    });

    await AuditService.log({
      userId: currentUserId,
      action: 'UPDATE',
      entity: 'USER',
      entityId: id,
      diffJson: data,
    });

    return updated;
  }
}

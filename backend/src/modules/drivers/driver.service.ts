import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { AuditService } from '../audit-logs/audit.service';
import bcrypt from 'bcryptjs';

export class DriverService {
  static async list(params: { skip: number; limit: number; status?: any; search?: string }) {
    const where: any = {};
    if (params.status) where.status = params.status;
    if (params.search) {
      where.OR = [
        { licenceNumber: { contains: params.search, mode: 'insensitive' } },
        { user: { fullName: { contains: params.search, mode: 'insensitive' } } },
        { user: { phoneNumber: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const [total, drivers] = await Promise.all([
      prisma.driver.count({ where }),
      prisma.driver.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: true,
          currentAssignedVehicle: true,
          customPermissions: { include: { permission: true } },
          documents: true,
        },
      }),
    ]);

    return { total, drivers };
  }

  static async getById(id: string) {
    const driver = await prisma.driver.findUnique({
      where: { id },
      include: {
        user: true,
        currentAssignedVehicle: true,
        customPermissions: { include: { permission: true } },
        documents: true,
        trips: { take: 10, orderBy: { scheduledStartDate: 'desc' } },
      },
    });
    if (!driver) throw ApiError.notFound('Driver not found');
    return driver;
  }

  static async create(data: {
    fullName: string;
    email: string;
    passwordPlain: string;
    phoneNumber: string;
    licenceNumber: string;
    licenceExpiry: string;
    licenceType?: string;
    experienceYears?: number;
    bloodGroup?: string;
    emergencyContact?: string;
    assignedVehicleId?: string;
    customPermissions?: { permissionId: string; isAllowed: boolean }[];
    currentUserId?: string;
  }) {
    const existingDriver = await prisma.driver.findUnique({
      where: { licenceNumber: data.licenceNumber.toUpperCase().trim() },
    });
    if (existingDriver) throw ApiError.conflict('Driver with this licence number already exists');

    const driverRole = await prisma.role.findFirst({ where: { roleType: 'DRIVER' } });
    if (!driverRole) throw ApiError.badRequest('Driver system role does not exist');

    const passwordHash = await bcrypt.hash(data.passwordPlain, 10);

    return prisma.$transaction(async (tx) => {
      // 1. Create User
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          fullName: data.fullName,
          phoneNumber: data.phoneNumber,
          roleId: driverRole.id,
        },
      });

      // 2. Create Driver Profile
      const driver = await tx.driver.create({
        data: {
          userId: user.id,
          licenceNumber: data.licenceNumber.toUpperCase().trim(),
          licenceExpiry: new Date(data.licenceExpiry),
          licenceType: data.licenceType,
          experienceYears: data.experienceYears,
          bloodGroup: data.bloodGroup,
          emergencyContact: data.emergencyContact,
        },
      });

      // 3. Link assigned vehicle if any
      if (data.assignedVehicleId) {
        await tx.vehicle.update({
          where: { id: data.assignedVehicleId },
          data: { assignedDriverId: driver.id },
        });
      }

      // 4. Save custom permissions if specified
      if (data.customPermissions && data.customPermissions.length > 0) {
        await tx.driverPermission.createMany({
          data: data.customPermissions.map((cp) => ({
            driverId: driver.id,
            permissionId: cp.permissionId,
            isAllowed: cp.isAllowed,
          })),
        });
      }

      await AuditService.log({
        userId: data.currentUserId,
        action: 'CREATE',
        entity: 'DRIVER',
        entityId: driver.id,
        diffJson: { driverId: driver.id, licence: driver.licenceNumber },
      });

      return tx.driver.findUnique({
        where: { id: driver.id },
        include: { user: true, currentAssignedVehicle: true, customPermissions: true },
      });
    });
  }

  static async updatePermissions(
    driverId: string,
    permissions: { permissionId: string; isAllowed: boolean }[],
    currentUserId?: string
  ) {
    return prisma.$transaction(async (tx) => {
      await tx.driverPermission.deleteMany({ where: { driverId } });
      await tx.driverPermission.createMany({
        data: permissions.map((p) => ({
          driverId,
          permissionId: p.permissionId,
          isAllowed: p.isAllowed,
        })),
      });

      await AuditService.log({
        userId: currentUserId,
        action: 'UPDATE_PERMISSIONS',
        entity: 'DRIVER',
        entityId: driverId,
        diffJson: permissions,
      });

      return tx.driver.findUnique({
        where: { id: driverId },
        include: { customPermissions: { include: { permission: true } } },
      });
    });
  }

  static async addDocument(driverId: string, data: any) {
    return prisma.driverDocument.create({
      data: {
        driverId,
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        documentUrl: data.documentUrl,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
      },
    });
  }
}

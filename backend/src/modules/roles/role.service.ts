import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';

export class RolePermissionService {
  static async listRoles() {
    return prisma.role.findMany({
      include: {
        permissions: {
          include: { permission: true },
        },
      },
    });
  }

  static async listPermissions() {
    return prisma.permission.findMany({
      orderBy: { module: 'asc' },
    });
  }

  static async createRole(data: { name: string; description?: string; roleType: any; permissionIds?: string[] }) {
    const existing = await prisma.role.findUnique({ where: { name: data.name } });
    if (existing) throw ApiError.conflict('Role name already exists');

    return prisma.$transaction(async (tx) => {
      const role = await tx.role.create({
        data: {
          name: data.name,
          description: data.description,
          roleType: data.roleType,
        },
      });

      if (data.permissionIds && data.permissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: data.permissionIds.map((pId) => ({
            roleId: role.id,
            permissionId: pId,
          })),
        });
      }

      return role;
    });
  }

  static async updateRolePermissions(roleId: string, permissionIds: string[]) {
    return prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId } });
      await tx.rolePermission.createMany({
        data: permissionIds.map((pId) => ({
          roleId,
          permissionId: pId,
        })),
      });

      return tx.role.findUnique({
        where: { id: roleId },
        include: { permissions: { include: { permission: true } } },
      });
    });
  }
}

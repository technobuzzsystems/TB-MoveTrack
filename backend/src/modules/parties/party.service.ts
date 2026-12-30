import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { AuditService } from '../audit-logs/audit.service';
import bcrypt from 'bcryptjs';

export class PartyService {
  static async list(params: { skip: number; limit: number; search?: string; partyType?: any }) {
    const where: any = {};
    if (params.partyType) where.partyType = params.partyType;
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { gstin: { contains: params.search, mode: 'insensitive' } },
        { phoneNumber: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [total, parties] = await Promise.all([
      prisma.party.count({ where }),
      prisma.party.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: { addresses: true },
      }),
    ]);

    return { total, parties };
  }

  static async getById(id: string) {
    const party = await prisma.party.findUnique({
      where: { id },
      include: {
        addresses: true,
        shipments: { take: 10, orderBy: { createdAt: 'desc' } },
        invoices: { take: 10, orderBy: { invoiceDate: 'desc' } },
        payments: { take: 10, orderBy: { paymentDate: 'desc' } },
      },
    });
    if (!party) throw ApiError.notFound('Party/Customer not found');
    return party;
  }

  static async create(data: {
    name: string;
    gstin?: string;
    pan?: string;
    partyType?: any;
    email?: string;
    phoneNumber: string;
    creditLimit?: number;
    creditDays?: number;
    addresses?: any[];
    createUserAccount?: boolean;
    portalPassword?: string;
    currentUserId?: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const party = await tx.party.create({
        data: {
          name: data.name,
          gstin: data.gstin ? data.gstin.toUpperCase().trim() : null,
          pan: data.pan ? data.pan.toUpperCase().trim() : null,
          partyType: data.partyType || 'ALL_IN_ONE',
          email: data.email,
          phoneNumber: data.phoneNumber,
          creditLimit: data.creditLimit,
          creditDays: data.creditDays || 30,
        },
      });

      if (data.addresses && data.addresses.length > 0) {
        await tx.address.createMany({
          data: data.addresses.map((addr) => ({
            partyId: party.id,
            title: addr.title || 'Main Address',
            addressLine1: addr.addressLine1,
            addressLine2: addr.addressLine2,
            city: addr.city,
            state: addr.state,
            stateCode: addr.stateCode,
            pincode: addr.pincode,
            contactPerson: addr.contactPerson,
            contactPhone: addr.contactPhone,
            isDefault: addr.isDefault ?? false,
          })),
        });
      }

      // Automatically create a portal user account for customer if requested
      if (data.createUserAccount && data.email && data.portalPassword) {
        const partyRole = await tx.role.findFirst({ where: { roleType: 'PARTY' } });
        if (partyRole) {
          const passwordHash = await bcrypt.hash(data.portalPassword, 10);
          await tx.user.create({
            data: {
              email: data.email,
              fullName: data.name,
              phoneNumber: data.phoneNumber,
              passwordHash,
              roleId: partyRole.id,
              partyId: party.id,
            },
          });
        }
      }

      await AuditService.log({
        userId: data.currentUserId,
        action: 'CREATE',
        entity: 'PARTY',
        entityId: party.id,
        diffJson: { name: party.name, gstin: party.gstin },
      });

      return tx.party.findUnique({
        where: { id: party.id },
        include: { addresses: true, users: true },
      });
    });
  }

  static async addAddress(partyId: string, addressData: any) {
    return prisma.address.create({
      data: {
        partyId,
        title: addressData.title,
        addressLine1: addressData.addressLine1,
        addressLine2: addressData.addressLine2,
        city: addressData.city,
        state: addressData.state,
        stateCode: addressData.stateCode,
        pincode: addressData.pincode,
        contactPerson: addressData.contactPerson,
        contactPhone: addressData.contactPhone,
        isDefault: addressData.isDefault || false,
      },
    });
  }

  static async getLedger(partyId: string) {
    const entries = await prisma.customerLedger.findMany({
      where: { partyId },
      orderBy: { transactionDate: 'asc' },
    });

    const party = await prisma.party.findUnique({
      where: { id: partyId },
      select: { id: true, name: true, creditLimit: true },
    });

    return { party, entries };
  }
}

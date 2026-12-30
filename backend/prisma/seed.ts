import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial permissions, roles, and default administrator...');

  // 1. Seed Permissions
  const permissionsData = [
    { code: 'user:manage', module: 'users', description: 'Create and manage system users' },
    { code: 'vehicle:create', module: 'vehicles', description: 'Register new vehicles' },
    { code: 'vehicle:edit', module: 'vehicles', description: 'Edit vehicle info and documents' },
    { code: 'driver:create', module: 'drivers', description: 'Register new drivers' },
    { code: 'driver:edit', module: 'drivers', description: 'Edit driver profiles and documents' },
    { code: 'driver:manage-permissions', module: 'drivers', description: 'Configure granular driver permissions' },
    { code: 'party:create', module: 'parties', description: 'Create parties / customers' },
    { code: 'party:edit', module: 'parties', description: 'Edit party details and address book' },
    { code: 'shipment:create', module: 'shipments', description: 'Create goods shipments' },
    { code: 'shipment:allocate', module: 'shipments', description: 'Allocate shipment to vehicles' },
    { code: 'challan:create', module: 'delivery-challans', description: 'Generate delivery challans' },
    { code: 'challan:edit', module: 'delivery-challans', description: 'Update delivery challan versions' },
    { code: 'ewaybill:create', module: 'eway-bills', description: 'Record E-Way Bills' },
    { code: 'ewaybill:edit', module: 'eway-bills', description: 'Update Part-B vehicle info' },
    { code: 'ewaybill:verify', module: 'eway-bills', description: 'Statutory verification of E-Way Bill' },
    { code: 'trip:create', module: 'trips', description: 'Create and schedule trips' },
    { code: 'trip:override-dispatch', module: 'trips', description: 'Override pre-dispatch safety checklist' },
    { code: 'trip:verify', module: 'trips', description: 'Verify ending KM and finalize trip' },
    { code: 'expense:approve', module: 'expenses', description: 'Approve or reject driver trip expenses' },
    { code: 'invoice:create', module: 'invoices', description: 'Generate invoices from trips' },
    { code: 'invoice:issue-note', module: 'invoices', description: 'Issue credit and debit notes' },
    { code: 'payment:record', module: 'payments', description: 'Record and reconcile customer payments' },
    { code: 'fare:add', module: 'driver-actions', description: 'Driver permission: Add trip fare' },
    { code: 'fare:edit', module: 'driver-actions', description: 'Driver permission: Edit fare' },
    { code: 'invoice:send', module: 'driver-actions', description: 'Driver permission: Send invoice to customer' },
  ];

  for (const p of permissionsData) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: {},
      create: p,
    });
  }

  // 2. Seed Default Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'Super Administrator' },
    update: {},
    create: {
      name: 'Super Administrator',
      roleType: 'ADMIN',
      description: 'Full unconstrained system access',
      isSystem: true,
    },
  });

  const driverRole = await prisma.role.upsert({
    where: { name: 'Fleet Driver' },
    update: {},
    create: {
      name: 'Fleet Driver',
      roleType: 'DRIVER',
      description: 'Assigned trip execution, POD and expense logging',
      isSystem: true,
    },
  });

  const partyRole = await prisma.role.upsert({
    where: { name: 'Customer / Party' },
    update: {},
    create: {
      name: 'Customer / Party',
      roleType: 'PARTY',
      description: 'Customer portal access for tracking, challans and invoices',
      isSystem: true,
    },
  });

  // Assign all permissions to Admin role
  const allPermissions = await prisma.permission.findMany();
  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: perm.id,
      },
    });
  }

  // 3. Seed Super Admin User
  const adminEmail = 'admin@tbmovetrack.com';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('Admin@123456', 10);
    await prisma.user.create({
      data: {
        email: adminEmail,
        fullName: 'System Administrator',
        phoneNumber: '+919876543210',
        passwordHash,
        roleId: adminRole.id,
      },
    });
    console.log(`Default Super Admin created: ${adminEmail} (Password: Admin@123456)`);
  }

  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

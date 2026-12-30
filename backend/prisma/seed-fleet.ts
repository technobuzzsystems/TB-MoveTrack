import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedData() {
  console.log('Seeding demo fleet, drivers, parties, shipments and trips...');

  // 1. Roles & Default Admin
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
      description: 'Driver Mobile app access',
      isSystem: true,
    },
  });

  const partyRole = await prisma.role.upsert({
    where: { name: 'Customer / Party' },
    update: {},
    create: {
      name: 'Customer / Party',
      roleType: 'PARTY',
      description: 'Customer Portal access',
      isSystem: true,
    },
  });

  const defaultPassword = await bcrypt.hash('Admin@123456', 10);
  const driverPassword = await bcrypt.hash('Driver@123456', 10);

  // Admin user
  await prisma.user.upsert({
    where: { email: 'admin@tbmovetrack.com' },
    update: {},
    create: {
      email: 'admin@tbmovetrack.com',
      fullName: 'System Administrator',
      phoneNumber: '+919876543210',
      passwordHash: defaultPassword,
      roleId: adminRole.id,
    },
  });

  // 2. Drivers
  const driverData = [
    {
      fullName: 'Ramesh Yadav',
      email: 'ramesh.yadav@tbmovetrack.com',
      phoneNumber: '+91 98201 12345',
      licenceNumber: 'MH0420190012345',
      licenceExpiry: new Date('2028-05-15'),
      experienceYears: 6,
    },
    {
      fullName: 'Sunil Patil',
      email: 'sunil.patil@tbmovetrack.com',
      phoneNumber: '+91 98199 54321',
      licenceNumber: 'MH0220180098765',
      licenceExpiry: new Date('2027-10-20'),
      experienceYears: 8,
    },
    {
      fullName: 'Anil Kumar',
      email: 'anil.kumar@tbmovetrack.com',
      phoneNumber: '+91 98330 67890',
      licenceNumber: 'MH4320210043210',
      licenceExpiry: new Date('2029-01-10'),
      experienceYears: 4,
    },
    {
      fullName: 'Gurmeet Singh',
      email: 'gurmeet.singh@tbmovetrack.com',
      phoneNumber: '+91 98221 44556',
      licenceNumber: 'MH0420150066778',
      licenceExpiry: new Date('2028-12-30'),
      experienceYears: 12,
    },
    {
      fullName: 'Vikram Shinde',
      email: 'vikram.shinde@tbmovetrack.com',
      phoneNumber: '+91 98770 11223',
      licenceNumber: 'MH0120200055443',
      licenceExpiry: new Date('2029-07-22'),
      experienceYears: 5,
    },
  ];

  const createdDrivers = [];
  for (const d of driverData) {
    let user = await prisma.user.findUnique({ where: { email: d.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: d.email,
          fullName: d.fullName,
          phoneNumber: d.phoneNumber,
          passwordHash: driverPassword,
          roleId: driverRole.id,
        },
      });
    }

    let driver = await prisma.driver.findUnique({ where: { userId: user.id } });
    if (!driver) {
      driver = await prisma.driver.create({
        data: {
          userId: user.id,
          licenceNumber: d.licenceNumber,
          licenceExpiry: d.licenceExpiry,
          experienceYears: d.experienceYears,
          status: 'AVAILABLE',
        },
      });
    }
    createdDrivers.push(driver);
  }

  // 3. Vehicles (covering 2W, 3W, Tata Ace, Pickup, Heavy Trucks with coordinates around Mumbai / Thane)
  const vehicleData = [
    {
      registrationNumber: 'MH04-AZ-9921',
      vehicleType: 'TATA_ACE_HELPER' as any,
      make: 'Tata Motors',
      model: 'Ace Gold Diesel',
      maxWeightKg: 750,
      maxVolumeCbm: 4.5,
      currentOdometerKm: 34200,
      currentLatitude: 19.0825,
      currentLongitude: 72.8841,
      lastLocationUpdate: new Date(),
      status: 'AVAILABLE' as any,
      assignedDriverId: createdDrivers[0].id,
    },
    {
      registrationNumber: 'MH02-BW-4412',
      vehicleType: 'PICKUP_8FT' as any,
      make: 'Mahindra',
      model: 'Bolero Maxi Truck Plus',
      maxWeightKg: 1250,
      maxVolumeCbm: 7.2,
      currentOdometerKm: 51200,
      currentLatitude: 19.0910,
      currentLongitude: 72.8920,
      lastLocationUpdate: new Date(),
      status: 'AVAILABLE' as any,
      assignedDriverId: createdDrivers[1].id,
    },
    {
      registrationNumber: 'MH43-CV-1088',
      vehicleType: 'THREE_WHEELER' as any,
      make: 'Bajaj Auto',
      model: 'Maxima C',
      maxWeightKg: 500,
      maxVolumeCbm: 3.0,
      currentOdometerKm: 18400,
      currentLatitude: 19.0680,
      currentLongitude: 72.8650,
      lastLocationUpdate: new Date(),
      status: 'AVAILABLE' as any,
      assignedDriverId: createdDrivers[2].id,
    },
    {
      registrationNumber: 'MH01-DX-3399',
      vehicleType: 'TWO_WHEELER' as any,
      make: 'Hero MotoCorp',
      model: 'Splendor Pro Cargo',
      maxWeightKg: 30,
      maxVolumeCbm: 0.5,
      currentOdometerKm: 9800,
      currentLatitude: 19.0760,
      currentLongitude: 72.8777,
      lastLocationUpdate: new Date(),
      status: 'AVAILABLE' as any,
      assignedDriverId: createdDrivers[4].id,
    },
    {
      registrationNumber: 'MH04-ET-7711',
      vehicleType: 'TRUCK_CONTAINER' as any,
      make: 'Eicher Motors',
      model: 'Pro 2049 14ft',
      maxWeightKg: 3500,
      maxVolumeCbm: 18.0,
      currentOdometerKm: 89000,
      currentLatitude: 19.1120,
      currentLongitude: 72.8610,
      lastLocationUpdate: new Date(),
      status: 'AVAILABLE' as any,
      assignedDriverId: createdDrivers[3].id,
    },
    {
      registrationNumber: 'MH04-HY-6622',
      vehicleType: 'TRUCK_OPEN' as any,
      make: 'Tata Motors',
      model: 'Signa 2823.K',
      maxWeightKg: 16000,
      maxVolumeCbm: 32.0,
      currentOdometerKm: 142000,
      currentLatitude: 19.1450,
      currentLongitude: 72.9300,
      lastLocationUpdate: new Date(),
      status: 'AVAILABLE' as any,
    },
  ];

  for (const v of vehicleData) {
    await prisma.vehicle.upsert({
      where: { registrationNumber: v.registrationNumber },
      update: {
        currentLatitude: v.currentLatitude,
        currentLongitude: v.currentLongitude,
        lastLocationUpdate: v.lastLocationUpdate,
        status: v.status,
      },
      create: v,
    });
  }

  // 4. Sample Customer / Party
  const party = await prisma.party.upsert({
    where: { id: 'sample-party-1' },
    update: {},
    create: {
      id: 'sample-party-1',
      name: 'Tata Steel Tubes Division',
      gstin: '27AAACT2727Q1ZB',
      pan: 'AAACT2727Q',
      phoneNumber: '+91 22 6665 8282',
      email: 'logistics@tatasteel.com',
      creditLimit: 500000,
      creditDays: 30,
      addresses: {
        create: [
          {
            title: 'Central Yard',
            addressLine1: 'Plot 45, BKC Industrial Zone',
            city: 'Mumbai',
            state: 'Maharashtra',
            stateCode: '27',
            pincode: '400051',
          },
        ],
      },
    },
  });

  console.log('Seeded demo fleet and master data successfully.');
}

seedData()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());

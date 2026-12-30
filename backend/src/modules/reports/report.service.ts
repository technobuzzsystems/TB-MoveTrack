import { prisma } from '../../config/database';

export class ReportService {
  /**
   * Complete Operational & Management Dashboard Metrics
   */
  static async getDashboardMetrics() {
    const [
      totalVehicles,
      availableVehicles,
      activeTrips,
      completedTrips,
      totalDrivers,
      availableDrivers,
      totalShipments,
      pendingDeliveries,
      financialAggregates,
      expiringEwbsCount,
    ] = await Promise.all([
      prisma.vehicle.count(),
      prisma.vehicle.count({ where: { status: 'AVAILABLE' } }),
      prisma.trip.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.trip.count({ where: { status: 'COMPLETED' } }),
      prisma.driver.count(),
      prisma.driver.count({ where: { status: 'AVAILABLE' } }),
      prisma.shipment.count(),
      prisma.shipment.count({
        where: { status: { in: ['ORDERED', 'ALLOCATED', 'DISPATCHED', 'IN_TRANSIT'] } },
      }),
      prisma.invoice.aggregate({
        _sum: {
          totalAmount: true,
          paidAmount: true,
          balanceDue: true,
        },
      }),
      prisma.eWayBill.count({
        where: {
          validUpto: {
            gte: new Date(),
            lte: new Date(Date.now() + 48 * 60 * 60 * 1000), // expiring in 48 hours
          },
        },
      }),
    ]);

    return {
      vehicles: {
        total: totalVehicles,
        available: availableVehicles,
        inTransitOrBusy: totalVehicles - availableVehicles,
      },
      drivers: {
        total: totalDrivers,
        available: availableDrivers,
      },
      trips: {
        active: activeTrips,
        completed: completedTrips,
      },
      shipments: {
        total: totalShipments,
        pending: pendingDeliveries,
      },
      finances: {
        totalInvoiced: financialAggregates._sum.totalAmount || 0,
        totalCollected: financialAggregates._sum.paidAmount || 0,
        outstandingBalance: financialAggregates._sum.balanceDue || 0,
      },
      compliance: {
        expiringEwbsIn48Hours: expiringEwbsCount,
      },
    };
  }

  /**
   * Vehicle Utilization Report: KM run, trip count, service costs
   */
  static async getVehicleUtilization() {
    return prisma.vehicle.findMany({
      select: {
        id: true,
        registrationNumber: true,
        vehicleType: true,
        currentOdometerKm: true,
        status: true,
        _count: {
          select: { trips: true, maintenanceRecords: true },
        },
      },
    });
  }

  /**
   * Driver Performance Report: Trips completed & activity
   */
  static async getDriverPerformance() {
    return prisma.driver.findMany({
      select: {
        id: true,
        licenceNumber: true,
        status: true,
        user: { select: { fullName: true, phoneNumber: true } },
        _count: { select: { trips: true } },
      },
    });
  }

  /**
   * Outstanding Aging Summary by Customer / Party
   */
  static async getOutstandingInvoices() {
    return prisma.invoice.findMany({
      where: {
        status: { in: ['ISSUED', 'PARTIALLY_PAID'] },
      },
      select: {
        id: true,
        invoiceNumber: true,
        invoiceDate: true,
        dueDate: true,
        totalAmount: true,
        balanceDue: true,
        party: { select: { id: true, name: true, phoneNumber: true } },
      },
      orderBy: { dueDate: 'asc' },
    });
  }
}

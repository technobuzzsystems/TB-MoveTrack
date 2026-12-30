import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { env } from './config/env';
import { apiRateLimiter } from './middlewares/rateLimit.middleware';
import { errorHandler } from './middlewares/error.middleware';

// Routes
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import roleRoutes from './modules/roles/role.routes';
import vehicleRoutes from './modules/vehicles/vehicle.routes';
import telemetryRoutes from './modules/vehicles/telemetry.routes';
import driverRoutes from './modules/drivers/driver.routes';
import partyRoutes from './modules/parties/party.routes';
import shipmentRoutes from './modules/shipments/shipment.routes';
import challanRoutes from './modules/delivery-challans/delivery-challan.routes';
import ewayBillRoutes from './modules/eway-bills/eway-bill.routes';
import tripRoutes from './modules/trips/trip.routes';
import podRoutes from './modules/proof-of-delivery/pod.routes';
import expenseRoutes from './modules/expenses/expense.routes';
import invoiceRoutes from './modules/invoices/invoice.routes';
import paymentRoutes from './modules/payments/payment.routes';
import reportRoutes from './modules/reports/report.routes';
import auditRoutes from './modules/audit-logs/audit.routes';

const app = express();

// Security & Parsing Middlewares
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads directory
app.use('/uploads', express.static(path.resolve(env.UPLOAD_DIR)));

// Rate limiting
app.use('/api', apiRateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

// Mount V1 API Routes
const apiPrefix = '/api/v1';
app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/users`, userRoutes);
app.use(`${apiPrefix}`, roleRoutes);
app.use(`${apiPrefix}/vehicles`, vehicleRoutes);
app.use(`${apiPrefix}/telemetry`, telemetryRoutes);
app.use(`${apiPrefix}/drivers`, driverRoutes);
app.use(`${apiPrefix}/parties`, partyRoutes);
app.use(`${apiPrefix}/shipments`, shipmentRoutes);
app.use(`${apiPrefix}/delivery-challans`, challanRoutes);
app.use(`${apiPrefix}/eway-bills`, ewayBillRoutes);
app.use(`${apiPrefix}/trips`, tripRoutes);
app.use(`${apiPrefix}/pod`, podRoutes);
app.use(`${apiPrefix}/expenses`, expenseRoutes);
app.use(`${apiPrefix}/invoices`, invoiceRoutes);
app.use(`${apiPrefix}/payments`, paymentRoutes);
app.use(`${apiPrefix}/reports`, reportRoutes);
app.use(`${apiPrefix}/audit-logs`, auditRoutes);

// Centralized error handler
app.use(errorHandler);

export default app;

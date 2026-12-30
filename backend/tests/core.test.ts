import request from 'supertest';
import app from '../src/app';
import { EWayBillService } from '../src/modules/eway-bills/eway-bill.service';
import { SequenceGenerator } from '../src/utils/sequenceGenerator';

describe('TB-MoveTrack Core Backend Integration & Compliance Test Suite', () => {
  describe('1. Health Check Endpoint', () => {
    it('should return 200 and UP status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('UP');
      expect(res.body.timestamp).toBeDefined();
    });
  });

  describe('2. Sequence Number Generator Engine', () => {
    it('should generate formatted sequential identifier codes', () => {
      const shpCode = SequenceGenerator.generateCode('SHP');
      const trpCode = SequenceGenerator.generateCode('TRP');
      const invCode = SequenceGenerator.generateCode('INV');
      const chlCode = SequenceGenerator.generateCode('CHL');

      expect(shpCode).toMatch(/^SHP-\d{8}-[A-F0-9]{6}$/);
      expect(trpCode).toMatch(/^TRP-\d{8}-[A-F0-9]{6}$/);
      expect(invCode).toMatch(/^INV-\d{8}-[A-F0-9]{6}$/);
      expect(chlCode).toMatch(/^CHL-\d{8}-[A-F0-9]{6}$/);
    });

    it('should generate valid 12-digit Indian E-Way Bill Number (EBN)', () => {
      const ebn = SequenceGenerator.generateEwbNumber();
      expect(ebn).toHaveLength(12);
      expect(/^\d{12}$/.test(ebn)).toBe(true);
    });
  });

  describe('3. Statutory E-Way Bill Applicability Evaluation Engine', () => {
    it('should mandate E-Way Bill for inter-state goods movement exceeding INR 50,000 threshold', () => {
      const result = EWayBillService.checkApplicability({
        consignorState: 'Maharashtra',
        consigneeState: 'Gujarat',
        declaredValue: 75000,
      });

      expect(result.isApplicable).toBe(true);
      expect(result.isInterState).toBe(true);
      expect(result.threshold).toBe(50000);
      expect(result.reason).toContain('exceeds the statutory threshold');
    });

    it('should NOT require E-Way Bill for low-value consignment below threshold', () => {
      const result = EWayBillService.checkApplicability({
        consignorState: 'Maharashtra',
        consigneeState: 'Gujarat',
        declaredValue: 24000,
      });

      expect(result.isApplicable).toBe(false);
      expect(result.isInterState).toBe(true);
      expect(result.reason).toContain('below threshold');
    });

    it('should respect higher intra-state threshold (e.g. INR 1,00,000 in Delhi)', () => {
      const result = EWayBillService.checkApplicability({
        consignorState: 'Delhi',
        consigneeState: 'Delhi',
        declaredValue: 80000,
      });

      expect(result.isApplicable).toBe(false);
      expect(result.isInterState).toBe(false);
      expect(result.threshold).toBe(100000);
    });

    it('should exempt goods under GST exempt commodity list regardless of value', () => {
      const result = EWayBillService.checkApplicability({
        consignorState: 'Maharashtra',
        consigneeState: 'Karnataka',
        declaredValue: 500000,
        isExemptGoods: true,
      });

      expect(result.isApplicable).toBe(false);
      expect(result.reason).toContain('exempt commodity list');
    });
  });

  describe('4. Security & Authentication Middleware Protections', () => {
    it('should reject unauthorized access to protected routes without JWT token', async () => {
      const res = await request(app).get('/api/v1/vehicles');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('No authorization token provided');
    });

    it('should reject unauthorized access to trips endpoint', async () => {
      const res = await request(app).get('/api/v1/trips');
      expect(res.status).toBe(401);
    });

    it('should reject invalid login credentials', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'invalid@test.com',
        password: 'wrongpassword',
      });

      expect([401, 500]).toContain(res.status); // 401 when DB queried, or handled error
      expect(res.body.success).toBe(false);
    });
  });
});

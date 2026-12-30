import crypto from 'crypto';

export class SequenceGenerator {
  /**
   * Generates standard formatted numbers:
   * e.g. SHP-20261121-8F3A, TRP-20261121-1B2C, INV-20261121-9988, EWB-12-digit
   */
  static generateCode(prefix: string): string {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `${prefix}-${dateStr}-${randomHex}`;
  }

  static generateEwbNumber(): string {
    // Standard Indian 12-digit E-Way Bill Number format
    const randomDigits = Math.floor(100000000000 + Math.random() * 900000000000).toString();
    return randomDigits;
  }
}

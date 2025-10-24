/**
 * Unit tests for schema validators
 */

import { describe, it, expect } from 'vitest';
import {
  validateFirstName,
  validateLastName,
  validateInsuranceNumber,
  validateLicensePlate,
  validateLocation,
  validatePayload,
} from '../src/schema.js';

describe('Schema Validators', () => {
  describe('validateFirstName', () => {
    it('should accept valid names', () => {
      const result = validateFirstName('Ana');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('Ana');
      }
    });

    it('should accept names with accents', () => {
      const result = validateFirstName('José');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('José');
      }
    });

    it('should accept names with apostrophes', () => {
      const result = validateFirstName("O'Neil");
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe("O'Neil");
      }
    });

    it('should normalize whitespace', () => {
      const result = validateFirstName('  Ana  María  ');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('Ana María');
      }
    });

    it('should reject names with numbers', () => {
      const result = validateFirstName('Ana123');
      expect(result.success).toBe(false);
    });

    it('should reject empty names', () => {
      const result = validateFirstName('');
      expect(result.success).toBe(false);
    });
  });

  describe('validateLastName', () => {
    it('should accept valid last names', () => {
      const result = validateLastName('García');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('García');
      }
    });

    it('should accept hyphenated names', () => {
      const result = validateLastName('Smith-Johnson');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('Smith-Johnson');
      }
    });

    it('should reject names with special characters', () => {
      const result = validateLastName('García@');
      expect(result.success).toBe(false);
    });
  });

  describe('validateInsuranceNumber', () => {
    it('should accept A + 8 digits', () => {
      const result = validateInsuranceNumber('A12345678');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('A12345678');
      }
    });

    it('should accept AN + 8 digits', () => {
      const result = validateInsuranceNumber('AN12345678');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('AN12345678');
      }
    });

    it('should accept A + 10 digits', () => {
      const result = validateInsuranceNumber('A1234567890');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('A1234567890');
      }
    });

    it('should accept AN + 10 digits', () => {
      const result = validateInsuranceNumber('AN1234567890');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('AN1234567890');
      }
    });

    it('should normalize to uppercase', () => {
      const result = validateInsuranceNumber('an12345678');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('AN12345678');
      }
    });

    it('should reject AN1234X678 (letter in digits)', () => {
      const result = validateInsuranceNumber('AN1234X678');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("doesn't match the required format");
      }
    });

    it('should reject B12345678 (wrong prefix)', () => {
      const result = validateInsuranceNumber('B12345678');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("doesn't match the required format");
      }
    });

    it('should reject AN123456 (too few digits)', () => {
      const result = validateInsuranceNumber('AN123456');
      expect(result.success).toBe(false);
    });

    it('should reject AN123456789 (9 digits, not 8 or 10)', () => {
      const result = validateInsuranceNumber('AN123456789');
      expect(result.success).toBe(false);
    });
  });

  describe('validateLicensePlate', () => {
    it('should accept valid plate 1234ABC', () => {
      const result = validateLicensePlate('1234ABC');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('1234ABC');
      }
    });

    it('should accept plate with dash AN-1234', () => {
      const result = validateLicensePlate('AN-1234');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('AN-1234');
      }
    });

    it('should normalize to uppercase and remove spaces', () => {
      const result = validateLicensePlate('ab 123');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('AB123');
      }
    });

    it('should reject AB (too short)', () => {
      const result = validateLicensePlate('AB');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('5–10 letters or numbers');
      }
    });

    it('should reject TOO-LONG-PLATE (too long)', () => {
      const result = validateLicensePlate('TOO-LONG-PLATE');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('5–10 letters or numbers');
      }
    });

    it('should reject plates with special characters', () => {
      const result = validateLicensePlate('ABC@123');
      expect(result.success).toBe(false);
    });

    it('should accept 5-character plate', () => {
      const result = validateLicensePlate('ABC12');
      expect(result.success).toBe(true);
    });

    it('should accept 10-character plate', () => {
      const result = validateLicensePlate('ABCD123456');
      expect(result.success).toBe(true);
    });
  });

  describe('validateLocation', () => {
    it('should accept valid location', () => {
      const result = validateLocation('Madrid, Gran Vía 12');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('Madrid, Gran Vía 12');
      }
    });

    it('should trim whitespace', () => {
      const result = validateLocation('  Barcelona  ');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe('Barcelona');
      }
    });

    it('should reject empty location', () => {
      const result = validateLocation('');
      expect(result.success).toBe(false);
    });

    it('should reject single character', () => {
      const result = validateLocation('A');
      expect(result.success).toBe(false);
    });

    it('should reject location longer than 180 characters', () => {
      const longLocation = 'A'.repeat(181);
      const result = validateLocation(longLocation);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('too long');
      }
    });

    it('should accept location with 180 characters', () => {
      const maxLocation = 'A'.repeat(180);
      const result = validateLocation(maxLocation);
      expect(result.success).toBe(true);
    });
  });

  describe('validatePayload', () => {
    it('should accept valid complete payload', () => {
      const payload = {
        first_name: 'Ana',
        last_name: 'García',
        insurance_number: 'AN12345678',
        license_plate: '1234ABC',
        location: 'Madrid, Gran Vía 12',
      };
      const result = validatePayload(payload);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(payload);
      }
    });

    it('should reject incomplete payload', () => {
      const payload = {
        first_name: 'Ana',
        last_name: 'García',
      };
      const result = validatePayload(payload);
      expect(result.success).toBe(false);
    });

    it('should reject payload with invalid field', () => {
      const payload = {
        first_name: 'Ana',
        last_name: 'García',
        insurance_number: 'INVALID',
        license_plate: '1234ABC',
        location: 'Madrid',
      };
      const result = validatePayload(payload);
      expect(result.success).toBe(false);
    });
  });
});

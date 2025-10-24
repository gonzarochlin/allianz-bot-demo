/**
 * Integration tests for FSM behavior - schema validation focused
 */

import { describe, it, expect, vi } from 'vitest';
import { looksLikeYes, looksLikeNo, parseChangeCommand } from '../src/utils.js';

// Mock config to disable emojis in tests
vi.mock('../src/config.js', () => ({
  BOT_NAME: 'Allianz Bot',
  useEmojis: false,
}));

describe('FSM Helper Functions', () => {
  describe('looksLikeYes', () => {
    it('should recognize yes variations', () => {
      expect(looksLikeYes('yes')).toBe(true);
      expect(looksLikeYes('y')).toBe(true);
      expect(looksLikeYes('YES')).toBe(true);
      expect(looksLikeYes('yeah')).toBe(true);
      expect(looksLikeYes('ok')).toBe(true);
      expect(looksLikeYes('  yes  ')).toBe(true);
    });

    it('should reject non-yes inputs', () => {
      expect(looksLikeYes('no')).toBe(false);
      expect(looksLikeYes('maybe')).toBe(false);
      expect(looksLikeYes('yep!')).toBe(false);
    });
  });

  describe('looksLikeNo', () => {
    it('should recognize no variations', () => {
      expect(looksLikeNo('no')).toBe(true);
      expect(looksLikeNo('n')).toBe(true);
      expect(looksLikeNo('NO')).toBe(true);
      expect(looksLikeNo('nope')).toBe(true);
      expect(looksLikeNo('  no  ')).toBe(true);
    });

    it('should reject non-no inputs', () => {
      expect(looksLikeNo('yes')).toBe(false);
      expect(looksLikeNo('maybe')).toBe(false);
    });
  });

  describe('parseChangeCommand', () => {
    it('should parse valid change commands', () => {
      expect(parseChangeCommand('change first_name')).toBe('first_name');
      expect(parseChangeCommand('change last_name')).toBe('last_name');
      expect(parseChangeCommand('change insurance_number')).toBe('insurance_number');
      expect(parseChangeCommand('change license_plate')).toBe('license_plate');
      expect(parseChangeCommand('change location')).toBe('location');
    });

    it('should handle uppercase and extra spaces', () => {
      expect(parseChangeCommand('CHANGE FIRST_NAME')).toBe('first_name');
      expect(parseChangeCommand('  change   location  ')).toBe('location');
    });

    it('should return null for invalid commands', () => {
      expect(parseChangeCommand('change invalid_field')).toBe(null);
      expect(parseChangeCommand('modify first_name')).toBe(null);
      expect(parseChangeCommand('first_name')).toBe(null);
      expect(parseChangeCommand('')).toBe(null);
    });
  });
});

import { describe, expect, it } from 'vitest';
import { TICKET_ID_MESSAGES, validateTicketId } from '../lib/ticketId.js';

describe('validateTicketId', () => {
  it('accepts a valid ticket ID and preserves it exactly', () => {
    expect(validateTicketId('TKT-2026-001')).toEqual({
      valid: true,
      ticketId: 'TKT-2026-001',
    });
    expect(validateTicketId('Gate/A:12_B.3')).toEqual({
      valid: true,
      ticketId: 'Gate/A:12_B.3',
    });
  });

  it('trims surrounding whitespace', () => {
    expect(validateTicketId('  TKT-9  ')).toEqual({
      valid: true,
      ticketId: 'TKT-9',
    });
  });

  it('rejects empty and whitespace-only input', () => {
    for (const input of ['', '   ', null, undefined]) {
      expect(validateTicketId(input)).toEqual({
        valid: false,
        error: TICKET_ID_MESSAGES.empty,
      });
    }
  });

  it('rejects whitespace inside the ID', () => {
    expect(validateTicketId('TKT 001').valid).toBe(false);
  });

  it('rejects XSS-style payloads and HTML/script characters', () => {
    const payloads = [
      '<script>alert(1)</script>',
      '"><img src=x onerror=alert(1)>',
      "TKT' OR '1'='1",
      'TKT`id`',
      'TKT;DROP',
      'TKT&admin=true',
    ];
    for (const payload of payloads) {
      const result = validateTicketId(payload);
      expect(result.valid).toBe(false);
      expect(result.error).toBe(TICKET_ID_MESSAGES.invalid);
    }
  });

  it('rejects IDs longer than 64 characters', () => {
    const result = validateTicketId('A'.repeat(65));
    expect(result).toEqual({ valid: false, error: TICKET_ID_MESSAGES.tooLong });
    expect(validateTicketId('A'.repeat(64)).valid).toBe(true);
  });
});

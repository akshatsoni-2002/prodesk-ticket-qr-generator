import { describe, expect, it, vi } from 'vitest';
import {
  generateTicketQr,
  SERVICE_UNAVAILABLE_MESSAGE,
  ServiceUnavailableError,
  TicketIdValidationError,
} from '../lib/qrService.js';
import { TICKET_ID_MESSAGES } from '../lib/ticketId.js';

describe('generateTicketQr', () => {
  it('calls the generator with the exact valid ticket ID', async () => {
    const generator = vi.fn(async () => 'data:image/png;base64,AAAA');
    const result = await generateTicketQr('TKT-2026-001', {
      isOnline: true,
      generator,
    });
    expect(generator).toHaveBeenCalledTimes(1);
    expect(generator).toHaveBeenCalledWith('TKT-2026-001');
    expect(result).toEqual({
      ticketId: 'TKT-2026-001',
      dataUrl: 'data:image/png;base64,AAAA',
    });
  });

  it('generates a real QR PNG data URL with the default generator', async () => {
    const result = await generateTicketQr('ENG-139055', { isOnline: true });
    expect(result.ticketId).toBe('ENG-139055');
    expect(result.dataUrl.startsWith('data:image/png;base64,')).toBe(true);
    expect(result.dataUrl.length).toBeGreaterThan(1000);
  });

  it('rejects empty input before calling the generator', async () => {
    const generator = vi.fn();
    await expect(
      generateTicketQr('   ', { isOnline: true, generator }),
    ).rejects.toBeInstanceOf(TicketIdValidationError);
    await expect(
      generateTicketQr('', { isOnline: true, generator }),
    ).rejects.toThrow(TICKET_ID_MESSAGES.empty);
    expect(generator).not.toHaveBeenCalled();
  });

  it('rejects XSS-like input before calling the generator', async () => {
    const generator = vi.fn();
    await expect(
      generateTicketQr('<script>alert(1)</script>', {
        isOnline: true,
        generator,
      }),
    ).rejects.toBeInstanceOf(TicketIdValidationError);
    expect(generator).not.toHaveBeenCalled();
  });

  it('throws the exact service-unavailable error when offline', async () => {
    const generator = vi.fn();
    await expect(
      generateTicketQr('TKT-1', { isOnline: false, generator }),
    ).rejects.toBeInstanceOf(ServiceUnavailableError);
    await expect(
      generateTicketQr('TKT-1', { isOnline: false, generator }),
    ).rejects.toThrow(SERVICE_UNAVAILABLE_MESSAGE);
    expect(SERVICE_UNAVAILABLE_MESSAGE).toBe(
      'Service unavailable. Please try again.',
    );
    expect(generator).not.toHaveBeenCalled();
  });

  it('normalises generator/connection failures to service unavailable', async () => {
    const generator = vi.fn(async () => {
      throw new Error('network dropped');
    });
    await expect(
      generateTicketQr('TKT-1', { isOnline: true, generator }),
    ).rejects.toThrow(SERVICE_UNAVAILABLE_MESSAGE);
  });

  it('treats a malformed generator result as service unavailable', async () => {
    const generator = vi.fn(async () => 'not-an-image');
    await expect(
      generateTicketQr('TKT-1', { isOnline: true, generator }),
    ).rejects.toBeInstanceOf(ServiceUnavailableError);
  });
});

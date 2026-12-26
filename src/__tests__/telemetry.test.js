import { afterEach, describe, expect, it, vi } from 'vitest';
import { logQrGenerated } from '../lib/telemetry.js';

describe('logQrGenerated', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs the structured [Analytics] qr_generated event', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const now = new Date('2026-12-27T00:00:00.000Z');

    const payload = logQrGenerated('TKT-2026-001', now);

    expect(payload).toEqual({
      ticket_id: 'TKT-2026-001',
      timestamp: '2026-12-27T00:00:00.000Z',
    });
    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith('[Analytics] qr_generated', {
      ticket_id: 'TKT-2026-001',
      timestamp: '2026-12-27T00:00:00.000Z',
    });
  });
});

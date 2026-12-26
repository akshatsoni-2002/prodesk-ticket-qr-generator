import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App.jsx';
import { generateTicketQr } from '../lib/qrService.js';

vi.mock('../lib/qrService.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, generateTicketQr: vi.fn() };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

function submitWith(value) {
  const input = screen.getByLabelText('Ticket ID');
  fireEvent.change(input, { target: { value } });
  fireEvent.click(
    screen.getByRole('button', { name: /generate qr code/i }),
  );
  return input;
}

describe('App', () => {
  it('shows inline validation and no QR for empty input', () => {
    render(<App />);
    const input = submitWith('   ');
    expect(screen.getByRole('alert').textContent).toBe(
      'Ticket ID is required.',
    );
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.queryByRole('img')).toBeNull();
    expect(generateTicketQr).not.toHaveBeenCalled();
  });

  it('rejects XSS-like input with a red error and no QR', () => {
    render(<App />);
    submitWith('<script>alert(1)</script>');
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toMatch(/may only contain/i);
    expect(screen.queryByRole('img')).toBeNull();
    expect(generateTicketQr).not.toHaveBeenCalled();
  });

  it('renders the QR, download link, status and telemetry on success', async () => {
    generateTicketQr.mockResolvedValue({
      ticketId: 'TKT-2026-001',
      dataUrl: 'data:image/png;base64,AAAA',
    });
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    render(<App />);
    submitWith('TKT-2026-001');

    const img = await screen.findByRole('img', {
      name: 'QR code encoding ticket ID TKT-2026-001',
    });
    expect(img.getAttribute('src')).toBe('data:image/png;base64,AAAA');
    expect(generateTicketQr).toHaveBeenCalledWith('TKT-2026-001');

    const download = screen.getByRole('link', {
      name: /download qr code png/i,
    });
    expect(download.getAttribute('download')).toBe('TKT-2026-001-qr.png');

    expect(screen.getByRole('status').textContent).toBe(
      'QR code generated for ticket TKT-2026-001.',
    );
    expect(info).toHaveBeenCalledWith(
      '[Analytics] qr_generated',
      expect.objectContaining({ ticket_id: 'TKT-2026-001' }),
    );
  });

  it('shows the exact graceful error when the service is unavailable', async () => {
    generateTicketQr.mockRejectedValue(
      new Error('Service unavailable. Please try again.'),
    );
    render(<App />);
    submitWith('TKT-2026-001');

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Service unavailable. Please try again.');
    expect(screen.queryByRole('img')).toBeNull();
  });
});

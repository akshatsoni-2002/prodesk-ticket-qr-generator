import QRCode from 'qrcode';
import { validateTicketId } from './ticketId.js';

export const SERVICE_UNAVAILABLE_MESSAGE =
  'Service unavailable. Please try again.';

export class ServiceUnavailableError extends Error {
  constructor() {
    super(SERVICE_UNAVAILABLE_MESSAGE);
    this.name = 'ServiceUnavailableError';
  }
}

export class TicketIdValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TicketIdValidationError';
  }
}

async function defaultGenerator(text) {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 320,
    color: { dark: '#000000', light: '#ffffff' },
  });
}

function browserIsOnline() {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

/**
 * QR generation service abstraction.
 *
 * The UI talks only to this function, so the local `qrcode` renderer can be
 * swapped for the HTTP API described in docs/API_CONTRACTS.md without UI
 * changes. Any connection drop (offline) or generator failure is normalised
 * to a ServiceUnavailableError with the exact message required by the brief,
 * so the UI can show a graceful error state instead of crashing.
 *
 * @param {string} rawTicketId
 * @param {{ isOnline?: boolean, generator?: (text: string) => Promise<string> }} [options]
 * @returns {Promise<{ ticketId: string, dataUrl: string }>}
 */
export async function generateTicketQr(rawTicketId, options = {}) {
  const validation = validateTicketId(rawTicketId);
  if (!validation.valid) {
    throw new TicketIdValidationError(validation.error);
  }

  const isOnline = options.isOnline ?? browserIsOnline();
  if (!isOnline) {
    throw new ServiceUnavailableError();
  }

  const generator = options.generator ?? defaultGenerator;
  let dataUrl;
  try {
    dataUrl = await generator(validation.ticketId);
  } catch {
    throw new ServiceUnavailableError();
  }

  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    throw new ServiceUnavailableError();
  }

  return { ticketId: validation.ticketId, dataUrl };
}

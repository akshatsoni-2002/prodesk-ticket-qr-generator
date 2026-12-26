/**
 * Structured telemetry event required by the brief:
 *   [Analytics] qr_generated { ticket_id, timestamp }
 * Logged to the console on every successful QR generation.
 *
 * @param {string} ticketId
 * @param {Date} [now]
 * @returns {{ ticket_id: string, timestamp: string }} the logged payload
 */
export function logQrGenerated(ticketId, now = new Date()) {
  const payload = { ticket_id: ticketId, timestamp: now.toISOString() };
  console.info('[Analytics] qr_generated', payload);
  return payload;
}

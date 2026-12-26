/**
 * Ticket ID validation rule (documented in README.md):
 * - Leading/trailing whitespace is trimmed.
 * - Length after trimming: 1–64 characters.
 * - Allowed characters: letters, digits, hyphen, underscore, dot, colon, slash.
 * - No whitespace inside the ID.
 * - HTML/script characters (< > & " ' ` = ;) are rejected, which blocks
 *   XSS-style payloads such as `<script>alert(1)</script>` or
 *   `"><img src=x onerror=...>`.
 * A valid ID is preserved exactly (case and separators included) and is the
 * exact string encoded into the QR code.
 */
export const TICKET_ID_MAX_LENGTH = 64;
export const TICKET_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:/-]*$/;

export const TICKET_ID_MESSAGES = {
  empty: 'Ticket ID is required.',
  tooLong: `Ticket ID must be ${TICKET_ID_MAX_LENGTH} characters or fewer.`,
  invalid:
    'Ticket ID may only contain letters, numbers, hyphens, underscores, dots, colons and slashes, with no spaces.',
};

/**
 * @param {unknown} rawInput
 * @returns {{ valid: true, ticketId: string } | { valid: false, error: string }}
 */
export function validateTicketId(rawInput) {
  const ticketId = typeof rawInput === 'string' ? rawInput.trim() : '';

  if (ticketId.length === 0) {
    return { valid: false, error: TICKET_ID_MESSAGES.empty };
  }
  if (ticketId.length > TICKET_ID_MAX_LENGTH) {
    return { valid: false, error: TICKET_ID_MESSAGES.tooLong };
  }
  if (!TICKET_ID_PATTERN.test(ticketId)) {
    return { valid: false, error: TICKET_ID_MESSAGES.invalid };
  }
  return { valid: true, ticketId };
}

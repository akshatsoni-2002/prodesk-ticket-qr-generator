# API Contracts — Ticket QR Code Generator

Ticket: **ENG-139055** (Sprint 2: Ticket QR Code Generator Worker)

The shipped UI generates QR codes locally through the `generateTicketQr`
service abstraction (`src/lib/qrService.js`). These contracts define the
HTTP API that abstraction can be pointed at for the Capstone 1 backend,
without any UI change. Base path: `/api/v1`. All bodies are JSON unless
noted. No API keys or PII are required by these contracts.

## Validation rule (shared by client and server)

- Trim surrounding whitespace; length 1–64 characters.
- Allowed: letters, digits, `-`, `_`, `.`, `:`, `/`; must start with a
  letter or digit; no internal whitespace.
- HTML/script characters (`< > & " ' \`` `= ;`) are rejected — XSS-style
  payloads never reach QR generation or storage.

## `POST /api/v1/ticket-qr`

Generate a QR code for a ticket ID.

Request:

```json
{ "ticket_id": "TKT-2026-001" }
```

Responses:

| Status | Body | Meaning |
| --- | --- | --- |
| `200` | `{ "ticket_id": "TKT-2026-001", "qr_png_base64": "iVBORw0KGgo…", "generated_at": "2026-12-27T00:00:00.000Z" }` | QR PNG (320×320, error-correction level M) encoding the exact `ticket_id` |
| `400` | `{ "error": "ticket_id_required" }` | Empty/missing ID — UI shows inline validation, renders no QR |
| `422` | `{ "error": "ticket_id_invalid", "message": "Ticket ID may only contain letters, numbers, hyphens, underscores, dots, colons and slashes, with no spaces." }` | Invalid characters — UI shows the message in red |
| `503` | `{ "error": "service_unavailable", "message": "Service unavailable. Please try again." }` | Generator/connection failure — UI shows this exact graceful error |

On `200` the server also records a `qr_generations` row and emits the
telemetry event `[Analytics] qr_generated { ticket_id, timestamp }`,
mirroring the client console event.

## `GET /api/v1/tickets/{ticket_id}`

Look up a ticket (used by scanners after decoding a QR).

| Status | Body |
| --- | --- |
| `200` | `{ "ticket_id": "TKT-2026-001", "status": "active", "created_at": "…" }` |
| `404` | `{ "error": "ticket_not_found" }` |
| `422` | `{ "error": "ticket_id_invalid", "message": "…" }` |

## `POST /api/v1/tickets/{ticket_id}/scans`

Record a scan/verification attempt.

Request: `{ "scanner_id": "gate-3" }` (`scanner_id` optional)

| Status | Body |
| --- | --- |
| `201` | `{ "ticket_id": "TKT-2026-001", "result": "accepted", "scanned_at": "…" }` |
| `404` | `{ "error": "ticket_not_found" }` |
| `409` | `{ "error": "already_redeemed", "result": "duplicate" }` |

## Error-handling contract

- The client never crashes on a failed generation: offline state, network
  failure, non-2xx responses and malformed payloads all map to the single
  user-facing message **“Service unavailable. Please try again.”**
- Validation errors (`400`/`422`) are shown inline in red next to the input
  and no blank/broken QR is rendered.
- See [ERD.md](./ERD.md) for the persistence model behind these endpoints.

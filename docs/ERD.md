# Entity-Relationship Design — Ticket QR Code Generator

Ticket: **ENG-139055** (Sprint 2: Ticket QR Code Generator Worker)

The shipped app generates QR codes entirely in the browser and needs no
database. This ERD drafts the persistence model for the Capstone 1 backend
described in [API_CONTRACTS.md](./API_CONTRACTS.md), so generation history,
telemetry and scan verification can be stored server-side later without
changing the UI contract.

## Entities

### `tickets`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | Internal surrogate key |
| `ticket_id` | `varchar(64)` UNIQUE, NOT NULL | Public ID encoded in the QR; must match the validation rule in README.md |
| `status` | `varchar(16)` NOT NULL | `active`, `redeemed`, `revoked`, `expired` |
| `created_at` | `timestamptz` NOT NULL | |
| `updated_at` | `timestamptz` NOT NULL | |

### `qr_generations`
One row per successful QR generation (mirrors the `[Analytics] qr_generated`
telemetry event).

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `ticket_id` | `varchar(64)` FK → `tickets.ticket_id` | Indexed |
| `generated_by` | `varchar(64)` NULL | Operator/user identifier, if authenticated |
| `source` | `varchar(16)` NOT NULL | `web`, `api`, `worker` |
| `created_at` | `timestamptz` NOT NULL | Event timestamp |

### `qr_scans`
One row per scan/verification attempt at a gate or checkpoint.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `ticket_id` | `varchar(64)` FK → `tickets.ticket_id` | Indexed |
| `result` | `varchar(16)` NOT NULL | `accepted`, `rejected`, `duplicate` |
| `scanned_at` | `timestamptz` NOT NULL | |
| `scanner_id` | `varchar(64)` NULL | Device/gate identifier |

## Relationships

```text
tickets (1) ───< (many) qr_generations
tickets (1) ───< (many) qr_scans
```

- A ticket can be generated (re-issued) many times; each generation is an
  immutable audit row.
- A ticket can be scanned many times; business rules (e.g. single entry)
  decide whether repeat scans are `accepted` or `duplicate`.

## Constraints & indexes

- `UNIQUE (tickets.ticket_id)` — the QR payload is the lookup key.
- `CHECK (ticket_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,63}$')` — same
  allow-list as the client validator; rejects HTML/script characters at the
  database layer too (defence in depth against XSS-style payloads).
- Indexes on `qr_generations(ticket_id, created_at)` and
  `qr_scans(ticket_id, scanned_at)` for history lookups.
- No PII is stored: ticket IDs are opaque references, and no names, emails
  or payment data appear in any table.

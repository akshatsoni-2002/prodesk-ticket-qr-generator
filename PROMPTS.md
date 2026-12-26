# PROMPTS.md — AI prompts used for this deliverable

This deliverable is **AI-Assisted Permitted** (per the portal brief). The
prompts/instructions that produced it are logged here in substance, per the
working rules.

## 1. Akshat's instruction (27 Dec 2026)

> I logged in, now check pending project and make and upload and read all
> the instructions and requirements carefully before upload or make the
> project, and provide all what is mentioned in their requirements and just
> make project on every Sunday not everyday, for now complete the task till
> todays date, my previous month tasks are pending so for now you have to do
> all task frequently but when you reach on nearby date or upcoming task
> than you will have to work on only sunday.

Followed by Akshat offering to connect his GitHub account for the required
repository links.

## 2. Builder brief (from the portal audit)

Build the mandatory Prodesk client deliverable locally — “Sprint 2: Ticket
QR Code Generator Worker”, ticket ENG-139055 — to the exact portal
requirements:

- Valid Ticket ID + “Generate QR” instantly renders a scannable QR encoding
  that exact ID.
- Empty input: inline validation warning, no blank/broken QR.
- Connection drop: graceful error exactly “Service unavailable. Please try
  again.”, no crash.
- Invalid characters rejected with clear red error text; sanitise against
  XSS via crafted Ticket IDs.
- Accessibility: aim 100% Lighthouse, ARIA labels, keyboard navigable,
  visible focus, contrast, live regions.
- Telemetry: `[Analytics] qr_generated { ticket_id, timestamp }` console
  event on every successful generation.
- TDD with Vitest, PROMPTS.md in repo root, compiles, lint zero warnings,
  no API keys/PII.
- Strictly monochromatic design, 16px/32px padding.
- Resolve the ERD/API-contracts vs working-code ambiguity by satisfying
  both: build the feature and include `docs/ERD.md` +
  `docs/API_CONTRACTS.md`.
- Prepare README, screenshots and clean source for the submission package.

Implementation choices made under this brief: React + Vite + `qrcode` +
Vitest; documented Ticket ID allow-list validation; a `generateTicketQr`
service abstraction that normalises offline/generator failures to the exact
service-unavailable message; Download PNG extra; tests for validation,
XSS-like input, empty input, telemetry, service-unavailable and QR
generation; ESLint with zero warnings.

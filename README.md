# Ticket QR Code Generator

Prodesk **Sprint 2 client deliverable** — “Ticket QR Code Generator Worker”
(ticket **ENG-139055**, Mandatory · AI-Assisted Permitted · Priority Module).

Enter a ticket ID, click **Generate QR**, and a scannable QR code encoding
that exact ID is rendered instantly, with a **Download PNG** option.

![Generated QR code](screenshots/02-generated-qr.png)

## Acceptance criteria → implementation

| Requirement | Where it is satisfied |
| --- | --- |
| Valid Ticket ID + “Generate QR” instantly renders a scannable QR encoding the exact ID | `src/App.jsx` form → `generateTicketQr()` in `src/lib/qrService.js` (uses the `qrcode` library, error-correction level M, 320×320 PNG) |
| Empty input → inline validation warning, no blank/broken QR | `validateTicketId()` in `src/lib/ticketId.js`; error shown with `role="alert"`, previous QR cleared, focus returns to the input |
| Connection drop → graceful error, no crash | Service abstraction checks `navigator.onLine` and normalises any generator/network failure to `ServiceUnavailableError`; UI shows exactly **“Service unavailable. Please try again.”** |
| Invalid characters sanitised/rejected with clear red error; XSS-safe | Allow-list validation (below) rejects `< > & " ' \`` `= ;` and internal whitespace; error text is red (`#b00020`); the ID is only ever rendered as React text, never HTML |
| Accessibility (Lighthouse, ARIA, keyboard) | Semantic landmarks, labelled input, `aria-invalid`/`aria-describedby`, `role="alert"` errors, `role="status"` live region, ARIA labels on all interactive elements, visible `:focus-visible` outlines, high-contrast monochromatic palette, fully keyboard-operable native controls |
| Telemetry on every generation | `logQrGenerated()` in `src/lib/telemetry.js` logs `[Analytics] qr_generated { ticket_id, timestamp }` to the console |
| TDD with Vitest | 18 tests in `src/__tests__/` covering validation, XSS rejection, empty input, telemetry payload, service-unavailable paths and QR generation (UI + service) |
| Lint clean, compiles, no keys/PII | ESLint flat config (`npm run lint`, `--max-warnings 0`); no env vars, API keys or personal data anywhere |
| Monochromatic design, 16px/32px padding | `src/styles.css` — black/white/grey only (red reserved for error text, per brief); spacing on the 16/32 scale |
| ERD + API contracts (Capstone 1 constraint) | [`docs/ERD.md`](docs/ERD.md) and [`docs/API_CONTRACTS.md`](docs/API_CONTRACTS.md) |

> Note on the brief: the portal page asks for drafted ERD/API contracts
> (“do not write the feature code yet”) while its Definition of Done and
> submission flow expect working, compilable code. Both readings are
> satisfied — the working feature is built, and the ERD/API contracts are
> drafted in `docs/`.

## Ticket ID validation rule

- Leading/trailing whitespace is trimmed; length **1–64** characters.
- Allowed characters: letters, digits, hyphen `-`, underscore `_`, dot `.`,
  colon `:`, slash `/`; must start with a letter or digit.
- No whitespace inside the ID; HTML/script characters are rejected.
- A valid ID is preserved exactly (case and separators) and is the exact
  string encoded into the QR code. Examples: `TKT-2026-001`, `Gate/A:12_B.3`.

## Architecture

```text
src/
  App.jsx                  UI: form, validation states, QR result, download
  main.jsx                 React entry point
  styles.css               Monochromatic design system (16px/32px spacing)
  lib/
    ticketId.js            Validation rule + user-facing messages
    qrService.js           Service abstraction: offline/failure handling,
                           QR rendering via `qrcode`
    telemetry.js           [Analytics] qr_generated console event
  __tests__/               Vitest + Testing Library suites
docs/
  ERD.md                   Draft persistence model (Capstone 1)
  API_CONTRACTS.md         Draft HTTP API the service can be pointed at
screenshots/               Initial, generated-QR and validation states
```

The UI depends only on `generateTicketQr(ticketId)`, so the local renderer
can later be swapped for `POST /api/v1/ticket-qr` (see API contracts)
without UI changes.

## Setup & usage

```bash
npm install
npm run dev        # local development server
npm test           # Vitest suite (18 tests)
npm run lint       # ESLint, zero warnings allowed
npm run build      # production build into dist/
npm run preview    # preview the production build
```

No environment variables are required (hence no `.env.example`).

## Deployment

Static site: run `npm run build` and deploy the `dist/` folder to any
static host (Vercel, Netlify, GitHub Pages, S3, …). No server, database or
secrets are needed for the current client-side implementation.

## Screenshots

| Initial state | Generated QR | Validation error |
| --- | --- | --- |
| ![Initial](screenshots/01-initial-state.png) | ![Generated](screenshots/02-generated-qr.png) | ![Validation](screenshots/03-validation-error.png) |

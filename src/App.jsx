import { useId, useRef, useState } from 'react';
import { validateTicketId } from './lib/ticketId.js';
import {
  generateTicketQr,
  SERVICE_UNAVAILABLE_MESSAGE,
} from './lib/qrService.js';
import { logQrGenerated } from './lib/telemetry.js';

export default function App() {
  const [ticketIdInput, setTicketIdInput] = useState('');
  const [qr, setQr] = useState(null); // { ticketId, dataUrl }
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const inputRef = useRef(null);

  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  async function handleSubmit(event) {
    event.preventDefault();

    const validation = validateTicketId(ticketIdInput);
    if (!validation.valid) {
      setQr(null);
      setStatus('');
      setError(validation.error);
      inputRef.current?.focus();
      return;
    }

    setError('');
    setStatus('');
    setIsGenerating(true);
    try {
      const result = await generateTicketQr(validation.ticketId);
      setQr(result);
      logQrGenerated(result.ticketId);
      setStatus(`QR code generated for ticket ${result.ticketId}.`);
    } catch {
      setQr(null);
      setError(SERVICE_UNAVAILABLE_MESSAGE);
    } finally {
      setIsGenerating(false);
    }
  }

  function handleClear() {
    setTicketIdInput('');
    setQr(null);
    setError('');
    setStatus('');
    inputRef.current?.focus();
  }

  const describedBy = error ? `${hintId} ${errorId}` : hintId;

  return (
    <main className="page">
      <section className="card" aria-labelledby="page-title">
        <header className="card__header">
          <p className="eyebrow">Prodesk client deliverable · ENG-139055</p>
          <h1 id="page-title">Ticket QR Code Generator</h1>
          <p className="lede">
            Enter a ticket ID to generate a scannable QR code that encodes that
            exact ID.
          </p>
        </header>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="form__label" htmlFor={inputId}>
            Ticket ID
          </label>
          <p className="form__hint" id={hintId}>
            Letters, numbers, hyphens, underscores, dots, colons and slashes.
            No spaces. Example: TKT-2026-001
          </p>
          <input
            ref={inputRef}
            id={inputId}
            name="ticketId"
            type="text"
            className="form__input"
            value={ticketIdInput}
            onChange={(event) => setTicketIdInput(event.target.value)}
            placeholder="e.g. TKT-2026-001"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            maxLength={128}
            aria-label="Ticket ID"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedBy}
          />

          {error ? (
            <p className="form__error" id={errorId} role="alert">
              {error}
            </p>
          ) : null}

          <div className="form__actions">
            <button
              type="submit"
              className="button button--primary"
              aria-label="Generate QR code for the entered ticket ID"
              disabled={isGenerating}
            >
              {isGenerating ? 'Generating…' : 'Generate QR'}
            </button>
            <button
              type="button"
              className="button button--secondary"
              aria-label="Clear the ticket ID and generated QR code"
              onClick={handleClear}
            >
              Clear
            </button>
          </div>
        </form>

        <p className="sr-only" role="status" aria-live="polite">
          {status}
        </p>

        <section className="result" aria-label="Generated QR code result">
          {qr ? (
            <>
              <img
                className="result__qr"
                src={qr.dataUrl}
                width="320"
                height="320"
                alt={`QR code encoding ticket ID ${qr.ticketId}`}
              />
              <p className="result__caption">
                Ticket ID: <strong>{qr.ticketId}</strong>
              </p>
              <a
                className="button button--secondary"
                href={qr.dataUrl}
                download={`${qr.ticketId}-qr.png`}
                aria-label={`Download QR code PNG for ticket ${qr.ticketId}`}
              >
                Download PNG
              </a>
            </>
          ) : (
            <div className="result__empty" aria-hidden="true">
              <span>Your QR code will appear here.</span>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

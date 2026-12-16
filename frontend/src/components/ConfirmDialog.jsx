import { useEffect, useState } from 'react';

// "Are you sure?" pop-up used before deleting or cancelling.
export default function ConfirmDialog({ title = 'Are you sure?', message, confirmText = 'Delete', onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const escape = (event) => event.key === 'Escape' && onCancel();
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [onCancel]);

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="overlay center" onClick={onCancel}>
      <section className="dialog confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title"
        onClick={(event) => event.stopPropagation()}>
        <div className="confirm-icon" aria-hidden="true">!</div>
        <h2 id="confirm-title" className="h3">{title}</h2>
        <p className="muted">{message}</p>
        <div className="form-actions">
          <button className="btn btn-light" type="button" onClick={onCancel} disabled={busy}>Keep it</button>
          <button className="btn btn-danger" type="button" onClick={handleConfirm} disabled={busy}>
            {busy ? 'Working…' : confirmText}
          </button>
        </div>
      </section>
    </div>
  );
}

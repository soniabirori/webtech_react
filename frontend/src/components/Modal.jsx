import { useEffect } from 'react';
import Icon from './Icon';

// A centred pop-up window. Closes on the × button, the Escape key, or a click outside.
export default function Modal({ title, kicker, onClose, children, wide = false }) {
  useEffect(() => {
    const escape = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [onClose]);

  return (
    <div className="overlay center" onClick={onClose}>
      <section className={`dialog${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}>
        <div className="dialog-head">
          <div>
            {kicker ? <span className="kicker">{kicker}</span> : null}
            <h2 id="modal-title">{title}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        {children}
      </section>
    </div>
  );
}

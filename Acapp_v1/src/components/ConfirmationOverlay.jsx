import { useEffect, useRef } from 'react';
import './ConfirmationOverlay.css';

export default function ConfirmationOverlay({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  onConfirm,
  onClose,
}) {
  const cancelButton = useRef(null);
  const dialog = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    cancelButton.current?.focus();
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = dialog.current?.querySelectorAll('button:not(:disabled)');
      if (!focusable?.length) {
        event.preventDefault();
        dialog.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="confirmation-backdrop"
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        ref={dialog}
        className="confirmation-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        aria-describedby="confirmation-message"
        tabIndex={-1}
      >
        <div className={`confirmation-icon${confirmVariant === 'danger' ? ' is-danger' : ''}`} aria-hidden="true">
          {confirmVariant === 'danger' ? '!' : '?'}
        </div>
        <h2 id="confirmation-title" className="confirmation-title">{title}</h2>
        <p id="confirmation-message" className="confirmation-message">{message}</p>
        <div className="confirmation-actions">
          <button ref={cancelButton} type="button" className="confirmation-cancel" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`confirmation-submit${confirmVariant === 'danger' ? ' is-danger' : ''}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

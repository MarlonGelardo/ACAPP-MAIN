import { useEffect, useRef } from 'react';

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

  useEffect(() => {
    if (!open) return undefined;
    cancelButton.current?.focus();
    const handleKeyDown = event => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div style={s.backdrop} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        aria-describedby="confirmation-message"
        style={s.dialog}
      >
        <div style={s.icon} aria-hidden="true">!</div>
        <h2 id="confirmation-title" style={s.title}>{title}</h2>
        <p id="confirmation-message" style={s.message}>{message}</p>
        <div style={s.actions}>
          <button ref={cancelButton} type="button" style={s.cancelButton} onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            style={{ ...s.confirmButton, ...(confirmVariant === 'danger' ? s.dangerButton : s.primaryButton) }}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const s = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 10000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
  },
  dialog: {
    width: '100%',
    maxWidth: '360px',
    boxSizing: 'border-box',
    padding: '24px',
    borderRadius: '18px',
    backgroundColor: '#fff',
    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
    textAlign: 'center',
  },
  icon: {
    width: '44px',
    height: '44px',
    margin: '0 auto 12px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    fontSize: '24px',
    fontWeight: '700',
  },
  title: { margin: '0 0 8px', color: '#0f1419', fontSize: '18px', fontWeight: '700' },
  message: { margin: '0 0 20px', color: '#6b7280', fontSize: '13px', lineHeight: '1.5' },
  actions: { display: 'flex', justifyContent: 'center', gap: '10px' },
  cancelButton: {
    flex: 1,
    border: '1px solid #d1d5db',
    borderRadius: '10px',
    padding: '11px 14px',
    backgroundColor: '#fff',
    color: '#374151',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  confirmButton: {
    flex: 1,
    border: 'none',
    borderRadius: '10px',
    padding: '11px 14px',
    color: '#fff',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  primaryButton: { backgroundColor: '#2563eb' },
  dangerButton: { backgroundColor: '#dc2626' },
};

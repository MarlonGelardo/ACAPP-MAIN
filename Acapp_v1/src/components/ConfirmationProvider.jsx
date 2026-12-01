import { useCallback, useRef, useState } from 'react';
import { ConfirmationContext } from './ConfirmationContext';
import ConfirmationOverlay from './ConfirmationOverlay';

export default function ConfirmationProvider({ children }) {
  const [request, setRequest] = useState(null);
  const pendingRequest = useRef(null);

  const finishRequest = useCallback(confirmed => {
    const resolve = pendingRequest.current;
    if (!resolve) return;
    pendingRequest.current = null;
    setRequest(null);
    resolve(confirmed);
  }, []);

  const confirm = useCallback((options = {}) => {
    if (pendingRequest.current) return Promise.resolve(false);

    return new Promise(resolve => {
      pendingRequest.current = resolve;
      setRequest({
        title: options.title ?? 'Please confirm',
        message: options.message ?? 'Do you want to continue?',
        confirmLabel: options.confirmLabel ?? 'Continue',
        cancelLabel: options.cancelLabel ?? 'Cancel',
        confirmVariant: options.confirmVariant ?? 'primary',
      });
    });
  }, []);

  const handleConfirm = useCallback(() => finishRequest(true), [finishRequest]);
  const handleClose = useCallback(() => finishRequest(false), [finishRequest]);

  return (
    <ConfirmationContext.Provider value={confirm}>
      {children}
      <ConfirmationOverlay
        open={request !== null}
        title={request?.title}
        message={request?.message}
        confirmLabel={request?.confirmLabel}
        cancelLabel={request?.cancelLabel}
        confirmVariant={request?.confirmVariant}
        onConfirm={handleConfirm}
        onClose={handleClose}
      />
    </ConfirmationContext.Provider>
  );
}

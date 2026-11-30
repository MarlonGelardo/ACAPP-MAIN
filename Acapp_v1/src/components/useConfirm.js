import { useContext } from 'react';
import { ConfirmationContext } from './ConfirmationContext';

export function useConfirm() {
  const confirm = useContext(ConfirmationContext);
  if (!confirm) throw new Error('useConfirm must be used within a ConfirmationProvider.');
  return confirm;
}

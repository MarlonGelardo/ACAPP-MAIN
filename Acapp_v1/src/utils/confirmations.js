export function confirmDiscardChanges(isDirty, confirm) {
  if (!isDirty) return true;
  return confirm({
    title: 'Discard changes?',
    message: 'Your unsaved changes will be lost. Do you want to discard them?',
    confirmLabel: 'Discard changes',
    confirmVariant: 'danger',
  });
}

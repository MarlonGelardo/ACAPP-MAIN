let registrationDraft = null;

export function getRegistrationDraft() {
  return registrationDraft;
}

export function setRegistrationDraft(draft) {
  registrationDraft = { ...draft };
}

export function clearRegistrationDraft() {
  registrationDraft = null;
}

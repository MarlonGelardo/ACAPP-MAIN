export function formatDisplayName(person = {}) {
  const firstName = String(person.firstName ?? person.studentFirstName ?? '').trim();
  const middleName = String(person.middleName ?? person.middleInitial ?? person.studentMiddleName ?? '').trim();
  const lastName = String(person.lastName ?? person.studentLastName ?? '').trim();
  const fullName = String(person.name ?? person.studentName ?? '').trim();

  let formattedName = '';
  if (lastName || firstName) {
    formattedName = `${lastName}${lastName && firstName ? ', ' : ''}${[firstName, middleName].filter(Boolean).join(' ')}`;
  } else if (fullName) {
    const parts = fullName.split(/\s+/);
    formattedName = parts.length > 1 ? `${parts.at(-1)}, ${parts.slice(0, -1).join(' ')}` : fullName;
  }

  const department = String(person.department ?? person.departmentName ?? '').trim();
  return [formattedName, department].filter(Boolean).join(' · ');
}

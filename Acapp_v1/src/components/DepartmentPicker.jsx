import { useEffect, useState } from 'react';

const DEPARTMENTS = [
  { value: 'BSIT', label: 'BSIT — Bachelor of Science in Information Technology' },
  { value: 'CAS', label: 'CAS — College of Arts and Sciences' },
  { value: 'BIT', label: 'BIT — Bachelor of Industrial Technology' },
];

const knownDepartments = new Set(DEPARTMENTS.map(department => department.value));

export default function DepartmentPicker({ value, onChange, className, style, inputStyle, inputClassName, label = 'Department', required = true }) {
  const isKnown = knownDepartments.has(value);
  const isOther = value === 'Other' || (Boolean(value) && !isKnown);
  const [otherShortName, setOtherShortName] = useState('');
  const [otherFullName, setOtherFullName] = useState('');

  useEffect(() => {
    if (isKnown) {
      setOtherShortName('');
      setOtherFullName('');
    } else if (value && value !== 'Other') {
      const [shortName, fullName = ''] = value.split(' — ', 2);
      setOtherShortName(shortName);
      setOtherFullName(fullName);
    }
  }, [value, isKnown]);

  function updateOther(shortName, fullName) {
    setOtherShortName(shortName);
    setOtherFullName(fullName);
    onChange(shortName.trim() && fullName.trim() ? `${shortName.trim()} — ${fullName.trim()}` : 'Other');
  }

  return (
    <label className={className} style={style}>
      <span>{label}</span>
      <select
        className={inputClassName || (inputStyle ? undefined : 'fac-class-input')}
        style={inputStyle}
        value={isKnown ? value : isOther ? 'Other' : ''}
        onChange={event => {
          if (event.target.value === 'Other') {
            setOtherShortName('');
            setOtherFullName('');
          }
          onChange(event.target.value);
        }}
        required={required}
      >
        <option value="" disabled>Select department</option>
        {DEPARTMENTS.map(department => <option key={department.value} value={department.value}>{department.label}</option>)}
        <option value="Other">Other</option>
      </select>
      {isOther && (
        <>
          <input
            className={inputClassName || (inputStyle ? undefined : 'fac-class-input')}
            style={inputStyle}
            value={otherShortName}
            onChange={event => updateOther(event.target.value, otherFullName)}
            placeholder="Acronym (e.g. BSCS)"
            maxLength={30}
            required={required}
          />
          <input
            className={inputClassName || (inputStyle ? undefined : 'fac-class-input')}
            style={inputStyle}
            value={otherFullName}
            onChange={event => updateOther(otherShortName, event.target.value)}
            placeholder="Full course or department name"
            maxLength={100}
            required={required}
          />
        </>
      )}
    </label>
  );
}

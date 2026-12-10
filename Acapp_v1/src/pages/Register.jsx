import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { requestRegistrationVerificationCode } from '../services/authService';
import { clearRegistrationDraft, getRegistrationDraft, setRegistrationDraft } from '../utils/registrationDraft';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';
import PasswordInput from '../components/PasswordInput';
import AuthWelcome from '../components/AuthWelcome';
import DepartmentPicker from '../components/DepartmentPicker';
import './AuthPages.css';

const ROLES = ['Student', 'Faculty'];

export default function Register() {
  const navigate = useNavigate();
  const savedDraft = getRegistrationDraft();

  const [role, setRole]     = useState(savedDraft?.role || 'Student');
  const [dropOpen, setDropOpen] = useState(false);

  const [form, setForm] = useState(() => savedDraft
    ? {
      firstName: savedDraft.firstName,
      lastName: savedDraft.lastName,
      username: savedDraft.username,
      phone: savedDraft.phoneNumber,
      email: savedDraft.email,
      password: savedDraft.password,
      confirmPassword: savedDraft.password,
    }
    : {
      firstName: '', lastName: '', username: '',
      phone: '', email: '', password: '', confirmPassword: '',
    });
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [codeSent, setCodeSent] = useState(Boolean(savedDraft));

  const idLabel = 'Username';
  const idPlaceholder = 'Choose a username';
  const [studentDetails, setStudentDetails] = useState(() => ({
    department: savedDraft?.department || '',
    yearLevel: savedDraft?.yearLevel ? String(savedDraft.yearLevel) : '',
  }));

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setApiError('');
    if (e.target.name === 'email'
      && e.target.value.trim().toLowerCase() !== form.email.trim().toLowerCase()) {
      setCodeSent(false);
      clearRegistrationDraft();
    }
  }

  function getRegistrationPayload() {
    return {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      username: form.username.trim(),
      phoneNumber: form.phone.trim(),
      email: form.email.trim(),
      password: form.password,
      role,
      ...(role === 'Student' ? { ...studentDetails, yearLevel: Number(studentDetails.yearLevel) } : {}),
    };
  }

  function validatePassword(pw) {
    if (pw.length < 8)           return 'At least 8 characters required.';
    if (!/[A-Z]/.test(pw))       return 'Must include an uppercase letter.';
    if (!/[a-z]/.test(pw))       return 'Must include a lowercase letter.';
    if (!/[0-9]/.test(pw))       return 'Must include a number.';
    if (!/[^A-Za-z0-9]/.test(pw))return 'Must include a symbol.';
    return '';
  }

  function validate() {
    const e = {};
    if (!form.firstName.trim())   e.firstName = 'First name is required.';
    if (!form.lastName.trim())    e.lastName  = 'Last name is required.';
    if (!form.username.trim())    e.username  = `${idLabel} is required.`;
    if (!form.phone.trim())       e.phone     = 'Phone number is required.';
    if (!form.email.trim())       e.email     = 'Email is required.';
    if (role === 'Student') {
      if (!studentDetails.department.trim() || studentDetails.department === 'Other') e.department = 'Choose a department or enter its name.';
      if (![1, 2, 3, 4].includes(Number(studentDetails.yearLevel))) e.yearLevel = 'Choose a year level from 1st to 4th year.';
    }
    const pwErr = validatePassword(form.password);
    if (pwErr)                    e.password  = pwErr;
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setLoading(true);
    try {
      if (!codeSent)
        await requestRegistrationVerificationCode(form.email.trim());

      setRegistrationDraft(getRegistrationPayload());
      navigate('/verify-email');
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /* ── Registration form ── */
  return (
    <PhoneShell>
      <div className="auth-page auth-page-register">
        <div className="auth-frame auth-frame-register">
          <div className="auth-card" style={st.container}>

          <div style={st.header}>
            <img src={logo} alt="ACAPP Logo" style={st.logo} />
            <div>
              <div style={st.appTitle}>ACADEMIC</div>
              <div style={st.appTitle}>CENTRALIZED APP</div>
            </div>
          </div>

          {/* Role selector */}
          <div style={st.roleWrap}>
            <label style={st.roleLabel}>Signing up as</label>
            <div style={st.dropWrap}>
              <button
                type="button"
                style={st.dropBtn}
                onClick={() => setDropOpen(o => !o)}
              >
                <span style={st.dropSelected}>{role}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  style={{ transform: dropOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}>
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
              {dropOpen && (
                <div style={st.dropMenu}>
                  {ROLES.map(r => (
                    <button
                      key={r}
                      type="button"
                      style={{ ...st.dropItem, ...(r === role ? st.dropItemActive : {}) }}
                      onClick={() => { setRole(r); setDropOpen(false); }}
                    >
                      {r}
                      {r === role && (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <h1 style={st.pageTitle}>{role} sign up</h1>
          <p className="auth-form-subtitle">Create your account to keep your academic world connected.</p>

          <form onSubmit={handleSubmit} style={st.form}>

            {/* First + Last name */}
            <div className="auth-register-row" style={st.row}>
              <div className="auth-register-field" style={st.halfField}>
                <label style={st.label}>First name</label>
                <input type="text" name="firstName" value={form.firstName} onChange={handleChange}
                  placeholder="e.g. Juan"
                  style={{ ...st.input, textTransform: 'capitalize', borderColor: errors.firstName ? '#dc2626' : '#d1d5db' }} />
                {errors.firstName && <span style={st.fieldError}>{errors.firstName}</span>}
              </div>
              <div className="auth-register-field" style={st.halfField}>
                <label style={st.label}>Last name</label>
                <input type="text" name="lastName" value={form.lastName} onChange={handleChange}
                  placeholder="e.g. Dela Cruz"
                  style={{ ...st.input, textTransform: 'capitalize', borderColor: errors.lastName ? '#dc2626' : '#d1d5db' }} />
                {errors.lastName && <span style={st.fieldError}>{errors.lastName}</span>}
              </div>
            </div>

            {/* User-chosen app username */}
            <div style={st.field}>
              <label style={st.label}>{idLabel}</label>
              <input type="text" name="username" value={form.username} onChange={handleChange}
                placeholder={idPlaceholder}
                style={{ ...st.input, borderColor: errors.username ? '#dc2626' : '#d1d5db' }} />
              {errors.username && <span style={st.fieldError}>{errors.username}</span>}
            </div>

            {role === 'Student' && <>
              <div style={st.field}><DepartmentPicker value={studentDetails.department} onChange={value => setStudentDetails(p => ({ ...p, department: value }))} style={{ display: 'grid', gap: 4 }} inputStyle={{ ...st.input, borderColor: errors.department ? '#dc2626' : '#d1d5db' }} />{errors.department && <span style={st.fieldError}>{errors.department}</span>}</div>
              <div style={st.field}>
                <label style={st.label}>Year level</label>
                <select value={studentDetails.yearLevel} onChange={event => { setStudentDetails(p => ({ ...p, yearLevel: event.target.value })); setErrors(p => ({ ...p, yearLevel: '' })); }} style={{ ...st.input, borderColor: errors.yearLevel ? '#dc2626' : '#d1d5db' }} required>
                  <option value="" disabled>Select year level</option>
                  {[1, 2, 3, 4].map(year => <option key={year} value={year}>{year}{year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th'} year</option>)}
                </select>
                {errors.yearLevel && <span style={st.fieldError}>{errors.yearLevel}</span>}
              </div>
            </>}

            {/* Phone */}
            <div style={st.field}>
              <label style={st.label}>Phone number</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                placeholder="e.g. +63 917 843 2911"
                style={{ ...st.input, borderColor: errors.phone ? '#dc2626' : '#d1d5db' }} />
              {errors.phone && <span style={st.fieldError}>{errors.phone}</span>}
            </div>

            {/* Email */}
            <div style={st.field}>
              <label style={st.label}>Institutional email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="e.g. juan@academic.edu"
                style={{ ...st.input, borderColor: errors.email ? '#dc2626' : '#d1d5db' }} />
              {errors.email && <span style={st.fieldError}>{errors.email}</span>}
            </div>

            {/* Password */}
            <div style={st.field}>
              <label style={st.label}>Password</label>
              <PasswordInput name="password" value={form.password} onChange={handleChange}
                placeholder="Create a strong password"
                style={{ ...st.input, borderColor: errors.password ? '#dc2626' : '#d1d5db' }} />
              {errors.password && <span style={st.fieldError}>{errors.password}</span>}
            </div>

            {/* Confirm password */}
            <div style={st.field}>
              <label style={st.label}>Confirm password</label>
              <PasswordInput name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                placeholder="Re-enter your password"
                style={{ ...st.input, borderColor: errors.confirmPassword ? '#dc2626' : '#d1d5db' }} />
              {errors.confirmPassword && <span style={st.fieldError}>{errors.confirmPassword}</span>}
            </div>

            {/* Requirements */}
            <div className="auth-register-requirements" style={st.requirementsBox}>
              <p style={st.requirementsTitle}>Password requirements</p>
              <p style={st.requirementItem}>At least 8 characters</p>
              <p style={st.requirementItem}>Uppercase and lowercase letters</p>
              <p style={st.requirementItem}>A number and a symbol</p>
            </div>

            {apiError && <p style={st.apiError}>{apiError}</p>}

            <button type="submit" style={st.button} disabled={loading}>
              {loading
                ? (codeSent ? 'Opening verification...' : 'Sending code...')
                : (codeSent ? 'Continue to verification' : 'Send verification code')}
            </button>
          </form>

          <p style={st.loginText}>
            Already have an account?{' '}
            <Link to="/login" style={st.loginLink} onClick={clearRegistrationDraft}>Log in</Link>
          </p>

          </div>
          <AuthWelcome mode="register" />
        </div>
      </div>
    </PhoneShell>
  );
}

/* ── Styles ── */
const st = {
  /* form page */
  container:        { width: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' },
  header:           { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' },
  logo:             { width: '46px', height: '46px', borderRadius: '50%' },
  appTitle:         { fontSize: '13px', fontWeight: '800', color: '#1e40af', lineHeight: '1.3', letterSpacing: '0.7px' },

  /* role dropdown */
  roleWrap:         { marginBottom: '12px' },
  roleLabel:        { fontSize: '12px', fontWeight: '700', color: '#0f1419', display: 'block', marginBottom: '5px' },
  dropWrap:         { position: 'relative' },
  dropBtn:          { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', fontSize: '13px', fontWeight: '600', color: '#0f1419', backgroundColor: '#fff', border: '1.5px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', boxSizing: 'border-box' },
  dropSelected:     { fontSize: '13px', fontWeight: '600', color: '#0f1419' },
  dropMenu:         { position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, backgroundColor: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 20, overflow: 'hidden' },
  dropItem:         { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'none', border: 'none', borderTop: '1px solid #f3f4f6', fontSize: '13px', fontWeight: '500', color: '#374151', cursor: 'pointer', textAlign: 'left' },
  dropItemActive:   { color: '#2563eb', fontWeight: '700', backgroundColor: '#eff6ff' },

  pageTitle:        { fontSize: '26px', fontWeight: '750', color: '#11243b', marginBottom: '3px', letterSpacing: '-0.035em' },
  form:             { display: 'flex', flexDirection: 'column', gap: '10px' },
  row:              { display: 'flex', gap: '10px' },
  halfField:        { display: 'flex', flexDirection: 'column' },
  field:            { display: 'flex', flexDirection: 'column' },
  label:            { fontSize: '12px', fontWeight: '700', color: '#0f1419', marginBottom: '4px' },
  input:            { padding: '10px 12px', fontSize: '13px', border: '1.5px solid #d1d5db', borderRadius: '8px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box', width: '100%' },
  fieldError:       { fontSize: '11px', color: '#dc2626', marginTop: '4px' },
  requirementsBox:  { backgroundColor: '#eff6ff', borderRadius: '8px', padding: '9px 12px', marginTop: '2px' },
  requirementsTitle:{ fontSize: '12px', fontWeight: '700', color: '#1d4ed8', marginBottom: '4px' },
  requirementItem:  { fontSize: '11px', color: '#374151', lineHeight: '1.65' },
  apiError:         { fontSize: '13px', color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px' },
  button:           { padding: '12px', background: 'linear-gradient(105deg, #1d4ed8, #2878d0)', color: '#fff', border: 'none', borderRadius: '9px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginTop: '4px', boxShadow: '0 8px 18px rgba(37, 99, 235, 0.22)' },
  loginText:        { textAlign: 'center', fontSize: '12px', color: '#6b7280', marginTop: '16px' },
  loginLink:        { color: '#1d4ed8', fontWeight: '600', textDecoration: 'none' },
};

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/authService';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';

const ROLES = ['Student', 'Faculty'];

export default function Register() {
  const navigate = useNavigate();

  const [role, setRole]     = useState('Student');
  const [dropOpen, setDropOpen] = useState(false);

  const [form, setForm] = useState({
    firstName: '', lastName: '', username: '',
    phone: '', email: '', password: '', confirmPassword: '',
  });
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [submitted, setSubmitted] = useState(false); // show confirmation screen

  const idLabel       = role === 'Faculty' ? 'Faculty ID'  : 'Student ID';
  const idPlaceholder = role === 'Faculty' ? 'e.g. FAC-2026-0148' : 'e.g. 2026-0892';

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setApiError('');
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
      await registerUser({
        firstName: form.firstName.trim(),
        lastName:  form.lastName.trim(),
        username:  form.username,
        email:     form.email,
        password:  form.password,
        role,
      });
      setSubmitted(true);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /* ── Confirmation screen ── */
  if (submitted) {
    return (
      <PhoneShell>
        <div style={st.confirmPage}>
          <div style={st.confirmTopBar}>
            <button style={st.backBtn} onClick={() => setSubmitted(false)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <span style={st.confirmTopTitle}>Registration submitted</span>
          </div>

          <div style={st.confirmBody}>
            {/* Logo */}
            <div style={st.confirmLogoRow}>
              <img src={logo} alt="ACAPP" style={st.confirmLogo} />
              <div>
                <p style={st.confirmAppName}>ACADEMIC</p>
                <p style={st.confirmAppName}>CENTRALIZED APP</p>
              </div>
            </div>

            <h2 style={st.confirmHeading}>You're one step closer.</h2>
            <p style={st.confirmSub}>Your registration is awaiting verification.</p>

            {/* Summary card */}
            <div style={st.summaryCard}>
              <p style={{ ...st.summaryName, textTransform: 'capitalize' }}>{form.firstName} {form.lastName}</p>
              <p style={st.summaryDetail}>Requested role · {role}</p>
              <p style={st.summaryDetail}>{form.email}</p>
              <p style={st.summaryDetail}>BSIT · Section 1A</p>
            </div>

            {/* Pending notice */}
            <div style={st.pendingCard}>
              <p style={st.pendingTitle}>Pending institutional review</p>
              <p style={st.pendingText}>Your {role.toLowerCase()} details will be checked. Account access remains limited until approval.</p>
            </div>

            {/* Next step */}
            <p style={st.nextLabel}>NEXT STEP</p>
            <p style={st.nextText}>Verify your institutional email, then watch your inbox for the review decision.</p>

            <button style={st.verifyBtn} onClick={() => navigate('/login')}>Verify email</button>
            <button style={st.returnLink} onClick={() => navigate('/login')}>Return to log in</button>
          </div>
        </div>
      </PhoneShell>
    );
  }

  /* ── Registration form ── */
  return (
    <PhoneShell>
      <div style={st.page}>
        <div style={st.container}>

          {/* Header */}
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

          <form onSubmit={handleSubmit} style={st.form}>

            {/* First + Last name */}
            <div style={st.row}>
              <div style={st.halfField}>
                <label style={st.label}>First name</label>
                <input type="text" name="firstName" value={form.firstName} onChange={handleChange}
                  placeholder="e.g. Juan"
                  style={{ ...st.input, textTransform: 'capitalize', borderColor: errors.firstName ? '#dc2626' : '#d1d5db' }} />
                {errors.firstName && <span style={st.fieldError}>{errors.firstName}</span>}
              </div>
              <div style={st.halfField}>
                <label style={st.label}>Last name</label>
                <input type="text" name="lastName" value={form.lastName} onChange={handleChange}
                  placeholder="e.g. Dela Cruz"
                  style={{ ...st.input, textTransform: 'capitalize', borderColor: errors.lastName ? '#dc2626' : '#d1d5db' }} />
                {errors.lastName && <span style={st.fieldError}>{errors.lastName}</span>}
              </div>
            </div>

            {/* ID field — label changes by role */}
            <div style={st.field}>
              <label style={st.label}>{idLabel}</label>
              <input type="text" name="username" value={form.username} onChange={handleChange}
                placeholder={idPlaceholder}
                style={{ ...st.input, borderColor: errors.username ? '#dc2626' : '#d1d5db' }} />
              {errors.username && <span style={st.fieldError}>{errors.username}</span>}
            </div>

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
              <input type="password" name="password" value={form.password} onChange={handleChange}
                placeholder="Create a strong password"
                style={{ ...st.input, borderColor: errors.password ? '#dc2626' : '#d1d5db' }} />
              {errors.password && <span style={st.fieldError}>{errors.password}</span>}
            </div>

            {/* Confirm password */}
            <div style={st.field}>
              <label style={st.label}>Confirm password</label>
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                placeholder="Re-enter your password"
                style={{ ...st.input, borderColor: errors.confirmPassword ? '#dc2626' : '#d1d5db' }} />
              {errors.confirmPassword && <span style={st.fieldError}>{errors.confirmPassword}</span>}
            </div>

            {/* Requirements */}
            <div style={st.requirementsBox}>
              <p style={st.requirementsTitle}>Password requirements</p>
              <p style={st.requirementItem}>At least 8 characters</p>
              <p style={st.requirementItem}>Uppercase and lowercase letters</p>
              <p style={st.requirementItem}>A number and a symbol</p>
            </div>

            {apiError && <p style={st.apiError}>{apiError}</p>}

            <button type="submit" style={st.button} disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p style={st.loginText}>
            Already have an account?{' '}
            <Link to="/login" style={st.loginLink}>Log in</Link>
          </p>

        </div>
      </div>
    </PhoneShell>
  );
}

/* ── Styles ── */
const st = {
  /* form page */
  page:             { backgroundColor: '#dff2f8', minHeight: '100%' },
  container:        { width: '100%', padding: '40px 24px 40px', boxSizing: 'border-box' },
  header:           { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' },
  logo:             { width: '52px', height: '52px', borderRadius: '50%' },
  appTitle:         { fontSize: '14px', fontWeight: '800', color: '#1e40af', lineHeight: '1.3', letterSpacing: '0.5px' },

  /* role dropdown */
  roleWrap:         { marginBottom: '16px' },
  roleLabel:        { fontSize: '13px', fontWeight: '700', color: '#0f1419', display: 'block', marginBottom: '7px' },
  dropWrap:         { position: 'relative' },
  dropBtn:          { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', fontSize: '14px', fontWeight: '600', color: '#0f1419', backgroundColor: '#fff', border: '1.5px solid #d1d5db', borderRadius: '10px', cursor: 'pointer', boxSizing: 'border-box' },
  dropSelected:     { fontSize: '14px', fontWeight: '600', color: '#0f1419' },
  dropMenu:         { position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, backgroundColor: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 20, overflow: 'hidden' },
  dropItem:         { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'none', border: 'none', borderTop: '1px solid #f3f4f6', fontSize: '14px', fontWeight: '500', color: '#374151', cursor: 'pointer', textAlign: 'left' },
  dropItemActive:   { color: '#2563eb', fontWeight: '700', backgroundColor: '#eff6ff' },

  pageTitle:        { fontSize: '26px', fontWeight: '700', color: '#0f1419', marginBottom: '20px' },
  form:             { display: 'flex', flexDirection: 'column', gap: '14px' },
  row:              { display: 'flex', gap: '12px' },
  halfField:        { flex: 1, display: 'flex', flexDirection: 'column' },
  field:            { display: 'flex', flexDirection: 'column' },
  label:            { fontSize: '13px', fontWeight: '700', color: '#0f1419', marginBottom: '6px' },
  input:            { padding: '13px 14px', fontSize: '14px', border: '1.5px solid #d1d5db', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box', width: '100%' },
  fieldError:       { fontSize: '11px', color: '#dc2626', marginTop: '4px' },
  requirementsBox:  { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '12px 14px', marginTop: '2px' },
  requirementsTitle:{ fontSize: '13px', fontWeight: '700', color: '#1d4ed8', marginBottom: '6px' },
  requirementItem:  { fontSize: '12px', color: '#374151', lineHeight: '1.8' },
  apiError:         { fontSize: '13px', color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px' },
  button:           { padding: '16px', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', marginTop: '8px' },
  loginText:        { textAlign: 'center', fontSize: '13px', color: '#6b7280', marginTop: '20px' },
  loginLink:        { color: '#1d4ed8', fontWeight: '600', textDecoration: 'none' },

  /* confirmation screen */
  confirmPage:      { backgroundColor: '#dff2f8', minHeight: '100%' },
  confirmTopBar:    { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px 0' },
  backBtn:          { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  confirmTopTitle:  { fontSize: '17px', fontWeight: '700', color: '#0f1419' },
  confirmBody:      { padding: '28px 24px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  confirmLogoRow:   { display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px' },
  confirmLogo:      { width: '60px', height: '60px', borderRadius: '50%' },
  confirmAppName:   { fontSize: '16px', fontWeight: '800', color: '#1e40af', lineHeight: '1.3', letterSpacing: '0.5px', margin: 0 },
  confirmHeading:   { fontSize: '24px', fontWeight: '700', color: '#0f1419', textAlign: 'center', margin: '0 0 8px' },
  confirmSub:       { fontSize: '14px', color: '#6b7280', textAlign: 'center', margin: '0 0 24px' },
  summaryCard:      { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  summaryName:      { fontSize: '16px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' },
  summaryDetail:    { fontSize: '13px', color: '#6b7280', margin: '0 0 3px' },
  pendingCard:      { width: '100%', backgroundColor: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px', padding: '14px', marginBottom: '20px' },
  pendingTitle:     { fontSize: '13px', fontWeight: '700', color: '#ea580c', margin: '0 0 6px' },
  pendingText:      { fontSize: '12px', color: '#92400e', margin: 0, lineHeight: '1.5' },
  nextLabel:        { alignSelf: 'flex-start', fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.5px', margin: '0 0 6px' },
  nextText:         { alignSelf: 'flex-start', fontSize: '13px', color: '#374151', margin: '0 0 24px', lineHeight: '1.5' },
  verifyBtn:        { width: '100%', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', padding: '16px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', marginBottom: '14px' },
  returnLink:       { background: 'none', border: 'none', fontSize: '14px', fontWeight: '600', color: '#2563eb', cursor: 'pointer' },
};

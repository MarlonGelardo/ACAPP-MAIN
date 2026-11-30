import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser, requestRegistrationVerificationCode } from '../services/authService';
import { clearRegistrationDraft, getRegistrationDraft } from '../utils/registrationDraft';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';

export default function VerifyEmail() {
  const navigate = useNavigate();
  const [registration, setRegistration] = useState(() => getRegistrationDraft());
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(verificationCode)) {
      setError('Enter the 6-digit code sent to your email.');
      return;
    }

    setLoading(true);
    try {
      await registerUser({ ...registration, verificationCode });
      setSubmitted({
        firstName: registration.firstName,
        lastName: registration.lastName,
        email: registration.email,
        role: registration.role,
      });
      clearRegistrationDraft();
      setRegistration(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await requestRegistrationVerificationCode(registration.email);
      setVerificationCode('');
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <PhoneShell>
        <div style={s.page}>
          <div style={s.topBar}>
            <span style={s.topTitle}>Registration submitted</span>
          </div>
          <div style={s.content}>
            <div style={s.logoRow}>
              <img src={logo} alt="ACAPP" style={s.logo} />
              <div>
                <p style={s.appName}>ACADEMIC</p>
                <p style={s.appName}>CENTRALIZED APP</p>
              </div>
            </div>
            <h1 style={s.heading}>You're one step closer.</h1>
            <p style={s.subtitle}>Your Gmail address has been verified.</p>
            <div style={s.card}>
              <p style={s.name}>{submitted.firstName} {submitted.lastName}</p>
              <p style={s.detail}>Requested role · {submitted.role}</p>
              <p style={s.detail}>{submitted.email}</p>
            </div>
            <div style={s.pendingCard}>
              <p style={s.pendingTitle}>Pending institutional review</p>
              <p style={s.pendingText}>
                Your {submitted.role.toLowerCase()} details will be checked. Account access remains limited until approval.
              </p>
            </div>
            <p style={s.nextLabel}>NEXT STEP</p>
            <p style={s.nextText}>Your registration has been submitted. Watch your inbox for updates.</p>
            <button type="button" style={s.primaryButton} onClick={() => navigate('/login')}>
              Continue to log in
            </button>
          </div>
        </div>
      </PhoneShell>
    );
  }

  if (!registration) {
    return (
      <PhoneShell>
        <div style={s.page}>
          <div style={s.content}>
            <h1 style={s.heading}>Registration details unavailable</h1>
            <p style={s.subtitle}>Please return to sign up and request a new verification code.</p>
            <Link to="/register" style={s.link}>Return to sign up</Link>
          </div>
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell>
      <div style={s.page}>
        <div style={s.topBar}>
          <button type="button" style={s.backButton} onClick={() => navigate('/register')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </button>
          <span style={s.topTitle}>Verify your email</span>
        </div>
        <div style={s.content}>
          <div style={s.logoRow}>
            <img src={logo} alt="ACAPP" style={s.logo} />
            <div>
              <p style={s.appName}>ACADEMIC</p>
              <p style={s.appName}>CENTRALIZED APP</p>
            </div>
          </div>
          <h1 style={s.heading}>Enter your verification code</h1>
          <p style={s.subtitle}>We sent a 6-digit code to {registration.email}.</p>

          <form onSubmit={handleSubmit} style={s.form}>
            <label htmlFor="verificationCode" style={s.label}>Gmail verification code</label>
            <input
              id="verificationCode"
              type="text"
              value={verificationCode}
              onChange={event => {
                setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              placeholder="000000"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              style={s.input}
            />
            <p style={s.expiry}>The code expires in 10 minutes.</p>
            {error && <p role="alert" style={s.error}>{error}</p>}
            {message && <p role="status" style={s.message}>{message}</p>}
            <button type="submit" style={s.primaryButton} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify and create account'}
            </button>
            <button type="button" style={s.resendButton} onClick={handleResend} disabled={loading}>
              Send a new code
            </button>
          </form>
        </div>
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px 0' },
  backButton: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  topTitle: { fontSize: '17px', fontWeight: '700', color: '#0f1419' },
  content: { padding: '28px 24px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px' },
  logo: { width: '60px', height: '60px', borderRadius: '50%' },
  appName: { fontSize: '16px', fontWeight: '800', color: '#1e40af', lineHeight: '1.3', letterSpacing: '0.5px', margin: 0 },
  heading: { fontSize: '24px', fontWeight: '700', color: '#0f1419', textAlign: 'center', margin: '0 0 8px' },
  subtitle: { fontSize: '14px', color: '#6b7280', textAlign: 'center', margin: '0 0 24px', overflowWrap: 'anywhere' },
  form: { width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' },
  label: { fontSize: '13px', fontWeight: '700', color: '#0f1419' },
  input: { padding: '14px', fontSize: '22px', letterSpacing: '8px', textAlign: 'center', border: '1.5px solid #d1d5db', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box', width: '100%' },
  expiry: { fontSize: '12px', color: '#6b7280', margin: 0 },
  error: { fontSize: '13px', color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', margin: 0 },
  message: { fontSize: '13px', color: '#166534', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '10px 14px', margin: 0 },
  primaryButton: { width: '100%', padding: '16px', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', marginTop: '8px' },
  resendButton: { alignSelf: 'center', background: 'none', border: 'none', fontSize: '13px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', padding: '8px' },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  name: { fontSize: '16px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px', textTransform: 'capitalize' },
  detail: { fontSize: '13px', color: '#6b7280', margin: '0 0 3px' },
  pendingCard: { width: '100%', backgroundColor: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px', padding: '14px', marginBottom: '20px', boxSizing: 'border-box' },
  pendingTitle: { fontSize: '13px', fontWeight: '700', color: '#ea580c', margin: '0 0 6px' },
  pendingText: { fontSize: '12px', color: '#92400e', margin: 0, lineHeight: '1.5' },
  nextLabel: { alignSelf: 'flex-start', fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.5px', margin: '0 0 6px' },
  nextText: { alignSelf: 'flex-start', fontSize: '13px', color: '#374151', margin: '0 0 24px', lineHeight: '1.5' },
  link: { color: '#1d4ed8', fontWeight: '600', textDecoration: 'none' },
};

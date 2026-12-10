import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser, requestRegistrationVerificationCode } from '../services/authService';
import { clearRegistrationDraft, getRegistrationDraft } from '../utils/registrationDraft';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';
import AuthWelcome from '../components/AuthWelcome';
import './AuthPages.css';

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
        <div className="auth-page auth-page-login auth-registration-submitted">
          <div className="auth-frame auth-frame-login auth-registration-submitted-frame">
            <AuthWelcome mode="register" />
            <div className="auth-card auth-registration-submitted-card">
              <div style={s.logoRow}>
                <img src={logo} alt="ACAPP" style={s.logo} />
                <div>
                  <p style={s.appName}>ACADEMIC</p>
                  <p style={s.appName}>CENTRALIZED APP</p>
                </div>
              </div>
              <div className="auth-registration-submitted-content">
                <span className="auth-registration-success-icon" aria-hidden="true">✓</span>
                <h1 style={s.heading}>Registration submitted</h1>
                <p style={s.subtitle}>Your email address has been verified.</p>
                <div style={s.card}>
                  <p style={s.name}>{submitted.firstName} {submitted.lastName}</p>
                  <p style={s.detail}>Requested role · {submitted.role}</p>
                  <p style={s.detail}>{submitted.email}</p>
                </div>
                <div style={s.pendingCard}>
                  <p style={s.pendingTitle}>Waiting for admin approval</p>
                  <p style={s.pendingText}>
                    Your {submitted.role.toLowerCase()} account is created but inactive. An administrator must approve it before you can log in.
                  </p>
                </div>
                <p style={s.nextText}>You can log in after an administrator approves your account.</p>
                <button type="button" style={s.primaryButton} onClick={() => navigate('/login')}>
                  Continue to log in
                </button>
              </div>
            </div>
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
      <div className="auth-page auth-page-login">
        <div className="auth-frame auth-frame-login">
          <AuthWelcome mode="register" />
          <div className="auth-card" style={{ width: '100%', maxWidth: 460, padding: '32px 30px', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
              <img src={logo} alt="ACAPP" style={{ width: 48, height: 48, objectFit: 'contain' }} />
              <div style={{ color: '#0c2347', fontSize: 13, fontWeight: 800, letterSpacing: '.07em', lineHeight: 1.5 }}>
                <div>ACADEMIC</div><div>CENTRALIZED APP</div>
              </div>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 14, padding: '7px 11px', borderRadius: 999, background: '#eff6ff', color: '#1d4ed8', fontSize: 11, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/><path d="M12 14v3"/></svg>
              Verify your email
            </div>

            <h1 style={{ margin: '0 0 8px', color: '#0c2347', fontSize: 26, fontWeight: 800 }}>Enter your verification code</h1>
            <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: 14, lineHeight: 1.6 }}>We sent a 6-digit code to {registration.email}. Verify it to finish creating your account.</p>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
              <label htmlFor="verificationCode" style={{ display: 'grid', justifyItems: 'center', gap: 7, color: '#334155', fontSize: 13, fontWeight: 700, textAlign: 'center' }}>6-digit verification code</label>
              <input
                id="verificationCode"
                className="auth-otp-input"
                type="text"
                value={verificationCode}
                onChange={event => {
                  setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6));
                  setError('');
                }}
                placeholder="123456"
                aria-label="6-digit verification code, for example 123456"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                style={{ width: '100%', maxWidth: 340, marginInline: 'auto', padding: '13px 14px', border: '1px solid #d1d5db', borderRadius: 10, boxSizing: 'border-box', background: '#fff', color: '#0c2347', fontSize: 20, fontWeight: 700, letterSpacing: '.55em', textAlign: 'center' }}
              />
              <p style={{ margin: 0, color: '#64748b', fontSize: 12 }}>The code expires in 10 minutes.</p>
              <button type="button" onClick={handleResend} disabled={loading} style={{ justifySelf: 'start', padding: 0, border: 0, background: 'transparent', color: '#2563eb', fontSize: 13, fontWeight: 700, cursor: loading ? 'wait' : 'pointer' }}>
                Send a new code
              </button>
              {error && <p role="alert" style={{ margin: 0, color: '#b91c1c', fontSize: 13 }}>{error}</p>}
              {message && <p role="status" style={{ margin: 0, color: '#047857', fontSize: 13 }}>{message}</p>}
              <button type="submit" style={{ marginTop: 2, padding: '13px 16px', border: 0, borderRadius: 10, background: '#1d4ed8', color: '#fff', fontWeight: 800, fontSize: 14, cursor: loading ? 'wait' : 'pointer', opacity: loading ? .7 : 1 }} disabled={loading}>
                {loading ? 'Verifying...' : 'Verify and create account'}
              </button>
            </form>
            <div style={{ marginTop: 22, textAlign: 'center', fontSize: 13 }}>
              <Link to="/register" style={{ color: '#1d4ed8', fontWeight: 700, textDecoration: 'none' }}>Back to sign up</Link>
            </div>
          </div>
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


import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PhoneShell from '../components/PhoneShell';
import PasswordInput from '../components/PasswordInput';
import './AuthPages.css';
import AuthWelcome from '../components/AuthWelcome';
import logo from '../assets/logo.png';
import { requestPasswordResetCode, resetPassword, verifyPasswordResetCode } from '../services/authService';

const inputStyle = {
  width: '100%', boxSizing: 'border-box', padding: '13px 14px', border: '1px solid #d1d5db',
  borderRadius: 10, fontSize: 14, outlineColor: '#2563eb', background: '#fff',
};

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [codeVerified, setCodeVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function sendCode() {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const result = await requestPasswordResetCode(email.trim());
      setCodeSent(true);
      setCodeVerified(false);
      setCode('');
      setPassword('');
      setConfirmPassword('');
      setCooldown(60);
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!codeSent) {
      await sendCode();
      return;
    }
    setError('');
    setMessage('');
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code sent to your email.');
    if (!codeVerified) {
      setBusy(true);
      try {
        const result = await verifyPasswordResetCode({ email: email.trim(), code });
        setCodeVerified(true);
        setMessage(result.message);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setBusy(false);
      }
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      return setError('Use at least 8 characters with uppercase, lowercase, a number, and a symbol.');
    }
    if (password !== confirmPassword) return setError('The passwords do not match.');

    setBusy(true);
    try {
      const result = await resetPassword({ email: email.trim(), code, newPassword: password });
      setMessage(result.message);
      window.setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PhoneShell>
      <div className="auth-page auth-page-login">
        <div className="auth-frame auth-frame-login">
          <AuthWelcome mode="login" />
          <div className="auth-card" style={{ width: '100%', maxWidth: 460, padding: '32px 30px', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
              <img src={logo} alt="ACAPP" style={{ width: 48, height: 48, objectFit: 'contain' }} />
              <div style={{ color: '#0c2347', fontSize: 13, fontWeight: 800, letterSpacing: '.07em', lineHeight: 1.5 }}>
                <div>ACADEMIC</div><div>CENTRALIZED APP</div>
              </div>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 14, padding: '7px 11px', borderRadius: 999, background: '#eff6ff', color: '#1d4ed8', fontSize: 11, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/><path d="M12 14v3"/></svg>
              Secure account recovery
            </div>

            <h1 style={{ margin: '0 0 8px', color: '#0c2347', fontSize: 26, fontWeight: 800 }}>Reset your password</h1>
            <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: 14, lineHeight: 1.6 }}>
              {codeVerified
                ? 'Your code is verified. Choose a new password to finish resetting your account.'
                : codeSent
                  ? `Enter the one-time code sent to ${email}. Verify it before choosing a new password.`
                  : 'Enter your account email and we’ll send you a one-time reset code.'}
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
              <label style={{ display: 'grid', gap: 7, color: '#334155', fontSize: 13, fontWeight: 700 }}>
                Email address
                <input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} disabled={codeSent} style={inputStyle} />
              </label>

              {codeSent && <>
                <label style={{ display: 'grid', justifyItems: 'center', gap: 7, color: '#334155', fontSize: 13, fontWeight: 700, textAlign: 'center' }}>
                  6-digit reset code
                  <input className="auth-otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" placeholder="123456" aria-label="6-digit reset code, for example 123456" required value={code} onChange={event => { setCode(event.target.value.replace(/\D/g, '').slice(0, 6)); setCodeVerified(false); }} style={{ ...inputStyle, maxWidth: 340, marginInline: 'auto', textAlign: 'center', fontSize: 20, fontWeight: 700, letterSpacing: '.55em' }} />
                </label>
                {codeVerified && <>
                <label style={{ display: 'grid', gap: 7, color: '#334155', fontSize: 13, fontWeight: 700 }}>
                  New password
                  <PasswordInput value={password} onChange={event => setPassword(event.target.value)} placeholder="Create a strong password" style={inputStyle} required />
                </label>
                <label style={{ display: 'grid', gap: 7, color: '#334155', fontSize: 13, fontWeight: 700 }}>
                  Confirm new password
                  <PasswordInput value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Re-enter your new password" style={inputStyle} required />
                </label>
                </>}
                <button type="button" onClick={sendCode} disabled={busy || cooldown > 0} style={{ justifySelf: 'start', padding: 0, border: 0, background: 'transparent', color: cooldown > 0 ? '#64748b' : '#2563eb', fontSize: 13, fontWeight: 700, cursor: cooldown > 0 ? 'default' : 'pointer' }}>
                  {cooldown > 0 ? `Send another code in ${cooldown}s` : 'Send another code'}
                </button>
              </>}

              {error && <p role="alert" style={{ margin: 0, color: '#b91c1c', fontSize: 13 }}>{error}</p>}
              {message && <p role="status" style={{ margin: 0, color: '#047857', fontSize: 13 }}>{message}</p>}

              <button type="submit" disabled={busy} style={{ marginTop: 2, padding: '13px 16px', border: 0, borderRadius: 10, background: '#1d4ed8', color: '#fff', fontWeight: 800, fontSize: 14, cursor: busy ? 'wait' : 'pointer', opacity: busy ? .7 : 1 }}>
                {busy ? 'Please wait…' : !codeSent ? 'Send reset code' : !codeVerified ? 'Verify code' : 'Reset password'}
              </button>
            </form>

            <div style={{ marginTop: 22, textAlign: 'center', fontSize: 13 }}>
              <Link to="/login" style={{ color: '#1d4ed8', fontWeight: 700, textDecoration: 'none' }}>Back to log in</Link>
              {codeSent && <button type="button" onClick={() => { setCodeSent(false); setCodeVerified(false); setCode(''); setError(''); setMessage(''); }} style={{ marginLeft: 16, padding: 0, border: 0, background: 'transparent', color: '#64748b', font: 'inherit', cursor: 'pointer' }}>Change email</button>}
            </div>
          </div>
        </div>
      </div>
    </PhoneShell>
  );
}

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/authService';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser(form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      if (data.role === 'Admin') {
        navigate('/admin');
      } else if (data.role === 'Faculty') {
        navigate('/faculty');
      } else {
        navigate('/student');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PhoneShell>
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <img src={logo} alt="ACAPP Logo" style={styles.logo} />
          <div>
            <div style={styles.appTitle}>ACADEMIC</div>
            <div style={styles.appTitle}>CENTRALIZED APP</div>
          </div>
        </div>

        {/* Title */}
        <h1 style={styles.pageTitle}>Student log in</h1>
        <p style={styles.subtitle}>
          Everything You Need for Your Academic Journey, All in One Place.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Institutional email */}
          <div style={styles.field}>
            <label style={styles.label}>Institutional email</label>
            <div style={styles.inputWrapper}>
              <input
                type="email"
                name="identifier"
                value={form.identifier}
                onChange={handleChange}
                placeholder="Enter your institutional email"
                style={styles.input}
                required
              />
              <span style={styles.inputIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                  stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M2 7l10 7 10-7" />
                </svg>
              </span>
            </div>
          </div>

          {/* Password */}
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              style={styles.input}
              required
            />
          </div>

          {/* Forgot password */}
          <div style={styles.forgotRow}>
            <Link to="/forgot-password" style={styles.forgotLink}>Forgot Password?</Link>
          </div>

          {/* Error */}
          {error && <p style={styles.errorMsg}>{error}</p>}

          {/* Log In button */}
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Logging in...' : 'Log In'}
          </button>

        </form>

        {/* Divider */}
        <div style={styles.dividerRow}>
          <div style={styles.dividerLine} />
          <span style={styles.dividerText}>or log in with</span>
          <div style={styles.dividerLine} />
        </div>

        {/* Google */}
        <button style={styles.socialBtn}>
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.1 0 5.6 1.1 7.6 2.9l5.6-5.6C33.5 3.5 29 1.5 24 1.5 14.9 1.5 7.2 7.2 4.1 15.1l6.5 5C12.1 13.6 17.6 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.4 5.7c4.3-4 6.8-9.9 6.8-16.9z"/>
            <path fill="#FBBC05" d="M10.6 28.6A14.5 14.5 0 019.5 24c0-1.6.3-3.1.8-4.6l-6.5-5A23.5 23.5 0 001.5 24c0 3.8.9 7.4 2.5 10.6l6.6-6z"/>
            <path fill="#34A853" d="M24 46.5c5 0 9.2-1.6 12.3-4.4l-7.4-5.7c-1.7 1.1-3.8 1.8-4.9 1.8-6.4 0-11.9-4.1-13.4-9.6l-6.6 6C7.2 40.8 14.9 46.5 24 46.5z"/>
          </svg>
          <span style={styles.socialLabel}>Google</span>
        </button>

        {/* Facebook */}
        <button style={styles.socialBtn}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2">
            <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.69.24 2.69.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"/>
          </svg>
          <span style={styles.socialLabel}>Facebook</span>
        </button>

        {/* Sign up link */}
        <p style={styles.signupText}>
          No account?{' '}
          <Link to="/register" style={styles.signupLink}>Create account</Link>
        </p>

      </div>
    </div>
    </PhoneShell>
  );
}

const styles = {
  page: {
    backgroundColor: '#dff2f8',
    minHeight: '100%',
  },
  container: {
    width: '100%',
    backgroundColor: '#dff2f8',
    padding: '48px 24px 40px',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '32px',
  },
  logo: {
    width: '58px',
    height: '58px',
    borderRadius: '50%',
  },
  appTitle: {
    fontSize: '15px',
    fontWeight: '800',
    color: '#1e40af',
    lineHeight: '1.3',
    letterSpacing: '0.5px',
  },
  pageTitle: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#0f1419',
    marginBottom: '8px',
    lineHeight: '1.2',
  },
  subtitle: {
    fontSize: '13px',
    color: '#4b5563',
    marginBottom: '28px',
    lineHeight: '1.5',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#0f1419',
    marginBottom: '7px',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    padding: '14px 44px 14px 14px',
    fontSize: '14px',
    border: '1.5px solid #d1d5db',
    borderRadius: '10px',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#0f1419',
    boxSizing: 'border-box',
  },
  inputIcon: {
    position: 'absolute',
    right: '14px',
    display: 'flex',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  forgotRow: {
    textAlign: 'left',
    marginTop: '-4px',
  },
  forgotLink: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#1d4ed8',
    textDecoration: 'none',
  },
  errorMsg: {
    fontSize: '13px',
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    padding: '10px 14px',
    margin: '0',
  },
  button: {
    padding: '16px',
    backgroundColor: '#1d4ed8',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '4px',
    letterSpacing: '0.3px',
  },
  dividerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    margin: '20px 0',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#c8d9e6',
  },
  dividerText: {
    fontSize: '12px',
    color: '#6b7280',
    whiteSpace: 'nowrap',
  },
  socialBtn: {
    width: '100%',
    padding: '14px',
    backgroundColor: '#ffffff',
    border: '1.5px solid #e5e7eb',
    borderRadius: '50px',
    fontSize: '15px',
    fontWeight: '600',
    color: '#0f1419',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    marginBottom: '12px',
    boxSizing: 'border-box',
  },
  socialLabel: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#0f1419',
  },
  signupText: {
    textAlign: 'center',
    fontSize: '13px',
    color: '#6b7280',
    marginTop: '8px',
  },
  signupLink: {
    color: '#1d4ed8',
    fontWeight: '600',
    textDecoration: 'none',
  },
};

export default Login;

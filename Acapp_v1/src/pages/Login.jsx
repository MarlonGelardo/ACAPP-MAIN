import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getMyProfile, loginUser } from '../services/authService';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';
import PasswordInput from '../components/PasswordInput';
import AuthWelcome from '../components/AuthWelcome';
import './AuthPages.css';

const ROLES = ['Student', 'Faculty', 'Admin'];

const ROLE_CONFIG = {
  Student: {
    title: 'Student log in',
    emailLabel: 'Institutional email',
    emailPlaceholder: 'e.g. juan@academic.edu',
    showCreate: true,
  },
  Faculty: {
    title: 'Faculty log in',
    emailLabel: 'Institutional email',
    emailPlaceholder: 'e.g. gabriel.santos@academic.edu',
    showCreate: true,
  },
  Admin: {
    title: 'Admin log in',
    emailLabel: 'Admin Email',
    emailPlaceholder: 'e.g. admin@academic.edu',
    showCreate: false,
  },
};

function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState('Student');
  const [dropOpen, setDropOpen] = useState(false);
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const cfg = ROLE_CONFIG[role];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleRoleSelect = (r) => {
    setRole(r);
    setDropOpen(false);
    setError('');
    setForm({ identifier: '', password: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser(form);

      // Validate role matches
      if (data.role !== role) {
        setError(`This account is not a ${role} account. Please select the correct role.`);
        return;
      }

      ['firstName', 'lastName', 'name', 'email', 'username', 'phoneNumber'].forEach(key => {
        localStorage.removeItem(key);
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.removeItem('academicDetailsConfirmedYear');

      // Fetch the signed-in account without exposing the full user directory.
      try {
        const user = await getMyProfile();

        if (user) {
          const firstName = user.firstName || '';
          const lastName  = user.lastName  || '';
          const fullName  = `${firstName} ${lastName}`.trim();
          localStorage.setItem('firstName', firstName);
          localStorage.setItem('lastName',  lastName);
          localStorage.setItem('name',      fullName || data.role);
          localStorage.setItem('email',     user.email || '');
          localStorage.setItem('username',  user.username || '');
          if (user.academicDetailsConfirmedYear === new Date().getUTCFullYear()) {
            localStorage.setItem('academicDetailsConfirmedYear', String(user.academicDetailsConfirmedYear));
          }
        } else {
          localStorage.setItem('name',  data.role);
        }
      } catch {
        localStorage.setItem('name',  data.role);
      }
      localStorage.removeItem('subRole');

      if (data.role === 'Admin') navigate('/admin');
      else if (data.role === 'Faculty') navigate('/faculty');
      else navigate('/student');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PhoneShell>
      <div className="auth-page auth-page-login">
        <div className="auth-frame auth-frame-login">
          <div className="auth-card" style={st.container}>

          <div style={st.header}>
            <img src={logo} alt="ACAPP Logo" style={st.logo} />
            <div>
              <div style={st.appTitle}>ACADEMIC</div>
              <div style={st.appTitle}>CENTRALIZED APP</div>
            </div>
          </div>

          {/* Title */}
          <h1 style={st.pageTitle}>{cfg.title}</h1>
          <p style={st.subtitle}>
            Everything You Need for Your Academic Journey, All in One Place.
          </p>

          {/* Role selector dropdown */}
          <div style={st.roleWrap}>
            <label style={st.roleLabel}>Log in as</label>
            <div style={st.dropWrap}>
              <button
                type="button"
                style={st.dropBtn}
                onClick={() => setDropOpen((o) => !o)}
              >
                <span style={st.dropSelected}>{role}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  style={{ transform: dropOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {dropOpen && (
                <div style={st.dropMenu}>
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      style={{ ...st.dropItem, ...(r === role ? st.dropItemActive : {}) }}
                      onClick={() => handleRoleSelect(r)}
                    >
                      {r}
                      {r === role && (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                          stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={st.form}>

            <div style={st.field}>
              <label style={st.label}>{cfg.emailLabel}</label>
              <div style={st.inputWrapper}>
                <input
                  type="email"
                  name="identifier"
                  value={form.identifier}
                  onChange={handleChange}
                  placeholder={cfg.emailPlaceholder}
                  style={st.input}
                  required
                />
                <span style={st.inputIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                    stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M2 7l10 7 10-7" />
                  </svg>
                </span>
              </div>
            </div>

            <div style={st.field}>
              <label style={st.label}>Password</label>
              <PasswordInput
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                style={st.input}
                required
              />
            </div>

            <div style={st.forgotRow}>
              <Link to="/forgot-password" style={st.forgotLink}>Forgot Password?</Link>
            </div>

            {error && <p style={st.errorMsg}>{error}</p>}

            <button type="submit" style={st.button} disabled={loading}>
              {loading ? 'Logging in...' : 'Log In'}
            </button>

          </form>

            {/* Create account link — Student & Faculty only */}
            {cfg.showCreate && (
              <p style={st.signupText}>
                No account?{' '}
                <Link to="/register" style={st.signupLink}>Create account</Link>
              </p>
            )}

          </div>
          <AuthWelcome mode="login" />
        </div>
      </div>
    </PhoneShell>
  );
}

const st = {
  container: { width: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' },
  header: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' },
  logo: { width: '52px', height: '52px', borderRadius: '50%' },
  appTitle: { fontSize: '13px', fontWeight: '800', color: '#1e40af', lineHeight: '1.3', letterSpacing: '0.7px' },
  pageTitle: { fontSize: '28px', fontWeight: '750', color: '#11243b', marginBottom: '4px', lineHeight: '1.15', letterSpacing: '-0.035em' },
  subtitle: { fontSize: '12px', color: '#68788c', marginBottom: '16px', lineHeight: '1.5' },

  /* role dropdown */
  roleWrap: { marginBottom: '14px' },
  roleLabel: { fontSize: '13px', fontWeight: '700', color: '#0f1419', display: 'block', marginBottom: '7px' },
  dropWrap: { position: 'relative' },
  dropBtn: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '13px 14px', fontSize: '14px', fontWeight: '600', color: '#0f1419',
    backgroundColor: '#fff', border: '1.5px solid #d1d5db', borderRadius: '10px',
    cursor: 'pointer', boxSizing: 'border-box',
  },
  dropSelected: { color: '#0f1419', fontSize: '14px', fontWeight: '600' },
  dropMenu: {
    position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
    backgroundColor: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 20, overflow: 'hidden',
  },
  dropItem: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 16px', background: 'none', border: 'none', borderTop: '1px solid #f3f4f6',
    fontSize: '14px', fontWeight: '500', color: '#374151', cursor: 'pointer', textAlign: 'left',
  },
  dropItemActive: { color: '#2563eb', fontWeight: '700', backgroundColor: '#eff6ff' },

  /* form */
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: '12px', fontWeight: '700', color: '#0f1419', marginBottom: '5px' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  input: { width: '100%', padding: '12px 40px 12px 12px', fontSize: '13px', border: '1.5px solid #d1d5db', borderRadius: '8px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box' },
  inputIcon: { position: 'absolute', right: '14px', display: 'flex', alignItems: 'center', pointerEvents: 'none' },
  forgotRow: { textAlign: 'left', marginTop: '-4px' },
  forgotLink: { fontSize: '13px', fontWeight: '600', color: '#1d4ed8', cursor: 'pointer' },
  errorMsg: { fontSize: '13px', color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', margin: 0 },
  button: { padding: '12px', background: 'linear-gradient(105deg, #1d4ed8, #2878d0)', color: '#fff', border: 'none', borderRadius: '9px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginTop: '3px', boxShadow: '0 8px 18px rgba(37, 99, 235, 0.22)' },

  signupText: { textAlign: 'center', fontSize: '12px', color: '#6b7280', margin: '16px 0 0' },
  signupLink: { color: '#1d4ed8', fontWeight: '600', textDecoration: 'none' },
};

export default Login;

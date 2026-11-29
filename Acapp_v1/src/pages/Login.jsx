import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/authService';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';

const ROLES = ['Student', 'Faculty', 'Admin'];

const ROLE_CONFIG = {
  Student: {
    title: 'Student log in',
    emailLabel: 'Institutional email',
    emailPlaceholder: 'e.g. juan@academic.edu',
    showSocial: true,
    showCreate: true,
  },
  Faculty: {
    title: 'Faculty log in',
    emailLabel: 'Institutional email',
    emailPlaceholder: 'e.g. gabriel.santos@academic.edu',
    showSocial: true,
    showCreate: true,
  },
  Admin: {
    title: 'Admin log in',
    emailLabel: 'Admin Email',
    emailPlaceholder: 'e.g. admin@academic.edu',
    showSocial: false,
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

      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);

      // Fetch real name + profile from the database
      try {
        // Try by email first, then by username (identifier may be either)
        let user = null;
        const byEmail = await fetch(
          `http://localhost:5286/api/Auto/users/me?email=${encodeURIComponent(form.identifier)}`
        );
        if (byEmail.ok) {
          user = await byEmail.json();
        } else {
          // identifier might be a username — fetch all and find by username
          const all = await fetch(`http://localhost:5286/api/Auto/users`);
          if (all.ok) {
            const list = await all.json();
            const arr = Array.isArray(list) ? list : list.value ?? [];
            user = arr.find(u => u.username === form.identifier || u.email === form.identifier) || null;
          }
        }

        if (user) {
          const firstName = user.firstName || '';
          const lastName  = user.lastName  || '';
          const fullName  = `${firstName} ${lastName}`.trim();
          localStorage.setItem('firstName', firstName);
          localStorage.setItem('lastName',  lastName);
          localStorage.setItem('name',      fullName || data.role);
          localStorage.setItem('email',     user.email || form.identifier);
          localStorage.setItem('username',  user.username || '');
          localStorage.setItem('subRole',   user.subRole || 'none');
        } else {
          localStorage.setItem('email', form.identifier);
          localStorage.setItem('name',  data.role);
        }
      } catch {
        localStorage.setItem('email', form.identifier);
        localStorage.setItem('name',  data.role);
      }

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
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                style={st.input}
                required
              />
            </div>

            <div style={st.forgotRow}>
              <span style={st.forgotLink}>Forgot Password?</span>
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
      </div>
    </PhoneShell>
  );
}

const st = {
  page: { backgroundColor: '#dff2f8', minHeight: '100%' },
  container: { width: '100%', padding: '48px 24px 40px', boxSizing: 'border-box' },
  header: { display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px' },
  logo: { width: '58px', height: '58px', borderRadius: '50%' },
  appTitle: { fontSize: '15px', fontWeight: '800', color: '#1e40af', lineHeight: '1.3', letterSpacing: '0.5px' },
  pageTitle: { fontSize: '28px', fontWeight: '700', color: '#0f1419', marginBottom: '6px', lineHeight: '1.2' },
  subtitle: { fontSize: '13px', color: '#4b5563', marginBottom: '20px', lineHeight: '1.5' },

  /* role dropdown */
  roleWrap: { marginBottom: '20px' },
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
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: '13px', fontWeight: '700', color: '#0f1419', marginBottom: '7px' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  input: { width: '100%', padding: '14px 44px 14px 14px', fontSize: '14px', border: '1.5px solid #d1d5db', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box' },
  inputIcon: { position: 'absolute', right: '14px', display: 'flex', alignItems: 'center', pointerEvents: 'none' },
  forgotRow: { textAlign: 'left', marginTop: '-4px' },
  forgotLink: { fontSize: '13px', fontWeight: '600', color: '#1d4ed8', cursor: 'pointer' },
  errorMsg: { fontSize: '13px', color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', margin: 0 },
  button: { padding: '16px', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', marginTop: '4px' },

  /* social */
  signupText: { textAlign: 'center', fontSize: '13px', color: '#6b7280', marginTop: '8px' },
  signupLink: { color: '#1d4ed8', fontWeight: '600', textDecoration: 'none' },
};

export default Login;

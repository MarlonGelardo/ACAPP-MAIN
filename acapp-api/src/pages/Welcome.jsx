import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';

function Welcome() {
  const navigate = useNavigate();

  return (
    <PhoneShell>
      <div style={s.page}>

        {/* Logo */}
        <div style={s.logoWrap}>
          <img src={logo} alt="ACAPP Logo" style={s.logo} />
        </div>

        {/* Text */}
        <div style={s.textWrap}>
          <h1 style={s.title}>Welcome to{'\n'}ACAPP</h1>
          <p style={s.subtitle}>
            Everything You Need for Your Academic Journey, All in One Place.
          </p>
        </div>

        {/* Buttons */}
        <div style={s.btnWrap}>
          <button style={s.signupBtn} onClick={() => navigate('/register')}>
            Sign up
          </button>
          <button style={s.loginBtn} onClick={() => navigate('/login')}>
            Log in
          </button>
          <button style={s.adminBtn} onClick={() => navigate('/login')}>
            Admin log in
          </button>
        </div>

      </div>
    </PhoneShell>
  );
}

const s = {
  page: {
    minHeight: '100%',
    background: 'linear-gradient(180deg, #cef0f8 0%, #a8e6f4 50%, #7dd4f0 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '60px 28px 48px',
    boxSizing: 'border-box',
  },
  logoWrap: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: '160px',
    height: '160px',
    objectFit: 'contain',
    filter: 'drop-shadow(0 8px 24px rgba(37, 99, 235, 0.3))',
  },
  textWrap: {
    textAlign: 'center',
    marginBottom: '48px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#0f1419',
    lineHeight: '1.2',
    marginBottom: '14px',
    whiteSpace: 'pre-line',
  },
  subtitle: {
    fontSize: '14px',
    color: '#374151',
    lineHeight: '1.6',
    maxWidth: '280px',
    margin: '0 auto',
  },
  btnWrap: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  signupBtn: {
    width: '100%',
    padding: '16px',
    backgroundColor: '#ffffff',
    color: '#1d4ed8',
    border: '2px solid #e5e7eb',
    borderRadius: '50px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  loginBtn: {
    width: '100%',
    padding: '16px',
    backgroundColor: '#1d4ed8',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  adminBtn: {
    width: '100%',
    padding: '16px',
    backgroundColor: '#1e40af',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
  },
};

export default Welcome;

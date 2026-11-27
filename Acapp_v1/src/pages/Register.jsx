import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/authService';
import logo from '../assets/logo.png';
import PhoneShell from '../components/PhoneShell';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Student',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validatePassword = (pw) => {
    if (pw.length < 12) return 'At least 12 characters required.';
    if (!/[A-Z]/.test(pw)) return 'Must include an uppercase letter.';
    if (!/[a-z]/.test(pw)) return 'Must include a lowercase letter.';
    if (!/[0-9]/.test(pw)) return 'Must include a number.';
    if (!/[^A-Za-z0-9]/.test(pw)) return 'Must include a symbol.';
    return '';
  };

  const validate = () => {
    const newErrors = {};
    if (!form.firstName.trim()) newErrors.firstName = 'First name is required.';
    if (!form.lastName.trim()) newErrors.lastName = 'Last name is required.';
    if (!form.username.trim()) newErrors.username = 'Student ID is required.';
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required.';
    if (!form.email.trim()) newErrors.email = 'Email is required.';
    const pwError = validatePassword(form.password);
    if (pwError) newErrors.password = pwError;
    if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match.';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    try {
      await registerUser({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      setShowSuccess(true);
    } catch (err) {
      setApiError(err.message);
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

        <h1 style={styles.pageTitle}>Student sign up</h1>

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* First name + Last name row */}
          <div style={styles.row}>
            <div style={styles.halfField}>
              <label style={styles.label}>First name</label>
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="first name"
                style={{
                  ...styles.input,
                  borderColor: errors.firstName ? '#dc2626' : '#d1d5db',
                }}
              />
              {errors.firstName && <span style={styles.fieldError}>{errors.firstName}</span>}
            </div>
            <div style={styles.halfField}>
              <label style={styles.label}>Last name</label>
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="last name"
                style={{
                  ...styles.input,
                  borderColor: errors.lastName ? '#dc2626' : '#d1d5db',
                }}
              />
              {errors.lastName && <span style={styles.fieldError}>{errors.lastName}</span>}
            </div>
          </div>

          {/* Student ID */}
          <div style={styles.field}>
            <label style={styles.label}>Student ID</label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="student id"
              style={{
                ...styles.input,
                borderColor: errors.username ? '#dc2626' : '#d1d5db',
              }}
            />
            {errors.username && <span style={styles.fieldError}>{errors.username}</span>}
          </div>

          {/* Phone number */}
          <div style={styles.field}>
            <label style={styles.label}>Phone number</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="phone number"
              style={{
                ...styles.input,
                borderColor: errors.phone ? '#dc2626' : '#d1d5db',
              }}
            />
            {errors.phone && <span style={styles.fieldError}>{errors.phone}</span>}
          </div>

          {/* Institutional email */}
          <div style={styles.field}>
            <label style={styles.label}>Institutional email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="institutional email"
              style={{
                ...styles.input,
                borderColor: errors.email ? '#dc2626' : '#d1d5db',
              }}
            />
            {errors.email && <span style={styles.fieldError}>{errors.email}</span>}
          </div>

          {/* Password */}
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="password"
              style={{
                ...styles.input,
                borderColor: errors.password ? '#dc2626' : '#d1d5db',
              }}
            />
            {errors.password && <span style={styles.fieldError}>{errors.password}</span>}
          </div>

          {/* Confirm password */}
          <div style={styles.field}>
            <label style={styles.label}>Confirm password</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="confirm password"
              style={{
                ...styles.input,
                borderColor: errors.confirmPassword ? '#dc2626' : '#d1d5db',
              }}
            />
            {errors.confirmPassword && (
              <span style={styles.fieldError}>{errors.confirmPassword}</span>
            )}
          </div>

          {/* Password requirements box */}
          <div style={styles.requirementsBox}>
            <p style={styles.requirementsTitle}>Password requirements</p>
            <p style={styles.requirementItem}>At least 12 characters</p>
            <p style={styles.requirementItem}>Uppercase and lowercase letters</p>
            <p style={styles.requirementItem}>A number and a symbol</p>
          </div>

          {/* API error */}
          {apiError && <p style={styles.apiError}>{apiError}</p>}

          {/* Submit */}
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>

        </form>

        <p style={styles.loginText}>
          Already have an account?{' '}
          <Link to="/login" style={styles.loginLink}>Log in</Link>
        </p>

      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.iconCircle}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
                stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 style={styles.modalTitle}>Account Created!</h2>
            <p style={styles.modalMessage}>
              Welcome, <strong>{form.firstName} {form.lastName}</strong>!{' '}
              Your student account has been successfully created.
              You can now log in with your institutional email.
            </p>
            <button style={styles.modalBtn} onClick={() => navigate('/login')}>
              Go to Log In
            </button>
          </div>
        </div>
      )}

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
    gap: '12px',
    marginBottom: '24px',
  },
  logo: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
  },
  appTitle: {
    fontSize: '14px',
    fontWeight: '800',
    color: '#1e40af',
    lineHeight: '1.3',
    letterSpacing: '0.5px',
  },
  pageTitle: {
    fontSize: '26px',
    fontWeight: '700',
    color: '#0f1419',
    marginBottom: '24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  halfField: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#0f1419',
    marginBottom: '6px',
  },
  input: {
    padding: '13px 14px',
    fontSize: '14px',
    border: '1.5px solid #d1d5db',
    borderRadius: '10px',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#0f1419',
    boxSizing: 'border-box',
    width: '100%',
  },
  fieldError: {
    fontSize: '11px',
    color: '#dc2626',
    marginTop: '4px',
  },
  requirementsBox: {
    backgroundColor: '#eff6ff',
    borderRadius: '10px',
    padding: '12px 14px',
    marginTop: '2px',
  },
  requirementsTitle: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#1d4ed8',
    marginBottom: '6px',
  },
  requirementItem: {
    fontSize: '12px',
    color: '#374151',
    lineHeight: '1.8',
  },
  apiError: {
    fontSize: '13px',
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    padding: '10px 14px',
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
    marginTop: '8px',
    letterSpacing: '0.3px',
  },
  loginText: {
    textAlign: 'center',
    fontSize: '13px',
    color: '#6b7280',
    marginTop: '20px',
  },
  loginLink: {
    color: '#1d4ed8',
    fontWeight: '600',
    textDecoration: 'none',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    padding: '24px',
    boxSizing: 'border-box',
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '36px 28px',
    width: '100%',
    maxWidth: '360px',
    textAlign: 'center',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  },
  iconCircle: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    backgroundColor: '#16a34a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px',
  },
  modalTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#0f1419',
    marginBottom: '12px',
  },
  modalMessage: {
    fontSize: '14px',
    color: '#4b5563',
    lineHeight: '1.6',
    marginBottom: '28px',
  },
  modalBtn: {
    width: '100%',
    padding: '14px',
    backgroundColor: '#1d4ed8',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
  },
};

export default Register;

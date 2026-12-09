import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import { getMyProfile, updateMyProfile } from '../../services/authService';
import DepartmentPicker from '../../components/DepartmentPicker';

const fieldStyle = { width: '100%', boxSizing: 'border-box', padding: '12px', border: '1px solid #cbd5e1', borderRadius: 10, fontSize: 15, background: '#fff' };

export default function StudentAcademicDetails() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState('Regular');
  const [yearLevel, setYearLevel] = useState('1');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getMyProfile().then(account => {
      if (!active) return;
      setProfile(account);
      setStatus(account.studentStatus || 'Regular');
      setYearLevel(String(account.yearLevel || '1'));
      setDepartment(account.department || '');
    }).catch(requestError => {
      if (active) setError(requestError.message);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!department.trim() || department === 'Other') {
      setError('Choose a department or enter its name.');
      return;
    }
    setSaving(true);
    try {
      const account = await updateMyProfile({
        firstName: profile.firstName,
        lastName: profile.lastName,
        username: profile.username,
        email: profile.email,
        phoneNumber: profile.phoneNumber || '',
        studentStatus: status,
        yearLevel: Number(yearLevel),
        department: department.trim(),
      });
      localStorage.setItem('academicDetailsConfirmedYear', String(account.academicDetailsConfirmedYear));
      localStorage.setItem('department', account.department || '');
      navigate('/student', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <PhoneShell>
      <div style={{ minHeight: '100vh', boxSizing: 'border-box', padding: '32px 20px', display: 'grid', placeItems: 'center', background: '#f3f7fc' }}>
        <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 440, boxSizing: 'border-box', padding: 26, display: 'grid', gap: 16, borderRadius: 20, background: '#fff', boxShadow: '0 16px 48px rgba(20, 50, 90, .12)' }}>
          <div>
            <p style={{ margin: 0, color: '#2563eb', fontWeight: 800, fontSize: 12, letterSpacing: 1 }}>YEARLY STUDENT CHECK-IN</p>
            <h1 style={{ margin: '8px 0', color: '#10233f', fontSize: 25 }}>Confirm your academic details</h1>
            <p style={{ margin: 0, color: '#64748b', lineHeight: 1.5 }}>Update your student status and year level for {new Date().getUTCFullYear()}. You’ll confirm these again next year.</p>
          </div>
          {loading ? <p>Loading your account…</p> : <>
            <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Student status
              <select value={status} onChange={event => setStatus(event.target.value)} style={fieldStyle}><option>Regular</option><option>Irregular</option></select>
            </label>
            <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Year level
              <select value={yearLevel} onChange={event => setYearLevel(event.target.value)} style={fieldStyle}>{[1, 2, 3, 4, 5, 6, 7, 8].map(year => <option key={year} value={year}>{year}{year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th'} year</option>)}</select>
            </label>
            <DepartmentPicker value={department} onChange={setDepartment} style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }} inputStyle={fieldStyle} />
          </>}
          {error && <p role="alert" style={{ margin: 0, color: '#b91c1c', background: '#fef2f2', padding: 11, borderRadius: 9 }}>{error}</p>}
          <button type="submit" disabled={loading || saving || !profile} style={{ padding: 13, border: 0, borderRadius: 10, background: '#2563eb', color: '#fff', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}>{saving ? 'Saving…' : 'Save and continue'}</button>
        </form>
      </div>
    </PhoneShell>
  );
}

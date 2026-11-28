import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

const GRADE_BATCHES = [
  { classCode: 'PC316', section: 'Section 1A', students: 42, assessment: 'Midterm Assessment', status: 'NOT UPLOADED',   statusColor: '#ea580c', statusBg: '#fff7ed' },
  { classCode: 'CS304', section: 'Section 2C', students: 38, assessment: 'Lab Exam 1',         status: 'PENDING SYNC',   statusColor: '#2563eb', statusBg: '#eff6ff' },
  { classCode: 'CS201', section: 'Section 1B', students: 40, assessment: 'Midterm Grades Draft',status: 'READY',         statusColor: '#16a34a', statusBg: '#f0fdf4' },
  { classCode: 'IT102', section: 'Section 3A', students: 35, assessment: 'Final Project Spec',  status: 'NOT STARTED',   statusColor: '#6b7280', statusBg: '#f3f4f6' },
];

export default function FacultyGrades() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('Pending Upload');
  const [editing, setEditing] = useState(null);
  const [submitted, setSubmitted] = useState({});

  const pending  = GRADE_BATCHES.filter(g => g.status !== 'READY' || !submitted[g.classCode]);
  const submittedList = GRADE_BATCHES.filter(g => submitted[g.classCode]);
  const list = tab === 'Pending Upload' ? pending : submittedList;

  if (editing) {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => setEditing(null)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Grade Entry</h1>
          </div>
          <div style={s.card}>
            <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' }}>{editing.classCode} · {editing.assessment}</p>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 14px' }}>{editing.section} · {editing.students} Students</p>
            {['Student A', 'Student B', 'Student C'].map((name, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', paddingBottom: '10px', borderTop: i === 0 ? 'none' : '1px solid #f3f4f6' }}>
                <span style={{ fontSize: '13px', color: '#0f1419' }}>{name}</span>
                <input style={{ width: '70px', padding: '6px 10px', border: '1.5px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', outline: 'none', textAlign: 'center' }} placeholder="0–100" />
              </div>
            ))}
          </div>
          <button style={s.submitBtn} onClick={() => { setSubmitted(p => ({ ...p, [editing.classCode]: true })); setEditing(null); }}>
            Submit grades
          </button>
          <button style={s.cancelBtn} onClick={() => setEditing(null)}>Cancel</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Academic Grades</h1>
        </div>
        <p style={s.subtitle}>Your class assessments, in one place</p>

        <div style={s.tabs}>
          {['Pending Upload', 'Submitted'].map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <div style={s.list}>
          {list.map((g, i) => (
            <div key={i} style={s.card}>
              <div style={s.cardTop}>
                <p style={s.classCode}>{g.classCode}</p>
                <span style={{ ...s.statusBadge, color: g.statusColor, backgroundColor: g.statusBg }}>{g.status}</span>
              </div>
              <p style={s.sectionText}>{g.section} | {g.students} Students</p>
              <p style={s.assessText}>{g.assessment}</p>
              <button style={s.editLink} onClick={() => setEditing(g)}>Edit Grades</button>
            </div>
          ))}
          {list.length === 0 && <p style={s.empty}>{tab === 'Submitted' ? 'No submitted grades yet.' : 'All grades submitted!'}</p>}
        </div>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:         { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:       { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn:      { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:        { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:     { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  tabs:         { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab:          { flex: 1, padding: '10px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'center' },
  tabActive:    { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  list:         { display: 'flex', flexDirection: 'column', gap: '10px' },
  card:         { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTop:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' },
  classCode:    { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: 0 },
  statusBadge:  { fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '6px' },
  sectionText:  { fontSize: '12px', color: '#6b7280', margin: '0 0 4px' },
  assessText:   { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 8px' },
  editLink:     { background: 'none', border: 'none', fontSize: '13px', fontWeight: '700', color: '#2563eb', cursor: 'pointer', padding: 0 },
  empty:        { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
  submitBtn:    { width: '100%', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  cancelBtn:    { width: '100%', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', padding: '13px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};

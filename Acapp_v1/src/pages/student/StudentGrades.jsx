import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const GRADES_DATA = {
  '1st': {
    overall: 89.0,
    earned: 178,
    total: 200,
    assessments: [
      { name: 'Quiz 1',          score: 18,  max: 20  },
      { name: 'ERP Worksheet #1', score: 45, max: 50  },
      { name: 'Midterm exam',     score: 88, max: 100 },
      { name: 'Participation',    score: 27, max: 30  },
    ],
    formula: '178 ÷ 200 × 100 = 89.0%. No weighting.',
    note: 'Read-only · Contact Dr. Santos for corrections.\nERP Worksheet #2 is not graded yet.',
  },
  '2nd': {
    overall: null,
    earned: 0,
    total: 200,
    assessments: [
      { name: 'Lab Activity 1', score: null, max: 50  },
      { name: 'Quiz 3',         score: null, max: 20  },
      { name: 'Finals exam',    score: null, max: 100 },
      { name: 'Project',        score: null, max: 30  },
    ],
    formula: 'No grades published yet for this semester.',
    note: 'Read-only · Grades will appear once published by faculty.',
  },
};

export default function StudentGrades() {
  const navigate = useNavigate();
  const [sem, setSem] = useState('1st');
  const data = GRADES_DATA[sem];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>My grades</h1>
        </div>
        <p style={s.subtitle}>Student · BSIT · Section 1A</p>

        {/* Semester tabs */}
        <div style={s.tabs}>
          {['1st', '2nd'].map(t => (
            <button key={t} style={{ ...s.tab, ...(sem === t ? s.tabActive : {}) }} onClick={() => setSem(t)}>
              {t} Semester
            </button>
          ))}
        </div>

        {/* Overall grade card */}
        <div style={s.overallCard}>
          <p style={s.overallLabel}>CURRENT OVERALL GRADE</p>
          <div style={s.overallRow}>
            <p style={s.overallPct}>
              {data.overall !== null ? `${data.overall.toFixed(1)}%` : '—'}
            </p>
            <div style={s.overallRight}>
              <p style={s.overallPoints}>{data.earned} / {data.total} points</p>
              <p style={s.overallNote}>Published results only</p>
            </div>
          </div>
        </div>

        {/* Assessment table */}
        <div style={s.tableCard}>
          <div style={s.tableHeader}>
            <span style={s.colHeader}>Assessment</span>
            <span style={s.colHeader}>Score</span>
          </div>
          {data.assessments.map((a, i) => (
            <div key={i} style={{ ...s.tableRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <span style={s.assessName}>{a.name}</span>
              <span style={s.assessScore}>
                {a.score !== null ? `${a.score} / ${a.max}` : '—'}
              </span>
            </div>
          ))}
        </div>

        {/* How grade is calculated */}
        <div style={s.formulaCard}>
          <p style={s.formulaTitle}>How your grade is calculated</p>
          <p style={s.formulaText}>Total earned ÷ total possible × 100.</p>
          <p style={s.formulaText}>{data.formula}</p>
        </div>

        {/* Footer note */}
        <p style={s.footNote}>{data.note}</p>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:          { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:        { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn:       { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:         { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:      { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  tabs:          { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab:           { flex: 1, padding: '10px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'center' },
  tabActive:     { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  overallCard:   { backgroundColor: '#fff', borderRadius: '14px', padding: '16px 18px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  overallLabel:  { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.5px', margin: '0 0 8px' },
  overallRow:    { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' },
  overallPct:    { fontSize: '42px', fontWeight: '700', color: '#2563eb', margin: 0, lineHeight: 1 },
  overallRight:  { textAlign: 'right' },
  overallPoints: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  overallNote:   { fontSize: '11px', color: '#9ca3af', margin: 0 },
  tableCard:     { backgroundColor: '#fff', borderRadius: '14px', padding: '0 16px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  tableHeader:   { display: 'flex', justifyContent: 'space-between', padding: '14px 0 10px', borderBottom: '1.5px solid #f3f4f6' },
  colHeader:     { fontSize: '13px', fontWeight: '700', color: '#0f1419' },
  tableRow:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderTop: '1px solid #f3f4f6' },
  assessName:    { fontSize: '14px', color: '#374151' },
  assessScore:   { fontSize: '14px', fontWeight: '700', color: '#0f1419' },
  formulaCard:   { backgroundColor: '#eff6ff', borderRadius: '14px', padding: '14px 16px', marginBottom: '12px' },
  formulaTitle:  { fontSize: '13px', fontWeight: '700', color: '#2563eb', margin: '0 0 6px' },
  formulaText:   { fontSize: '12px', color: '#374151', margin: '0 0 2px', lineHeight: '1.5' },
  footNote:      { fontSize: '11px', color: '#9ca3af', lineHeight: '1.6', whiteSpace: 'pre-line' },
};

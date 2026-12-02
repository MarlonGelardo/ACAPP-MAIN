import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { getMyProfile } from '../../services/authService';
import './FacultyPulse.css';

const weekDays = [
  { day: 'Mon', count: 1, hrs: '1h' },
  { day: 'Tue', count: 1, hrs: '1h' },
  { day: 'Wed', count: 0, hrs: '0h' },
  { day: 'Thu', count: 4, hrs: '8h', highlight: true },
  { day: 'Fri', count: 1, hrs: '1h' },
  { day: 'Sat', count: 0, hrs: '0h' },
  { day: 'Sun', count: 0, hrs: '0h' },
];
const maxCount = 4;

const dateOptions = [
  {
    id: 'thu',
    name: 'Thu 12',
    long: 'Thursday, Nov 12',
    status: 'Crowded',
    tone: 'is-crowded',
    assessments: '4 → 5',
    effort: '8h → 10h',
    time: '5:00 PM',
  },
  {
    id: 'fri',
    name: 'Fri 13',
    long: 'Friday, Nov 13',
    status: 'Lighter',
    tone: 'is-light',
    assessments: '1 → 2',
    effort: '1h → 3h',
    time: '5:00 PM',
  },
];

export default function FacultyPulse() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(() => {
    const fn = localStorage.getItem('firstName') || '';
    const ln = localStorage.getItem('lastName') || '';
    const full = (fn + ' ' + ln).trim();
    return full || localStorage.getItem('name') || '';
  });
  const [selectedDate, setSelectedDate] = useState('fri');
  const [applied, setApplied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncProfile = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const account = await getMyProfile();
        if (!active) return;
        const fullName = `${account.firstName} ${account.lastName}`.trim();
        localStorage.setItem('name', fullName);
        setDisplayName(fullName);
        setProfileError('');
      } catch (error) {
        if (active) setProfileError(error.message);
      } finally {
        refreshing = false;
      }
    };

    syncProfile();
    const intervalId = window.setInterval(syncProfile, 30000);
    window.addEventListener('focus', syncProfile);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncProfile);
    };
  }, []);

  const chosen = dateOptions.find((d) => d.id === selectedDate);

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div className="faculty-pulse-page">
        <header className="faculty-pulse-hero">
          <div className="faculty-pulse-hero-copy">
            <div className="faculty-pulse-heading">
              <button
                type="button"
                className="faculty-pulse-back"
                onClick={() => navigate(-1)}
                aria-label="Go back"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 5l-7 7 7 7" />
                </svg>
              </button>
              <p className="faculty-pulse-eyebrow">Faculty workload</p>
            </div>
            <h1 className="faculty-pulse-title">Workload Pulse</h1>
            <p className="faculty-pulse-subtitle">Faculty · {displayName} · Assigned cohort</p>
          </div>
          <div className="faculty-pulse-hero-mark" aria-hidden="true">
            <svg viewBox="0 0 72 72" fill="none">
              <circle cx="36" cy="36" r="32" stroke="currentColor" strokeOpacity=".24" strokeWidth="1.5" />
              <path d="M17 44h8l6-17 9 28 7-19h9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="56" cy="36" r="3" fill="currentColor" />
            </svg>
            <span>Weekly snapshot</span>
          </div>
        </header>

        {profileError && <p role="alert" className="faculty-pulse-error">{profileError}</p>}

        <div className="faculty-pulse-week-row">
          <span className="faculty-pulse-week-label">BSIT 1A · Nov 9–15, 2026</span>
          <button
            type="button"
            className="faculty-pulse-preview-button"
            aria-expanded={showPreview}
            onClick={() => setShowPreview((v) => !v)}
          >
            {showPreview ? 'Hide data' : 'Preview data'}
          </button>
        </div>

        {showPreview && (
          <div className="faculty-pulse-preview-card">
            Cohort: BSIT 1A · 42 students · 7 active assessments this week · Avg estimated effort: 1.6h/day
          </div>
        )}

        {/* Bar chart */}
        <section className="faculty-pulse-card">
          <h2 className="faculty-pulse-card-title">Scheduled workload</h2>
          <p className="faculty-pulse-card-sub">7 assessments · 11h estimated effort · not a risk score</p>

          <div className="faculty-pulse-chart">
            {weekDays.map((d, index) => {
              const barH = d.count === 0 ? 4 : (d.count / maxCount) * 84;
              const state = d.highlight ? ' is-highlight' : d.count === 0 ? ' is-empty' : '';
              return (
                <div
                  key={d.day}
                  className={`faculty-pulse-bar-col${d.highlight ? ' is-highlight' : ''}`}
                  style={{ '--bar-delay': `${index * 55}ms` }}
                >
                  {d.count > 0 && <span className="faculty-pulse-bar-count">{d.count}</span>}
                  <div className={`faculty-pulse-bar${state}`} style={{ '--bar-h': `${barH}px` }} />
                </div>
              );
            })}
          </div>

          <div className="faculty-pulse-axis">
            {weekDays.map((d) => (
              <div key={d.day} className="faculty-pulse-axis-item">
                <span className="faculty-pulse-bar-day">{d.day}</span>
                <span className="faculty-pulse-bar-hrs">{d.hrs}</span>
              </div>
            ))}
          </div>

          <p className="faculty-pulse-chart-note">
            <span className="faculty-pulse-pill is-crowded">Thursday: crowded</span>
            <span className="faculty-pulse-pill is-light">Friday: lighter</span>
          </p>
        </section>

        {/* Draft assessment */}
        <section className="faculty-pulse-card">
          <div className="faculty-pulse-assess-head">
            <h2 className="faculty-pulse-card-title">Plan a new assessment</h2>
            <span className="faculty-pulse-draft-tag">Draft</span>
          </div>
          <p className="faculty-pulse-assess-code" style={{ marginTop: 14 }}>CS304 · Case analysis · BSIT 1A</p>
          <p className="faculty-pulse-assess-sub">2h estimated effort · Draft, not published</p>
        </section>

        {/* Date picker */}
        <section className="faculty-pulse-card">
          <h2 className="faculty-pulse-card-title">Choose a less-crowded date</h2>
          <p className="faculty-pulse-card-sub">Current load → load with this draft</p>

          <div className="faculty-pulse-date-grid" role="radiogroup" aria-label="Draft date">
            {dateOptions.map((opt) => {
              const isSelected = selectedDate === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`faculty-pulse-date-card${isSelected ? ' is-selected' : ''}`}
                  onClick={() => setSelectedDate(opt.id)}
                >
                  <div className="faculty-pulse-date-top">
                    <span className="faculty-pulse-date-name">{opt.name}</span>
                    <span className={`faculty-pulse-date-status ${opt.tone}`}>{opt.status}</span>
                  </div>
                  <div className="faculty-pulse-date-stats">
                    <div>
                      <span className="faculty-pulse-stat-label">Assessments</span>
                      <span className="faculty-pulse-stat-value">{opt.assessments}</span>
                    </div>
                    <div>
                      <span className="faculty-pulse-stat-label">Estimated effort</span>
                      <span className="faculty-pulse-stat-value">{opt.effort}</span>
                    </div>
                  </div>
                  <div className="faculty-pulse-date-foot">
                    <span className="faculty-pulse-radio" />
                    <span>{isSelected ? 'Selected · ' : ''}{opt.time}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <p className="faculty-pulse-footnote">Aggregate workload only; no individual grades shown.</p>
        <p className="faculty-pulse-footnote">Apply sets this draft's date only. Nothing is rescheduled.</p>

        {applied ? (
          <div className="faculty-pulse-applied" role="status">
            <p className="faculty-pulse-applied-title">✓ Draft date applied</p>
            <p className="faculty-pulse-applied-sub">{chosen.long} set for CS304 Case analysis draft.</p>
          </div>
        ) : (
          <button type="button" className="faculty-pulse-apply-button" onClick={() => setApplied(true)}>
            Apply {chosen.long} to draft
          </button>
        )}

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}
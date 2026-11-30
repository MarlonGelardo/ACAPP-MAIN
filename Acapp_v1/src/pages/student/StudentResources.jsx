import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';
import { getStudentMaterials } from '../../services/materialService';
import { getStudentSubjects } from '../../services/subjectService';

export default function StudentResources() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [subjects, setSubjects] = useState(null);
  const [materials, setMaterials] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const [subjectResult, materialResult] = await Promise.allSettled([
          getStudentSubjects(),
          getStudentMaterials(),
        ]);
        if (!active) return;

        const nextErrors = [];
        if (subjectResult.status === 'fulfilled') setSubjects(subjectResult.value);
        else nextErrors.push(`Enrolled subjects could not be loaded: ${subjectResult.reason?.message || String(subjectResult.reason)}`);
        if (materialResult.status === 'fulfilled') setMaterials(materialResult.value);
        else nextErrors.push(`Learning materials could not be loaded: ${materialResult.reason?.message || String(materialResult.reason)}`);
        setErrors(nextErrors);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    refresh();
    const intervalId = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const resources = [
    ...(materials === null ? [] : [{
      label: 'Academic files',
      sub: `${materials.length} files shared with your enrolled subjects`,
      route: '/student/learning-materials',
    }]),
    ...(subjects === null ? [] : [{
      label: 'Class schedules',
      sub: `${subjects.length} enrolled subject schedules`,
      route: '/student/schedule',
    }]),
    ...(subjects || []).map(subject => ({
      label: `Class space · ${subject.code}`,
      sub: `${subject.name} · ${subject.section}`,
      route: `/student/class/${encodeURIComponent(subject.code)}`,
    })),
  ].filter(resource =>
    `${resource.label} ${resource.sub}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Resources</h1>
        </div>
        <p style={s.subtitle}>Resources from your current subject enrollments.</p>

        <p style={s.searchLabel}>Search resources</p>
        <div style={s.search}>
          <input type="text" placeholder="Search files and enrolled subjects" style={s.searchInput} value={search} onChange={event => setSearch(event.target.value)} />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>

        {errors.map(error => <p key={error} role="alert" style={s.error}>{error}</p>)}
        <p style={s.sectionHeader}>YOUR ACADEMIC RESOURCES</p>
        {loading && <p style={s.empty}>Loading resources...</p>}
        {!loading && resources.length > 0 && (
          <div style={s.list}>
            {resources.map(resource => (
              <button key={resource.label} style={s.card} onClick={() => navigate(resource.route)}>
                <div style={s.cardIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
                </div>
                <div style={s.cardInfo}>
                  <p style={s.cardLabel}>{resource.label}</p>
                  <p style={s.cardSub}>{resource.sub}</p>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            ))}
          </div>
        )}
        {!loading && !errors.length && resources.length === 0 && <p style={s.empty}>No matching resources are available for your enrolled subjects.</p>}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 16px' },
  searchLabel: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 8px' },
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 14px', marginBottom: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '14px', color: '#374151', flex: 1, background: 'transparent' },
  sectionHeader: { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.6px', margin: '0 0 10px' },
  list: { display: 'flex', flexDirection: 'column', gap: '8px' },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  cardIcon: { width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardInfo: { flex: 1, minWidth: 0 },
  cardLabel: { fontSize: '14px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  cardSub: { fontSize: '12px', color: '#6b7280', margin: 0 },
  empty: { textAlign: 'center', fontSize: '13px', color: '#6b7280', backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px' },
  error: { backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', lineHeight: '1.4', color: '#dc2626', overflowWrap: 'anywhere' },
};

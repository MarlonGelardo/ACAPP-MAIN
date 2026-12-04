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
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
      color: '#ecfeff'
    }]),
    ...(subjects === null ? [] : [{
      label: 'Class schedules',
      sub: `${subjects.length} enrolled subject schedules`,
      route: '/student/schedule',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
      color: '#eff6ff'
    }]),
    ...(subjects || []).map(subject => ({
      label: `Class space · ${subject.code}`,
      sub: `${subject.name} · ${subject.section}`,
      route: `/student/class/${encodeURIComponent(subject.code)}`,
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
      color: '#f0fdf4'
    })),
  ].filter(resource =>
    `${resource.label} ${resource.sub}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        
        {/* Full-Width Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn" style={s.backOnHero} onClick={() => navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>Student Hub</p>
            <h1 style={s.heroTitle}>Resources</h1>
            <p style={s.heroSub}>Resources from your current subject enrollments.</p>
          </div>
        </div>

        <div style={s.content}>
          
          {/* Search Bar */}
          <div style={s.searchBox}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input 
              type="text" 
              placeholder="Search files and enrolled subjects" 
              style={s.searchInput} 
              value={search} 
              onChange={event => setSearch(event.target.value)} 
            />
            {search && (
              <button className="uniform-btn" style={s.clearBtn} onClick={() => setSearch('')} aria-label="Clear search">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>

          {errors.map(error => (
            <div key={error} role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          ))}

          <p style={s.sectionHeader}>YOUR ACADEMIC RESOURCES</p>
          
          {loading ? (
            <div style={s.list}>
              {[0, 1, 2].map(i => (
                <div key={i} style={s.skeletonCard}>
                  <div style={s.skeletonIcon} />
                  <div style={{ flex: 1 }}>
                    <div style={{ ...s.skeletonLine, width: '60%', height: 16, marginBottom: 8 }} />
                    <div style={{ ...s.skeletonLine, width: '40%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : resources.length > 0 ? (
            <div style={s.list}>
              {resources.map((resource, idx) => (
                <button 
                  key={resource.label} 
                  className="uniform-btn uniform-card animate-fade-in"
                  style={{ ...s.card, animationDelay: `${idx * 0.05}s` }} 
                  onClick={() => navigate(resource.route)}
                >
                  <div style={{ ...s.cardIcon, backgroundColor: resource.color }}>
                    {resource.icon}
                  </div>
                  <div style={s.cardInfo}>
                    <p style={s.cardLabel}>{resource.label}</p>
                    <p style={s.cardSub}>{resource.sub}</p>
                  </div>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c7cdd4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              ))}
            </div>
          ) : (
            <div className="animate-fade-in" style={s.emptyCard}>
              <div style={s.emptyIconWrap}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </div>
              <p style={s.emptyTitle}>No matching resources</p>
              <p style={s.emptySub}>Try adjusting your search terms to find what you're looking for.</p>
            </div>
          )}

        </div>
      </div>
    </PhoneShell>
  );
}

/* ─────────── STYLES ─────────── */
const s = {
  page: { backgroundColor: '#f4fafd', minHeight: '100vh', paddingBottom: 24 },
  content: { padding: '0 32px', width: '100%', boxSizing: 'border-box' },

  /* HERO */
  heroHeader: { position: 'relative', padding: '32px', background: 'linear-gradient(135deg, #dff2f8 0%, #c7eaf3 55%, #b3e2ef 100%)', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, overflow: 'hidden', marginBottom: 24 },
  heroBlobA: { position: 'absolute', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 70%)', top: -70, right: -50 },
  heroBlobB: { position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0) 70%)', bottom: -60, left: -30 },
  backOnHero: { width: 36, height: 36, borderRadius: 12, border: 'none', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: 16, position: 'relative', zIndex: 1, boxShadow: '0 2px 6px rgba(15,20,25,0.08)' },
  heroEyebrow: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: '#0891b2', textTransform: 'uppercase', margin: '0 0 4px' },
  heroTitle: { fontSize: 26, fontWeight: 800, color: '#0f1419', margin: '0 0 4px', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: '#4b5563', margin: 0, fontWeight: 500 },

  /* SEARCH */
  searchBox: { display: 'flex', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 14, padding: '14px 18px', marginBottom: 24, boxShadow: '0 2px 8px rgba(15,20,25,0.06), inset 0 0 0 1px rgba(15,20,25,0.04)' },
  searchInput: { border: 'none', outline: 'none', fontSize: 14, color: '#0f1419', flex: 1, background: 'transparent' },
  clearBtn: { border: 'none', background: '#f1f5f9', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 },

  sectionHeader: { fontSize: 11, fontWeight: 700, color: '#0891b2', letterSpacing: 1.2, textTransform: 'uppercase', margin: '0 0 12px' },
  
  /* LIST */
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 16px rgba(15,20,25,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  cardIcon: { width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardInfo: { flex: 1, minWidth: 0 },
  cardLabel: { fontSize: 15, fontWeight: 700, color: '#0f1419', margin: '0 0 3px' },
  cardSub: { fontSize: 13, color: '#6b7280', margin: 0 },

  /* EMPTY & SKELETON */
  emptyCard: { backgroundColor: '#fff', borderRadius: 18, padding: '48px 24px', textAlign: 'center', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  emptyIconWrap: { width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  emptyTitle: { fontSize: 16, fontWeight: 700, color: '#0f1419', margin: '0 0 6px' },
  emptySub: { fontSize: 14, color: '#6b7280', margin: 0, lineHeight: 1.5 },

  skeletonCard: { display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', backgroundColor: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(15,20,25,0.06)' },
  skeletonIcon: { width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },
  skeletonLine: { height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },

  /* BANNERS */
  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};
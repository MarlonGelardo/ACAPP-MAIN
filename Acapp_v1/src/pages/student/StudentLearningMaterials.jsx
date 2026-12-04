import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { downloadMaterial, getStudentMaterials } from '../../services/materialService';

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function StudentLearningMaterials() {
  const navigate = useNavigate();
  const location = useLocation();
  const { subjectId, subjectCode, returnTo } = location.state || {};
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyMaterialId, setBusyMaterialId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const data = await getStudentMaterials();
        if (active) {
          setMaterials(data);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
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

  const visibleMaterials = subjectId
    ? materials.filter(material => material.subjectId === subjectId)
    : materials;

  async function handleDownload(material) {
    setBusyMaterialId(material.id);
    setError('');
    try {
      await downloadMaterial(material);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyMaterialId(null);
    }
  }

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        
        {/* Full-Width Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn" style={s.backOnHero} onClick={() => returnTo ? navigate(returnTo) : navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>Academic Resources</p>
            <h1 style={s.heroTitle}>Learning materials</h1>
            <p style={s.heroSub}>{subjectCode ? `Modules and documents shared with ${subjectCode}.` : 'Modules and documents shared with your enrolled subjects.'}</p>
          </div>
        </div>

        <div style={s.content}>
          {error && (
            <div role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          )}

          {loading ? (
            <div style={s.list}>
              {[0, 1, 2].map(i => (
                <div key={i} style={s.skeletonCard}>
                  <div style={s.skeletonIcon} />
                  <div style={{ flex: 1 }}>
                    <div style={{ ...s.skeletonLine, width: '60%', height: 16, marginBottom: 10 }} />
                    <div style={{ ...s.skeletonLine, width: '40%', marginBottom: 6 }} />
                    <div style={{ ...s.skeletonLine, width: '80%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleMaterials.length ? (
            <div style={s.list}>
              {visibleMaterials.map((material, idx) => (
                <div key={material.id} className="uniform-card animate-fade-in" style={{ ...s.fileCard, animationDelay: `${idx * 0.05}s` }}>
                  <div style={s.fileIcon}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <div style={s.fileInfo}>
                    <div style={s.fileHeading}>
                      <p style={s.fileName}>{material.title}</p>
                      <span style={s.badge}>{material.kind}</span>
                    </div>
                    <p style={s.fileSubject}>{material.subjectCode} · {material.subjectName}</p>
                    <div style={s.metaGrid}>
                      <div style={s.metaItem}>
                        <span style={s.metaLabel}>File</span>
                        <span style={s.metaValue}>{material.fileName} · {formatSize(material.fileSize)}</span>
                      </div>
                      <div style={s.metaItem}>
                        <span style={s.metaLabel}>Shared by</span>
                        <span style={s.metaValue}>{material.facultyName} · {formatDate(material.uploadedAt)}</span>
                      </div>
                    </div>
                    <button
                      className="uniform-btn"
                      style={s.downloadBtn}
                      onClick={() => handleDownload(material)}
                      disabled={busyMaterialId === material.id}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      {busyMaterialId === material.id ? 'Preparing download…' : 'Download file'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="animate-fade-in" style={s.emptyCard}>
              <div style={s.emptyIconWrap}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
                </svg>
              </div>
              <p style={s.emptyTitle}>No learning materials yet</p>
              <p style={s.emptySub}>Materials uploaded by faculty for your enrolled subjects will appear here.</p>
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

  /* LIST */
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  fileCard: { backgroundColor: '#fff', borderRadius: 16, padding: '20px', display: 'flex', gap: 16, alignItems: 'flex-start', boxShadow: '0 4px 16px rgba(15,20,25,0.06)' },
  fileIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#ecfeff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  fileInfo: { flex: 1, minWidth: 0 },
  fileHeading: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 4 },
  fileName: { fontSize: 16, fontWeight: 700, color: '#0f1419', margin: 0, overflowWrap: 'anywhere', lineHeight: 1.3 },
  badge: { fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 20, color: '#2563eb', backgroundColor: '#eff6ff', flexShrink: 0, textTransform: 'uppercase', letterSpacing: 0.5 },
  fileSubject: { fontSize: 13, fontWeight: 600, color: '#475569', margin: '0 0 12px' },
  
  metaGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 16 },
  metaItem: { display: 'flex', flexDirection: 'column', gap: 2 },
  metaLabel: { fontSize: 10.5, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 },
  metaValue: { fontSize: 13, color: '#334155', overflowWrap: 'anywhere' },

  downloadBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#eff6ff', border: '1px solid #dbeafe', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 700, color: '#2563eb', cursor: 'pointer' },

  /* EMPTY & SKELETON */
  emptyCard: { backgroundColor: '#fff', borderRadius: 18, padding: '48px 24px', textAlign: 'center', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  emptyIconWrap: { width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  emptyTitle: { fontSize: 16, fontWeight: 700, color: '#0f1419', margin: '0 0 6px' },
  emptySub: { fontSize: 14, color: '#6b7280', margin: 0, lineHeight: 1.5 },
  
  skeletonCard: { display: 'flex', gap: 16, padding: 20, backgroundColor: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(15,20,25,0.06)' },
  skeletonIcon: { width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite', flexShrink: 0 },
  skeletonLine: { height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },

  /* BANNERS */
  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};
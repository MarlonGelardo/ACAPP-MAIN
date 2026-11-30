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
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => returnTo ? navigate(returnTo) : navigate(-1)} aria-label="Go back">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Learning materials</h1>
        </div>
        <p style={s.sub}>{subjectCode ? `Modules and documents shared with ${subjectCode}.` : 'Modules and documents shared with your enrolled subjects.'}</p>
        {error && <p role="alert" style={s.error}>{error}</p>}

        {loading ? <p style={s.empty}>Loading learning materials...</p> : visibleMaterials.length ? (
          <div style={s.list}>
            {visibleMaterials.map(material => (
              <div key={material.id} style={s.fileCard}>
                <div style={s.fileIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div style={s.fileInfo}>
                  <div style={s.fileHeading}>
                    <p style={s.fileName}>{material.title}</p>
                    <span style={s.badge}>{material.kind}</span>
                  </div>
                  <p style={s.fileMeta}>{material.subjectCode} · {material.subjectName} · {material.section}</p>
                  <p style={s.fileMeta}>{material.fileName} · {formatSize(material.fileSize)}</p>
                  <p style={s.fileMeta}>Shared by {material.facultyName} · {formatDate(material.uploadedAt)}</p>
                  <button
                    style={s.downloadBtn}
                    onClick={() => handleDownload(material)}
                    disabled={busyMaterialId === material.id}
                  >
                    {busyMaterialId === material.id ? 'Preparing download...' : 'Download file'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={s.emptyCard}>
            <p style={s.emptyTitle}>No learning materials yet.</p>
            <p style={s.empty}>Materials uploaded by faculty for your enrolled subjects will appear here.</p>
          </div>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '20px 20px 0', minHeight: '100%' },
  header: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  sub: { fontSize: '13px', color: '#6b7280', marginBottom: '14px' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  fileCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', gap: '12px', alignItems: 'flex-start', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  fileIcon: { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  fileInfo: { flex: 1, minWidth: 0 },
  fileHeading: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' },
  fileName: { fontSize: '14px', fontWeight: '600', color: '#0f1419', margin: '0 0 4px', overflowWrap: 'anywhere' },
  badge: { fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', color: '#2563eb', backgroundColor: '#eff6ff', flexShrink: 0 },
  fileMeta: { fontSize: '11px', color: '#6b7280', margin: '0 0 3px', overflowWrap: 'anywhere' },
  downloadBtn: { background: 'none', border: 'none', fontSize: '13px', fontWeight: '700', color: '#2563eb', cursor: 'pointer', padding: '4px 0 0' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#6b7280', padding: '16px 0', margin: 0 },
  error: { backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', lineHeight: '1.4', color: '#dc2626', overflowWrap: 'anywhere' },
};

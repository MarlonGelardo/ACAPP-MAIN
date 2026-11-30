import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const FILES = [
  { name: 'Module 2 — Process analysis', meta: 'PDF · 1.8 MB · Faculty original', owner: 'Dr. Santos · PC316 / Section 1A', isModule: true },
  { name: 'Syllabus_PC316_v2.pdf',        meta: 'Faculty original · Dr. Santos',   owner: null,                              isModule: false },
];

export default function StudentLearningMaterials() {
  const navigate = useNavigate();

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Learning materials</h1>
        </div>
        <p style={s.sub}>Student · BSIT · Section 1A</p>

        {/* Class header card */}
        <div style={s.classCard}>
          <p style={s.classCode}>PC316 · SECTION 1A</p>
          <h2 style={s.className}>System Analysis and Design</h2>
          <p style={s.classMeta}>Faculty owner · Dr. Santos</p>
          <p style={s.classMeta}>1st semester · AY 2026–2027</p>
        </div>

        {/* Module label */}
        <p style={s.moduleLabel}>Module 2 · Process analysis · 12 files</p>
        <p style={s.moduleDesc}>Preview of listed learning materials for this class.</p>

        {/* File cards */}
        {FILES.map((f, i) => (
          <div key={i} style={s.fileCard}>
            <div style={s.fileIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div style={s.fileInfo}>
              <p style={s.fileName}>{f.name}</p>
              <p style={s.fileMeta}>{f.meta}</p>
              {f.owner && <p style={s.fileMeta}>{f.owner}</p>}
              {f.isModule
                ? <button style={s.viewLink} onClick={() => {}}>View module details →</button>
                : <div style={s.fileActions}>
                    <button style={s.fileAction}>Open file</button>
                    <span style={s.fileDot}>·</span>
                    <button style={s.fileAction}>Download</button>
                  </div>
              }
            </div>
            {!f.isModule && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            )}
          </div>
        ))}

        {/* Notice */}
        <div style={s.notice}>
          <p style={s.noticeTitle}>Faculty originals stay with Dr. Santos</p>
          <p style={s.noticeText}>Class president sharing creates reference copies only. It does not transfer ownership or allow editing of originals.</p>
        </div>

        <button style={s.backLink} onClick={() => navigate(-1)}>Back to PC316 class space</button>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:        { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
  header:      { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back:        { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title:       { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  sub:         { fontSize: '13px', color: '#6b7280', marginBottom: '14px' },
  classCard:   { backgroundColor: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  classCode:   { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.4px', margin: '0 0 4px' },
  className:   { fontSize: '17px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' },
  classMeta:   { fontSize: '12px', color: '#6b7280', margin: '0 0 2px' },
  moduleLabel: { fontSize: '13px', fontWeight: '700', color: '#2563eb', margin: '0 0 4px' },
  moduleDesc:  { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  fileCard:    { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', marginBottom: '10px', display: 'flex', gap: '12px', alignItems: 'flex-start', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  fileIcon:    { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  fileInfo:    { flex: 1 },
  fileName:    { fontSize: '14px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  fileMeta:    { fontSize: '12px', color: '#6b7280', margin: '0 0 2px' },
  viewLink:    { background: 'none', border: 'none', fontSize: '13px', fontWeight: '700', color: '#2563eb', cursor: 'pointer', padding: 0, marginTop: '6px' },
  fileActions: { display: 'flex', gap: '6px', alignItems: 'center', marginTop: '6px' },
  fileAction:  { background: 'none', border: 'none', fontSize: '13px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', padding: 0 },
  fileDot:     { fontSize: '12px', color: '#9ca3af' },
  notice:      { backgroundColor: '#eff6ff', borderRadius: '12px', padding: '14px', marginTop: '4px', marginBottom: '16px' },
  noticeTitle: { fontSize: '13px', fontWeight: '700', color: '#2563eb', margin: '0 0 4px' },
  noticeText:  { fontSize: '12px', color: '#374151', margin: 0, lineHeight: '1.5' },
  backLink:    { width: '100%', background: 'none', border: 'none', fontSize: '14px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', textAlign: 'center' },
};

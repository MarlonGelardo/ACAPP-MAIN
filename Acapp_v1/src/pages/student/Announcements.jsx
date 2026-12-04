import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentAnnouncements } from '../../services/announcementService';

const FILTERS = [
  { key: 'All', label: 'All' },
  { key: 'General', label: 'General' },
  { key: 'Important', label: 'Important' },
];

export default function Announcements() {
  const navigate = useNavigate();
  const location = useLocation();
  const { subjectId, subjectCode, returnTo } = location.state || {};
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const data = await getStudentAnnouncements();
        if (active) {
          setAnnouncements(data);
          setError('');
          setSelected(cur => (cur && !data.some(i => i.id === cur.id) ? null : cur));
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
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

  const scoped = subjectId
    ? announcements.filter(a => a.subjectId === subjectId)
    : announcements;

  const filtered = scoped.filter(a => {
    const matchFilter = filter === 'All' || a.tag.toLowerCase() === filter.toLowerCase();
    return (
      matchFilter &&
      `${a.title} ${a.subjectCode} ${a.content}`.toLowerCase().includes(search.toLowerCase())
    );
  });

  const counts = useMemo(() => ({
    All: scoped.length,
    General: scoped.filter(a => a.tag === 'General').length,
    Important: scoped.filter(a => a.tag === 'Important').length,
  }), [scoped]);

  const formatDate = value =>
    new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

  const relativeTime = value => {
    const diff = (Date.now() - new Date(value).getTime()) / 60000;
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${Math.floor(diff)}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  /* ─────────── DETAIL VIEW ─────────── */
  if (selected) {
    const isImportant = selected.tag === 'Important';
    const initials = (selected.facultyName || '?')
      .split(' ')
      .map(w => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page} className="student-workspace-page">
          <div style={s.heroHeader} className="student-workspace-hero">
            <div style={s.heroBlobA} />
            <div style={s.heroBlobB} />
            <button style={s.backOnHero} onClick={() => setSelected(null)} aria-label="Back">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <p style={s.heroEyebrow}>{selected.subjectCode} · {selected.section}</p>
              <h1 style={s.heroTitle}>Announcement</h1>
            </div>
          </div>

          <div style={{ padding: '0 20px' }}>
            <div style={s.detailCard}>
              <div style={{
                ...s.detailAccent,
                background: isImportant
                  ? 'linear-gradient(90deg, #f97316, #dc2626)'
                  : 'linear-gradient(90deg, #06b6d4, #2563eb)',
              }} />
              <span style={{
                ...s.detailBadge,
                backgroundColor: isImportant ? '#fef2f2' : '#eff6ff',
                color: isImportant ? '#dc2626' : '#2563eb',
              }}>
                {isImportant ? '● Important' : '● General'}
              </span>
              <h2 style={s.detailTitle}>{selected.title}</h2>

              <div style={s.authorRow}>
                <div style={s.avatar}>{initials}</div>
                <div>
                  <p style={s.authorName}>{selected.facultyName}</p>
                  <p style={s.authorMeta}>{formatDate(selected.createdAt)}</p>
                </div>
              </div>

              <div style={s.divider} />
              <p style={s.detailBody}>{selected.content}</p>
            </div>

            <div style={{ height: 24 }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  /* ─────────── LIST VIEW ─────────── */
  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        {/* Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button
            style={s.backOnHero}
            onClick={() => (returnTo ? navigate(returnTo) : navigate(-1))}
            aria-label="Back"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>
              {subjectCode ? `For ${subjectCode}` : 'Your subjects'}
            </p>
            <h1 style={s.heroTitle}>Announcements</h1>
            <p style={s.heroSub}>
              {filtered.length} update{filtered.length !== 1 ? 's' : ''} waiting for you
            </p>
          </div>
        </div>

        <div style={{ padding: '0 20px' }}>
          {/* Search */}
          <div style={s.searchWrap}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              placeholder="Search by title, subject, or content"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={s.searchInput}
            />
            {search && (
              <button style={s.clearBtn} onClick={() => setSearch('')} aria-label="Clear search">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>

          {/* Filter pills */}
          <div style={s.filterRow}>
            {FILTERS.map(f => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  style={{
                    ...s.filterBtn,
                    ...(active ? s.filterActive : {}),
                  }}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                  <span style={{ ...s.filterCount, ...(active ? s.filterCountActive : {}) }}>
                    {counts[f.key]}
                  </span>
                </button>
              );
            })}
          </div>

          {error && (
            <div role="alert" style={s.errorBanner}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <p style={s.errorText}>{error}</p>
            </div>
          )}

          {/* List */}
          {loading ? (
            <div style={s.listWrap}>
              {[0, 1, 2].map(i => (
                <div key={i} style={s.skeletonItem}>
                  <div style={s.skeletonIcon} />
                  <div style={{ flex: 1 }}>
                    <div style={{ ...s.skeletonLine, width: '70%' }} />
                    <div style={{ ...s.skeletonLine, width: '45%', marginTop: 6 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={s.emptyState}>
              <div style={s.emptyIconWrap}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 01-3.46 0"/>
                </svg>
              </div>
              <p style={s.emptyTitle}>
                {error ? 'Couldn\u2019t load announcements' : 'You\u2019re all caught up'}
              </p>
              <p style={s.emptySub}>
                {error
                  ? 'Pull to refresh or try again in a moment.'
                  : search || filter !== 'All'
                  ? 'No announcements match your filters.'
                  : 'New announcements will appear here.'}
              </p>
            </div>
          ) : (
            <div style={s.listWrap}>
              {filtered.map((a, idx) => {
                const isImportant = a.tag === 'Important';
                return (
                  <button
                    key={a.id}
                    style={{
                      ...s.item,
                      animation: `fadeIn 0.35s ease ${idx * 0.04}s both`,
                    }}
                    onClick={() => setSelected(a)}
                  >
                    <span style={{
                      ...s.itemAccent,
                      background: isImportant
                        ? 'linear-gradient(180deg, #f97316, #dc2626)'
                        : 'linear-gradient(180deg, #06b6d4, #2563eb)',
                    }} />
                    <div style={{
                      ...s.itemIcon,
                      backgroundColor: isImportant ? '#fff7ed' : '#ecfeff',
                    }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                        stroke={isImportant ? '#ea580c' : '#0891b2'}
                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                        <path d="M13.73 21a2 2 0 01-3.46 0"/>
                      </svg>
                    </div>
                    <div style={s.itemBody}>
                      <p style={s.itemTitle}>{a.title}</p>
                      <p style={s.itemMeta}>
                        {a.subjectCode} · {a.section}
                        <span style={s.dot} />
                        {relativeTime(a.createdAt)}
                      </p>
                    </div>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c7cdd4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                );
              })}
            </div>
          )}

          <div style={{ height: 24 }} />
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </PhoneShell>
  );
}

/* ─────────── STYLES ─────────── */
const s = {
  page: {
    backgroundColor: '#f4fafd',
    minHeight: '100%',
    paddingBottom: 16,
  },

  /* HERO */
  heroHeader: {
    position: 'relative',
    padding: '22px 20px 26px',
    background: 'linear-gradient(135deg, #dff2f8 0%, #c7eaf3 55%, #b3e2ef 100%)',
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
    marginBottom: 18,
  },
  heroBlobA: {
    position: 'absolute',
    width: 180, height: 180,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 70%)',
    top: -70, right: -50,
  },
  heroBlobB: {
    position: 'absolute',
    width: 140, height: 140,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0) 70%)',
    bottom: -60, left: -30,
  },
  backOnHero: {
    width: 36, height: 36,
    borderRadius: 12,
    border: 'none',
    background: 'rgba(255,255,255,0.7)',
    backdropFilter: 'blur(6px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
    marginBottom: 12,
    position: 'relative', zIndex: 1,
    boxShadow: '0 2px 6px rgba(15,20,25,0.08)',
  },
  heroEyebrow: {
    fontSize: 11, fontWeight: 700, letterSpacing: 1.2,
    color: '#0891b2', textTransform: 'uppercase',
    margin: '0 0 4px',
  },
  heroTitle: {
    fontSize: 26, fontWeight: 800, color: '#0f1419',
    margin: '0 0 2px', letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 13, color: '#4b5563', margin: 0, fontWeight: 500,
  },

  /* SEARCH */
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: '#fff',
    borderRadius: 14,
    padding: '12px 14px',
    marginBottom: 12,
    boxShadow: '0 2px 8px rgba(15,20,25,0.06), inset 0 0 0 1px rgba(15,20,25,0.04)',
  },
  searchInput: {
    border: 'none', outline: 'none',
    fontSize: 14, color: '#0f1419', flex: 1,
    background: 'transparent',
  },
  clearBtn: {
    border: 'none', background: '#f1f5f9',
    width: 22, height: 22, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', padding: 0,
  },

  /* FILTER PILLS */
  filterRow: { display: 'flex', gap: 8, marginBottom: 16 },
  filterBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '9px 14px',
    borderRadius: 50,
    border: '1.5px solid #dbeafe',
    fontSize: 13, fontWeight: 600,
    color: '#475569',
    backgroundColor: '#fff',
    cursor: 'pointer',
    transition: 'all 0.18s ease',
  },
  filterActive: {
    background: 'linear-gradient(135deg, #0891b2, #2563eb)',
    color: '#fff',
    borderColor: 'transparent',
    boxShadow: '0 4px 12px rgba(37,99,235,0.28)',
  },
  filterCount: {
    fontSize: 11, fontWeight: 700,
    background: '#eef2f7', color: '#64748b',
    padding: '1px 7px', borderRadius: 20, minWidth: 16, textAlign: 'center',
  },
  filterCountActive: {
    background: 'rgba(255,255,255,0.28)', color: '#fff',
  },

  /* LIST */
  listWrap: {
    background: '#fff',
    borderRadius: 18,
    padding: 6,
    boxShadow: '0 4px 18px rgba(15,20,25,0.06)',
  },
  item: {
    position: 'relative',
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '14px 14px 14px 20px',
    borderRadius: 12,
    width: '100%',
    background: 'none', border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background 0.15s ease',
    overflow: 'hidden',
  },
  itemAccent: {
    position: 'absolute',
    left: 6, top: 12, bottom: 12,
    width: 4, borderRadius: 4,
  },
  itemIcon: {
    width: 42, height: 42, borderRadius: 12,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  itemBody: { flex: 1, minWidth: 0 },
  itemTitle: {
    fontSize: 14, fontWeight: 600, color: '#0f1419',
    margin: '0 0 3px',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  itemMeta: {
    fontSize: 12, color: '#6b7280', margin: 0,
    display: 'flex', alignItems: 'center', gap: 6,
  },
  dot: {
    width: 3, height: 3, borderRadius: '50%',
    background: '#cbd5e1', display: 'inline-block',
  },

  /* SKELETON */
  skeletonItem: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '14px 14px 14px 20px',
  },
  skeletonIcon: {
    width: 42, height: 42, borderRadius: 12,
    background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
  },
  skeletonLine: {
    height: 10, borderRadius: 6,
    background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
  },

  /* EMPTY */
  emptyState: {
    background: '#fff',
    borderRadius: 18,
    padding: '40px 24px',
    textAlign: 'center',
    boxShadow: '0 4px 18px rgba(15,20,25,0.06)',
  },
  emptyIconWrap: {
    width: 64, height: 64, borderRadius: '50%',
    background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 14px',
  },
  emptyTitle: {
    fontSize: 15, fontWeight: 700, color: '#0f1419',
    margin: '0 0 4px',
  },
  emptySub: {
    fontSize: 13, color: '#6b7280', margin: 0, lineHeight: 1.5,
  },

  /* ERROR */
  errorBanner: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    background: '#fef2f2',
    borderRadius: 12,
    padding: '12px 14px',
    marginBottom: 12,
    border: '1px solid #fecaca',
  },
  errorText: {
    fontSize: 12.5, lineHeight: 1.45,
    color: '#b91c1c', margin: 0, overflowWrap: 'anywhere',
  },

  /* DETAIL */
  detailCard: {
    position: 'relative',
    background: '#fff',
    borderRadius: 18,
    padding: '20px 18px',
    marginTop: -6,
    boxShadow: '0 6px 22px rgba(15,20,25,0.08)',
    overflow: 'hidden',
  },
  detailAccent: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 4,
  },
  detailBadge: {
    display: 'inline-block',
    fontSize: 11, fontWeight: 700,
    padding: '4px 10px', borderRadius: 20,
    letterSpacing: 0.4, marginBottom: 12,
  },
  detailTitle: {
    fontSize: 21, fontWeight: 800, color: '#0f1419',
    margin: '0 0 16px', lineHeight: 1.3, letterSpacing: -0.3,
  },
  authorRow: {
    display: 'flex', alignItems: 'center', gap: 12,
  },
  avatar: {
    width: 40, height: 40, borderRadius: '50%',
    background: 'linear-gradient(135deg, #0891b2, #2563eb)',
    color: '#fff', fontWeight: 700, fontSize: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  authorName: {
    fontSize: 13.5, fontWeight: 600, color: '#0f1419',
    margin: '0 0 2px',
  },
  authorMeta: {
    fontSize: 11.5, color: '#9ca3af', margin: 0,
  },
  divider: {
    height: 1, background: '#eef2f7',
    margin: '16px 0',
  },
  detailBody: {
    fontSize: 14.5, color: '#374151',
    lineHeight: 1.75, margin: 0,
    whiteSpace: 'pre-line',
  },
};
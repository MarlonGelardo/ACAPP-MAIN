import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { approveAccount, getAllUsers, rejectAccount } from '../../services/authService';
import { formatDisplayName } from '../../utils/displayName';

function relativeTime(value) {
  if (!value) return 'Registration time unavailable';
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return 'Registration time unavailable';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(timestamp).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function AdminAccountApprovals() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const accounts = await getAllUsers();
      setUsers(accounts.filter(user => user.requiresApproval)
        .sort((a, b) => new Date(b.registrationAtUtc || b.createdAt) - new Date(a.registrationAtUtc || a.createdAt)));
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'Could not load account approval requests.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function approve(user) {
    const accepted = await confirm({
      title: 'Approve account?',
      message: `Approve ${formatDisplayName(user)}? They will be able to sign in immediately.`,
      confirmLabel: 'Approve account',
    });
    if (!accepted) return;

    setBusyId(user.id);
    setError('');
    try {
      await approveAccount(user.id);
      setUsers(current => current.filter(account => account.id !== user.id));
      setSuccessNotice({
        title: 'Account approved',
        message: `${formatDisplayName(user)} can now sign in.`,
        action: 'approved',
      });
    } catch (requestError) {
      setError(requestError.message || 'Could not approve this account.');
    } finally {
      setBusyId(null);
    }
  }

  async function reject(user) {
    const accepted = await confirm({
      title: 'Reject registration?',
      message: `Reject ${formatDisplayName(user)}? They will not be able to sign in.`,
      confirmLabel: 'Reject registration',
    });
    if (!accepted) return;

    setBusyId(user.id);
    setError('');
    try {
      await rejectAccount(user.id);
      setUsers(current => current.filter(account => account.id !== user.id));
      setSuccessNotice({
        title: 'Registration rejected',
        message: `${formatDisplayName(user)} will not be able to sign in.`,
        action: 'rejected',
      });
    } catch (requestError) {
      setError(requestError.message || 'Could not reject this account.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <main style={styles.page}>
        <header style={styles.hero}>
          <button type="button" onClick={() => navigate(-1)} style={styles.back}>←</button>
          <p style={styles.eyebrow}>ADMIN REVIEW</p>
          <h1 style={styles.title}>Account approvals</h1>
          <p style={styles.subtitle}>Review verified student and faculty registrations before granting access.</p>
        </header>

        <section style={styles.section} aria-labelledby="pending-title">
          <div style={styles.sectionHeading}>
            <div>
              <h2 id="pending-title" style={styles.sectionTitle}>Waiting for approval</h2>
              <p style={styles.sectionSubtitle}>{users.length} pending {users.length === 1 ? 'account' : 'accounts'}</p>
            </div>
            <button type="button" style={styles.refresh} onClick={refresh} disabled={refreshing}>
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {error && <p role="alert" style={styles.error}>{error}</p>}
          {loading ? <p style={styles.empty}>Loading approval requests…</p> : null}
          {!loading && !error && users.length === 0 && (
            <div style={styles.emptyCard}>
              <span style={styles.emptyIcon}>✓</span>
              <strong>All caught up</strong>
              <p>New verified registrations waiting for review will appear here.</p>
            </div>
          )}

          <div style={styles.list}>
            {users.map(user => (
              <article key={user.id} style={styles.card}>
                <div style={styles.avatar} aria-hidden="true">
                  {`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U'}
                </div>
                <div style={styles.details}>
                  <strong style={styles.name}>{formatDisplayName(user)}</strong>
                  <span style={styles.email}>{user.email}</span>
                  <span style={styles.meta}>{user.role} · {relativeTime(user.registrationAtUtc || user.createdAt)}</span>
                </div>
                <div style={styles.actions}>
                  <button
                    type="button"
                    style={{ ...styles.reject, opacity: busyId === user.id ? 0.65 : 1 }}
                    onClick={() => reject(user)}
                    disabled={busyId !== null}
                  >
                    {busyId === user.id ? 'Saving…' : 'Reject'}
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.approve, opacity: busyId === user.id ? 0.65 : 1 }}
                    onClick={() => approve(user)}
                    disabled={busyId !== null}
                  >
                    {busyId === user.id ? 'Saving…' : 'Approve'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
        {successNotice && (
          <div style={styles.modalOverlay}>
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="account-action-success-title"
              style={styles.successModal}
            >
              <span style={{ ...styles.successIcon, ...(successNotice.action === 'rejected' ? styles.rejectedIcon : {}) }} aria-hidden="true">
                {successNotice.action === 'approved' ? '✓' : '×'}
              </span>
              <h2 id="account-action-success-title" style={styles.successTitle}>{successNotice.title}</h2>
              <p style={styles.successMessage}>{successNotice.message}</p>
              <button type="button" style={styles.successButton} onClick={() => setSuccessNotice(null)}>
                Done
              </button>
            </section>
          </div>
        )}
      </main>
    </PhoneShell>
  );
}

const styles = {
  page: { minHeight: '100%', padding: '18px 18px 28px', color: '#102a50', background: 'linear-gradient(180deg,#eaf5ff,#f4f9fd 52%,#edf6fa)', fontFamily: "'Montserrat',system-ui,sans-serif" },
  hero: { position: 'relative', overflow: 'hidden', marginBottom: 20, padding: '20px 22px 24px', borderRadius: 20, color: '#fff', background: 'linear-gradient(120deg,#0b2857,#1d5eab 68%,#398bd0)', boxShadow: '0 12px 28px rgba(10,42,94,.2)' },
  back: { width: 38, height: 38, marginBottom: 14, border: '1px solid rgba(255,255,255,.35)', borderRadius: 12, background: 'rgba(255,255,255,.12)', color: '#fff', fontSize: 23, cursor: 'pointer' },
  eyebrow: { margin: '0 0 5px', fontSize: 10, fontWeight: 800, letterSpacing: '.12em', opacity: .78 },
  title: { margin: 0, fontSize: 'clamp(25px,4vw,34px)', fontWeight: 800, letterSpacing: '-.04em' },
  subtitle: { maxWidth: 520, margin: '6px 0 0', fontSize: 13, lineHeight: 1.55, opacity: .9 },
  section: { maxWidth: 900, margin: '0 auto' },
  sectionHeading: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 12 },
  sectionTitle: { margin: 0, fontSize: 17, fontWeight: 800 },
  sectionSubtitle: { margin: '4px 0 0', color: '#73849a', fontSize: 12 },
  refresh: { padding: '9px 13px', border: '1px solid #cbdcf0', borderRadius: 10, color: '#1d4ed8', background: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' },
  list: { display: 'grid', gap: 10 },
  card: { display: 'flex', alignItems: 'center', gap: 12, padding: 14, border: '1px solid #dbe7f3', borderLeft: '4px solid #f59e0b', borderRadius: 15, background: '#fff', boxShadow: '0 2px 8px rgba(15,35,71,.05)' },
  avatar: { display: 'grid', width: 44, height: 44, flex: '0 0 44px', placeItems: 'center', borderRadius: '50%', color: '#fff', background: 'linear-gradient(135deg,#1d5eab,#3187cc)', fontSize: 13, fontWeight: 800 },
  details: { display: 'grid', flex: 1, minWidth: 0, gap: 3 },
  name: { overflow: 'hidden', color: '#102a50', fontSize: 13, textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  email: { overflow: 'hidden', color: '#53677f', fontSize: 11, textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  meta: { color: '#9a6a37', fontSize: 10, fontWeight: 700 },
  actions: { display: 'flex', flex: '0 0 auto', gap: 7 },
  reject: { padding: '10px 12px', border: '1px solid #fecaca', borderRadius: 10, color: '#b91c1c', background: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' },
  approve: { flex: '0 0 auto', padding: '10px 13px', border: 0, borderRadius: 10, color: '#fff', background: '#059669', fontSize: 11, fontWeight: 800, cursor: 'pointer' },
  modalOverlay: { position: 'fixed', inset: 0, zIndex: 1000, display: 'grid', placeItems: 'center', padding: 20, background: 'rgba(8, 25, 51, .52)', backdropFilter: 'blur(3px)' },
  successModal: { width: 'min(100%, 380px)', padding: '28px 24px 22px', border: '1px solid #dbe7f3', borderRadius: 20, background: '#fff', boxShadow: '0 24px 70px rgba(8,25,51,.28)', textAlign: 'center' },
  successIcon: { display: 'grid', width: 52, height: 52, margin: '0 auto 14px', placeItems: 'center', borderRadius: '50%', color: '#047857', background: '#dcfce7', fontSize: 28, fontWeight: 800 },
  rejectedIcon: { color: '#b91c1c', background: '#fee2e2' },
  successTitle: { margin: 0, color: '#102a50', fontSize: 20, fontWeight: 800 },
  successMessage: { margin: '9px 0 20px', color: '#64748b', fontSize: 13, lineHeight: 1.55 },
  successButton: { minWidth: 120, padding: '11px 20px', border: 0, borderRadius: 10, color: '#fff', background: '#1d4ed8', fontSize: 13, fontWeight: 800, cursor: 'pointer' },
  error: { margin: '0 0 12px', padding: '11px 13px', borderRadius: 10, color: '#b91c1c', background: '#fef2f2', fontSize: 12 },
  empty: { padding: 16, color: '#64748b', fontSize: 13 },
  emptyCard: { display: 'grid', justifyItems: 'center', gap: 8, padding: '34px 18px', border: '1px solid #dbe7f3', borderRadius: 16, color: '#102a50', background: '#fff', textAlign: 'center' },
  emptyIcon: { display: 'grid', width: 42, height: 42, placeItems: 'center', borderRadius: '50%', color: '#059669', background: '#dcfce7', fontSize: 23, fontWeight: 800 },
};

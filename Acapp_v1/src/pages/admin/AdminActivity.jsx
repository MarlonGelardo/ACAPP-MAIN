import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getUserActivity } from '../../services/authService';

const ACTION_LABELS = {
  SignedIn: 'Signed in',
  AccountRegistered: 'Account registered',
  ProfileUpdated: 'Profile updated',
  AccountCreated: 'Account created',
  AccountUpdated: 'Account updated',
  AccountReactivated: 'Account reactivated',
  AccountDeactivated: 'Account deactivated',
  AccountDeleted: 'Account deleted',
  RoleChanged: 'Role changed',
};

function getActivityTitle(activity) {
  const actor = activity.actorUsername || 'Unknown user';
  const target = activity.targetUsername || 'unknown account';
  const action = activity.action;

  if (activity.actorUserId === activity.targetUserId) {
    return `${actor} - ${ACTION_LABELS[action] || action}`;
  }

  const verbs = {
    AccountCreated: 'created an account for',
    AccountUpdated: 'updated',
    AccountReactivated: 'reactivated',
    AccountDeactivated: 'deactivated',
    AccountDeleted: 'deleted',
    RoleChanged: 'changed the role for',
  };
  return `${actor} ${verbs[action] || ACTION_LABELS[action]?.toLowerCase() || action} ${target}`;
}

function AdminActivity() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncActivity = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const events = await getUserActivity();
        if (active) {
          setActivities(events);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncActivity();
    const intervalId = window.setInterval(syncActivity, 30000);
    window.addEventListener('focus', syncActivity);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncActivity);
    };
  }, [refreshKey]);

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page} className="admin-page admin-activity-page">
        <div style={s.header} className="admin-page-header">
          <div style={s.heading}>
            <button style={s.backBtn} aria-label="Go back" onClick={() => navigate(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
            </button>
            <div>
              <p style={s.eyebrow}>ADMINISTRATOR WORKSPACE</p>
              <h1 style={s.title}>User Activity</h1>
              <p style={s.subtitle}>Successful sign-ins and account changes</p>
            </div>
          </div>
          <button
            type="button"
            style={s.refreshButton}
            onClick={() => setRefreshKey(key => key + 1)}
            aria-label="Refresh user activity"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.6 9A7 7 0 0 1 17 5l3 2M4 17l3 2a7 7 0 0 0 11.4-4" />
            </svg>
          </button>
        </div>

        <div className="admin-page-card" style={s.card}>
          <div style={s.cardHeader}>
            <div>
              <p style={s.cardTitle}>Recent events</p>
              <p style={s.cardSubtitle}>Showing the latest {activities.length.toLocaleString()} of up to 200 events</p>
            </div>
            <span style={s.count}>{activities.length}</span>
          </div>

          {error && <p role="alert" style={s.error}>{error}</p>}
          {loading && <p style={s.empty}>Loading activity...</p>}
          {!loading && !error && activities.length === 0 && (
            <p style={s.empty}>No activity has been recorded yet.</p>
          )}

          {activities.map((activity, index) => (
            <article key={activity.id} style={{ ...s.event, borderTopWidth: index === 0 ? 0 : 1 }}>
              <div style={s.eventMark} aria-hidden="true">
                <span style={s.eventMarkDot} />
              </div>
              <div style={s.eventBody}>
                <div style={s.eventTopline}>
                  <p style={s.eventTitle}>{getActivityTitle(activity)}</p>
                  <time style={s.eventTime} dateTime={activity.occurredAtUtc}>
                    {activity.occurredAtUtc ? new Date(activity.occurredAtUtc).toLocaleString() : 'Time unavailable'}
                  </time>
                </div>
                <p style={s.eventDetails}>{activity.details}</p>
                <p style={s.actor}>
                  {activity.actorRole} - {activity.actorUsername}
                  {activity.actorUserId !== activity.targetUserId && activity.targetRole
                    ? ` / ${activity.targetRole}`
                    : ''}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { minHeight: '100%', padding: '16px 16px 0', backgroundColor: '#dff2f8' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' },
  heading: { display: 'flex', alignItems: 'flex-start', gap: '8px' },
  backBtn: { display: 'flex', padding: '18px 4px 0 0', border: 'none', background: 'none', cursor: 'pointer' },
  eyebrow: { margin: '0 0 2px', color: '#2563eb', fontSize: '10px', fontWeight: '700', letterSpacing: '0.4px' },
  title: { margin: 0, color: '#0f1419', fontSize: '22px', fontWeight: '700' },
  subtitle: { margin: '2px 0 0', color: '#6b7280', fontSize: '12px' },
  refreshButton: { display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, width: '38px', height: '38px', border: '1px solid #dbeafe', borderRadius: '11px', backgroundColor: '#eff6ff', color: '#2563eb', cursor: 'pointer' },
  card: { padding: '14px', marginBottom: '12px', borderRadius: '14px', backgroundColor: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' },
  cardTitle: { margin: '0 0 2px', color: '#0f1419', fontSize: '15px', fontWeight: '700' },
  cardSubtitle: { margin: 0, color: '#6b7280', fontSize: '11px' },
  count: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: '28px', height: '28px', padding: '0 7px', borderRadius: '9px', backgroundColor: '#eff6ff', color: '#2563eb', fontSize: '12px', fontWeight: '700' },
  error: { margin: '10px 0', padding: '10px 12px', borderRadius: '10px', backgroundColor: '#fef2f2', color: '#dc2626', fontSize: '12px' },
  empty: { margin: '12px 0 4px', color: '#6b7280', fontSize: '12px' },
  event: { display: 'flex', gap: '10px', padding: '12px 0', borderTop: '1px solid #f3f4f6' },
  eventMark: { display: 'flex', justifyContent: 'center', width: '18px', flexShrink: 0 },
  eventMarkDot: { width: '8px', height: '8px', marginTop: '5px', borderRadius: '50%', backgroundColor: '#2563eb' },
  eventBody: { flex: 1, minWidth: 0 },
  eventTopline: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' },
  eventTitle: { margin: 0, color: '#0f1419', fontSize: '13px', fontWeight: '700', overflowWrap: 'anywhere' },
  eventTime: { flexShrink: 0, color: '#9ca3af', fontSize: '10px', textAlign: 'right' },
  eventDetails: { margin: '4px 0 2px', color: '#4b5563', fontSize: '12px', overflowWrap: 'anywhere' },
  actor: { margin: 0, color: '#9ca3af', fontSize: '10px' },
};

export default AdminActivity;

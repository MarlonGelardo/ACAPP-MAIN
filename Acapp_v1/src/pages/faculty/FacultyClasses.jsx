import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { createChatHubConnection } from '../../services/chatService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import {
  createSubject,
  enrollStudent,
  getAvailableStudents,
  getFacultySubjects,
  getSubjectJoinRequests,
  getSubjectStudents,
  removeStudent,
  reviewSubjectJoinRequest,
} from '../../services/subjectService';

const TABS = ['All', 'Approved', 'Pending', 'Rejected'];
const STATUS_STYLES = {
  Approved: { color: '#16a34a', bg: '#f0fdf4' },
  Pending: { color: '#b45309', bg: '#fffbeb' },
  Rejected: { color: '#dc2626', bg: '#fef2f2' },
};

const EMPTY_FORM = { code: '', name: '', section: '', schedule: '', room: '' };

export default function FacultyClasses() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [subjects, setSubjects] = useState([]);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [students, setStudents] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [rosterLoading, setRosterLoading] = useState(false);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [rosterError, setRosterError] = useState('');
  const [rosterBusy, setRosterBusy] = useState(false);
  const [reviewingStudentId, setReviewingStudentId] = useState(null);
  const rosterRequestId = useRef(0);
  const selectedSubjectRef = useRef(null);
  const selectedSubjectId = selected?.id;
  const selectedStatus = selected?.status;

  const refreshJoinRequests = useCallback(async subjectId => {
    setRequestsLoading(true);
    try {
      const requests = await getSubjectJoinRequests(subjectId);
      if (selectedSubjectRef.current?.id === subjectId)
        setJoinRequests(requests);
    } catch (error) {
      if (selectedSubjectRef.current?.id === subjectId)
        setRosterError(error.message);
    } finally {
      if (selectedSubjectRef.current?.id === subjectId)
        setRequestsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getFacultySubjects()
      .then(data => { if (active) setSubjects(data); })
      .catch(error => { if (active) setApiError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    let retryTimer;
    const connection = createChatHubConnection();
    const onJoinRequest = event => {
      if (selectedSubjectRef.current?.id === event.subjectId)
        refreshJoinRequests(event.subjectId);
    };
    const refreshSelectedRequests = () => {
      const subject = selectedSubjectRef.current;
      if (subject?.status === 'Approved')
        refreshJoinRequests(subject.id);
    };
    const start = async () => {
      try {
        await connection.start();
      } catch (error) {
        if (active) {
          setApiError(`Live enrollment updates unavailable: ${error.message}`);
          retryTimer = window.setTimeout(start, 5000);
        }
      }
    };

    connection.on('subject.enrollment.requested', onJoinRequest);
    connection.onreconnected(refreshSelectedRequests);
    start();
    return () => {
      active = false;
      window.clearTimeout(retryTimer);
      connection.off('subject.enrollment.requested', onJoinRequest);
      connection.stop();
    };
  }, [refreshJoinRequests]);

  useEffect(() => {
    if (!selectedSubjectId || selectedStatus !== 'Approved') return undefined;
    const refresh = () => refreshJoinRequests(selectedSubjectId);
    const intervalId = window.setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, [refreshJoinRequests, selectedSubjectId, selectedStatus]);

  async function openSubject(subject) {
    const requestId = ++rosterRequestId.current;
    selectedSubjectRef.current = subject;
    setSelected(subject);
    setStudents([]);
    setJoinRequests([]);
    setAvailableStudents([]);
    setRosterError('');
    if (subject.status !== 'Approved') {
      setRosterLoading(false);
      return;
    }

    setRosterLoading(true);
    setRequestsLoading(true);
    try {
      const [roster, available, requests] = await Promise.all([
        getSubjectStudents(subject.id),
        getAvailableStudents(subject.id),
        getSubjectJoinRequests(subject.id),
      ]);
      if (requestId === rosterRequestId.current) {
        setStudents(roster);
        setAvailableStudents(available);
        setJoinRequests(requests);
      }
    } catch (error) {
      if (requestId === rosterRequestId.current) setRosterError(error.message);
    } finally {
      if (requestId === rosterRequestId.current) {
        setRosterLoading(false);
        setRequestsLoading(false);
      }
    }
  }

  function closeSubject() {
    rosterRequestId.current += 1;
    selectedSubjectRef.current = null;
    setSelected(null);
    setRosterLoading(false);
    setRequestsLoading(false);
  }

  const filtered = subjects.filter(subject => {
    const matchesSearch = `${subject.code} ${subject.name} ${subject.section}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (tab === 'All' || subject.status === tab);
  });

  async function handleCreateSubject(event) {
    event.preventDefault();
    const confirmed = await confirm({
      title: 'Submit subject for approval?',
      message: `Submit "${form.name.trim()}" for admin approval?`,
      confirmLabel: 'Submit subject',
    });
    if (!confirmed) return;
    setCreating(true);
    setCreateError('');
    setFeedback('');
    try {
      const created = await createSubject(form);
      setSubjects(current => [created, ...current]);
      setForm(EMPTY_FORM);
      setShowCreate(false);
      setTab('All');
      setFeedback(`Subject submitted for admin approval. Class join code: ${created.classCode}. Share it after approval.`);
    } catch (error) {
      setCreateError(error.message);
    } finally {
      setCreating(false);
    }
  }

  async function toggleCreateForm() {
    if (showCreate) {
      const isDirty = Object.values(form).some(value => value.trim() !== '');
      if (!await confirmDiscardChanges(isDirty, confirm)) return;
      setForm(EMPTY_FORM);
      setCreateError('');
      setShowCreate(false);
      return;
    }

    setForm(EMPTY_FORM);
    setCreateError('');
    setShowCreate(true);
  }

  async function navigateToDashboard() {
    const isDirty = showCreate && Object.values(form).some(value => value.trim() !== '');
    if (await confirmDiscardChanges(isDirty, confirm)) navigate('/faculty');
  }

  async function handleEnrollStudent(event) {
    event.preventDefault();
    if (!selectedStudentId || !selected) return;
    setRosterBusy(true);
    setRosterError('');
    try {
      const student = await enrollStudent(selected.id, Number(selectedStudentId));
      setStudents(current => [...current, student].sort((a, b) => a.lastName.localeCompare(b.lastName)));
      setAvailableStudents(current => current.filter(item => item.id !== student.id));
      setSelectedStudentId('');
      updateStudentCount(1);
    } catch (error) {
      setRosterError(error.message);
    } finally {
      setRosterBusy(false);
    }
  }

  async function handleRemoveStudent(student) {
    if (!selected) return;
    const confirmed = await confirm({
      title: 'Remove student?',
      message: `Remove ${student.firstName} ${student.lastName} from ${selected.code}?`,
      confirmLabel: 'Remove',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    setRosterBusy(true);
    setRosterError('');
    try {
      await removeStudent(selected.id, student.id);
      setStudents(current => current.filter(item => item.id !== student.id));
      setAvailableStudents(current => [...current, student].sort((a, b) => a.lastName.localeCompare(b.lastName)));
      updateStudentCount(-1);
    } catch (error) {
      setRosterError(error.message);
    } finally {
      setRosterBusy(false);
    }
  }

  async function handleReviewJoinRequest(joinRequest, status) {
    if (!selected) return;
    if (status === 'Rejected') {
      const confirmed = await confirm({
        title: 'Decline join request?',
        message: `Decline ${joinRequest.firstName} ${joinRequest.lastName}'s request to join ${selected.code}?`,
        confirmLabel: 'Decline request',
        confirmVariant: 'danger',
      });
      if (!confirmed) return;
    }
    setReviewingStudentId(joinRequest.studentId);
    setRosterError('');
    try {
      await reviewSubjectJoinRequest(selected.id, joinRequest.studentId, status);
      setJoinRequests(current => current.filter(request => request.studentId !== joinRequest.studentId));
      if (status === 'Approved') {
        const student = {
          id: joinRequest.studentId,
          firstName: joinRequest.firstName,
          lastName: joinRequest.lastName,
          username: joinRequest.username,
          email: joinRequest.email,
        };
        setStudents(current => [...current, student].sort((a, b) => a.lastName.localeCompare(b.lastName)));
        updateStudentCount(1);
      }
    } catch (error) {
      setRosterError(error.message);
    } finally {
      setReviewingStudentId(null);
    }
  }

  function updateStudentCount(change) {
    setSelected(current => ({ ...current, studentCount: Math.max(0, current.studentCount + change) }));
    setSubjects(current => current.map(subject => subject.id === selected.id
      ? { ...subject, studentCount: Math.max(0, subject.studentCount + change) }
      : subject));
  }

  if (selected) {
    const statusStyle = STATUS_STYLES[selected.status] || STATUS_STYLES.Pending;
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={closeSubject} aria-label="Back to subjects">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Subject details</h1>
          </div>
          <div style={s.detailCard}>
            <div style={s.detailHeader}>
              <div>
                <p style={s.detailCode}>{selected.code} · {selected.section}</p>
                <h2 style={s.detailName}>{selected.name}</h2>
              </div>
              <span style={{ ...s.badge, color: statusStyle.color, backgroundColor: statusStyle.bg }}>{selected.status}</span>
            </div>
            <DetailRow label="Schedule" value={selected.schedule} />
            <DetailRow label="Room" value={selected.room} />
            <DetailRow label="Students" value={selected.studentCount} />
            {selected.classCode && selected.status !== 'Rejected' && (
              <div style={s.joinCodeCard}>
                <p style={s.joinCodeLabel}>Class join code</p>
                <p style={s.joinCodeValue}>{selected.classCode}</p>
                <p style={s.joinCodeHint}>
                  {selected.status === 'Approved'
                    ? 'Share this code with students. Their requests will need your approval.'
                    : 'Share this code after the subject is approved.'}
                </p>
              </div>
            )}
            {selected.reviewNote && <p style={s.reviewNote}>Admin note: {selected.reviewNote}</p>}
            {selected.status === 'Pending' && <p style={s.notice}>This subject is awaiting admin approval. Student roster tools will be available after approval.</p>}
            {selected.status === 'Rejected' && <p style={s.notice}>This proposal was not approved. Review the admin note before submitting a revised subject.</p>}
          </div>

          {selected.status === 'Approved' && (
            <div style={s.rosterCard}>
              <h2 style={s.sectionTitle}>Join requests ({joinRequests.length})</h2>
              {requestsLoading && joinRequests.length === 0 ? <p style={s.muted}>Loading join requests...</p> : null}
              {!requestsLoading && joinRequests.length === 0 && <p style={s.muted}>No pending join requests.</p>}
              {joinRequests.map(joinRequest => (
                <div key={joinRequest.studentId} style={s.studentRow}>
                  <div style={s.studentInfo}>
                    <p style={s.studentName}>{joinRequest.firstName} {joinRequest.lastName}</p>
                    <p style={s.studentMeta}>{joinRequest.username} · {joinRequest.email}</p>
                    <p style={s.requestedAt}>Requested {new Date(joinRequest.requestedAt).toLocaleDateString()}</p>
                  </div>
                  <div style={s.requestActions}>
                    <button
                      style={s.approveBtn}
                      onClick={() => handleReviewJoinRequest(joinRequest, 'Approved')}
                      disabled={reviewingStudentId === joinRequest.studentId || rosterBusy}
                    >
                      {reviewingStudentId === joinRequest.studentId ? 'Saving…' : 'Approve'}
                    </button>
                    <button
                      style={s.removeBtn}
                      onClick={() => handleReviewJoinRequest(joinRequest, 'Rejected')}
                      disabled={reviewingStudentId === joinRequest.studentId || rosterBusy}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selected.status === 'Approved' && (
            <div style={s.rosterCard}>
              <h2 style={s.sectionTitle}>Student roster</h2>
              {rosterError && <p role="alert" style={s.error}>{rosterError}</p>}
              {rosterLoading ? <p style={s.muted}>Loading student roster...</p> : (
                <>
                  <form style={s.assignForm} onSubmit={handleEnrollStudent}>
                    <select
                      style={s.select}
                      value={selectedStudentId}
                      onChange={event => setSelectedStudentId(event.target.value)}
                      aria-label="Select a student to add"
                    >
                      <option value="">Select an active student</option>
                      {availableStudents.map(student => (
                        <option key={student.id} value={student.id}>{student.firstName} {student.lastName} · {student.username}</option>
                      ))}
                    </select>
                    <button style={s.primaryBtn} type="submit" disabled={!selectedStudentId || rosterBusy}>
                      {rosterBusy ? 'Saving...' : 'Add student'}
                    </button>
                  </form>
                  {availableStudents.length === 0 && <p style={s.muted}>All active students are already assigned.</p>}
                  {students.length === 0 ? <p style={s.muted}>No students are assigned to this subject yet.</p> : (
                    <div style={s.studentList}>
                      {students.map(student => (
                        <div key={student.id} style={s.studentRow}>
                          <div style={s.studentInfo}>
                            <p style={s.studentName}>{student.firstName} {student.lastName}</p>
                            <p style={s.studentMeta}>{student.username} · {student.email}</p>
                          </div>
                          <button
                            style={s.removeBtn}
                            onClick={() => handleRemoveStudent(student)}
                            disabled={rosterBusy}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
          <div style={s.actionRow}>
            <button style={s.secondaryBtn} onClick={() => navigate('/faculty/grades')}>Grade entry</button>
            <button style={s.secondaryBtn} onClick={() => navigate('/faculty/announcements')}>Announcements</button>
          </div>
          <button style={s.backFullBtn} onClick={closeSubject}>Back to subjects</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={navigateToDashboard} aria-label="Back to dashboard">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>My Subjects</h1>
        </div>
        <p style={s.subtitle}>Manage subject proposals and your approved student rosters.</p>

        <button style={s.createBtn} onClick={toggleCreateForm}>
          {showCreate ? 'Cancel' : '+ Create subject'}
        </button>

        {showCreate && (
          <form style={s.formCard} onSubmit={handleCreateSubject}>
            <h2 style={s.sectionTitle}>Subject details</h2>
            <FormField label="Subject code" value={form.code} onChange={value => setForm(current => ({ ...current, code: value }))} placeholder="e.g. PC316" maxLength={20} />
            <FormField label="Subject name" value={form.name} onChange={value => setForm(current => ({ ...current, name: value }))} placeholder="e.g. System Analysis and Design" maxLength={120} />
            <FormField label="Section" value={form.section} onChange={value => setForm(current => ({ ...current, section: value }))} placeholder="e.g. Section 1A" maxLength={40} />
            <FormField label="Schedule" value={form.schedule} onChange={value => setForm(current => ({ ...current, schedule: value }))} placeholder="e.g. Mon / Thu · 1:00–3:00 PM" maxLength={120} />
            <FormField label="Room" value={form.room} onChange={value => setForm(current => ({ ...current, room: value }))} placeholder="e.g. Room 204" maxLength={50} />
            {createError && <p role="alert" style={s.error}>{createError}</p>}
            <p style={s.muted}>New subjects remain pending until an administrator reviews them.</p>
            <button style={s.primaryBtn} type="submit" disabled={creating}>{creating ? 'Submitting...' : 'Submit for approval'}</button>
          </form>
        )}

        {feedback && <p role="status" style={s.success}>{feedback}</p>}
        {apiError && <p role="alert" style={s.error}>{apiError}</p>}

        <div style={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={s.searchInput} placeholder="Search subjects..." value={search} onChange={event => setSearch(event.target.value)} />
        </div>

        <div style={s.tabs}>
          {TABS.map(value => (
            <button key={value} style={{ ...s.tab, ...(tab === value ? s.tabActive : {}) }} onClick={() => setTab(value)}>{value}</button>
          ))}
        </div>

        {loading ? <p style={s.muted}>Loading subjects...</p> : (
          <div style={s.list}>
            {filtered.map(subject => {
              const statusStyle = STATUS_STYLES[subject.status] || STATUS_STYLES.Pending;
              return (
                <button key={subject.id} style={s.card} onClick={() => openSubject(subject)}>
                  <div style={s.cardLeft}>
                    <div style={s.iconBox}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
                    </div>
                    <div style={s.cardInfo}>
                      <p style={s.cardCode}>{subject.code} · {subject.name}</p>
                      <p style={s.cardTime}>{subject.section} · {subject.schedule}</p>
                      <p style={s.cardRoom}>{subject.room} · {subject.studentCount} students</p>
                    </div>
                  </div>
                  <span style={{ ...s.badge, color: statusStyle.color, backgroundColor: statusStyle.bg }}>{subject.status}</span>
                </button>
              );
            })}
            {!filtered.length && <p style={s.empty}>{subjects.length ? 'No subjects match this filter.' : 'No subjects yet. Create one to submit it for admin approval.'}</p>}
          </div>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={s.detailRow}>
      <span style={s.detailLabel}>{label}</span>
      <span style={s.detailValue}>{value}</span>
    </div>
  );
}

function FormField({ label, value, onChange, placeholder, maxLength }) {
  return (
    <label style={s.field}>
      <span style={s.fieldLabel}>{label}</span>
      <input
        style={s.fieldInput}
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        required
      />
    </label>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  createBtn: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '12px', padding: '13px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginBottom: '12px' },
  formCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  field: { display: 'block', marginBottom: '10px' },
  fieldLabel: { display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' },
  fieldInput: { width: '100%', boxSizing: 'border-box', border: '1px solid #d1d5db', borderRadius: '9px', padding: '10px 12px', fontSize: '13px', color: '#111827' },
  primaryBtn: { width: '100%', border: 'none', borderRadius: '10px', padding: '12px', backgroundColor: '#2563eb', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  secondaryBtn: { flex: 1, backgroundColor: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', margin: '8px 0 12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '13px', color: '#374151', flex: 1, background: 'transparent' },
  tabs: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '14px' },
  tab: { padding: '8px 3px', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '11px', fontWeight: '600', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', borderColor: '#2563eb' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  cardLeft: { display: 'flex', gap: '12px', alignItems: 'flex-start', flex: 1, minWidth: 0 },
  iconBox: { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '8px', flexShrink: 0 },
  cardInfo: { flex: 1, minWidth: 0 },
  cardCode: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  cardTime: { fontSize: '12px', color: '#6b7280', margin: '0 0 2px' },
  cardRoom: { fontSize: '12px', color: '#6b7280', margin: 0 },
  badge: { fontSize: '10px', fontWeight: '700', padding: '4px 8px', borderRadius: '20px', flexShrink: 0 },
  empty: { textAlign: 'center', fontSize: '13px', color: '#6b7280', padding: '24px 12px' },
  muted: { fontSize: '12px', color: '#6b7280', margin: '8px 0' },
  error: { fontSize: '12px', lineHeight: '1.4', color: '#dc2626', margin: '8px 0' },
  success: { fontSize: '12px', color: '#15803d', backgroundColor: '#f0fdf4', borderRadius: '10px', padding: '10px 12px', margin: '0 0 12px' },
  detailCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', margin: '14px 0 12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' },
  detailCode: { fontSize: '12px', fontWeight: '700', color: '#2563eb', margin: '0 0 5px' },
  detailName: { fontSize: '16px', fontWeight: '700', color: '#0f1419', margin: 0 },
  detailRow: { display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '10px 0', borderTop: '1px solid #f3f4f6' },
  detailLabel: { fontSize: '13px', color: '#6b7280' },
  detailValue: { fontSize: '13px', fontWeight: '600', color: '#0f1419', textAlign: 'right' },
  joinCodeCard: { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '12px', marginTop: '10px' },
  joinCodeLabel: { fontSize: '11px', fontWeight: '600', color: '#475569', margin: 0 },
  joinCodeValue: { fontSize: '22px', fontWeight: '800', letterSpacing: '3px', color: '#1d4ed8', margin: '4px 0' },
  joinCodeHint: { fontSize: '11px', lineHeight: '1.4', color: '#475569', margin: 0 },
  reviewNote: { fontSize: '12px', color: '#92400e', backgroundColor: '#fffbeb', padding: '10px', borderRadius: '8px', margin: '10px 0 0' },
  notice: { fontSize: '12px', lineHeight: '1.45', color: '#475569', backgroundColor: '#eff6ff', padding: '10px', borderRadius: '8px', margin: '10px 0 0' },
  rosterCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  assignForm: { display: 'flex', gap: '8px', marginBottom: '12px' },
  select: { flex: 1, minWidth: 0, border: '1px solid #d1d5db', borderRadius: '9px', padding: '10px 8px', fontSize: '12px', backgroundColor: '#fff' },
  studentList: { display: 'flex', flexDirection: 'column' },
  studentRow: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 0', borderTop: '1px solid #f3f4f6' },
  studentInfo: { flex: 1, minWidth: 0 },
  studentName: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  studentMeta: { fontSize: '11px', color: '#6b7280', margin: 0, overflowWrap: 'anywhere' },
  requestedAt: { fontSize: '10px', color: '#9ca3af', margin: '3px 0 0' },
  requestActions: { display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 },
  approveBtn: { border: 'none', borderRadius: '8px', padding: '7px 9px', backgroundColor: '#16a34a', color: '#fff', fontSize: '11px', fontWeight: '600', cursor: 'pointer' },
  removeBtn: { border: '1px solid #fecaca', borderRadius: '8px', padding: '7px 9px', backgroundColor: '#fff', color: '#dc2626', fontSize: '11px', fontWeight: '600', cursor: 'pointer', flexShrink: 0 },
  actionRow: { display: 'flex', gap: '10px', marginBottom: '10px' },
  backFullBtn: { width: '100%', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', padding: '13px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};

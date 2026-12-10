import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import DepartmentPicker from '../../components/DepartmentPicker';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { createChatHubConnection } from '../../services/chatService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { formatDisplayName } from '../../utils/displayName';
import {
  createClass,
  enrollStudent,
  getAvailableStudents,
  getFacultyJoinRequests,
  getFacultySubjects,
  getSubjectJoinRequests,
  getSubjectStudents,
  removeStudent,
  reviewSubjectJoinRequest,
  updateClass,
} from '../../services/subjectService';

const TABS = ['All', 'Approved', 'Pending', 'Rejected'];
const EMPTY_FORM = { code: '', name: '', section: '', yearLevel: '', department: '', isMinor: false, schedule: '', room: '' };
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function isClassFormDirty(form) {
  return Object.entries(form).some(([key, value]) => key === 'isMinor' ? value : String(value).trim() !== '');
}

function initialsOf(name) {
  return (name || '?').split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

function parseSchedule(schedule = '') {
  const times = {};
  schedule.split('/').forEach(entry => {
    const separator = entry.indexOf(':');
    if (separator < 0) return;
    const dayValue = entry.slice(0, separator).trim();
    const day = WEEKDAYS.find(value => value.toLowerCase() === dayValue.toLowerCase());
    const time = entry.slice(separator + 1).trim();
    if (day && time) times[day] = time;
  });
  return { days: WEEKDAYS.filter(day => times[day]), times };
}

function formatSchedule(days, times) {
  return days.map(day => `${day}: ${(times[day] || '').trim()}`).join(' / ');
}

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
  const [selectedDays, setSelectedDays] = useState([]);
  const [scheduleTimes, setScheduleTimes] = useState({});
  const [creating, setCreating] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');
  const [editOriginal, setEditOriginal] = useState(null);
  const [createError, setCreateError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [students, setStudents] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [facultyJoinRequests, setFacultyJoinRequests] = useState([]);
  const [facultyJoinRequestsError, setFacultyJoinRequestsError] = useState('');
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

  const refreshFacultyJoinRequests = useCallback(async () => {
    try {
      setFacultyJoinRequests(await getFacultyJoinRequests());
      setFacultyJoinRequestsError('');
    } catch (error) {
      setFacultyJoinRequestsError(error.message);
    }
  }, []);

  const [copied, setCopied] = useState(false);
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusClass = (status) => {
    if (status === 'Approved') return 'is-approved';
    if (status === 'Rejected') return 'is-rejected';
    return 'is-pending';
  };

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
    refreshFacultyJoinRequests();
    const intervalId = window.setInterval(refreshFacultyJoinRequests, 15000);
    window.addEventListener('focus', refreshFacultyJoinRequests);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshFacultyJoinRequests);
    };
  }, [refreshFacultyJoinRequests]);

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
    setCopied(false);
    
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
        setStudents([...roster].sort((left, right) =>
          `${left.lastName || ''} ${left.firstName || ''}`.localeCompare(`${right.lastName || ''} ${right.firstName || ''}`, undefined, { sensitivity: 'base' })
        ));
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
    setCopied(false);
  }

  const filtered = subjects.filter(subject => {
    const matchesSearch = `${subject.code} ${subject.name} ${subject.section}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (tab === 'All' || subject.status === tab);
  });

  async function handleCreateClass(event) {
    event.preventDefault();
    if (!form.department.trim() || form.department === 'Other') {
      setCreateError('Choose a department or enter its name.');
      return;
    }
    if (selectedDays.length === 0) {
      setCreateError('Select at least one class day.');
      return;
    }
    if (selectedDays.some(day => !scheduleTimes[day]?.trim())) {
      setCreateError('Enter a class time for every selected day.');
      return;
    }
    const confirmed = await confirm({
      title: 'Submit class for approval?',
      message: `Submit "${form.name.trim()}" for admin approval?`,
      confirmLabel: 'Submit class',
    });
    if (!confirmed) return;
    setCreating(true);
    setCreateError('');
    setFeedback('');
    try {
      const schedule = selectedDays.map(day => `${day}: ${scheduleTimes[day].trim()}`).join(' / ');
      const created = await createClass({ ...form, schedule, yearLevel: Number(form.yearLevel) });
      setSubjects(current => [created, ...current]);
      setForm(EMPTY_FORM);
      setSelectedDays([]);
      setScheduleTimes({});
      setShowCreate(false);
      setTab('All');
      setFeedback(`Class submitted for admin approval. Class join code: ${created.classCode}. Share it after approval.`);
    } catch (error) {
      setCreateError(error.message);
    } finally {
      setCreating(false);
    }
  }

  function startEditClass() {
    if (!selected) return;
    const { days, times } = parseSchedule(selected.schedule);
    const currentForm = {
      code: selected.code || '',
      name: selected.name || '',
      section: selected.section || '',
      yearLevel: String(selected.yearLevel || ''),
      department: selected.department || '',
      isMinor: Boolean(selected.isMinor),
      room: selected.room || '',
    };
    setForm(currentForm);
    setEditOriginal({ ...currentForm, schedule: formatSchedule(days, times) });
    setSelectedDays(days);
    setScheduleTimes(times);
    setEditError('');
    setFeedback('');
    setShowEditForm(true);
  }

  function isEditDirty() {
    if (!editOriginal) return false;
    const fieldsChanged = Object.entries(form).some(([key, value]) => key === 'isMinor'
      ? value !== editOriginal[key]
      : String(value).trim() !== String(editOriginal[key] ?? '').trim());
    return fieldsChanged || formatSchedule(selectedDays, scheduleTimes) !== editOriginal.schedule.trim();
  }

  async function cancelEditClass() {
    if (!await confirmDiscardChanges(isEditDirty(), confirm)) return;
    setShowEditForm(false);
    setEditError('');
    setEditOriginal(null);
  }

  async function handleUpdateClass(event) {
    event.preventDefault();
    if (!selected) return;
    if (!form.department.trim() || form.department === 'Other') {
      setEditError('Choose a department or enter its name.');
      return;
    }
    if (selectedDays.length === 0) {
      setEditError('Select at least one class day.');
      return;
    }
    if (selectedDays.some(day => !scheduleTimes[day]?.trim())) {
      setEditError('Enter a class time for every selected day.');
      return;
    }

    const approvedClass = selected.status === 'Approved';
    const confirmed = await confirm({
      title: approvedClass ? 'Update approved class?' : 'Submit class changes?',
      message: approvedClass
        ? 'These changes will appear immediately for enrolled students. Schedule conflicts with other approved classes will be blocked.'
        : selected.status === 'Rejected'
          ? 'Your revised class details will be sent to an administrator for approval.'
          : 'Your class details will remain pending administrator approval.',
      confirmLabel: approvedClass ? 'Save changes' : 'Submit changes',
    });
    if (!confirmed) return;

    setSavingEdit(true);
    setEditError('');
    setFeedback('');
    try {
      const updated = await updateClass(selected.id, {
        ...form,
        schedule: formatSchedule(selectedDays, scheduleTimes),
        yearLevel: Number(form.yearLevel),
      });
      const current = { ...updated, studentCount: updated.studentCount ?? selected.studentCount };
      setSelected(current);
      selectedSubjectRef.current = current;
      setSubjects(items => items.map(item => item.id === current.id ? current : item));
      if (selected.status === 'Rejected') setTab('All');
      setShowEditForm(false);
      setEditOriginal(null);
      setFeedback(current.status === 'Pending'
        ? 'Class details updated and submitted for admin approval.'
        : 'Class details updated successfully.');
    } catch (error) {
      setEditError(error.message);
    } finally {
      setSavingEdit(false);
    }
  }

  async function toggleCreateForm() {
    if (showCreate) {
      const isDirty = isClassFormDirty(form);
      if (!await confirmDiscardChanges(isDirty, confirm)) return;
      setForm(EMPTY_FORM);
      setSelectedDays([]);
      setScheduleTimes({});
      setCreateError('');
      setShowCreate(false);
      return;
    }

    setForm(EMPTY_FORM);
    setSelectedDays([]);
    setScheduleTimes({});
    setCreateError('');
    setShowCreate(true);
  }

  async function navigateToDashboard() {
    const isDirty = showCreate && isClassFormDirty(form);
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
      setFacultyJoinRequests(current => current.filter(request =>
        !(request.subjectId === selected.id && request.studentId === joinRequest.studentId)
      ));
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

  // ==========================================
  // DETAIL VIEW
  // ==========================================
  const renderDetailView = () => (
    <div className="fac-class-page">
      <div className="fac-class-topbar">
        <button className="fac-class-icon-btn" onClick={showEditForm ? cancelEditClass : closeSubject} aria-label={showEditForm ? 'Cancel editing class' : 'Back to classes'} disabled={savingEdit}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        </button>
        <h1 className="fac-class-header-title">{showEditForm ? 'Edit Class' : 'Class Details'}</h1>
      </div>

      {showEditForm ? (
        <form className="fac-class-form-card" onSubmit={handleUpdateClass}>
          <h2 className="fac-class-form-title">Update Class Details</h2>
          <div className="fac-class-form-grid">
            <FormField label="Course Code" value={form.code} onChange={value => setForm(current => ({ ...current, code: value }))} placeholder="e.g. PC316" maxLength={20} />
            <FormField label="Course Name" value={form.name} onChange={value => setForm(current => ({ ...current, name: value }))} placeholder="e.g. System Analysis and Design" maxLength={120} />
            <FormField label="Section" value={form.section} onChange={value => setForm(current => ({ ...current, section: value }))} placeholder="e.g. Section 1A" maxLength={40} />
            <label className="fac-class-field">
              <span>Year level</span>
              <select className="fac-class-input" value={form.yearLevel} onChange={event => setForm(current => ({ ...current, yearLevel: event.target.value }))} required>
                <option value="" disabled>Select year level</option>
                {[1, 2, 3, 4].map(year => <option key={year} value={year}>{year}{year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th'} year</option>)}
              </select>
            </label>
            <DepartmentPicker className="fac-class-field" value={form.department} onChange={value => setForm(current => ({ ...current, department: value }))} />
            <label className="fac-class-muted"><input type="checkbox" checked={form.isMinor} onChange={event => setForm(current => ({ ...current, isMinor: event.target.checked }))} /> Minor subject (irregular students from other departments may enroll)</label>
            <label className="fac-class-field">
              <span>Schedule</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {WEEKDAYS.map(day => <label key={day} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><input type="checkbox" checked={selectedDays.includes(day)} onChange={event => setSelectedDays(current => event.target.checked ? [...current, day] : current.filter(value => value !== day))} />{day.slice(0, 3)}</label>)}
              </div>
              {selectedDays.map(day => <label key={day} style={{ display: 'grid', gridTemplateColumns: '70px 1fr', alignItems: 'center', gap: 8 }}><span>{day}</span><input className="fac-class-input" value={scheduleTimes[day] || ''} onChange={event => setScheduleTimes(current => ({ ...current, [day]: event.target.value }))} placeholder="e.g. 1:00–3:00 PM" maxLength={40} required /></label>)}
            </label>
            <FormField label="Room" value={form.room} onChange={value => setForm(current => ({ ...current, room: value }))} placeholder="e.g. Room 204" maxLength={50} />
          </div>
          {editError && <div className="fac-class-alert is-error">{editError}</div>}
          <p className="fac-class-muted text-center">
            {selected.status === 'Approved'
              ? 'Changes apply to this approved class immediately. Schedule conflicts are rejected.'
              : 'The updated class details will be reviewed by an administrator.'}
          </p>
          <div className="fac-class-form-actions">
            <button className="fac-class-btn-primary full-width" type="submit" disabled={savingEdit}>{savingEdit ? 'Saving...' : 'Save Class Changes'}</button>
            <button className="fac-class-btn-secondary" type="button" onClick={cancelEditClass} disabled={savingEdit}>Cancel</button>
          </div>
        </form>
      ) : (
      <>
      <div className="fac-class-detail-card">
        
        {/* Moved the text directly into the colored padding */}
        <div className={`fac-class-detail-header ${getStatusClass(selected.status)}`}>
          <div>
            <div className="fac-class-detail-code-row">
              <span className="fac-class-detail-code">{selected.code}</span>
              <span className="fac-class-detail-section">SEC {selected.section}</span>
            </div>
            <h2 className="fac-class-detail-name">{selected.name}</h2>
          </div>
          <span className={`fac-class-badge ${getStatusClass(selected.status)}`}>{selected.status}</span>
        </div>
        
        <div className="fac-class-meta-grid">
          <div className="fac-class-meta-item">
            <div className="fac-class-meta-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <span className="fac-class-meta-label">Schedule</span>
            <span className="fac-class-meta-value">{selected.schedule}</span>
          </div>
          <div className="fac-class-meta-item">
            <div className="fac-class-meta-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            </div>
            <span className="fac-class-meta-label">Room</span>
            <span className="fac-class-meta-value">{selected.room}</span>
          </div>
          <div className="fac-class-meta-item">
            <div className="fac-class-meta-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <span className="fac-class-meta-label">Students</span>
            <span className="fac-class-meta-value">{selected.studentCount}</span>
          </div>
        </div>

        {selected.classCode && selected.status !== 'Rejected' && (
          <div className="fac-class-join-pass">
            <div className="fac-class-join-pass-left">
              <p className="fac-class-join-label">Class Join Code</p>
              <p className="fac-class-join-value">{selected.classCode}</p>
            </div>
            <div className="fac-class-join-pass-divider"></div>
            <button className="fac-class-copy-btn" onClick={() => copyToClipboard(selected.classCode)}>
              {copied ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              )}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <p className="fac-class-join-hint">
              {selected.status === 'Approved'
                ? 'Share this code with students. Their requests will require your approval.'
                : 'Share this code after the class is approved.'}
            </p>
          </div>
        )}

        {selected.reviewNote && (
          <div className="fac-class-alert is-warning">
            <svg className="fac-class-alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <div><strong>Admin Note:</strong> {selected.reviewNote}</div>
          </div>
        )}
        
        {selected.status === 'Pending' && (
          <div className="fac-class-alert is-info">
            <svg className="fac-class-alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            <div>This class is awaiting admin approval. Student roster tools will be available after approval.</div>
          </div>
        )}
        
        {selected.status === 'Rejected' && (
          <div className="fac-class-alert is-error">
            <svg className="fac-class-alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <div>This class request was not approved. Review the admin note before submitting a revised class.</div>
          </div>
        )}
        {selected.status !== 'Archived' && (
          <button className="fac-class-btn-secondary" type="button" onClick={startEditClass}>Edit class details</button>
        )}
      </div>
      {feedback && <div className="fac-class-alert is-success">{feedback}</div>}

      {selected.status === 'Approved' && (
        <>
          <div className="fac-class-roster-card">
            <div className="fac-class-section-header">
              <h2 className="fac-class-section-title">
                Join Requests
                {joinRequests.length > 0 && <span className="fac-class-count-pill is-alert">{joinRequests.length}</span>}
              </h2>
            </div>
            
            {requestsLoading && joinRequests.length === 0 ? <p className="fac-class-muted">Loading join requests...</p> : null}
            {!requestsLoading && joinRequests.length === 0 && (
              <div className="fac-class-empty-mini">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <p>No pending join requests.</p>
              </div>
            )}
            
            {joinRequests.map(joinRequest => (
              <div key={joinRequest.studentId} className="fac-class-list-row is-request">
                <div className="fac-class-avatar is-pending">
                  {joinRequest.firstName[0]}{joinRequest.lastName[0]}
                </div>
                <div className="fac-class-row-info">
                  <p className="fac-class-row-name">{formatDisplayName(joinRequest)}</p>
                  <p className="fac-class-row-meta">{joinRequest.username}</p>
                  <p className="fac-class-row-submeta">Requested {new Date(joinRequest.requestedAt).toLocaleDateString()}</p>
                </div>
                <div className="fac-class-row-actions">
                  <button
                    className="fac-class-btn-action is-approve"
                    onClick={() => handleReviewJoinRequest(joinRequest, 'Approved')}
                    disabled={reviewingStudentId === joinRequest.studentId || rosterBusy}
                  >
                    {reviewingStudentId === joinRequest.studentId ? '...' : (
                      <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Approve</>
                    )}
                  </button>
                  <button
                    className="fac-class-btn-action is-decline"
                    onClick={() => handleReviewJoinRequest(joinRequest, 'Rejected')}
                    disabled={reviewingStudentId === joinRequest.studentId || rosterBusy}
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="fac-class-roster-card">
            <div className="fac-class-section-header">
              <h2 className="fac-class-section-title">
                Student Roster
                <span className="fac-class-count-pill">{students.length}</span>
              </h2>
            </div>
            {rosterError && <div className="fac-class-alert is-error">{rosterError}</div>}
            
            {rosterLoading ? <p className="fac-class-muted">Loading student roster...</p> : (
              <>
                <form className="fac-class-enroll-form" onSubmit={handleEnrollStudent}>
                  <div className="fac-class-select-wrapper">
                    <select
                      className="fac-class-select"
                      value={selectedStudentId}
                      onChange={event => setSelectedStudentId(event.target.value)}
                      aria-label="Select a student to add"
                    >
                      <option value="">Select an active student to enroll...</option>
                      {availableStudents.map(student => (
                        <option key={student.id} value={student.id}>{formatDisplayName(student)} ({student.username})</option>
                      ))}
                    </select>
                    <svg className="fac-class-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                  </div>
                  <button className="fac-class-btn-primary" type="submit" disabled={!selectedStudentId || rosterBusy}>
                    {rosterBusy ? 'Adding...' : 'Enroll'}
                  </button>
                </form>
                {availableStudents.length === 0 && <p className="fac-class-muted text-center">All active students are already assigned.</p>}
                
                {students.length === 0 ? (
                  <div className="fac-class-empty-mini">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    <p>No students are enrolled in this class yet.</p>
                  </div>
                ) : (
                  <div className="fac-class-student-list">
                    {students.map(student => (
                      <div key={student.id} className="fac-class-list-row">
                        <div className="fac-class-avatar">
                          {student.firstName[0]}{student.lastName[0]}
                        </div>
                        <div className="fac-class-row-info">
                          <p className="fac-class-row-name">{formatDisplayName(student)}</p>
                          <p className="fac-class-row-meta">{student.username}</p>
                        </div>
                        <button
                          className="fac-class-btn-action is-remove"
                          onClick={() => handleRemoveStudent(student)}
                          disabled={rosterBusy}
                          title="Remove student"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      <div className="fac-class-footer-actions">
        <button className="fac-class-btn-secondary" onClick={() => navigate('/faculty/grades')}>Grade Entry</button>
        <button className="fac-class-btn-secondary" onClick={() => navigate('/faculty/announcements')}>Announcements</button>
      </div>
      {selected.status === 'Approved' && (
        <div className="fac-class-assessment-actions">
          <button
            className="fac-class-btn-primary"
            onClick={() => navigate('/faculty/assignments', { state: { createForSubjectId: selected.id } })}
          >
            Create assignment or activity
          </button>
          <button
            className="fac-class-btn-secondary"
            onClick={() => navigate('/faculty/exams', { state: { createForSubjectId: selected.id } })}
          >
            Create exam
          </button>
        </div>
      )}
      <button className="fac-class-btn-ghost" onClick={closeSubject}>Back to classes</button>
      <div style={{ height: '24px' }} />
      </>
      )}
    </div>
  );

  // ==========================================
  // MAIN LIST VIEW
  // ==========================================
  const renderMainView = () => (
    <div className="fac-class-page">
      <div className="fac-class-topbar">
        <button className="fac-class-icon-btn" onClick={navigateToDashboard} aria-label="Back to dashboard">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        </button>
        <h1 className="fac-class-header-title">My Classes</h1>
      </div>
      <p className="fac-class-subtitle">Create classes, manage approval requests, and view student rosters.</p>

      <button className={`fac-class-create-btn ${showCreate ? 'is-cancel' : ''}`} onClick={toggleCreateForm}>
        {showCreate ? (
          'Cancel Creation'
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create New Class
          </>
        )}
      </button>

      {showCreate && (
        <form className="fac-class-form-card" onSubmit={handleCreateClass}>
          <h2 className="fac-class-form-title">Class Details</h2>
          <div className="fac-class-form-grid">
            <FormField label="Course Code" value={form.code} onChange={v => setForm(p => ({ ...p, code: v }))} placeholder="e.g. PC316" maxLength={20} />
            <FormField label="Course Name" value={form.name} onChange={v => setForm(p => ({ ...p, name: v }))} placeholder="e.g. System Analysis and Design" maxLength={120} />
            <FormField label="Section" value={form.section} onChange={v => setForm(p => ({ ...p, section: v }))} placeholder="e.g. Section 1A" maxLength={40} />
            <label className="fac-class-field"><span>Year level</span><select className="fac-class-input" value={form.yearLevel} onChange={event => setForm(p => ({ ...p, yearLevel: event.target.value }))} required><option value="" disabled>Select year level</option>{[1, 2, 3, 4].map(year => <option key={year} value={year}>{year}{year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th'} year</option>)}</select></label>
            <DepartmentPicker className="fac-class-field" value={form.department} onChange={v => setForm(p => ({ ...p, department: v }))} />
            <label className="fac-class-muted"><input type="checkbox" checked={form.isMinor} onChange={e => setForm(p => ({ ...p, isMinor: e.target.checked }))} /> Minor subject (irregular students from other departments may enroll)</label>
            <label className="fac-class-field">
              <span>Schedule</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {WEEKDAYS.map(day => <label key={day} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><input type="checkbox" checked={selectedDays.includes(day)} onChange={event => setSelectedDays(current => event.target.checked ? [...current, day] : current.filter(value => value !== day))} />{day.slice(0, 3)}</label>)}
              </div>
              {selectedDays.map(day => <label key={day} style={{ display: 'grid', gridTemplateColumns: '70px 1fr', alignItems: 'center', gap: 8 }}><span>{day}</span><input className="fac-class-input" value={scheduleTimes[day] || ''} onChange={event => setScheduleTimes(current => ({ ...current, [day]: event.target.value }))} placeholder="e.g. 1:00–3:00 PM" maxLength={40} required /></label>)}
            </label>
            <FormField label="Room" value={form.room} onChange={v => setForm(p => ({ ...p, room: v }))} placeholder="e.g. Room 204" maxLength={50} />
          </div>
          
          {createError && <div className="fac-class-alert is-error">{createError}</div>}
          <p className="fac-class-muted text-center">New classes remain pending until an administrator reviews the schedule and room.</p>
          <button className="fac-class-btn-primary full-width" type="submit" disabled={creating}>
            {creating ? 'Submitting...' : 'Submit Class for Approval'}
          </button>
        </form>
      )}

      {feedback && <div className="fac-class-alert is-success">{feedback}</div>}
      {apiError && <div className="fac-class-alert is-error">{apiError}</div>}
      {facultyJoinRequestsError && <div className="fac-class-alert is-error">Could not load student join requests: {facultyJoinRequestsError}</div>}

      {!loading && facultyJoinRequests.length > 0 && (
        <div className="fac-class-roster-card">
          <div className="fac-class-section-header">
            <h2 className="fac-class-section-title">
              Pending Student Requests
              <span className="fac-class-count-pill is-alert">{facultyJoinRequests.length}</span>
            </h2>
          </div>
          {facultyJoinRequests.map(request => (
            <button
              key={`${request.subjectId}-${request.studentId}`}
              type="button"
              className="fac-class-card"
              onClick={() => {
                const subject = subjects.find(item => item.id === request.subjectId);
                if (subject) openSubject(subject);
              }}
            >
              <div className="fac-class-card-left">
                <div className="fac-class-icon-box is-pending" aria-hidden="true">{initialsOf(request.firstName + ' ' + request.lastName)}</div>
                <div className="fac-class-card-info">
                  <p className="fac-class-card-code">{request.subjectCode} · {request.subjectName}</p>
                  <p className="fac-class-card-name">{formatDisplayName(request)}</p>
                  <div className="fac-class-card-meta">Requested {new Date(request.requestedAt).toLocaleString()} · Open class to review</div>
                </div>
              </div>
              <span className="fac-class-badge is-pending">Pending</span>
            </button>
          ))}
        </div>
      )}

      {!showCreate && !selected && <>
      <div className="fac-class-search">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input 
          className="fac-class-search-input" 
          placeholder="Search classes, course codes, or sections..."
          value={search} 
          onChange={e => setSearch(e.target.value)} 
        />
        {search && <button className="fac-class-search-clear" onClick={() => setSearch('')}>×</button>}
      </div>

      <div className="fac-class-tabs">
        {TABS.map(value => (
          <button 
            key={value} 
            className={`fac-class-tab ${tab === value ? 'is-active' : ''}`} 
            onClick={() => setTab(value)}
          >
            {value}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="fac-class-skeleton-list">
          {[1, 2, 3].map(i => <div key={i} className="fac-class-skeleton-item"></div>)}
        </div>
      ) : (
        <div className="fac-class-list">
          {filtered.map(subject => (
            <button key={subject.id} className="fac-class-card" onClick={() => openSubject(subject)}>
              <div className="fac-class-card-left">
                <div className={`fac-class-icon-box ${getStatusClass(subject.status)}`}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
                  </svg>
                </div>
                <div className="fac-class-card-info">
                  <p className="fac-class-card-code">{subject.code} · {subject.section}</p>
                  <p className="fac-class-card-name">{subject.name}</p>
                  <div className="fac-class-card-meta">
                    <span>{subject.schedule}</span>
                    <span className="fac-class-dot"></span>
                    <span>{subject.studentCount} students</span>
                  </div>
                </div>
              </div>
              <span className={`fac-class-badge ${getStatusClass(subject.status)}`}>{subject.status}</span>
            </button>
          ))}
          {!filtered.length && (
            <div className="fac-class-empty-card">
              <div className="fac-class-empty-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <defs>
                    <linearGradient id="emptyGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#e0e7ff" />
                      <stop offset="100%" stopColor="#bfdbfe" />
                    </linearGradient>
                    <linearGradient id="emptyGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#2563eb" />
                    </linearGradient>
                  </defs>
                  <rect x="3" y="4" width="18" height="16" rx="4" fill="url(#emptyGrad1)"/>
                  <path d="M7 9h10M7 13h6" stroke="url(#emptyGrad2)" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="fac-class-empty-title">
                {subjects.length ? 'No matching classes' : 'No classes yet'}
              </p>
              <p className="fac-class-empty-desc">
                {subjects.length ? 'Try adjusting your search or filters.' : 'Create a class to submit it for admin approval.'}
              </p>
            </div>
          )}
        </div>
      )}
      </>}
      <div style={{ height: '24px' }} />
    </div>
  );

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

        /* ===============================
           Base Variables & Layout
           =============================== */
        .fac-class-page {
          --cls-bg: #f8fafc;
          --cls-surface: #ffffff;
          --cls-text-main: #0f172a;
          --cls-text-muted: #64748b;
          --cls-border: #e2e8f0;
          --cls-primary: #3b82f6;
          --cls-primary-hover: #2563eb;
          --cls-danger: #ef4444;
          --cls-danger-bg: #fef2f2;
          --cls-success: #10b981;
          --cls-success-bg: #ecfdf5;
          --cls-warning: #f59e0b;
          --cls-warning-bg: #fffbeb;
          --cls-radius: 16px;
          --cls-radius-sm: 10px;
          --cls-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
          --cls-shadow-md: 0 4px 12px rgba(15, 23, 42, 0.06);
          --cls-shadow-hover: 0 12px 24px -8px rgba(15, 23, 42, 0.12);
          --cls-transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

          background-color: var(--cls-bg);
          min-height: 100vh;
          padding: 16px 16px 0;
          font-family: 'Montserrat', sans-serif;
          animation: clsFadeIn 0.4s ease-out both;
        }

        /* ===============================
           Typography Helpers
           =============================== */
        .fac-class-header-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 34px;
          letter-spacing: 1px;
          line-height: 1;
          flex: 1;
          margin: 0;
          color: var(--cls-text-main);
        }
        
        .fac-class-form-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 20px;
          color: var(--cls-text-main);
        }

        /* ===============================
           Top Bar & Navigation
           =============================== */
        .fac-class-topbar {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        .fac-class-icon-btn {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border: 1px solid var(--cls-border);
          border-radius: 50%;
          background: var(--cls-surface);
          color: var(--cls-text-main);
          cursor: pointer;
          box-shadow: var(--cls-shadow-sm);
          transition: var(--cls-transition);
        }
        .fac-class-icon-btn:hover {
          background: #f1f5f9;
          transform: translateX(-2px);
        }
        .fac-class-icon-btn:active {
          transform: scale(0.95);
        }
        .fac-class-subtitle {
          margin: 0 0 20px;
          color: var(--cls-text-muted);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
        }

        /* ===============================
           Buttons & Inputs
           =============================== */
        .fac-class-create-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: var(--cls-radius-sm);
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: #ffffff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3), inset 0 2px 0 rgba(255,255,255,0.2);
          transition: var(--cls-transition);
          margin-bottom: 16px;
        }
        .fac-class-create-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4), inset 0 2px 0 rgba(255,255,255,0.2);
        }
        .fac-class-create-btn:active {
          transform: translateY(1px) scale(0.98);
        }
        .fac-class-create-btn.is-cancel {
          background: #f1f5f9;
          color: #475569;
          box-shadow: none;
          border: 1px solid var(--cls-border);
        }
        .fac-class-create-btn.is-cancel:hover {
          background: #e2e8f0;
        }

        .fac-class-btn-primary {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: var(--cls-radius-sm);
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: #ffffff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
          transition: var(--cls-transition);
        }
        .fac-class-btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          transform: translateY(-1px);
        }
        .fac-class-btn-primary:active:not(:disabled) {
          transform: translateY(1px) scale(0.98);
        }
        .fac-class-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .fac-class-btn-primary.full-width {
          width: 100%;
          margin-top: 12px;
        }

        .fac-class-btn-secondary {
          flex: 1;
          padding: 14px;
          border: 1px solid var(--cls-border);
          border-radius: var(--cls-radius-sm);
          background: var(--cls-surface);
          color: var(--cls-primary);
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: var(--cls-transition);
        }
        .fac-class-btn-secondary:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
        }

        .fac-class-btn-ghost {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: var(--cls-radius-sm);
          background: transparent;
          color: var(--cls-text-muted);
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: var(--cls-transition);
          margin-top: 8px;
        }
        .fac-class-btn-ghost:hover {
          background: #f1f5f9;
          color: var(--cls-text-main);
        }

        /* ===============================
           Forms
           =============================== */
        .fac-class-form-card {
          background: var(--cls-surface);
          border-radius: var(--cls-radius);
          padding: 24px;
          box-shadow: var(--cls-shadow-md);
          border: 1px solid var(--cls-border);
          margin-bottom: 20px;
          animation: clsSlideUp 0.3s ease-out both;
        }
        .fac-class-form-grid {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .fac-class-field {
          display: block;
        }
        .fac-class-field > span {
          display: block;
          margin-bottom: 6px;
          color: #475569;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .fac-class-input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px 16px;
          border: 1px solid var(--cls-border);
          border-radius: var(--cls-radius-sm);
          background: #f8fafc;
          color: var(--cls-text-main);
          font-family: inherit;
          font-size: 14px;
          transition: var(--cls-transition);
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
        }
        .fac-class-input:focus {
          outline: none;
          background: #ffffff;
          border-color: var(--cls-primary);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
        }

        /* ===============================
           Search & Tabs
           =============================== */
        .fac-class-search {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          padding: 14px 18px;
          border: 1px solid var(--cls-border);
          border-radius: var(--cls-radius-sm);
          background: var(--cls-surface);
          box-shadow: var(--cls-shadow-sm);
          transition: var(--cls-transition);
        }
        .fac-class-search:focus-within {
          border-color: var(--cls-primary);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
        }
        .fac-class-search svg {
          color: #94a3b8;
        }
        .fac-class-search-input {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: var(--cls-text-main);
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
        }
        .fac-class-search-clear {
          display: grid;
          place-items: center;
          width: 24px;
          height: 24px;
          border: none;
          border-radius: 50%;
          background: #f1f5f9;
          color: #64748b;
          font-size: 16px;
          cursor: pointer;
          transition: var(--cls-transition);
        }

        .fac-class-tabs {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          margin-bottom: 20px;
        }
        .fac-class-tab {
          padding: 10px 4px;
          border-radius: 20px;
          border: 1px solid var(--cls-border);
          background: var(--cls-surface);
          color: var(--cls-text-muted);
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
          transition: var(--cls-transition);
        }
        .fac-class-tab:hover {
          background: #f8fafc;
          color: var(--cls-text-main);
        }
        .fac-class-tab.is-active {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #ffffff;
          border-color: transparent;
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.2);
        }

        /* ===============================
           Subject Cards (List)
           =============================== */
        .fac-class-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .fac-class-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          padding: 16px;
          border: 1px solid var(--cls-border);
          border-radius: var(--cls-radius);
          background: linear-gradient(145deg, #ffffff 0%, #fcfdfe 100%);
          text-align: left;
          cursor: pointer;
          box-shadow: var(--cls-shadow-md);
          transition: var(--cls-transition);
          position: relative;
          overflow: hidden;
        }
        .fac-class-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(to bottom, #60a5fa, #2563eb);
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .fac-class-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--cls-shadow-hover);
          border-color: #cbd5e1;
        }
        .fac-class-card:hover::before {
          opacity: 1;
        }
        .fac-class-card:active {
          transform: translateY(-1px) scale(0.99);
        }
        .fac-class-card-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1;
          min-width: 0;
        }
        .fac-class-icon-box {
          display: grid;
          place-items: center;
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          border-radius: 14px;
          background: #f1f5f9;
          color: #475569;
          box-shadow: inset 0 1px 2px rgba(255,255,255,0.8);
        }
        .fac-class-icon-box.is-approved {
          background: #ecfdf5;
          color: var(--cls-success);
        }
        .fac-class-icon-box.is-pending {
          background: #fffbeb;
          color: var(--cls-warning);
        }
        .fac-class-icon-box.is-rejected {
          background: #fef2f2;
          color: var(--cls-danger);
        }
        .fac-class-card-info {
          flex: 1;
          min-width: 0;
        }
        .fac-class-card-code {
          margin: 0 0 4px;
          color: var(--cls-primary);
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .fac-class-card-name {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 20px;
          letter-spacing: 0.5px;
          line-height: 1;
          margin: 0 0 6px;
          color: var(--cls-text-main);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .fac-class-card-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--cls-text-muted);
          font-size: 12px;
          font-weight: 500;
        }
        .fac-class-dot {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #cbd5e1;
        }

        /* ===============================
           Badges
           =============================== */
        .fac-class-badge {
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          flex-shrink: 0;
        }
        .fac-class-badge.is-approved {
          background: #ecfdf5;
          color: var(--cls-success);
        }
        .fac-class-badge.is-pending {
          background: #fffbeb;
          color: var(--cls-warning);
        }
        .fac-class-badge.is-rejected {
          background: #fef2f2;
          color: var(--cls-danger);
        }

        /* ===============================
           IMPROVED DETAIL VIEW
           =============================== */
        .fac-class-detail-card {
          background: var(--cls-surface);
          border-radius: var(--cls-radius);
          box-shadow: var(--cls-shadow-md);
          border: 1px solid var(--cls-border);
          margin-bottom: 20px;
          position: relative;
          overflow: hidden;
        }

        /* Header is now the colored section itself */
        .fac-class-detail-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding: 24px;
          border-bottom: 1px solid var(--cls-border);
        }
        
        .fac-class-detail-header.is-approved { background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); }
        .fac-class-detail-header.is-pending { background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); }
        .fac-class-detail-header.is-rejected { background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); }
        .fac-class-detail-header { background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%); } /* fallback */

        /* Override badge styles for the colored header */
        .fac-class-detail-header .fac-class-badge {
          background: #ffffff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .fac-class-detail-code-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }
        .fac-class-detail-code {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 20px;
          letter-spacing: 1px;
          color: var(--cls-primary);
          background: var(--cls-surface);
          padding: 2px 12px;
          border-radius: 6px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        .fac-class-detail-section {
          color: #475569;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .fac-class-detail-name {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 36px;
          letter-spacing: 1px;
          line-height: 1;
          margin: 0;
          color: #0f172a;
        }

        /* Meta Grid */
        .fac-class-meta-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          padding: 24px;
        }
        .fac-class-meta-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 16px 8px;
          background: #f8fafc;
          border: 1px solid var(--cls-border);
          border-radius: var(--cls-radius-sm);
          transition: var(--cls-transition);
        }
        .fac-class-meta-item:hover {
          background: #ffffff;
          border-color: #cbd5e1;
          box-shadow: var(--cls-shadow-sm);
        }
        .fac-class-meta-icon {
          display: grid;
          place-items: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #eff6ff;
          color: var(--cls-primary);
          margin-bottom: 8px;
        }
        .fac-class-meta-label {
          color: var(--cls-text-muted);
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }
        .fac-class-meta-value {
          color: var(--cls-text-main);
          font-size: 12px;
          font-weight: 700;
          line-height: 1.3;
        }

        /* Digital Pass Join Code */
        .fac-class-join-pass {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          margin: 0 24px 24px;
          padding: 16px;
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
          border: 2px dashed #93c5fd;
          border-radius: var(--cls-radius-sm);
          position: relative;
          overflow: hidden;
        }
        .fac-class-join-pass::before, .fac-class-join-pass::after {
          content: '';
          position: absolute;
          top: 50%;
          width: 16px;
          height: 16px;
          background: var(--cls-surface);
          border-radius: 50%;
          transform: translateY(-50%);
          box-shadow: inset 0 0 4px rgba(0,0,0,0.1);
        }
        .fac-class-join-pass::before { left: -9px; border-right: 1px dashed #93c5fd; }
        .fac-class-join-pass::after { right: -9px; border-left: 1px dashed #93c5fd; }

        .fac-class-join-pass-left {
          flex: 1;
          min-width: 150px;
        }
        .fac-class-join-label {
          margin: 0 0 4px;
          color: #1e40af;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .fac-class-join-value {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          margin: 0;
          color: #1e3a8a;
          font-size: 36px;
          letter-spacing: 2px;
          line-height: 1;
        }
        
        .fac-class-join-pass-divider {
          width: 2px;
          height: 40px;
          background: repeating-linear-gradient(to bottom, #93c5fd 0, #93c5fd 4px, transparent 4px, transparent 8px);
          margin: 0 16px;
        }

        .fac-class-copy-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 10px 16px;
          border: none;
          border-radius: 8px;
          background: #ffffff;
          color: #2563eb;
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15);
          transition: var(--cls-transition);
        }
        .fac-class-copy-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
        }
        .fac-class-copy-btn:active {
          transform: scale(0.95);
        }
        .fac-class-join-hint {
          width: 100%;
          margin: 12px 0 0;
          color: #3b82f6;
          font-size: 11px;
          font-weight: 500;
          line-height: 1.4;
          padding-top: 12px;
          border-top: 1px dashed #93c5fd;
        }

        /* Alerts */
        .fac-class-alert {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 14px 16px;
          border-radius: var(--cls-radius-sm);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
          margin: 0 24px 20px;
          animation: clsSlideUp 0.3s ease-out both;
        }
        .fac-class-alert-icon {
          flex-shrink: 0;
          margin-top: 2px;
        }
        .fac-class-alert.is-error {
          background: #fef2f2;
          color: #991b1b;
          border: 1px solid #fecaca;
          border-left: 4px solid #ef4444;
        }
        .fac-class-alert.is-success {
          background: #ecfdf5;
          color: #065f46;
          border: 1px solid #a7f3d0;
          border-left: 4px solid #10b981;
        }
        .fac-class-alert.is-info {
          background: #eff6ff;
          color: #1e40af;
          border: 1px solid #bfdbfe;
          border-left: 4px solid #3b82f6;
        }
        .fac-class-alert.is-warning {
          background: #fffbeb;
          color: #92400e;
          border: 1px solid #fde68a;
          border-left: 4px solid #f59e0b;
        }

        /* ===============================
           Roster & Requests
           =============================== */
        .fac-class-roster-card {
          background: var(--cls-surface);
          border-radius: var(--cls-radius);
          padding: 20px;
          box-shadow: var(--cls-shadow-sm);
          border: 1px solid var(--cls-border);
          margin-bottom: 20px;
        }
        
        .fac-class-section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .fac-class-section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 24px;
          letter-spacing: 1px;
          color: var(--cls-text-main);
        }
        .fac-class-count-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 22px;
          height: 22px;
          padding: 0 6px;
          border-radius: 8px;
          background: #f1f5f9;
          color: #475569;
          font-family: 'Montserrat', sans-serif;
          font-size: 11px;
          font-weight: 700;
        }
        .fac-class-count-pill.is-alert {
          background: #fef2f2;
          color: #ef4444;
          animation: clsPulse 2s infinite;
        }

        .fac-class-enroll-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 16px;
          background: #f8fafc;
          padding: 12px;
          border-radius: var(--cls-radius-sm);
          border: 1px solid var(--cls-border);
        }
        .fac-class-select-wrapper {
          position: relative;
        }
        .fac-class-select {
          width: 100%;
          appearance: none;
          padding: 12px 16px;
          border: 1px solid var(--cls-border);
          border-radius: 8px;
          background: #ffffff;
          color: var(--cls-text-main);
          font-family: inherit;
          font-size: 13px;
          transition: var(--cls-transition);
          box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }
        .fac-class-select:focus {
          outline: none;
          border-color: var(--cls-primary);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
        }
        .fac-class-select-arrow {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
          pointer-events: none;
        }

        .fac-class-student-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .fac-class-list-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border: 1px solid transparent;
          border-radius: var(--cls-radius-sm);
          background: transparent;
          transition: var(--cls-transition);
        }
        .fac-class-list-row:hover {
          background: #f8fafc;
          border-color: var(--cls-border);
        }
        .fac-class-list-row.is-request {
          background: #fffbeb;
          border-color: #fde68a;
          margin-bottom: 8px;
        }
        .fac-class-list-row.is-request:hover {
          background: #fef3c7;
        }
        
        .fac-class-avatar {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          border-radius: 50%;
          background: linear-gradient(135deg, #e0e7ff 0%, #bfdbfe 100%);
          color: #1e40af;
          font-size: 13px;
          font-weight: 800;
          box-shadow: inset 0 2px 4px rgba(255,255,255,0.5);
        }
        .fac-class-avatar.is-pending {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          color: #b45309;
        }
        
        .fac-class-row-info {
          flex: 1;
          min-width: 0;
        }
        .fac-class-row-name {
          margin: 0 0 2px;
          color: var(--cls-text-main);
          font-size: 14px;
          font-weight: 700;
        }
        .fac-class-row-meta {
          margin: 0;
          color: var(--cls-text-muted);
          font-size: 12px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .fac-class-row-submeta {
          margin: 4px 0 0;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .fac-class-row-actions {
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex-shrink: 0;
        }
        .fac-class-btn-action {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 8px 12px;
          border-radius: 8px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: var(--cls-transition);
          text-align: center;
        }
        .fac-class-btn-action.is-approve {
          border: none;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: #ffffff;
          box-shadow: 0 2px 6px rgba(16, 185, 129, 0.3);
        }
        .fac-class-btn-action.is-approve:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(16, 185, 129, 0.4);
        }
        .fac-class-btn-action.is-decline {
          border: 1px solid #fecaca;
          background: #ffffff;
          color: var(--cls-danger);
        }
        .fac-class-btn-action.is-decline:hover {
          background: #fef2f2;
        }
        .fac-class-btn-action.is-remove {
          border: none;
          background: transparent;
          color: #94a3b8;
          padding: 8px;
        }
        .fac-class-btn-action.is-remove:hover {
          color: var(--cls-danger);
          background: #fef2f2;
        }
        .fac-class-btn-action:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none !important;
          box-shadow: none !important;
        }

        .fac-class-footer-actions {
          display: flex;
          gap: 12px;
          margin-bottom: 12px;
        }

        .fac-class-assessment-actions {
          display: flex;
          gap: 12px;
          margin-bottom: 12px;
        }
        .fac-class-assessment-actions > button {
          flex: 1;
          width: auto;
          min-width: 0;
        }

        /* ===============================
           Empty States & Alerts
           =============================== */
        .fac-class-empty-mini {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 24px;
          text-align: center;
          color: var(--cls-text-muted);
          font-size: 13px;
          background: #f8fafc;
          border-radius: var(--cls-radius-sm);
          border: 1px dashed #cbd5e1;
        }
        
        .fac-class-empty-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 2px dashed #cbd5e1;
          border-radius: var(--cls-radius);
          text-align: center;
          margin-top: 12px;
        }
        .fac-class-empty-icon {
          display: grid;
          place-items: center;
          margin-bottom: 16px;
          filter: drop-shadow(0 8px 16px rgba(59, 130, 246, 0.15));
        }
        .fac-class-empty-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 8px;
          color: var(--cls-text-main);
        }
        .fac-class-empty-desc {
          margin: 0;
          color: var(--cls-text-muted);
          font-size: 14px;
          line-height: 1.5;
          max-width: 280px;
        }

        .fac-class-muted {
          font-size: 13px;
          color: var(--cls-text-muted);
          text-align: center;
          margin: 12px 0;
        }
        .fac-class-muted.text-center {
          text-align: center;
        }

        /* ===============================
           Loading Skeleton
           =============================== */
        .fac-class-skeleton-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .fac-class-skeleton-item {
          height: 96px;
          border-radius: var(--cls-radius);
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: clsShimmer 1.5s infinite;
          box-shadow: var(--cls-shadow-sm);
        }

        /* ===============================
           Animations & Responsive
           =============================== */
        @keyframes clsSlideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes clsFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes clsShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @keyframes clsPulse {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }

        @media (min-width: 640px) {
          .fac-class-enroll-form {
            flex-direction: row;
            align-items: center;
          }
          .fac-class-enroll-form .fac-class-btn-primary {
            width: auto;
            white-space: nowrap;
          }
          .fac-class-meta-grid {
            gap: 16px;
          }
        }
      `}</style>

      {selected ? renderDetailView() : renderMainView()}
    </PhoneShell>
  );
}

function FormField({ label, value, onChange, placeholder, maxLength }) {
  return (
    <label className="fac-class-field">
      <span>{label}</span>
      <input
        className="fac-class-input"
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        required
      />
    </label>
  );
}

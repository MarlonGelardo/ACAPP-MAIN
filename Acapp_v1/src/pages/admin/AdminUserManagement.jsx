import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers, updateUserRole } from '../../services/authService';

const ROLES  = ['Student', 'Faculty', 'Admin'];
const DEPTS  = ['Computer Science', 'Information Technology', 'Academic Administration', 'Department of Engineering'];
const ROLE_LABELS = { Student: 'University Student', Faculty: 'Faculty Instructor', Admin: 'System Admin' };

// Student sub-roles (leadership additions — base role stays Student)
const STUDENT_SUBROLES = [
  { key: 'none',      label: 'University Student (Standard)',    desc: 'No leadership role. Regular student access only.' },
  { key: 'class',     label: 'Class President',                   desc: 'Manage class tasks, announcements, and rosters for their section.' },
  { key: 'org',       label: 'Organization President',            desc: 'Manage org events, member applications, and org announcements.' },
  { key: 'dual',      label: 'Class President + Org President',   desc: 'Dual leadership. Full class and org management access.' },
];

const ROLE_CAPABILITIES = {
  Faculty: [
    { title: 'Assign classes',  desc: (name) => `Add ${name} to class rosters and teaching schedules` },
    { title: 'Gradebook',       desc: ()     => 'Manage scores, attendance, and assessment records' },
    { title: 'Lesson plans',    desc: ()     => 'Create, publish, and track curriculum materials' },
  ],
  Admin: [
    { title: 'User management', desc: ()     => 'Full access to create, edit, and deactivate accounts' },
    { title: 'System settings', desc: ()     => 'Configure security policies and app-wide parameters' },
    { title: 'Reports & logs',  desc: ()     => 'View audit trails and export system reports' },
  ],
  Student: [
    { title: 'Learning access', desc: ()     => 'View grades, deadlines, schedules, and class materials' },
    { title: 'Submissions',     desc: ()     => 'Submit coursework and track assignment history' },
    { title: 'Organizations',   desc: ()     => 'Apply for and participate in student organizations' },
  ],
};

const roleColor = { Student: '#2563eb', Faculty: '#16a34a', Admin: '#7c3aed' };
const roleBg    = { Student: '#eff6ff', Faculty: '#f0fdf4', Admin: '#f5f3ff' };

function mkInitials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

/* ── modal overlay — stays inside the phone shell ── */
function Modal({ children, onClose }) {
  return (
    <div style={m.overlay} onClick={onClose}>
      <div style={m.sheet} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
const m = {
  overlay: {
    position: 'absolute', inset: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 50,
    display: 'flex',
    alignItems: 'flex-end',
  },
  sheet: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: '20px 20px 0 0',
    padding: '20px 20px 32px',
    maxHeight: '82%',
    overflowY: 'auto',
    boxSizing: 'border-box',
  },
};

export default function AdminUserManagement() {
  const navigate = useNavigate();

  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [apiError, setApiError] = useState('');
  const [search,   setSearch]   = useState('');
  const [selected, setSelected] = useState(null);

  /* which modal is open: null | 'add' | 'edit' | 'modify' | 'deactivate' | 'success' */
  const [modal,  setModal]  = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  /* ── Add User form state ── */
  const [addForm, setAddForm] = useState({ fullName: '', email: '', dept: '', role: 'Faculty Instructor', password: '' });

  /* ── Edit User form state (pre-filled from selected) ── */
  const [editForm, setEditForm] = useState({});

  /* ── Modify Role state ── */
  const [newRole, setNewRole]           = useState('');
  const [studentSubRole, setStudentSubRole] = useState('none');
  const [showRoleConfirm, setShowRoleConfirm] = useState(false);
  const [prevRole, setPrevRole]         = useState('');
  const [modifyLoading, setModifyLoading] = useState(false);
  const [modifyError,   setModifyError]   = useState('');

  // Load users from API on mount
  useEffect(() => {
    getAllUsers()
      .then(data => {
        const mapped = data.map(u => ({
          dbId:     u.id,
          initials: mkInitials(`${u.firstName} ${u.lastName}`),
          name:     `${u.firstName} ${u.lastName}`,
          email:    u.email,
          role:     u.role,
          subRole:  u.subRole || 'none',
          id:       u.username,
          dept:     'Academic',
          active:   u.isActive,
        }));
        setUsers(mapped);
        if (mapped.length > 0) setSelected(mapped[0]);
      })
      .catch(err => setApiError(err.message))
      .finally(() => setLoading(false));
  }, []);

  /* helpers */
  function openEdit(u) {
    setEditForm({ name: u.name, email: u.email, id: u.id, role: u.role, dept: u.dept, status: u.active ? 'Active' : 'Inactive' });
    setModal('edit');
  }
  function openModify(u) {
    setNewRole(u.role);
    setPrevRole(u.role);
    setStudentSubRole(u.subRole || 'none');
    setShowRoleConfirm(false);
    setModal('modify');
  }
  function showSuccess(msg) {
    setSuccessMsg(msg);
    setModal('success');
  }

  /* ── Add User submit ── */
  function handleAdd() {
    if (!addForm.fullName.trim() || !addForm.email.trim()) return;
    const roleMapped = addForm.role === 'Faculty Instructor' ? 'Faculty' : addForm.role === 'System Admin' ? 'Admin' : 'Student';
    const nu = {
      initials: mkInitials(addForm.fullName),
      name:     addForm.fullName,
      email:    addForm.email,
      role:     roleMapped,
      id:       '2026-' + String(Math.floor(1000 + Math.random() * 9000)),
      dept:     addForm.dept || 'General',
      active:   true,
    };
    setUsers(prev => [...prev, nu]);
    setSelected(nu);
    setAddForm({ fullName: '', email: '', dept: '', role: 'Faculty Instructor', password: '' });
    showSuccess(`${nu.name} has been registered successfully.`);
  }

  /* ── Edit User submit ── */
  function handleEditSave() {
    setUsers(prev => prev.map(u =>
      u.name === selected.name
        ? { ...u, name: editForm.name, email: editForm.email, role: editForm.role, dept: editForm.dept, active: editForm.status === 'Active', initials: mkInitials(editForm.name) }
        : u
    ));
    const updated = { ...selected, name: editForm.name, email: editForm.email, role: editForm.role, dept: editForm.dept, active: editForm.status === 'Active', initials: mkInitials(editForm.name) };
    setSelected(updated);
    showSuccess(`Changes for ${editForm.name} have been saved.`);
  }

  /* ── Modify Role submit ── */
  async function handleModify() {
    const finalRole    = newRole;
    const finalSubRole = newRole === 'Student' ? studentSubRole : 'none';
    setModifyLoading(true);
    setModifyError('');
    try {
      await updateUserRole(selected.dbId, finalRole, finalSubRole);
      // Update local state to reflect DB change
      setUsers(prev => prev.map(u =>
        u.dbId === selected.dbId ? { ...u, role: finalRole, subRole: finalSubRole } : u
      ));
      setSelected(prev => ({ ...prev, role: finalRole, subRole: finalSubRole }));
      // Persist subRole to localStorage if it's the logged-in student
      const myEmail = localStorage.getItem('email');
      if (selected.email === myEmail && finalRole === 'Student') {
        localStorage.setItem('subRole', finalSubRole);
      }
      setShowRoleConfirm(true);
    } catch (err) {
      setModifyError(err.message);
    } finally {
      setModifyLoading(false);
    }
  }

  /* ── Deactivate submit ── */
  function handleDeactivate() {
    setUsers(prev => prev.map(u => u.name === selected.name ? { ...u, active: false } : u));
    setSelected(prev => ({ ...prev, active: false }));
    showSuccess(`${selected.name}'s account has been deactivated.`);
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>

        {/* ── Header ── */}
        <div style={s.topBar}>
          <div style={s.topLeft}>
            <button style={s.backBtn} onClick={() => navigate(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div>
              <p style={s.appLabel}>ACADEMIC CENTRALIZED APP</p>
              <h1 style={s.title}>User Management</h1>
              <p style={s.subtitle}>Manage Accounts &amp; Details</p>
            </div>
          </div>
          <div style={s.shieldIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
        </div>

        {/* ── Search + Add ── */}
        <div style={s.searchRow}>
          <div style={s.searchBox}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input style={s.searchInput} placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button style={s.addBtn} onClick={() => setModal('add')}>+ Add User</button>
        </div>

        {/* ── Directory ── */}
        <div style={s.card}>
          <p style={s.cardTitle}>User Directory</p>
          {loading && <p style={s.empty}>Loading users...</p>}
          {apiError !== '' && <p style={{ ...s.empty, color: '#dc2626' }}>{apiError}</p>}
          {!loading && filtered.map((u, i) => (
            <button
              key={i}
              style={{ ...s.userRow, backgroundColor: selected?.name === u.name ? '#eff6ff' : '#fff', borderTopWidth: i === 0 ? 0 : 1, opacity: u.active ? 1 : 0.5 }}
              onClick={() => setSelected(u)}
            >
              <div style={s.avatar}><span style={s.avatarText}>{u.initials}</span></div>
              <div style={s.userInfo}>
                <p style={s.userName}>{u.name}</p>
                <p style={s.userEmail}>{u.email}</p>
              </div>
              <span style={{ ...s.roleBadge, color: roleColor[u.role] ?? '#6b7280', backgroundColor: roleBg[u.role] ?? '#f3f4f6' }}>{u.role}</span>
              <div style={{ ...s.dot, backgroundColor: u.active ? '#22c55e' : '#d1d5db' }} />
            </button>
          ))}
          {filtered.length === 0 && <p style={s.empty}>No users found.</p>}
        </div>

        {/* ── Selected User Detail ── */}
        {selected && (
          <div style={s.card}>
            <p style={s.cardTitle}>Selected User</p>
            <div style={s.selectedRow}>
              <div style={s.avatarLg}><span style={s.avatarLgText}>{selected.initials}</span></div>
              <div>
                <p style={s.selectedName}>{selected.name}</p>
                <p style={s.selectedId}>{selected.role} ID: #{selected.id}</p>
              </div>
            </div>
            <p style={s.detailLabel}>EMAIL ADDRESS</p>
            <p style={s.detailValue}>{selected.email}</p>
            <p style={s.detailLabel}>DEPARTMENT</p>
            <p style={s.detailValue}>{selected.dept}</p>
            <p style={s.detailLabel}>STATUS</p>
            <p style={{ ...s.detailValue, color: selected.active ? '#16a34a' : '#dc2626', fontWeight: '700' }}>{selected.active ? 'Active' : 'Inactive'}</p>

            <div style={s.actionRow}>
              <button style={s.editBtn}    onClick={() => openEdit(selected)}>Edit User</button>
              <button style={s.modifyBtn}  onClick={() => openModify(selected)}>Modify Role</button>
            </div>
            {selected.active && (
              <button style={s.deactivateBtn} onClick={() => setModal('deactivate')}>Deactivate Account</button>
            )}
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>

      {/* ══════════════════════════════
          MODAL: Add New User
      ══════════════════════════════ */}
      {modal === 'add' && (
        <Modal onClose={() => setModal(null)}>
          <div style={sh.headerRow}>
            <button style={sh.closeBtn} onClick={() => setModal(null)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div>
              <p style={sh.appLabel}>ACADEMIC CENTRALIZED APP</p>
              <h2 style={sh.title}>Add New User</h2>
              <p style={sh.subtitle}>Create System Accounts &amp; Profiles</p>
            </div>
            <div style={sh.shieldIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
          </div>

          <div style={sh.card}>
            <p style={sh.cardTitle}>New Account Details</p>

            {[
              { label: 'FULL NAME',      key: 'fullName',  placeholder: 'e.g. Marcus Vance',           type: 'text' },
              { label: 'EMAIL ADDRESS', key: 'email',     placeholder: 'e.g. m.vance@academic.edu',   type: 'email' },
              { label: 'DEPARTMENT LINK', key: 'dept',    placeholder: 'e.g. Department of Engineering', type: 'text' },
            ].map(f => (
              <div key={f.key} style={sh.field}>
                <p style={sh.fieldLabel}>{f.label}</p>
                <input
                  type={f.type}
                  style={sh.input}
                  placeholder={f.placeholder}
                  value={addForm[f.key]}
                  onChange={e => setAddForm(p => ({ ...p, [f.key]: e.target.value }))}
                />
              </div>
            ))}

            <div style={sh.field}>
              <p style={sh.fieldLabel}>ASSIGNED PROFILE ROLE</p>
              <select style={sh.select} value={addForm.role} onChange={e => setAddForm(p => ({ ...p, role: e.target.value }))}>
                <option>University Student</option>
                <option>Faculty Instructor</option>
                <option>System Admin</option>
              </select>
            </div>

            <div style={sh.field}>
              <p style={sh.fieldLabel}>TEMPORARY ACCESS PASSWORD</p>
              <input type="password" style={sh.input} placeholder="••••••••••" value={addForm.password} onChange={e => setAddForm(p => ({ ...p, password: e.target.value }))} />
            </div>

            <button style={sh.primaryBtn} onClick={handleAdd}>+ Register New Account</button>
          </div>

          <div style={sh.policyCard}>
            <p style={sh.policyTitle}>System Policy</p>
            <p style={sh.policyText}>Newly registered users will receive a temporary secure access link valid for 24 hours. Profile parameters can be subsequently edited in the main directory stream.</p>
          </div>
        </Modal>
      )}

      {/* ══════════════════════════════
          MODAL: Edit User
      ══════════════════════════════ */}
      {modal === 'edit' && (
        <Modal onClose={() => setModal(null)}>
          <div style={sh.headerRow}>
            <button style={sh.closeBtn} onClick={() => setModal(null)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div>
              <h2 style={{ ...sh.title, fontSize: '20px' }}>Edit user</h2>
              <p style={sh.subtitle}>User management · {selected?.role} account</p>
            </div>
          </div>

          <div style={sh.card}>
            {[
              { label: 'Full name',          key: 'name',  type: 'text',  placeholder: 'e.g. Marlon Gelardo'        },
              { label: 'Institutional email', key: 'email', type: 'email', placeholder: 'e.g. marlon@academic.edu'   },
              { label: 'Student ID',          key: 'id',    type: 'text',  placeholder: 'e.g. 2026-0892'            },
            ].map(f => (
              <div key={f.key} style={sh.field}>
                <p style={sh.fieldLabelDark}>{f.label}</p>
                <input type={f.type} style={sh.input} placeholder={f.placeholder} value={editForm[f.key] ?? ''} onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))} />
              </div>
            ))}

            <div style={sh.field}>
              <p style={sh.fieldLabelDark}>Role</p>
              <select style={sh.select} value={editForm.role ?? 'Student'} onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>

            <div style={sh.field}>
              <p style={sh.fieldLabelDark}>Department</p>
              <select style={sh.select} value={editForm.dept ?? ''} onChange={e => setEditForm(p => ({ ...p, dept: e.target.value }))}>
                {DEPTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>

            <div style={sh.field}>
              <p style={sh.fieldLabelDark}>Account status</p>
              <select style={sh.select} value={editForm.status ?? 'Active'} onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            <div style={sh.twoBtn}>
              <button style={sh.primaryBtn} onClick={handleEditSave}>Save user changes</button>
              <button style={sh.outlineBtn} onClick={() => setModal(null)}>Cancel</button>
            </div>

            <button style={sh.deactivateLink} onClick={() => { setModal(null); setTimeout(() => setModal('deactivate'), 100); }}>
              Deactivate this account ›
            </button>
            <p style={sh.deactivateHint}>Confirmation required before deactivation.</p>
          </div>
        </Modal>
      )}

      {/* ══════════════════════════════
          MODAL: Modify Role
      ══════════════════════════════ */}
      {modal === 'modify' && (
        <Modal onClose={() => { setModal(null); setShowRoleConfirm(false); }}>

          {/* ── Confirmation screen (after Apply) ── */}
          {showRoleConfirm ? (
            <>
              <div style={sh.headerRow}>
                <button style={sh.closeBtn} onClick={() => { setModal(null); setShowRoleConfirm(false); }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
                </button>
                <div>
                  <p style={sh.appLabel}>ACADEMIC CENTRALIZED APP</p>
                  <h2 style={sh.title}>Role change confirmation</h2>
                  <p style={sh.subtitle}>Admin-confirmed access update</p>
                </div>
                <div style={sh.shieldIcon}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
              </div>

              {/* Summary card */}
              <div style={sh.card}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' }}>Role change confirmed</p>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{selected?.name} · ID #{selected?.id}</p>
                  </div>
                </div>

                <p style={sh.fieldLabel}>PREVIOUS ROLE</p>
                <p style={{ fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' }}>{prevRole}</p>

                <p style={sh.fieldLabel}>NEW ROLE</p>
                <p style={{ fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' }}>
                  {newRole === 'Student'
                    ? STUDENT_SUBROLES.find(r => r.key === studentSubRole)?.label || 'University Student'
                    : ROLE_LABELS[newRole]}
                </p>

                {newRole !== 'Student' && (
                  <>
                    <p style={sh.fieldLabel}>{newRole === 'Faculty' ? 'TEACHING CAPABILITIES' : 'ADMIN CAPABILITIES'}</p>
                    <p style={{ fontSize: '12px', color: '#374151', margin: 0 }}>
                      {(ROLE_CAPABILITIES[newRole] || []).map(c => c.title).join(' · ')}
                    </p>
                  </>
                )}
              </div>

              {/* Capabilities detail */}
              <div style={sh.card}>
                <p style={sh.cardTitle}>{newRole === 'Faculty' ? 'Teaching capabilities' : newRole === 'Admin' ? 'Admin capabilities' : 'Leadership access'}</p>
                {newRole === 'Student'
                  ? (() => {
                      const sr = studentSubRole;
                      const items = [];
                      if (sr === 'class' || sr === 'dual') items.push({ title: 'Class management', desc: 'Manage class tasks, rosters, and announcements for Section 1A.' });
                      if (sr === 'org'   || sr === 'dual') items.push({ title: 'Organization management', desc: 'Manage org events, member applications, and org announcements.' });
                      if (sr === 'none') items.push({ title: 'Standard student access', desc: 'No leadership role applied. Regular academic access only.' });
                      return items.map((item, i) => (
                        <div key={i} style={{ ...sh.capRow, borderTopWidth: i === 0 ? 0 : 1 }}>
                          <p style={sh.capTitle}>{item.title}</p>
                          <p style={sh.capDesc}>{item.desc}</p>
                        </div>
                      ));
                    })()
                  : (ROLE_CAPABILITIES[newRole] || []).map((item, i) => (
                      <div key={i} style={{ ...sh.capRow, borderTopWidth: i === 0 ? 0 : 1 }}>
                        <p style={sh.capTitle}>{item.title}</p>
                        <p style={sh.capDesc}>{item.desc(selected?.name)}</p>
                      </div>
                    ))
                }
              </div>

              <button style={sh.primaryBtn} onClick={() => { setModal(null); setShowRoleConfirm(false); }}>Done</button>
            </>

          ) : (

          /* ── Role picker screen ── */
          <>
            <div style={sh.headerRow}>
              <button style={sh.closeBtn} onClick={() => setModal(null)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
              </button>
              <div>
                <p style={sh.appLabel}>ACADEMIC CENTRALIZED APP</p>
                <h2 style={sh.title}>Modify User Role</h2>
                <p style={sh.subtitle}>Authorization Access Level Management</p>
              </div>
              <div style={sh.shieldIcon}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
            </div>

            {/* User summary */}
            <div style={{ ...sh.card, display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={sh.modifyAvatar}><span style={sh.modifyAvatarText}>{selected?.initials}</span></div>
              <div>
                <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' }}>{selected?.name}</p>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 2px' }}>Student ID: #{selected?.id}</p>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Current role: {selected?.role}</p>
              </div>
            </div>

            {/* System role picker */}
            <div style={sh.card}>
              <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 14px' }}>Select system role</p>
              {ROLES.map(r => {
                const isChosen = r === newRole;
                return (
                  <button key={r} style={sh.radioRow} onClick={() => setNewRole(r)}>
                    <div style={{ ...sh.radioOuter, borderColor: isChosen ? '#2563eb' : '#d1d5db' }}>
                      {isChosen && <div style={sh.radioInner} />}
                    </div>
                    <span style={{ fontSize: '14px', color: '#0f1419', fontWeight: isChosen ? '700' : '400' }}>
                      {ROLE_LABELS[r]}{r === selected?.role ? ' (Current)' : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Student sub-role picker — only shown when Student is selected */}
            {newRole === 'Student' && (
              <div style={sh.card}>
                <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 4px' }}>Student leadership role</p>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 14px' }}>Base role stays Student. Select any leadership addition.</p>
                {STUDENT_SUBROLES.map(sr => {
                  const isCurrent = sr.key === (selected?.subRole || 'none');
                  const isChosen  = sr.key === studentSubRole;
                  return (
                    <button key={sr.key} style={{ ...sh.radioRow, alignItems: 'flex-start' }} onClick={() => setStudentSubRole(sr.key)}>
                      <div style={{ ...sh.radioOuter, borderColor: isChosen ? '#2563eb' : '#d1d5db', marginTop: '2px' }}>
                        {isChosen && <div style={sh.radioInner} />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '13px', fontWeight: isChosen ? '700' : '500', color: '#0f1419', margin: '0 0 2px' }}>
                          {sr.label}{isCurrent ? ' (Current)' : isChosen && !isCurrent ? ' (Pending)' : ''}
                        </p>
                        <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{sr.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <button style={{ ...sh.primaryBtn, marginTop: '4px', opacity: modifyLoading ? 0.7 : 1 }} onClick={handleModify} disabled={modifyLoading}>
              {modifyLoading ? 'Applying...' : 'Apply Role Modification'}
            </button>
            {modifyError !== '' && <p style={{ fontSize: '12px', color: '#dc2626', marginTop: '8px', textAlign: 'center' }}>{modifyError}</p>}

            {/* Access rights note */}
            <div style={{ ...sh.policyCard, marginTop: '10px' }}>
              <p style={sh.policyTitle}>Pending Access Rights</p>
              <p style={sh.policyText}>
                {newRole === 'Faculty'
                  ? `Applying this change grants ${selected?.name} access to teach assigned classes, manage class grades, and view schedules.`
                  : newRole === 'Admin'
                  ? `Applying this change grants ${selected?.name} full administrative access to system accounts, settings, and reports.`
                  : studentSubRole === 'none'
                  ? `${selected?.name} will have standard student access with no leadership role.`
                  : studentSubRole === 'class'
                  ? `${selected?.name} will gain Class President access for Section 1A management.`
                  : studentSubRole === 'org'
                  ? `${selected?.name} will gain Organization President access for org management.`
                  : `${selected?.name} will hold dual leadership as Class President and Organization President.`
                }
              </p>
            </div>
          </>
          )}
        </Modal>
      )}

      {/* ══════════════════════════════
          MODAL: Deactivate Confirm
      ══════════════════════════════ */}
      {modal === 'deactivate' && (
        <Modal onClose={() => setModal(null)}>
          <div style={{ padding: '8px 0 0', textAlign: 'center' }}>
            <p style={{ fontSize: '40px', margin: '0 0 12px' }}>⚠️</p>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' }}>Deactivate Account?</h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 24px', lineHeight: '1.5' }}>
              This will deactivate <strong>{selected?.name}</strong>'s account. They will lose access to the system immediately.
            </p>
            <div style={sh.twoBtn}>
              <button style={{ ...sh.primaryBtn, backgroundColor: '#dc2626' }} onClick={handleDeactivate}>Yes, Deactivate</button>
              <button style={sh.outlineBtn} onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {/* ══════════════════════════════
          MODAL: Success
      ══════════════════════════════ */}
      {modal === 'success' && (
        <Modal onClose={() => setModal(null)}>
          <div style={{ padding: '8px 0 0', textAlign: 'center' }}>
            <p style={{ fontSize: '40px', margin: '0 0 12px' }}>✅</p>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' }}>Done!</h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 24px', lineHeight: '1.5' }}>{successMsg}</p>
            <button style={sh.primaryBtn} onClick={() => setModal(null)}>Close</button>
          </div>
        </Modal>
      )}

    </PhoneShell>
  );
}

/* ── page styles ── */
const s = {
  page:       { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:     { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' },
  topLeft:    { display: 'flex', gap: '8px', alignItems: 'flex-start' },
  backBtn:    { background: 'none', border: 'none', cursor: 'pointer', padding: '4px 4px 0 0', display: 'flex', alignItems: 'flex-start', marginTop: '14px' },
  appLabel:   { fontSize: '10px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.4px', margin: '0 0 2px' },
  title:      { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:   { fontSize: '11px', color: '#6b7280', margin: 0 },
  shieldIcon: { backgroundColor: '#eff6ff', borderRadius: '50%', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  searchRow:  { display: 'flex', gap: '8px', marginBottom: '14px' },
  searchBox:  { flex: 1, display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#fff', borderRadius: '10px', padding: '10px 12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput:{ border: 'none', outline: 'none', fontSize: '13px', color: '#374151', flex: 1, background: 'transparent' },
  addBtn:     { backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 14px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', flexShrink: 0 },
  card:       { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle:  { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 10px' },
  userRow:    { width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 4px', borderTop: '1px solid #f3f4f6', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', borderRadius: '8px' },
  avatar:     { width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: '12px', fontWeight: '700', color: '#1e40af' },
  userInfo:   { flex: 1, minWidth: 0 },
  userName:   { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  userEmail:  { fontSize: '11px', color: '#6b7280', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  roleBadge:  { fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', flexShrink: 0 },
  dot:        { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
  selectedRow:{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '14px' },
  avatarLg:   { width: '52px', height: '52px', borderRadius: '50%', backgroundColor: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarLgText:{ fontSize: '16px', fontWeight: '700', color: '#1e40af' },
  selectedName:{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  selectedId: { fontSize: '12px', color: '#6b7280', margin: 0 },
  detailLabel:{ fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '8px 0 2px' },
  detailValue:{ fontSize: '13px', color: '#0f1419', margin: 0 },
  actionRow:  { display: 'flex', gap: '8px', marginTop: '14px', marginBottom: '8px' },
  editBtn:    { flex: 1, backgroundColor: '#f3f4f6', color: '#0f1419', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  modifyBtn:  { flex: 1, backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  deactivateBtn:{ width: '100%', backgroundColor: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  empty:      { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '16px 0' },
};

/* ── modal/sheet styles ── */
const sh = {
  headerRow:    { display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '16px' },
  closeBtn:     { background: 'none', border: 'none', cursor: 'pointer', padding: '2px', display: 'flex', marginTop: '12px', flexShrink: 0 },
  appLabel:     { fontSize: '10px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.4px', margin: '0 0 2px' },
  title:        { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:     { fontSize: '11px', color: '#6b7280', margin: 0 },
  shieldIcon:   { backgroundColor: '#eff6ff', borderRadius: '50%', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: 'auto' },
  card:         { backgroundColor: '#f9fafb', borderRadius: '14px', padding: '14px', marginBottom: '12px' },
  cardTitle:    { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 14px' },
  field:        { marginBottom: '12px' },
  fieldLabel:   { fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '0 0 6px' },
  fieldLabelDark:{ fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 6px' },
  input:        { width: '100%', padding: '12px 14px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box' },
  select:       { width: '100%', padding: '12px 14px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', cursor: 'pointer' },
  primaryBtn:   { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '50px', padding: '15px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  twoBtn:       { display: 'flex', gap: '10px', marginBottom: '10px' },
  outlineBtn:   { flex: 1, backgroundColor: '#fff', color: '#0f1419', border: '1.5px solid #e5e7eb', borderRadius: '50px', padding: '15px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  deactivateLink:{ background: 'none', border: 'none', fontSize: '13px', color: '#dc2626', fontWeight: '700', cursor: 'pointer', display: 'block', textAlign: 'center', width: '100%', marginTop: '4px' },
  deactivateHint:{ textAlign: 'center', fontSize: '11px', color: '#9ca3af', margin: '4px 0 0' },
  policyCard:   { backgroundColor: '#f9fafb', borderRadius: '14px', padding: '14px', marginBottom: '8px' },
  policyTitle:  { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  policyText:   { fontSize: '12px', color: '#6b7280', margin: 0, lineHeight: '1.5' },
  modifyAvatar: { width: '52px', height: '52px', borderRadius: '50%', backgroundColor: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  modifyAvatarText: { fontSize: '16px', fontWeight: '700', color: '#1e40af' },
  radioRow:     { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: '1px solid #f3f4f6', background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' },
  radioOuter:   { width: '20px', height: '20px', borderRadius: '50%', border: '2px solid', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  radioInner:   { width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#2563eb' },
  capRow:       { borderTop: '1px solid #f3f4f6', paddingTop: '10px', paddingBottom: '6px' },
  capTitle:     { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 3px' },
  capDesc:      { fontSize: '12px', color: '#6b7280', margin: 0 },
};

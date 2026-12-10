import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import {
  createAdminUser,
  getAllUsers,
  permanentlyDeleteUser,
  updateAdminUser,
  updateUserRole,
} from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { formatDisplayName } from '../../utils/displayName';

const ROLES  = ['Student', 'Faculty', 'Admin'];
const ROLE_LABELS = { Student: 'University Student', Faculty: 'Faculty Instructor', Admin: 'System Admin' };
const ROLE_FILTERS = [
  { value: 'All', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Student', label: 'Students' },
  { value: 'Faculty', label: 'Faculty' },
  { value: 'Admin', label: 'Admins' },
];
const EMPTY_ADD_FORM = {
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  phoneNumber: '',
  role: 'Faculty Instructor',
  password: '',
};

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

const ADMIN_USER_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .admin-user-management-page {
    --aum-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --aum-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --aum-ink: #0c2347;
    --aum-muted: #5b6b80;
    --aum-faint: #94a3b8;
    --aum-line: #dbe7f3;
    --aum-blue: #2563eb;
    --aum-radius: 16px;
    --aum-shadow: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --aum-ease: cubic-bezier(0.16, 1, 0.3, 1);
    min-height: 100%;
    padding: 16px 16px 0 !important;
    color: var(--aum-ink);
    font-family: var(--aum-text) !important;
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 40%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%) !important;
  }
  .admin-user-management-page *,
  .admin-user-management-page *::before,
  .admin-user-management-page *::after { box-sizing: border-box; }
  .admin-user-management-page button,
  .admin-user-management-page input,
  .admin-user-management-page select,
  .adm-user-modal-sheet button,
  .adm-user-modal-sheet input,
  .adm-user-modal-sheet select { font-family: var(--aum-text); }
  .admin-user-management-page .admin-page-header {
    position: relative;
    isolation: isolate;
    align-items: center !important;
    gap: 12px;
    min-height: 148px;
    margin: 0 0 16px !important;
    padding: 18px;
    overflow: hidden;
    border: 0 !important;
    border-radius: 22px !important;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%) !important;
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.55);
    color: #fff;
  }
  .admin-user-management-page .admin-page-header::after {
    position: absolute;
    top: -50px;
    right: -25px;
    width: 185px;
    height: 185px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 50%;
    box-shadow: 0 0 0 22px rgba(255, 255, 255, 0.045), 0 0 0 46px rgba(255, 255, 255, 0.035);
    content: '';
    pointer-events: none;
  }
  .admin-user-management-page .admin-page-header > div:first-child { position: relative; z-index: 1; align-items: center; gap: 11px; }
  .admin-user-management-page .admin-page-header button:first-child {
    position: relative;
    z-index: 2;
    width: 38px;
    height: 38px;
    flex: 0 0 38px;
    align-items: center !important;
    justify-content: center;
    margin: 0 !important;
    padding: 0 !important;
    border: 1px solid rgba(255, 255, 255, 0.25) !important;
    border-radius: 12px !important;
    background: rgba(255, 255, 255, 0.13) !important;
    color: #fff !important;
  }
  .admin-user-management-page .admin-page-header button:first-child svg { stroke: #fff !important; }
  .admin-user-management-page .admin-page-header > div:first-child > div { position: relative; z-index: 1; }
  .admin-user-management-page .admin-page-header p:first-child { color: #c9e2ff !important; font-size: 9px !important; font-weight: 800 !important; letter-spacing: 0.12em !important; margin-bottom: 7px !important; }
  .admin-user-management-page .admin-page-header h1 { color: #fff !important; font-family: var(--aum-display) !important; font-size: clamp(36px, 10vw, 56px) !important; font-weight: 400 !important; letter-spacing: 0.025em !important; line-height: 0.92; }
  .admin-user-management-page .admin-page-header p:last-child { margin-top: 7px !important; color: rgba(255, 255, 255, 0.78) !important; font-size: 10px !important; }
  .admin-user-management-page .admin-page-header > div:last-child { position: relative; z-index: 1; width: 46px !important; height: 46px !important; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(255, 255, 255, 0.13) !important; }
  .admin-user-management-page .admin-page-header > div:last-child svg { stroke: #fff !important; }

  .adm-user-search-row { display: flex; gap: 8px; margin-bottom: 16px; }
  .adm-user-search-box { display: flex; min-width: 0; flex: 1; align-items: center; gap: 8px; padding: 9px 12px; border: 1px solid var(--aum-line); border-radius: 12px; background: rgba(255, 255, 255, 0.96); box-shadow: var(--aum-shadow); }
  .adm-user-search-box svg { flex: 0 0 auto; stroke: #8294aa !important; }
  .adm-user-search-input { width: 100%; min-width: 0; padding: 2px 0; border: 0 !important; outline: 0; background: transparent !important; color: var(--aum-ink) !important; font-size: 11px !important; }
  .adm-user-search-input:focus { box-shadow: none !important; }
  .adm-user-add { flex: 0 0 auto; border: 0 !important; border-radius: 12px !important; background: linear-gradient(118deg, #123b77, #2563eb) !important; box-shadow: 0 8px 18px -8px rgba(29, 94, 171, 0.55); color: #fff !important; font-size: 10px !important; font-weight: 800 !important; transition: transform 180ms var(--aum-ease), filter 180ms ease; }
  .adm-user-add:hover { transform: translateY(-2px); filter: brightness(1.08); }

  .admin-user-management-page .adm-user-card { margin-bottom: 14px !important; padding: 15px !important; border: 1px solid var(--aum-line) !important; border-radius: var(--aum-radius) !important; background: rgba(255, 255, 255, 0.97) !important; box-shadow: var(--aum-shadow) !important; }
  .adm-user-card-title { margin: 0 0 12px !important; color: var(--aum-ink) !important; font-family: var(--aum-display); font-size: 23px !important; font-weight: 400 !important; letter-spacing: 0.04em; }
  .adm-user-role-filters { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-bottom: 8px; }
  .adm-user-role-filter { display: flex; min-width: 0; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 7px 3px; border: 1px solid #dbe7f3 !important; border-radius: 10px !important; background: #fbfdff !important; color: var(--aum-muted) !important; font-size: 9px !important; font-weight: 700 !important; cursor: pointer; transition: border-color 160ms ease, background-color 160ms ease, color 160ms ease; }
  .adm-user-role-filter.is-active { border-color: #2563eb !important; background: #e4efff !important; color: #1d4ed8 !important; }
  .adm-user-role-count { color: inherit; font-size: 10px; font-weight: 800; }
  .adm-user-row { display: flex; width: 100%; align-items: center; gap: 9px; padding: 10px 5px; border: 0 !important; border-top: 1px solid #edf2f8 !important; border-radius: 10px !important; background: #fff !important; text-align: left; cursor: pointer; transition: background-color 160ms ease, transform 180ms var(--aum-ease); }
  .adm-user-row.is-first { border-top: 0 !important; }
  .adm-user-row.is-selected { background: #f0f6ff !important; }
  .adm-user-row:hover { transform: translateX(2px); background: #f7faff !important; }
  .adm-user-avatar { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border: 2px solid #fff; border-radius: 50%; background: linear-gradient(135deg, #1d5eab, #3187cc) !important; box-shadow: 0 0 0 1px #dbe7f3; color: #fff; }
  .adm-user-avatar span { color: #fff !important; font-family: var(--aum-display); font-size: 16px !important; font-weight: 400 !important; }
  .adm-user-info { min-width: 0; flex: 1; }
  .adm-user-name { overflow: hidden; color: var(--aum-ink) !important; font-size: 10px !important; font-weight: 800 !important; text-overflow: ellipsis; white-space: nowrap; }
  .adm-user-email { overflow: hidden; color: var(--aum-muted) !important; font-size: 8px !important; text-overflow: ellipsis; white-space: nowrap; }
  .adm-user-role-badge { flex: 0 0 auto; padding: 4px 7px !important; border: 1px solid rgba(37, 99, 235, 0.1); border-radius: 999px !important; font-size: 8px !important; font-weight: 800 !important; }
  .adm-user-status-dot { width: 7px; height: 7px; flex: 0 0 7px; border-radius: 50%; box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.1); }
  .adm-user-selected-row { display: flex; align-items: center; gap: 11px; margin-bottom: 13px; padding: 11px; border: 1px solid #e6edf6; border-radius: 13px; background: #f7faff; }
  .adm-user-selected-avatar { display: grid; width: 48px; height: 48px; flex: 0 0 48px; place-items: center; border-radius: 50%; background: linear-gradient(135deg, #1d5eab, #3187cc); color: #fff; }
  .adm-user-selected-avatar span { color: #fff !important; font-family: var(--aum-display); font-size: 22px !important; font-weight: 400 !important; }
  .adm-user-selected-name { color: var(--aum-ink) !important; font-family: var(--aum-display); font-size: 23px !important; font-weight: 400 !important; letter-spacing: 0.03em; line-height: 1; }
  .adm-user-selected-id { margin-top: 3px !important; color: var(--aum-muted) !important; font-size: 9px !important; }
  .adm-user-detail-label { margin: 11px 0 3px !important; color: #718198 !important; font-size: 8px !important; font-weight: 800 !important; letter-spacing: 0.09em; }
  .adm-user-detail-value { margin: 0 !important; color: var(--aum-ink) !important; font-size: 10px !important; font-weight: 600; overflow-wrap: anywhere; }
  .adm-user-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; margin-bottom: 8px; }
  .adm-user-action { min-height: 40px; border: 1px solid #dbe7f3 !important; border-radius: 11px !important; background: #f7faff !important; color: #2867ad !important; font-size: 9px !important; font-weight: 800 !important; cursor: pointer; transition: transform 180ms var(--aum-ease), background-color 160ms ease; }
  .adm-user-action:hover { transform: translateY(-1px); background: #edf5ff !important; }
  .adm-user-action.is-primary { border: 0 !important; background: linear-gradient(118deg, #123b77, #2563eb) !important; color: #fff !important; }
  .adm-user-action.is-danger { grid-column: 1 / -1; border-color: #fecaca !important; background: #fff5f5 !important; color: #dc2626 !important; }
  .adm-user-empty { padding: 14px 0 !important; color: var(--aum-muted) !important; font-size: 10px !important; text-align: center; }

  .adm-user-modal-overlay { background: rgba(7, 26, 58, 0.62) !important; backdrop-filter: blur(4px); }
  .adm-user-modal-sheet { --aum-display: 'Bebas Neue', 'Oswald', Impact, sans-serif; --aum-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif; --aum-ink: #0c2347; --aum-muted: #5b6b80; --aum-line: #dbe7f3; --aum-shadow: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03); --aum-ease: cubic-bezier(0.16, 1, 0.3, 1); max-width: 620px; margin: 0 auto; border: 1px solid #dbe7f3; border-bottom: 0; border-radius: 24px 24px 0 0 !important; background: #f5f9fd !important; box-shadow: 0 -12px 40px rgba(8, 31, 72, 0.22); color: var(--aum-ink); font-family: var(--aum-text); }
  .adm-user-modal-header { align-items: center !important; gap: 10px !important; margin-bottom: 16px !important; }
  .adm-user-modal-header > div:nth-child(2) { min-width: 0; }
  .adm-user-modal-header button { display: grid !important; width: 36px !important; height: 36px !important; flex: 0 0 36px !important; place-items: center !important; margin: 0 !important; padding: 0 !important; border: 1px solid #dbe7f3 !important; border-radius: 11px !important; background: #fff !important; }
  .adm-user-modal-header button svg { stroke: #0c2347 !important; }
  .adm-user-modal-header h2 { color: var(--aum-ink) !important; font-family: var(--aum-display) !important; font-size: 28px !important; font-weight: 400 !important; letter-spacing: 0.03em; line-height: 1; }
  .adm-user-modal-header p { color: var(--aum-muted) !important; font-family: var(--aum-text) !important; font-size: 9px !important; }
  .adm-user-modal-header p:first-child { color: #2867ad !important; font-weight: 800 !important; letter-spacing: 0.1em !important; }
  .adm-user-modal-card { border: 1px solid #dbe7f3; border-radius: 15px !important; background: #fff !important; box-shadow: var(--aum-shadow); }
  .adm-user-modal-sheet input,
  .adm-user-modal-sheet select,
  .adm-user-modal-sheet textarea { min-height: 42px; border: 1px solid #dce6f1 !important; border-radius: 11px !important; background: #fbfdff !important; color: var(--aum-ink) !important; font-size: 11px !important; }
  .adm-user-modal-sheet input:focus,
  .adm-user-modal-sheet select:focus { border-color: #74a8f5 !important; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.13) !important; outline: 0; }
  .adm-user-modal-sheet button { min-height: 40px; border-radius: 12px !important; font-family: var(--aum-text) !important; font-size: 10px !important; font-weight: 800 !important; transition: transform 180ms var(--aum-ease), filter 180ms ease, background-color 180ms ease; }
  .adm-user-modal-sheet button:hover:not(:disabled) { transform: translateY(-1px); }
  .adm-user-modal-sheet button:disabled { opacity: 0.6; cursor: not-allowed; }
  .adm-user-modal-sheet [role="alert"] { border: 1px solid #fecaca !important; border-radius: 11px !important; background: #fef2f2 !important; color: #991b1b !important; font-size: 10px !important; }
  .admin-user-management-page button:focus-visible,
  .adm-user-modal-sheet button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }
  @keyframes user-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @media (max-width: 390px) {
    .admin-user-management-page { padding-right: 12px !important; padding-left: 12px !important; }
    .admin-user-management-page .admin-page-header { min-height: 136px; padding: 15px; }
    .admin-user-management-page .admin-page-header > div:last-child { display: none !important; }
    .admin-user-management-page .adm-user-card { padding: 12px !important; }
    .adm-user-role-filters { gap: 4px; }
    .adm-user-role-filter { font-size: 8px !important; }
    .adm-user-role-badge { padding: 3px 5px !important; }
    .adm-user-modal-sheet { padding-right: 14px !important; padding-left: 14px !important; }
  }
  @media (min-width: 820px) {
    .admin-user-management-page { padding: 24px 28px 0 !important; }
    .admin-user-management-page > .admin-page-card:last-of-type { max-width: none; }
  }
  @media (min-width: 760px) {
    .adm-user-modal-overlay { align-items: center !important; padding: 24px; }
    .adm-user-modal-sheet { border-bottom: 1px solid #dbe7f3; border-radius: 24px !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    .admin-user-management-page *,
    .admin-user-management-page *::before,
    .admin-user-management-page *::after,
    .adm-user-modal-sheet * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
  }
`;

function mkInitials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function mapUser(user) {
  const name = formatDisplayName(user);
  return {
    dbId: user.id,
    initials: mkInitials(name),
    name,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phoneNumber: user.phoneNumber || '',
    role: user.role,
    id: user.username,
    active: user.isActive,
    requiresApproval: Boolean(user.requiresApproval),
    createdAt: user.createdAt,
  };
}

/* ── modal overlay — stays inside the phone shell ── */
function Modal({ children, onClose }) {
  return (
    <div className="adm-user-modal-overlay" style={m.overlay} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="adm-user-modal-sheet" style={m.sheet} onClick={e => e.stopPropagation()}>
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
    maxHeight: '90%',
    overflowY: 'auto',
    boxSizing: 'border-box',
  },
};

export default function AdminUserManagement() {
  const navigate = useNavigate();
  const location = useLocation();
  const confirm = useConfirm();

  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [apiError, setApiError] = useState('');
  const [search,   setSearch]   = useState('');
  const [selected, setSelected] = useState(null);
  const [roleFilter, setRoleFilter] = useState(() => new URLSearchParams(window.location.search).get('status') === 'pending' ? 'Pending' : 'All');

  /* which modal is open: null | 'add' | 'edit' | 'modify' | 'deactivate' | 'delete' | 'success' */
  const [modal,  setModal]  = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [userActionLoading, setUserActionLoading] = useState(false);
  const [userActionError, setUserActionError] = useState('');

  /* ── Add User form state ── */
  const [addForm, setAddForm] = useState(EMPTY_ADD_FORM);

  /* ── Edit User form state (pre-filled from selected) ── */
  const [editForm, setEditForm] = useState({});

  /* ── Modify Role state ── */
  const [newRole, setNewRole]           = useState('');
  const [showRoleConfirm, setShowRoleConfirm] = useState(false);
  const [prevRole, setPrevRole]         = useState('');
  const [modifyLoading, setModifyLoading] = useState(false);
  const [modifyError,   setModifyError]   = useState('');

  useEffect(() => {
    setRoleFilter(new URLSearchParams(location.search).get('status') === 'pending' ? 'Pending' : 'All');
  }, [location.search]);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncUsers = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const data = await getAllUsers();
        if (!active) return;
        const mapped = data.map(mapUser);
        setUsers(mapped);
        setSelected(current => mapped.find(user => user.dbId === current?.dbId) || mapped[0] || null);
        setApiError('');
      } catch (error) {
        if (active) setApiError(error.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncUsers();
    const intervalId = window.setInterval(syncUsers, 30000);
    window.addEventListener('focus', syncUsers);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncUsers);
    };
  }, []);

  /* helpers */
  function openEdit(u) {
    setEditForm({
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      phoneNumber: u.phoneNumber,
      id: u.id,
      status: u.active ? 'Active' : 'Inactive',
    });
    setUserActionError('');
    setModal('edit');
  }
  function openModify(u) {
    setNewRole(u.role);
    setPrevRole(u.role);
    setShowRoleConfirm(false);
    setModal('modify');
  }

  async function closeModifyModal() {
    if (modifyLoading) return;
    if (!await confirmDiscardChanges(newRole !== prevRole, confirm)) return;
    setModal(null);
    setShowRoleConfirm(false);
  }
  function showSuccess(msg) {
    setSuccessMsg(msg);
    setUserActionError('');
    setModal('success');
  }

  function isAddFormDirty() {
    return Object.keys(EMPTY_ADD_FORM).some(field => addForm[field] !== EMPTY_ADD_FORM[field]);
  }

  async function closeAddModal() {
    if (userActionLoading) return;
    if (!await confirmDiscardChanges(isAddFormDirty(), confirm)) return;
    setAddForm({ ...EMPTY_ADD_FORM });
    setUserActionError('');
    setModal(null);
  }

  function isEditFormDirty() {
    return !selected
      || editForm.firstName !== selected.firstName
      || editForm.lastName !== selected.lastName
      || editForm.phoneNumber !== selected.phoneNumber
      || editForm.id !== selected.id
      || editForm.email !== selected.email
      || editForm.status !== (selected.active ? 'Active' : 'Inactive');
  }

  async function closeEditModal() {
    if (userActionLoading) return;
    if (!await confirmDiscardChanges(isEditFormDirty(), confirm)) return;
    setEditForm({});
    setUserActionError('');
    setModal(null);
  }

  async function openDeactivate() {
    if (modal === 'edit' && !await confirmDiscardChanges(isEditFormDirty(), confirm)) return;
    setUserActionError('');
    setModal('deactivate');
  }

  async function handleAdd() {
    const roleMapped = addForm.role === 'Faculty Instructor' ? 'Faculty' : addForm.role === 'System Admin' ? 'Admin' : 'Student';
    const confirmed = await confirm({
      title: 'Create user account?',
      message: `Create an account for ${addForm.firstName.trim()} ${addForm.lastName.trim()}?`,
      confirmLabel: 'Create account',
    });
    if (!confirmed) return;
    setUserActionLoading(true);
    setUserActionError('');
    try {
      const created = await createAdminUser({
        firstName: addForm.firstName.trim(),
        lastName: addForm.lastName.trim(),
        username: addForm.username.trim(),
        email: addForm.email.trim(),
        phoneNumber: addForm.phoneNumber.trim(),
        password: addForm.password,
        role: roleMapped,
      });
      const newUser = mapUser(created);
      setUsers(current => [...current, newUser]);
      setSelected(newUser);
      setAddForm({ ...EMPTY_ADD_FORM });
      showSuccess(`${newUser.name} has been registered successfully.`);
    } catch (error) {
      setUserActionError(error.message);
    } finally {
      setUserActionLoading(false);
    }
  }

  async function handleEditSave() {
    const confirmed = await confirm({
      title: 'Save user changes?',
      message: `Save the updated details for ${selected.name}?`,
      confirmLabel: 'Save changes',
    });
    if (!confirmed) return;
    setUserActionLoading(true);
    setUserActionError('');
    try {
      const updated = mapUser(await updateAdminUser(selected.dbId, {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        username: editForm.id.trim(),
        email: editForm.email.trim(),
        phoneNumber: editForm.phoneNumber.trim(),
        isActive: editForm.status === 'Active',
      }));
      setUsers(current => current.map(user => user.dbId === updated.dbId ? updated : user));
      setSelected(updated);
      showSuccess(`Changes for ${updated.name} have been saved.`);
    } catch (error) {
      setUserActionError(error.message);
    } finally {
      setUserActionLoading(false);
    }
  }

  async function handleApprove() {
    if (!selected?.requiresApproval || userActionLoading) return;
    const confirmed = await confirm({
      title: 'Approve account?',
      message: `Approve ${selected.name}'s registration? They will be able to sign in afterward.`,
      confirmLabel: 'Approve account',
    });
    if (!confirmed) return;

    setUserActionLoading(true);
    setUserActionError('');
    try {
      const updated = mapUser(await updateAdminUser(selected.dbId, {
        firstName: selected.firstName,
        lastName: selected.lastName,
        username: selected.id,
        email: selected.email,
        phoneNumber: selected.phoneNumber,
        isActive: true,
      }));
      setUsers(current => current.map(user => user.dbId === updated.dbId ? updated : user));
      setSelected(updated);
      showSuccess(`${updated.name}'s account is approved. They can now sign in.`);
    } catch (error) {
      setUserActionError(error.message);
    } finally {
      setUserActionLoading(false);
    }
  }

  function reviewRoleChange() {
    setModifyError('');
    setShowRoleConfirm(true);
  }

  /* ── Modify Role submit ── */
  async function confirmRoleChange() {
    const finalRole = newRole;
    setModifyLoading(true);
    setModifyError('');
    try {
      await updateUserRole(selected.dbId, finalRole);
      // Update local state to reflect DB change
      setUsers(prev => prev.map(u =>
        u.dbId === selected.dbId ? { ...u, role: finalRole } : u
      ));
      setSelected(prev => ({ ...prev, role: finalRole }));
      if (selected.email === localStorage.getItem('email')) localStorage.removeItem('subRole');
      showSuccess(`${selected.name}'s role has been changed to ${ROLE_LABELS[finalRole]}.`);
    } catch (err) {
      setModifyError(err.message);
    } finally {
      setModifyLoading(false);
    }
  }

  /* ── Deactivate submit ── */
  async function handleDeactivate() {
    setUserActionLoading(true);
    setUserActionError('');
    try {
      const updated = mapUser(await updateAdminUser(selected.dbId, {
        firstName: selected.firstName,
        lastName: selected.lastName,
        username: selected.id,
        email: selected.email,
        phoneNumber: selected.phoneNumber,
        isActive: false,
      }));
      setUsers(current => current.map(user => user.dbId === updated.dbId ? updated : user));
      setSelected(updated);
      showSuccess(`${selected.name}'s account has been deactivated.`);
    } catch (error) {
      setUserActionError(error.message);
    } finally {
      setUserActionLoading(false);
    }
  }

  async function handlePermanentDelete() {
    setUserActionLoading(true);
    setUserActionError('');
    try {
      await permanentlyDeleteUser(selected.dbId);
      setUsers(current => current.filter(user => user.dbId !== selected.dbId));
      setSelected(current => current?.dbId === selected.dbId ? null : current);
      showSuccess(`${selected.name}'s account was permanently deleted.`);
    } catch (error) {
      setUserActionError(error.message);
    } finally {
      setUserActionLoading(false);
    }
  }

  const filtered = users
    .filter(u =>
      (roleFilter === 'All' || (roleFilter === 'Pending' ? u.requiresApproval : u.role === roleFilter)) &&
      (
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      )
    )
    .sort((left, right) => `${left.lastName || ''} ${left.firstName || ''}`.localeCompare(`${right.lastName || ''} ${right.firstName || ''}`, undefined, { sensitivity: 'base' }));
  const selectedMatchesFilter = selected && (roleFilter === 'All' || (roleFilter === 'Pending' ? selected.requiresApproval : selected.role === roleFilter));

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_USER_CSS}</style>
      <div style={s.page} className="admin-page admin-user-management-page">

        {/* ── Header ── */}
        <div style={s.topBar} className="admin-page-header">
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
        <div style={s.searchRow} className="adm-user-search-row">
          <div style={s.searchBox} className="adm-user-search-box">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input className="adm-user-search-input" style={s.searchInput} placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button type="button" className="adm-user-add" style={s.addBtn} onClick={() => { setUserActionError(''); setModal('add'); }}>+ Add User</button>
        </div>

        {/* ── Directory ── */}
        <div className="admin-page-card adm-user-card" style={s.card}>
            <p className="adm-user-card-title" style={s.cardTitle}>
              User Directory
              {users.some(user => user.requiresApproval) && (
                <span style={s.pendingCount}>{users.filter(user => user.requiresApproval).length} pending approval</span>
              )}
            </p>
          <div className="adm-user-role-filters" style={s.roleFilters} role="group" aria-label="Filter users by role">
            {ROLE_FILTERS.map(filter => {
              const count = filter.value === 'All'
                ? users.length
                : filter.value === 'Pending'
                  ? users.filter(user => user.requiresApproval).length
                  : users.filter(user => user.role === filter.value).length;
              const active = roleFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  className={`adm-user-role-filter${active ? ' is-active' : ''}`}
                  style={{ ...s.roleFilter, ...(active ? s.roleFilterActive : {}) }}
                  onClick={() => setRoleFilter(filter.value)}
                  aria-pressed={active}
                >
                  <span>{filter.label}</span>
                  <span className="adm-user-role-count" style={s.roleFilterCount}>{count}</span>
                </button>
              );
            })}
          </div>
          {loading && <p className="adm-user-empty" style={s.empty}>Loading users...</p>}
          {apiError !== '' && <p className="adm-user-empty" style={{ ...s.empty, color: '#dc2626' }}>{apiError}</p>}
          {!loading && filtered.map((u, i) => (
            <button
              key={u.dbId}
              type="button"
              className={`adm-user-row${i === 0 ? ' is-first' : ''}${selected?.dbId === u.dbId ? ' is-selected' : ''}${u.active ? '' : ' is-inactive'}`}
              style={{ ...s.userRow, backgroundColor: selected?.dbId === u.dbId ? '#eff6ff' : '#fff', borderTopWidth: i === 0 ? 0 : 1, opacity: u.active || u.requiresApproval ? 1 : 0.5 }}
              onClick={() => setSelected(u)}
            >
              <div className="adm-user-avatar" style={s.avatar}><span style={s.avatarText}>{u.initials}</span></div>
              <div className="adm-user-info" style={s.userInfo}>
                <p className="adm-user-name" style={s.userName}>{u.name}</p>
                <p className="adm-user-email" style={s.userEmail}>{u.email}</p>
              </div>
              <span className="adm-user-role-badge" style={{ ...s.roleBadge, color: roleColor[u.role] ?? '#6b7280', backgroundColor: roleBg[u.role] ?? '#f3f4f6' }}>{u.role}</span>
              {u.requiresApproval && <span style={s.pendingRowBadge}>Pending</span>}
              <div className="adm-user-status-dot" style={{ ...s.dot, backgroundColor: u.active ? '#22c55e' : u.requiresApproval ? '#f59e0b' : '#d1d5db' }} />
            </button>
          ))}
          {filtered.length === 0 && <p className="adm-user-empty" style={s.empty}>No users found.</p>}
        </div>

        {/* ── Selected User Detail ── */}
        {selectedMatchesFilter && (
          <div className="admin-page-card adm-user-card" style={s.card}>
            <p className="adm-user-card-title" style={s.cardTitle}>Selected User</p>
            <div className="adm-user-selected-row" style={s.selectedRow}>
              <div className="adm-user-selected-avatar" style={s.avatarLg}><span style={s.avatarLgText}>{selected.initials}</span></div>
              <div>
                <p className="adm-user-selected-name" style={s.selectedName}>{selected.name}</p>
                <p className="adm-user-selected-id" style={s.selectedId}>Username: {selected.id}</p>
              </div>
            </div>
            <p className="adm-user-detail-label" style={s.detailLabel}>FIRST NAME</p>
            <p className="adm-user-detail-value" style={s.detailValue}>{selected.firstName}</p>
            <p className="adm-user-detail-label" style={s.detailLabel}>LAST NAME</p>
            <p className="adm-user-detail-value" style={s.detailValue}>{selected.lastName}</p>
            <p className="adm-user-detail-label" style={s.detailLabel}>CONTACT NUMBER</p>
            <p className="adm-user-detail-value" style={s.detailValue}>{selected.phoneNumber || '—'}</p>
            <p className="adm-user-detail-label" style={s.detailLabel}>EMAIL ADDRESS</p>
            <p className="adm-user-detail-value" style={s.detailValue}>{selected.email}</p>
            <p className="adm-user-detail-label" style={s.detailLabel}>STATUS</p>
            <p className="adm-user-detail-value" style={{ ...s.detailValue, color: selected.active ? '#16a34a' : selected.requiresApproval ? '#b45309' : '#dc2626', fontWeight: '700' }}>
              {selected.requiresApproval ? 'Pending admin approval' : selected.active ? 'Active' : 'Inactive'}
            </p>

            {selected.requiresApproval && (
              <button
                type="button"
                className="adm-user-action is-primary"
                style={s.approveBtn}
                onClick={handleApprove}
                disabled={userActionLoading}
              >
                {userActionLoading ? 'Approving…' : 'Approve account'}
              </button>
            )}

            <div className="adm-user-actions" style={s.actionRow}>
              <button type="button" className="adm-user-action" style={s.editBtn} onClick={() => openEdit(selected)}>Edit User</button>
              <button type="button" className="adm-user-action is-primary" style={s.modifyBtn} onClick={() => openModify(selected)}>Modify Role</button>
            </div>
            {selected.email !== localStorage.getItem('email') && (
              <>
                {selected.active && (
                  <button
                    type="button"
                    className="adm-user-action is-danger"
                    style={s.deactivateBtn}
                    onClick={openDeactivate}
                  >
                    Deactivate Account
                  </button>
                )}
                <button
                  type="button"
                  className="adm-user-action is-danger"
                  style={s.deleteBtn}
                  onClick={() => { setUserActionError(''); setModal('delete'); }}
                >
                  Delete Permanently
                </button>
              </>
            )}
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>

      {/* ══════════════════════════════
          MODAL: Add New User
      ══════════════════════════════ */}
      {modal === 'add' && (
        <Modal onClose={closeAddModal}>
          <div className="adm-user-modal-header" style={sh.headerRow}>
            <button style={sh.closeBtn} onClick={closeAddModal}>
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

          <div className="adm-user-modal-card" style={sh.card}>
            <p style={sh.cardTitle}>New Account Details</p>

            {[
              { label: 'FIRST NAME', key: 'firstName', placeholder: 'e.g. Marcus', type: 'text' },
              { label: 'LAST NAME', key: 'lastName', placeholder: 'e.g. Vance', type: 'text' },
              { label: 'USERNAME', key: 'username', placeholder: 'e.g. marcus.vance', type: 'text' },
              { label: 'CONTACT NUMBER', key: 'phoneNumber', placeholder: 'e.g. +63 917 000 0000', type: 'tel' },
              { label: 'EMAIL ADDRESS', key: 'email', placeholder: 'e.g. m.vance@academic.edu', type: 'email' },
            ].map(f => (
              <div key={f.key} style={sh.field}>
                <p style={sh.fieldLabel}>{f.label}</p>
                <input
                  type={f.type}
                  style={f.key === 'firstName' || f.key === 'lastName' ? { ...sh.input, textTransform: 'capitalize' } : sh.input}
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
              <PasswordInput style={sh.input} placeholder="••••••••••" value={addForm.password} onChange={e => setAddForm(p => ({ ...p, password: e.target.value }))} />
            </div>

            {userActionError && <p role="alert" style={sh.error}>{userActionError}</p>}
            <div style={sh.twoBtn}>
              <button style={{ ...sh.primaryBtn, opacity: userActionLoading ? 0.7 : 1 }} onClick={handleAdd} disabled={userActionLoading}>
                {userActionLoading ? 'Registering...' : '+ Register New Account'}
              </button>
              <button style={sh.outlineBtn} onClick={closeAddModal} disabled={userActionLoading}>Cancel</button>
            </div>
          </div>

          <p style={sh.policyText}>Accounts are saved to the system immediately. Set a temporary password and share it with the user securely.</p>
        </Modal>
      )}

      {/* ══════════════════════════════
          MODAL: Edit User
      ══════════════════════════════ */}
      {modal === 'edit' && (
        <Modal onClose={closeEditModal}>
          <div className="adm-user-modal-header" style={sh.headerRow}>
            <button style={sh.closeBtn} onClick={closeEditModal}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div>
              <h2 style={{ ...sh.title, fontSize: '20px' }}>Edit user</h2>
              <p style={sh.subtitle}>User management · {selected?.role} account</p>
            </div>
          </div>

          <div className="adm-user-modal-card" style={sh.card}>
            {[
              { label: 'First name', key: 'firstName', type: 'text', placeholder: 'e.g. Marlon' },
              { label: 'Last name', key: 'lastName', type: 'text', placeholder: 'e.g. Gelardo' },
              { label: 'Contact number', key: 'phoneNumber', type: 'tel', placeholder: 'e.g. +63 917 000 0000' },
              { label: 'Username', key: 'id', type: 'text', placeholder: 'e.g. marlon.gelardo' },
              { label: 'Institutional email', key: 'email', type: 'email', placeholder: 'e.g. marlon@academic.edu' },
            ].map(f => (
              <div key={f.key} style={sh.field}>
                <p style={sh.fieldLabelDark}>{f.label}</p>
                <input type={f.type} style={f.key === 'firstName' || f.key === 'lastName' ? { ...sh.input, textTransform: 'capitalize' } : sh.input} placeholder={f.placeholder} value={editForm[f.key] ?? ''} onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))} />
              </div>
            ))}

            <div style={sh.field}>
              <p style={sh.fieldLabelDark}>Account status</p>
              <select style={sh.select} value={editForm.status ?? 'Active'} onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            {userActionError && <p role="alert" style={sh.error}>{userActionError}</p>}
            <div style={sh.twoBtn}>
              <button style={{ ...sh.primaryBtn, opacity: userActionLoading ? 0.7 : 1 }} onClick={handleEditSave} disabled={userActionLoading}>
                {userActionLoading ? 'Saving...' : 'Save user changes'}
              </button>
              <button style={sh.outlineBtn} onClick={closeEditModal} disabled={userActionLoading}>Cancel</button>
            </div>

            {selected?.active && selected.email !== localStorage.getItem('email') && (
              <>
                <button style={sh.deactivateLink} onClick={openDeactivate}>
                  Deactivate this account ›
                </button>
                <p style={sh.deactivateHint}>Confirmation required before deactivation.</p>
              </>
            )}
          </div>
        </Modal>
      )}

      {/* ══════════════════════════════
          MODAL: Modify Role
      ══════════════════════════════ */}
      {modal === 'modify' && (
        <Modal onClose={closeModifyModal}>

          {/* ── Confirmation screen (after Apply) ── */}
          {showRoleConfirm ? (
            <>
              <div className="adm-user-modal-header" style={sh.headerRow}>
                <button style={sh.closeBtn} onClick={closeModifyModal}>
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
              <div className="adm-user-modal-card" style={sh.card}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' }}>Review role change</p>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{selected?.name} · ID #{selected?.id}</p>
                  </div>
                </div>

                <p style={sh.fieldLabel}>PREVIOUS ROLE</p>
                <p style={{ fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' }}>{prevRole}</p>

                <p style={sh.fieldLabel}>NEW ROLE</p>
                <p style={{ fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' }}>
                  {ROLE_LABELS[newRole]}
                </p>

                <p style={sh.fieldLabel}>
                  {newRole === 'Faculty' ? 'TEACHING CAPABILITIES' : newRole === 'Admin' ? 'ADMIN CAPABILITIES' : 'STUDENT CAPABILITIES'}
                </p>
                <p style={{ fontSize: '12px', color: '#374151', margin: 0 }}>
                  {(ROLE_CAPABILITIES[newRole] || []).map(c => c.title).join(' · ')}
                </p>
              </div>

              {/* Capabilities detail */}
              <div className="adm-user-modal-card" style={sh.card}>
                <p style={sh.cardTitle}>
                  {newRole === 'Faculty' ? 'Teaching capabilities' : newRole === 'Admin' ? 'Admin capabilities' : 'Student capabilities'}
                </p>
                {(ROLE_CAPABILITIES[newRole] || []).map((item, i) => (
                  <div key={i} style={{ ...sh.capRow, borderTopWidth: i === 0 ? 0 : 1 }}>
                    <p style={sh.capTitle}>{item.title}</p>
                    <p style={sh.capDesc}>{item.desc(selected?.name)}</p>
                  </div>
                ))}
              </div>

              <div style={sh.twoBtn}>
                <button style={sh.primaryBtn} onClick={confirmRoleChange} disabled={modifyLoading}>
                  {modifyLoading ? 'Applying...' : 'Confirm role change'}
                </button>
                <button
                  style={sh.outlineBtn}
                  onClick={() => { setModal(null); setShowRoleConfirm(false); }}
                  disabled={modifyLoading}
                >
                  Cancel
                </button>
              </div>
            </>

          ) : (

          /* ── Role picker screen ── */
          <>
            <div className="adm-user-modal-header" style={sh.headerRow}>
              <button style={sh.closeBtn} onClick={closeModifyModal}>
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
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 2px' }}>Username: {selected?.id}</p>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Current role: {selected?.role}</p>
              </div>
            </div>

            {/* System role picker */}
            <div className="adm-user-modal-card" style={sh.card}>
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

            <button style={{ ...sh.primaryBtn, marginTop: '4px', opacity: modifyLoading ? 0.7 : 1 }} onClick={reviewRoleChange} disabled={modifyLoading}>
              Review Role Modification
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
                  : `${selected?.name} will have standard student academic access.`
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
              This prevents future sign-ins for <strong>{selected?.name}</strong> and preserves linked academic and chat records. Existing sessions remain active until their tokens expire.
            </p>
            {userActionError && <p role="alert" style={sh.error}>{userActionError}</p>}
            <div style={sh.twoBtn}>
              <button
                style={{ ...sh.primaryBtn, backgroundColor: '#dc2626', opacity: userActionLoading ? 0.7 : 1 }}
                onClick={handleDeactivate}
                disabled={userActionLoading}
              >
                {userActionLoading ? 'Saving...' : 'Yes, Deactivate'}
              </button>
              <button style={sh.outlineBtn} onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {modal === 'delete' && (
        <Modal onClose={() => setModal(null)}>
          <div style={{ padding: '8px 0 0', textAlign: 'center' }}>
            <p style={{ fontSize: '40px', margin: '0 0 12px' }}>⚠️</p>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' }}>Permanently delete account?</h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 16px', lineHeight: '1.5' }}>
              This cannot be undone. Accounts linked to academic or chat history cannot be permanently deleted; deactivate those accounts instead.
            </p>
            {userActionError && <p role="alert" style={sh.error}>{userActionError}</p>}
            <div style={sh.twoBtn}>
              <button
                style={{ ...sh.primaryBtn, backgroundColor: '#dc2626', opacity: userActionLoading ? 0.7 : 1 }}
                onClick={handlePermanentDelete}
                disabled={userActionLoading}
              >
                {userActionLoading ? 'Deleting...' : 'Delete permanently'}
              </button>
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
  pendingCount: { display: 'inline-block', marginLeft: '8px', padding: '3px 8px', borderRadius: '999px', backgroundColor: '#fff7ed', color: '#b45309', fontSize: '10px', fontWeight: '700', verticalAlign: 'middle' },
  roleFilters: { display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '6px', marginBottom: '8px' },
  roleFilter: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px', minWidth: 0, border: '1px solid #dbe3eb', borderRadius: '9px', padding: '7px 3px', backgroundColor: '#fff', color: '#475569', fontSize: '10px', fontWeight: '600', cursor: 'pointer' },
  roleFilterActive: { borderColor: '#2563eb', backgroundColor: '#eff6ff', color: '#1d4ed8' },
  roleFilterCount: { fontSize: '11px', fontWeight: '700' },
  userRow:    { width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 4px', borderTop: '1px solid #f3f4f6', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', borderRadius: '8px' },
  avatar:     { width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: '12px', fontWeight: '700', color: '#1e40af' },
  userInfo:   { flex: 1, minWidth: 0 },
  userName:   { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  userEmail:  { fontSize: '11px', color: '#6b7280', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  roleBadge:  { fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', flexShrink: 0 },
  pendingRowBadge: { fontSize: '9px', fontWeight: '700', padding: '3px 6px', borderRadius: '999px', backgroundColor: '#fff7ed', color: '#b45309', flexShrink: 0 },
  dot:        { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
  selectedRow:{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '14px' },
  avatarLg:   { width: '52px', height: '52px', borderRadius: '50%', backgroundColor: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarLgText:{ fontSize: '16px', fontWeight: '700', color: '#1e40af' },
  selectedName:{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  selectedId: { fontSize: '12px', color: '#6b7280', margin: 0 },
  detailLabel:{ fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '8px 0 2px' },
  detailValue:{ fontSize: '13px', color: '#0f1419', margin: 0 },
  actionRow:  { display: 'flex', gap: '8px', marginTop: '14px', marginBottom: '8px' },
  approveBtn: { width: '100%', margin: '4px 0 10px', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  editBtn:    { flex: 1, backgroundColor: '#f3f4f6', color: '#0f1419', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  modifyBtn:  { flex: 1, backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  deactivateBtn:{ width: '100%', backgroundColor: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  deleteBtn:  { width: '100%', backgroundColor: '#fff', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', marginTop: '8px' },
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
  error:        { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', margin: '0 0 12px' },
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

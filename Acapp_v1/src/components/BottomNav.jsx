import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';
import SidebarLogout from './SidebarLogout';
import useUnreadChatCount from '../hooks/useUnreadChatCount';
import '../pages/student/StudentPages.css';

const NAV_ITEMS = [
  {
    label: 'Home',
    path: '/student',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#2563eb' : 'none'}
        stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
        <path d="M9 21V12h6v9" />
      </svg>
    ),
  },
  {
    label: 'Pulse',
    path: '/student/pulse',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  {
    label: 'Schedule',
    path: '/student/schedule',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
  },
  {
    label: 'Inbox',
    path: '/student/inbox',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#e0f2fe' : 'none'}
        stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    label: 'Profile',
    path: '/student/profile',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const unreadChatCount = useUnreadChatCount();

  return (
    <nav className="role-navigation student-role-navigation" aria-label="Student navigation">
      <div className="role-navigation-brand">
        <img src={logo} alt="" />
        <span className="role-navigation-brand-copy">
          <strong>ACAPP</strong>
          <span>STUDENT WORKSPACE</span>
        </span>
      </div>
      <p className="role-navigation-section-title">MAIN MENU</p>
      {NAV_ITEMS.map((item) => {
        const active =
          item.path === '/student'
            ? location.pathname === '/student'
            : location.pathname.startsWith(item.path);
        return (
          <button
            key={item.label}
            className="role-navigation-button"
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => navigate(item.path)}
          >
            <span className="role-navigation-icon-wrap">
              {item.icon(active)}
              {item.path.endsWith('/inbox') && unreadChatCount > 0 && (
                <span className="role-navigation-inbox-badge" aria-label={`${unreadChatCount} unread messages`}>
                  {unreadChatCount > 99 ? '99+' : unreadChatCount}
                </span>
              )}
            </span>
            <span className={`role-navigation-label${active ? ' active' : ''}`}>
              {item.label}
            </span>
          </button>
        );
      })}
      <SidebarLogout />
      <div className="role-navigation-footer">
        <span className="role-navigation-footer-mark" aria-hidden="true">✦</span>
        <span>
          <strong>Your student hub</strong>
          <span>Classes, grades, and more</span>
        </span>
      </div>
    </nav>
  );
}

export default BottomNav;

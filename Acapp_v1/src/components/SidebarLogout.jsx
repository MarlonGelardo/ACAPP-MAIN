import { useNavigate } from 'react-router-dom';
import { useConfirm } from './useConfirm';
import { clearSessionPreservingNotifications } from '../utils/session';

export default function SidebarLogout() {
  const navigate = useNavigate();
  const confirm = useConfirm();

  async function handleLogout() {
    const confirmed = await confirm({
      title: 'Log out?',
      message: 'Are you sure you want to log out of your account?',
      confirmLabel: 'Log out',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    clearSessionPreservingNotifications();
    navigate('/login');
  }

  return (
    <button className="role-navigation-logout" type="button" onClick={handleLogout}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h6a2 2 0 012 2v14a2 2 0 01-2 2h-6" />
      </svg>
      <span>Log out</span>
    </button>
  );
}

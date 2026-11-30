import ChatInbox from '../../components/ChatInbox';
import AdminBottomNav from '../../components/AdminBottomNav';

export default function AdminInbox() {
  return <ChatInbox role="Admin" nav={<AdminBottomNav />} />;
}

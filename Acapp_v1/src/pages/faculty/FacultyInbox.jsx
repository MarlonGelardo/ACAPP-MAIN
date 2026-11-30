import ChatInbox from '../../components/ChatInbox';
import FacultyBottomNav from '../../components/FacultyBottomNav';

export default function FacultyInbox() {
  return <ChatInbox role="Faculty" nav={<FacultyBottomNav />} />;
}

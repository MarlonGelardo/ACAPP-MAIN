import BottomNav from '../../components/BottomNav';
import ChatInbox from '../../components/ChatInbox';

export default function StudentInbox() {
  return <ChatInbox role="Student" nav={<BottomNav />} />;
}

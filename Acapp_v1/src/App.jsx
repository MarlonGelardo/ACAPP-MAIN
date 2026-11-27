import { Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/StudentDashboard';
import MyClasses from './pages/student/MyClasses';
import Announcements from './pages/student/Announcements';
import Deadlines from './pages/student/Deadlines';
import Profile from './pages/student/Profile';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyClasses from './pages/faculty/FacultyClasses';
import FacultyAnnouncements from './pages/faculty/FacultyAnnouncements';
import FacultyPulse from './pages/faculty/FacultyPulse';
import FacultyProfile from './pages/faculty/FacultyProfile';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminInbox from './pages/admin/AdminInbox';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Student routes */}
      <Route path="/student" element={<StudentDashboard />} />
      <Route path="/student/classes" element={<MyClasses />} />
      <Route path="/student/inbox" element={<Announcements />} />
      <Route path="/student/deadlines" element={<Deadlines />} />
      <Route path="/student/profile" element={<Profile />} />
      
      {/* Faculty routes */}
      <Route path="/faculty" element={<FacultyDashboard />} />
      <Route path="/faculty/classes" element={<FacultyClasses />} />
      <Route path="/faculty/inbox" element={<FacultyAnnouncements />} />
      <Route path="/faculty/pulse" element={<FacultyPulse />} />
      <Route path="/faculty/profile" element={<FacultyProfile />} />
      
      {/* Admin routes */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/inbox" element={<AdminInbox />} />
    </Routes>
  );
}

export default App;

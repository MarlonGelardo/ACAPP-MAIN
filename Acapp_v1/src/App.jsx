import { Navigate, Outlet, Routes, Route, useLocation } from 'react-router-dom';
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';

// Student
import StudentDashboard from './pages/student/StudentDashboard';
import MyClasses from './pages/student/MyClasses';
import StudentClassDetail from './pages/student/StudentClassDetail';
import StudentLearningMaterials from './pages/student/StudentLearningMaterials';
import Announcements from './pages/student/Announcements';
import StudentInbox from './pages/student/StudentInbox';
import Deadlines from './pages/student/Deadlines';
import Profile from './pages/student/Profile';
import StudentPulse from './pages/student/StudentPulse';
import StudentGrades from './pages/student/StudentGrades';
import StudentSchedule from './pages/student/StudentSchedule';
import StudentResources from './pages/student/StudentResources';
import StudentOrgs from './pages/student/StudentOrgs';
import StudentExamSchedule from './pages/student/StudentExamSchedule';
import StudentExamDetails from './pages/student/StudentExamDetails';
import StudentModuleDetails from './pages/student/StudentModuleDetails';
import StudentAcademicDetails from './pages/student/StudentAcademicDetails';

// Faculty
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyClasses from './pages/faculty/FacultyClasses';
import FacultySchedule from './pages/faculty/FacultySchedule';
import FacultyInbox from './pages/faculty/FacultyInbox';
import FacultyAnnouncements from './pages/faculty/FacultyAnnouncements';
import FacultyPulse from './pages/faculty/FacultyPulse';
import FacultyProfile from './pages/faculty/FacultyProfile';
import FacultyGrades from './pages/faculty/FacultyGrades';
import FacultyMaterials from './pages/faculty/FacultyMaterials';
import FacultyAssessments from './pages/faculty/FacultyAssessments';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminInbox from './pages/admin/AdminInbox';
import AdminPulse from './pages/admin/AdminPulse';
import AdminProfile from './pages/admin/AdminProfile';
import AdminTools from './pages/admin/AdminTools';
import AdminUserManagement from './pages/admin/AdminUserManagement';
import AdminRolesPermissions from './pages/admin/AdminRolesPermissions';
import AdminSettings from './pages/admin/AdminSettings';
import AdminDatabaseBackups from './pages/admin/AdminDatabaseBackups';
import AdminLogsReports from './pages/admin/AdminLogsReports';
import AdminSubjectApprovals from './pages/admin/AdminSubjectApprovals';
import AdminActivity from './pages/admin/AdminActivity';

function RequireRole({ allowedRole }) {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (role !== allowedRole) {
    const home = role === 'Admin' ? '/admin' : role === 'Faculty' ? '/faculty' : role === 'Student' ? '/student' : '/login';
    return <Navigate to={home} replace />;
  }

  return <Outlet />;
}

function App() {
  const location = useLocation();

  return (
    <main key={location.pathname} className="acapp-route-transition">
      <Routes location={location}>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route element={<RequireRole allowedRole="Student" />}>
      <Route path="/student/academic-details" element={<StudentAcademicDetails />} />

      {/* ── Student ── */}
      <Route path="/student" element={<StudentDashboard />} />
      <Route path="/student/classes" element={<MyClasses />} />
      <Route path="/student/class/:code" element={<StudentClassDetail />} />
      <Route path="/student/learning-materials" element={<StudentLearningMaterials />} />
      <Route path="/student/inbox" element={<StudentInbox />} />
      <Route path="/student/announcements" element={<Announcements />} />
      <Route path="/student/deadlines" element={<Deadlines />} />
      <Route path="/student/profile" element={<Profile />} />
      <Route path="/student/pulse" element={<StudentPulse />} />
      <Route path="/student/grades" element={<StudentGrades />} />
      <Route path="/student/schedule" element={<StudentSchedule />} />
      <Route path="/student/exams" element={<StudentExamSchedule />} />
      <Route path="/student/exams/:examId" element={<StudentExamDetails />} />
      <Route path="/student/modules/process-analysis" element={<StudentModuleDetails />} />
      <Route path="/student/resources" element={<StudentResources />} />
      <Route path="/student/orgs" element={<StudentOrgs />} />
      </Route>

      {/* ── Faculty ── */}
      <Route element={<RequireRole allowedRole="Faculty" />}>
      <Route path="/faculty" element={<FacultyDashboard />} />
      <Route path="/faculty/classes" element={<FacultyClasses />} />
      <Route path="/faculty/schedule" element={<FacultySchedule />} />
      <Route path="/faculty/inbox" element={<FacultyInbox />} />
      <Route path="/faculty/announcements" element={<FacultyAnnouncements />} />
      <Route path="/faculty/pulse" element={<FacultyPulse />} />
      <Route path="/faculty/profile" element={<FacultyProfile />} />
      <Route path="/faculty/grades" element={<FacultyGrades />} />
      <Route path="/faculty/subject-grades" element={<FacultyGrades initialWorkspace="grades" />} />
      <Route path="/faculty/assessment-scores" element={<FacultyGrades initialWorkspace="scores" />} />
      <Route path="/faculty/materials" element={<FacultyMaterials />} />
      <Route path="/faculty/exams" element={<FacultyAssessments assessmentType="Exams" />} />
      <Route path="/faculty/assignments" element={<FacultyAssessments assessmentType="Assignments" />} />
      <Route path="/faculty/assessments" element={<FacultyAssessments />} />
      </Route>

      {/* ── Admin ── */}
      <Route element={<RequireRole allowedRole="Admin" />}>
        <Route path="/admin"               element={<AdminDashboard />} />
        <Route path="/admin/inbox"         element={<AdminInbox />} />
        <Route path="/admin/pulse"         element={<AdminPulse />} />
        <Route path="/admin/profile"       element={<AdminProfile />} />
        <Route path="/admin/tools"         element={<AdminTools />} />
        <Route path="/admin/users"         element={<AdminUserManagement />} />
        <Route path="/admin/roles"         element={<AdminRolesPermissions />} />
        <Route path="/admin/settings"      element={<AdminSettings />} />
        <Route path="/admin/database"      element={<AdminDatabaseBackups />} />
        <Route path="/admin/logs"          element={<AdminLogsReports />} />
        <Route path="/admin/activity"      element={<AdminActivity />} />
        <Route path="/admin/classes"       element={<AdminSubjectApprovals />} />
        <Route path="/admin/subjects"      element={<AdminSubjectApprovals />} />
      </Route>
      </Routes>
    </main>
  );
}

export default App;

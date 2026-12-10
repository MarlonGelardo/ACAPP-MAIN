import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Routes, Route, useLocation } from 'react-router-dom';

const Welcome = lazy(() => import('./pages/Welcome'));
const Login = lazy(() => import('./pages/Login'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Register = lazy(() => import('./pages/Register'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));
const MyClasses = lazy(() => import('./pages/student/MyClasses'));
const StudentClassDetail = lazy(() => import('./pages/student/StudentClassDetail'));
const StudentLearningMaterials = lazy(() => import('./pages/student/StudentLearningMaterials'));
const Announcements = lazy(() => import('./pages/student/Announcements'));
const StudentInbox = lazy(() => import('./pages/student/StudentInbox'));
const Deadlines = lazy(() => import('./pages/student/Deadlines'));
const Profile = lazy(() => import('./pages/student/Profile'));
const StudentPulse = lazy(() => import('./pages/student/StudentPulse'));
const StudentGrades = lazy(() => import('./pages/student/StudentGrades'));
const StudentSchedule = lazy(() => import('./pages/student/StudentSchedule'));
const StudentResources = lazy(() => import('./pages/student/StudentResources'));
const StudentOrgs = lazy(() => import('./pages/student/StudentOrgs'));
const StudentExamSchedule = lazy(() => import('./pages/student/StudentExamSchedule'));
const StudentExamDetails = lazy(() => import('./pages/student/StudentExamDetails'));
const StudentAssessments = lazy(() => import('./pages/student/StudentAssessments'));
const StudentModuleDetails = lazy(() => import('./pages/student/StudentModuleDetails'));
const StudentAcademicDetails = lazy(() => import('./pages/student/StudentAcademicDetails'));
const FacultyDashboard = lazy(() => import('./pages/faculty/FacultyDashboard'));
const FacultyClasses = lazy(() => import('./pages/faculty/FacultyClasses'));
const FacultySchedule = lazy(() => import('./pages/faculty/FacultySchedule'));
const FacultyInbox = lazy(() => import('./pages/faculty/FacultyInbox'));
const FacultyAnnouncements = lazy(() => import('./pages/faculty/FacultyAnnouncements'));
const FacultyPulse = lazy(() => import('./pages/faculty/FacultyPulse'));
const FacultyProfile = lazy(() => import('./pages/faculty/FacultyProfile'));
const FacultyGrades = lazy(() => import('./pages/faculty/FacultyGrades'));
const FacultyMaterials = lazy(() => import('./pages/faculty/FacultyMaterials'));
const FacultyAssessments = lazy(() => import('./pages/faculty/FacultyAssessments'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminInbox = lazy(() => import('./pages/admin/AdminInbox'));
const AdminPulse = lazy(() => import('./pages/admin/AdminPulse'));
const AdminProfile = lazy(() => import('./pages/admin/AdminProfile'));
const AdminTools = lazy(() => import('./pages/admin/AdminTools'));
const AdminUserManagement = lazy(() => import('./pages/admin/AdminUserManagement'));
const AdminAccountApprovals = lazy(() => import('./pages/admin/AdminAccountApprovals'));
const AdminRolesPermissions = lazy(() => import('./pages/admin/AdminRolesPermissions'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminDatabaseBackups = lazy(() => import('./pages/admin/AdminDatabaseBackups'));
const AdminLogsReports = lazy(() => import('./pages/admin/AdminLogsReports'));
const AdminSubjectApprovals = lazy(() => import('./pages/admin/AdminSubjectApprovals'));
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'));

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
    <main
      key={location.pathname}
      className={`acapp-route-transition${location.pathname.endsWith('/inbox') ? ' acapp-route-no-motion' : ''}`}
    >
      <Suspense fallback={<div role="status" style={{ padding: 24, textAlign: 'center' }}>Loading page…</div>}>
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
      <Route path="/student/assessments" element={<StudentAssessments />} />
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
        <Route path="/admin/account-approvals" element={<AdminAccountApprovals />} />
        <Route path="/admin/roles"         element={<AdminRolesPermissions />} />
        <Route path="/admin/settings"      element={<AdminSettings />} />
        <Route path="/admin/database"      element={<AdminDatabaseBackups />} />
        <Route path="/admin/logs"          element={<AdminLogsReports />} />
        <Route path="/admin/activity"      element={<AdminActivity />} />
        <Route path="/admin/classes"       element={<AdminSubjectApprovals />} />
        <Route path="/admin/subjects"      element={<AdminSubjectApprovals />} />
      </Route>
      </Routes>
      </Suspense>
    </main>
  );
}

export default App;

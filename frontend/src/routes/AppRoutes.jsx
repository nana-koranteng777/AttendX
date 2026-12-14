import { Routes, Route, Navigate } from 'react-router-dom';
import Welcome from '../pages/Welcome';
import ChooseRole from '../pages/ChooseRole';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ResetPassword from '../pages/ResetPassword';
import ProtectedRoute from '../components/ProtectedRoute';
import StudentHome from '../pages/StudentHome';
import StudentCourses from '../pages/StudentCourses';
import StudentAttendance from '../pages/StudentAttendance';
import StudentHistory from '../pages/StudentHistory';
import LecturerHome from '../pages/LecturerHome';
import LecturerCourses from '../pages/LecturerCourses';
import CreateSession from '../pages/CreateSession';
import MonitorSession from '../pages/MonitorSession';
import LecturerRecords from '../pages/LecturerRecords';
import StudentDetails from '../pages/StudentDetails';
import LecturerReports from '../pages/LecturerReports';
import Profile from '../pages/Profile';
import Settings from '../pages/Settings';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/role" element={<ChooseRole />} />
      <Route path="/:role/login" element={<Login />} />
      <Route path="/:role/register" element={<Register />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student/home" element={<StudentHome />} />
        <Route path="/student/courses" element={<StudentCourses />} />
        <Route path="/student/courses/:courseId" element={<StudentCourses />} />
        <Route path="/student/attendance" element={<StudentAttendance />} />
        <Route path="/student/history" element={<StudentHistory />} />
        <Route path="/student/profile" element={<Profile role="student" />} />
        <Route path="/student/settings" element={<Settings role="student" />} />
      </Route>
      <Route element={<ProtectedRoute role="lecturer" />}>
        <Route path="/lecturer/home" element={<LecturerHome />} />
        <Route path="/lecturer/courses" element={<LecturerCourses />} />
        <Route path="/lecturer/courses/:courseId" element={<LecturerCourses />} />
        <Route path="/lecturer/sessions/new" element={<CreateSession />} />
        <Route path="/lecturer/sessions/:sessionId" element={<MonitorSession />} />
        <Route path="/lecturer/records" element={<LecturerRecords />} />
        <Route path="/lecturer/students/:studentId" element={<StudentDetails />} />
        <Route path="/lecturer/reports" element={<LecturerReports />} />
        <Route path="/lecturer/profile" element={<Profile role="lecturer" />} />
        <Route path="/lecturer/settings" element={<Settings role="lecturer" />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

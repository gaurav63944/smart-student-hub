import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import AppLayout from '../layouts/AppLayout';
import { HomeRedirect, ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';
import Landing from '../pages/public/Landing';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';
import NotFound from '../pages/public/NotFound';
import SystemStatus from '../pages/public/SystemStatus';
import StudentDashboard from '../pages/student/StudentDashboard';
import FacultyDashboard from '../pages/faculty/FacultyDashboard';
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagement from '../pages/admin/UserManagement';
import ManagementDashboard from '../pages/admin/ManagementDashboard';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Landing />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>
      </Route>

      <Route path="app" element={<HomeRedirect />} />

      {/* Authenticated shell. Each role section is guarded on its own. */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="system" element={<SystemStatus />} />
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="student" element={<StudentDashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={['faculty']} />}>
            <Route path="faculty" element={<FacultyDashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="admin/users" element={<UserManagement />} />
          </Route>
          <Route element={<ProtectedRoute roles={['management']} />}>
            <Route path="management" element={<ManagementDashboard />} />
          </Route>
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

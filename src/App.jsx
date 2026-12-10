import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/useAuth";
import LoginForm from "./Pages/LoginForm";
import StudentDashboard from "./Pages/studentdashboard";
import AdminDashboard from "./Pages/AdminDashboard";
import TeacherDashboard from "./Pages/TeacherDashboard";
import SystemAdminDashboard from "./Pages/SystemAdminDashboard";

const DASHBOARD_PATHS = {
  student: "/student-dashboard",
  teacher: "/teacher-dashboard",
  school_admin: "/school-admin",
  system_admin: "/system-admin-dashboard",
};

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F6FA] text-slate-600">
      Checking your session…
    </main>
  );
}

function LoginRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  const dashboardPath = user && DASHBOARD_PATHS[user.role];
  return dashboardPath ? <Navigate to={dashboardPath} replace /> : <LoginForm />;
}

function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== role) {
    return <Navigate to={DASHBOARD_PATHS[user.role] ?? "/"} replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginRoute />} />
      <Route
        path="/student-dashboard"
        element={
          <ProtectedRoute role="student">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher-dashboard"
        element={
          <ProtectedRoute role="teacher">
            <TeacherDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute role="school_admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/school-admin"
        element={
          <ProtectedRoute role="school_admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/system-admin-dashboard"
        element={
          <ProtectedRoute role="system_admin">
            <SystemAdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

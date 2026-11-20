import { Routes, Route } from "react-router-dom";
import LoginForm from "./Pages/LoginForm";
import StudentDashboard from "./Pages/studentdashboard";
import AdminDashboard from "./Pages/AdminDashboard";
import TeacherDashboard from "./Pages/TeacherDashboard";
import SystemAdminDashboard from "./Pages/SystemAdminDashboard";

export default function App() {
  return (
    <Routes>
      {/* Login page */}
      <Route path="/" element={<LoginForm />} />

      <Route path="/student-dashboard" element={<StudentDashboard />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
      <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
      <Route path="/system-admin-dashboard" element={<SystemAdminDashboard />} />
    </Routes>
  );
}
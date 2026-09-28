import { Routes, Route } from "react-router-dom";
import LoginForm from "./Pages/LoginForm";
import StudentDashboard from "./Pages/studentdashboard";
import AdminDashboard from "./Pages/AdminDashboard";
import TeacherDashboard from "./Pages/TeacherDashboard";
import "./App.css";

export default function App() {
  return (
    <Routes>
      {/* Make the login form the default landing page */}
      <Route path="/" element={<LoginForm />} />

      {/* Changed path from "/dashboard" to "/student-dashboard" to match the login logic */}
      <Route path="/student-dashboard" element={<StudentDashboard />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
      <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
    </Routes>
  );
}
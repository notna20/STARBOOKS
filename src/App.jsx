import { Routes, Route } from "react-router-dom";
import RoleSelect from "./Pages/RoleSelect";
import LoginForm from "./Pages/LoginForm";
import StudentDashboard from "./Pages/studentdashboard"; // Import the dashboard
import "./App.css";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleSelect />} />
      <Route path="/login/:role" element={<LoginForm />} />
      <Route path="/dashboard" element={<StudentDashboard />} />{" "}
      {/* Add the route */}
    </Routes>
  );
}

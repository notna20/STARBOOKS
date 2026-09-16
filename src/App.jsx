import { Routes, Route } from "react-router-dom";
import RoleSelect from "./Pages/RoleSelect";
import LoginForm from "./Pages/LoginForm";
import "./App.css";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleSelect />} />
      <Route path="/login/:role" element={<LoginForm />} />
    </Routes>
  );
}

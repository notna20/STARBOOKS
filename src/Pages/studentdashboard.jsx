import { useState } from "react";
import { useNavigate } from "react-router-dom";
import QuizzesAssignments from "../Components/QuizzesAssignments";
import StudentLanding from "../Components/StudentLanding";
import SubjectAnnouncements from "../Components/SubjectAnnouncements";
import MessagingInterface from "../Components/MessagingInterface";
import StudyBuddy from "../Components/StudyBuddy";
import ModuleLibrary from "../Components/ModuleLibrary";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Home");
  const [selectedSubject, setSelectedSubject] = useState(null);

  const handleLogout = () => {
    navigate("/");
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        fontFamily: "sans-serif",
        backgroundColor: "#f4f7f6",
        width: "100vw",
      }}
    >
      {/* 1. Collapsible Sidebar */}
      <div
        style={{
          width: isSidebarOpen ? "250px" : "0px",
          backgroundColor: "#173f5f",
          color: "white",
          transition: "width 0.3s ease",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            padding: "20px",
            fontSize: "1.5rem",
            fontWeight: "bold",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          Starbooks
        </div>
        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "10px 0",
            flex: 1,
          }}
        >
          {[
            { id: "Home", icon: "🏠", label: "Home" },
            { id: "Module Library", icon: "📖", label: "Module Library" },
            { id: "Assignments", icon: "📋", label: "Assignments" },
            { id: "Study Buddy", icon: "✨", label: "Study Buddy" },
            { id: "Messaging", icon: "💬", label: "Messaging" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <a
                key={tab.id}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab(tab.id);
                  setSelectedSubject(null);
                }}
                style={{
                  ...navLinkStyle,
                  backgroundColor: isActive ? "rgba(255, 255, 255, 0.15)" : "transparent",
                  color: isActive ? "#ffffff" : "#d1d5db",
                  borderLeft: isActive ? "4px solid #0ea5e9" : "4px solid transparent",
                  fontWeight: isActive ? "bold" : "normal",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <span style={{ fontSize: "1.2rem" }}>{tab.icon}</span>
                <span>{tab.label}</span>
              </a>
            );
          })}
          
          <div style={{ marginTop: "auto", padding: "20px" }}>
            <button
              onClick={handleLogout}
              style={{
                width: "100%",
                padding: "10px",
                background: "#dc2626",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Logout
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content Wrapper */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* 2. Top Navigation Bar */}
        <header
          style={{
            height: "60px",
            backgroundColor: "#ffffff",
            borderBottom: "1px solid #ddd",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 20px",
          }}
        >
          {/* Sidebar Toggle Button */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            style={{
              padding: "8px 12px",
              cursor: "pointer",
              background: "#173f5f",
              border: "none",
              borderRadius: "4px",
              color: "white",
              fontWeight: "bold",
            }}
          >
            ☰ {isSidebarOpen ? "Close Menu" : "Open Menu"}
          </button>

          {/* Search Bar */}
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '0 20px' }}>
            <input 
              type="text" 
              placeholder="Search class sections, modules..." 
              style={{
                width: "100%",
                maxWidth: "400px",
                padding: "10px 16px",
                borderRadius: "20px",
                border: "1px solid #ccc",
                outline: "none",
                fontSize: "14px",
                backgroundColor: "#f9fafb",
                color: "#000"
              }} 
            />
          </div>

          {/* Profile and Logout */}
          <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
            <button
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "14px",
              }}
            >
              👤 example@student.edu Grade 7 AB-232
            </button>
          </div>
        </header>

        {/* 3. Main Dashboard Content (Updated Welcome Message) */}
        <main style={{ padding: 0, overflowY: "auto", flex: 1 }}>
          {selectedSubject ? (
            <SubjectAnnouncements subject={selectedSubject} onBack={() => setSelectedSubject(null)} />
          ) : activeTab === "Assignments" ? (
            <QuizzesAssignments />
          ) : activeTab === "Messaging" ? (
            <MessagingInterface />
          ) : activeTab === "Study Buddy" ? (
            <StudyBuddy />
          ) : activeTab === "Module Library" ? (
            <ModuleLibrary />
          ) : activeTab === "Home" ? (
            <StudentLanding onSelectSubject={setSelectedSubject} />
          ) : (
            <div style={{ padding: "30px" }}>
              <h2 style={{ marginTop: 0, color: "#173f5f" }}>
                Welcome to Starbooks!
              </h2>

              <div
                style={{
                  marginTop: "20px",
                  padding: "25px",
                  background: "white",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                <p
                  style={{
                    margin: 0,
                    color: "#444",
                    fontSize: "1.1rem",
                    lineHeight: "1.6",
                  }}
                >
                  We're glad to have you here. Use the sidebar menu to navigate
                  through your announcements, learning activities, and course feed.
                  If you need any help finding your way around, feel free to ask the
                  AI guide in the bottom right corner!
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <div
          style={{
            textAlign: "center",
            padding: "1rem",
            marginTop: "auto",
            backgroundColor: "#1e3a5f", // Dark blue background
            color: "white", // White text
            fontSize: "0.875rem",
          }}
        >
          Starbooks prototype Restart 2026
        </div>
      </div>

    </div>
  );
}

const navLinkStyle = {
  color: "#d1d5db",
  textDecoration: "none",
  padding: "12px 20px",
  display: "block",
  transition: "background 0.2s",
};

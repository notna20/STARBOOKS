import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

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
          <a href="#" style={navLinkStyle}>
            Home
          </a>
          <a href="#" style={navLinkStyle}>
            Manage Classes
          </a>
          <a href="#" style={navLinkStyle}>
            Student Progress
          </a>
          <a href="#" style={navLinkStyle}>
            Module Editor
          </a>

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

          {/* Profile */}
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
              👤 teacher@school.edu
            </button>
          </div>
        </header>

        {/* 3. Main Dashboard Content */}
        <main style={{ padding: "30px", overflowY: "auto", flex: 1 }}>
          <header style={styles.header}>
            <h1 style={{ margin: "0 0 5px 0", color: "#173f5f" }}>Teacher Dashboard</h1>
            <p style={{ margin: 0, color: "#666" }}>Welcome to the STARBOOKS Educator Portal</p>
          </header>

          <div style={styles.grid}>
            {/* Placeholder for Student Stats */}
            <div style={styles.card}>
              <h2 style={{marginTop: 0}}>Class Overview</h2>
              <p>
                <strong>Total Students:</strong> 24
              </p>
              <p>
                <strong>Active Today:</strong> 15
              </p>
            </div>

            {/* Placeholder for Recent Activity */}
            <div style={styles.card}>
              <h2 style={{marginTop: 0}}>Recent Activity</h2>
              <ul style={{ paddingLeft: "20px", margin: 0 }}>
                <li>Juan D. completed "Science Module 1"</li>
                <li>Maria C. submitted an assignment</li>
                <li>New module materials uploaded</li>
              </ul>
            </div>
          </div>
        </main>

        {/* Footer */}
        <div
          style={{
            textAlign: "center",
            padding: "1rem",
            marginTop: "auto",
            backgroundColor: "#1e3a5f",
            color: "white",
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

const styles = {
  header: {
    borderBottom: "2px solid #eaeaea",
    paddingBottom: "15px",
    marginBottom: "25px",
  },
  grid: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
  },
  card: {
    flex: "1 1 300px",
    padding: "20px",
    border: "1px solid #e0e0e0",
    borderRadius: "8px",
    backgroundColor: "#ffffff",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
  },
};

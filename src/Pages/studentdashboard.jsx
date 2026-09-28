import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);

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
          }}
        >
          <a href="#" style={navLinkStyle}>
            Home
          </a>
          <a href="#" style={navLinkStyle}>
            Announcements
          </a>
          <a href="#" style={navLinkStyle}>
            Learning Activities
          </a>
          <a href="#" style={navLinkStyle}>
            Course Feed
          </a>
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
                backgroundColor: "#f9fafb"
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
            <button
              onClick={handleLogout}
              style={{
                padding: "6px 12px",
                background: "#dc2626",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          </div>
        </header>

        {/* 3. Main Dashboard Content (Updated Welcome Message) */}
        <main style={{ padding: "30px", overflowY: "auto", flex: 1 }}>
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

      {/* 4. Floating AI Agent Chat Widget */}
      <div
        style={{
          position: "fixed",
          bottom: "25px",
          right: "25px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          zIndex: 1000,
        }}
      >
        {isChatOpen && (
          <div
            style={{
              width: "320px",
              height: "450px",
              backgroundColor: "white",
              borderRadius: "12px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
              marginBottom: "15px",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                background: "#0ea5e9",
                color: "white",
                padding: "15px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Starbooks AI Guide</span>
              <button
                onClick={() => setIsChatOpen(false)}
                style={{
                  background: "transparent",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                ✖
              </button>
            </div>

            <div
              style={{
                flex: 1,
                padding: "15px",
                overflowY: "auto",
                background: "#f8fafc",
              }}
            >
              <div
                style={{
                  background: "#e0f2fe",
                  color: "#0369a1",
                  padding: "10px 15px",
                  borderRadius: "12px 12px 12px 0",
                  display: "inline-block",
                  maxWidth: "80%",
                  marginBottom: "10px",
                }}
              >
                Hello! Need help navigating the portal or finding study
                materials?
              </div>
            </div>

            <div
              style={{
                padding: "15px",
                borderTop: "1px solid #eee",
                display: "flex",
                gap: "10px",
                background: "white",
              }}
            >
              <input
                type="text"
                placeholder="Ask me anything..."
                style={{
                  flex: 1,
                  padding: "10px",
                  border: "1px solid #ddd",
                  borderRadius: "20px",
                  outline: "none",
                }}
              />
              <button
                style={{
                  padding: "10px 15px",
                  background: "#0ea5e9",
                  color: "white",
                  border: "none",
                  borderRadius: "20px",
                  cursor: "pointer",
                }}
              >
                Send
              </button>
            </div>
          </div>
        )}

        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          style={{
            width: "65px",
            height: "65px",
            borderRadius: "50%",
            backgroundColor: "#0ea5e9",
            color: "white",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 6px 16px rgba(14, 165, 233, 0.4)",
            fontSize: "28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "transform 0.2s",
          }}
        >
          {isChatOpen ? "⬇" : "💬"}
        </button>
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

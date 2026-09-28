import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Mock data for initial display
  const [users, setUsers] = useState([
    { id: 1, username: "jdelacruz", role: "Student", status: "Active" },
    { id: 2, username: "msantos", role: "Teacher", status: "Active" },
  ]);

  // States for the Add User form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUser, setNewUser] = useState({
    username: "",
    role: "Student",
    password: "",
  });

  const handleLogout = () => {
    navigate("/");
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    const addedUser = {
      id: users.length + 1,
      username: newUser.username,
      role: newUser.role,
      status: "Active",
    };
    setUsers([...users, addedUser]);
    setNewUser({ username: "", role: "Student", password: "" });
    setShowAddForm(false);
    alert(`Account for ${addedUser.username} created successfully!`);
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
          Starbooks Admin
        </div>
        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "10px 0",
            flex: 1,
          }}
        >
          <a
            href="#"
            style={{
              ...navLinkStyle,
              backgroundColor: "rgba(255,255,255,0.1)",
              color: "white",
            }}
          >
            Manage Users
          </a>
          <a href="#" style={navLinkStyle}>
            System Settings
          </a>
          <a href="#" style={navLinkStyle}>
            Database Backups
          </a>
          <a href="#" style={navLinkStyle}>
            Reports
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
              placeholder="Search users, settings..." 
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
              👤 admin_account
            </button>
          </div>
        </header>

        {/* 3. Main Admin Content */}
        <main style={{ padding: "30px", overflowY: "auto", flex: 1 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h2 style={{ margin: 0, color: "#173f5f" }}>User Management</h2>
            <button
              style={{
                padding: "10px 20px",
                backgroundColor: "#0ea5e9",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
              onClick={() => setShowAddForm(!showAddForm)}
            >
              {showAddForm ? "Cancel" : "+ Add New Account"}
            </button>
          </div>

          {/* Add User Form Container */}
          {showAddForm && (
            <div
              style={{
                marginBottom: "20px",
                padding: "25px",
                background: "white",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
              }}
            >
              <h3 style={{ marginTop: 0, color: "#444" }}>
                Create New Account
              </h3>
              <form
                onSubmit={handleAddUser}
                style={{ display: "flex", gap: "15px", alignItems: "flex-end" }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                    flex: 1,
                  }}
                >
                  <label style={{ fontSize: "14px", color: "#666" }}>
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    style={{
                      padding: "10px",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                    }}
                    value={newUser.username}
                    onChange={(e) =>
                      setNewUser({ ...newUser, username: e.target.value })
                    }
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                    flex: 1,
                  }}
                >
                  <label style={{ fontSize: "14px", color: "#666" }}>
                    Role
                  </label>
                  <select
                    style={{
                      padding: "10px",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                    }}
                    value={newUser.role}
                    onChange={(e) =>
                      setNewUser({ ...newUser, role: e.target.value })
                    }
                  >
                    <option value="Student">Student</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                    flex: 1,
                  }}
                >
                  <label style={{ fontSize: "14px", color: "#666" }}>
                    Temp Password
                  </label>
                  <input
                    type="password"
                    required
                    style={{
                      padding: "10px",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                    }}
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    height: "40px",
                  }}
                >
                  Save
                </button>
              </form>
            </div>
          )}

          {/* Users Table Container */}
          <div
            style={{
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
              overflow: "hidden",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "left",
              }}
            >
              <thead
                style={{
                  backgroundColor: "#f8fafc",
                  borderBottom: "2px solid #e2e8f0",
                }}
              >
                <tr>
                  <th style={tableHeaderStyle}>ID</th>
                  <th style={tableHeaderStyle}>Username</th>
                  <th style={tableHeaderStyle}>Role</th>
                  <th style={tableHeaderStyle}>Status</th>
                  <th style={tableHeaderStyle}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    style={{ borderBottom: "1px solid #e2e8f0" }}
                  >
                    <td style={tableCellStyle}>{user.id}</td>
                    <td style={tableCellStyle}>{user.username}</td>
                    <td style={tableCellStyle}>
                      <span
                        style={{
                          padding: "4px 8px",
                          borderRadius: "12px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          backgroundColor:
                            user.role === "Admin"
                              ? "#fef3c7"
                              : user.role === "Teacher"
                                ? "#e0e7ff"
                                : "#dcfce3",
                          color:
                            user.role === "Admin"
                              ? "#92400e"
                              : user.role === "Teacher"
                                ? "#3730a3"
                                : "#166534",
                        }}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td style={tableCellStyle}>
                      <span style={{ color: "#10b981", fontWeight: "bold" }}>
                        {user.status}
                      </span>
                    </td>
                    <td style={tableCellStyle}>
                      <button style={{ ...actionBtnStyle, color: "#0ea5e9" }}>
                        Edit
                      </button>
                      <button
                        style={{
                          ...actionBtnStyle,
                          color: "#ef4444",
                          marginLeft: "10px",
                        }}
                      >
                        Disable
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

// Reused styles from your Student Dashboard + Table Styles
const navLinkStyle = {
  color: "#d1d5db",
  textDecoration: "none",
  padding: "12px 20px",
  display: "block",
  transition: "background 0.2s",
};

const tableHeaderStyle = {
  padding: "15px 20px",
  color: "#475569",
  fontWeight: "bold",
  fontSize: "14px",
};

const tableCellStyle = {
  padding: "15px 20px",
  color: "#334155",
};

const actionBtnStyle = {
  background: "none",
  border: "none",
  cursor: "pointer",
  fontWeight: "bold",
  textDecoration: "underline",
};

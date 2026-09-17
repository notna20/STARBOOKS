import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function RoleSelect() {
  // Track the active user selection ('student', 'teacher', or null if unselected)
  const [selectedRole, setSelectedRole] = useState(null);

  // Hook for programmatic navigation between routes
  const navigate = useNavigate();

  // Navigate to the role-specific login page once a valid role is chosen
  const handleContinue = () => {
    if (!selectedRole) return; // Prevent navigation if no selection was made
    navigate(`/login/${selectedRole}`);
  };

  return (
    <main className="role-container">
      <div className="card-wrapper">
        {/* Header: Branding and instructions */}
        <header className="header-section">
          <div className="brand-badge">STARBOOKS</div>
          <h1 className="title">Welcome! Choose your role</h1>
          <p className="subtitle">
            Select whether you are logging in as a student or a teacher to
            continue.
          </p>
        </header>

        {/* Role Cards: Selectable options */}
        <div className="roles-grid">
          {/* Student Role Card */}
          <button
            type="button"
            className={`role-card ${selectedRole === "student" ? "active" : ""}`}
            onClick={() => setSelectedRole("student")}
          >
            <div className="icon-circle">
              {/* Graduation Cap Icon */}
              <svg
                className="role-icon"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 14l9-5-9-5-9 5 9 5z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                />
              </svg>
            </div>
            <h2 className="role-name">I am a Student</h2>
            <p className="role-description">
              Access coursework, view enrolled classes, and monitor your
              academic progress.
            </p>
            {/* Visual selection status */}
            <span className="select-indicator">
              {selectedRole === "student" ? "Selected" : "Select"}
            </span>
          </button>

          {/* Teacher Role Card */}
          <button
            type="button"
            className={`role-card ${selectedRole === "teacher" ? "active" : ""}`}
            onClick={() => setSelectedRole("teacher")}
          >
            <div className="icon-circle">
              {/* Briefcase/Presentation Icon */}
              <svg
                className="role-icon"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <h2 className="role-name">I am a Teacher</h2>
            <p className="role-description">
              Manage student rosters, post materials, and evaluate submissions.
            </p>
            {/* Visual selection status */}
            <span className="select-indicator">
              {selectedRole === "teacher" ? "Selected" : "Select"}
            </span>
          </button>
        </div>

        {/* Form Submission / Next Step */}
        <div className="action-area">
          <button
            type="button"
            className="continue-btn"
            disabled={!selectedRole} // Stay disabled until a role is clicked
            onClick={handleContinue}
          >
            Continue as {/* Capitalize the role name for the button label */}
            {selectedRole
              ? selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)
              : "..."}
          </button>
        </div>
      </div>
    </main>
  );
}

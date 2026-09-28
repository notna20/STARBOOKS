import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

export default function LoginForm() {
  const { role } = useParams(); // 'student', 'teacher', or 'admin'
  const isAdmin = role === "admin";
  const isTeacher = role === "teacher";
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm();

  // Dynamic text variables based on the selected role
  const idLabel = isAdmin
    ? "Admin Username or Email"
    : isTeacher
      ? "Faculty / Employee ID or Email"
      : "Student ID or Institutional Email";
  const idPlaceholder = isAdmin
    ? "e.g., admin@school.edu"
    : isTeacher
      ? "e.g., T-2024-001 or name@school.edu"
      : "e.g., 2023-10045 or student@school.edu";

  const onSubmit = (data) => {
    // Extract the email and convert to lowercase to avoid case-sensitivity issues
    const email = data.identifier.trim().toLowerCase();

    // Route dynamically based strictly on the email entered
    if (email === "admin@school.edu") {
      navigate("/admin-dashboard");
    } else if (email === "teacher@school.edu") {
      navigate("/teacher-dashboard");
    } else if (email === "student@school.edu") {
      navigate("/student-dashboard");
    } else {
      // Trigger a form error if the email doesn't match the mock accounts
      setError("identifier", {
        type: "manual",
        message: "Account not found. Please use a recognized school email.",
      });
    }
  };

  return (
    <main className="role-container">
      <div className="card-wrapper" style={{ maxWidth: "460px" }}>
        <header className="header-section">
          <div className="brand-badge">STARBOOK</div>
          <h1 className="title" style={{ textTransform: "capitalize" }}>
            {role || "Portal"} Login
          </h1>
          <p className="subtitle">
            Please enter your school-issued credentials to continue.
          </p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          {/* Dynamic ID or email input */}
          <div className="form-group">
            <label className="form-label">{idLabel}</label>
            <input
              type="text"
              className={`form-input ${errors.identifier ? "input-error" : ""}`}
              placeholder={idPlaceholder}
              {...register("identifier", {
                required: "Your ID or email is required",
              })}
            />
            {errors.identifier && (
              <span className="error-text">{errors.identifier.message}</span>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Temporary / Master Password</label>
            <input
              type="password"
              className={`form-input ${errors.password ? "input-error" : ""}`}
              placeholder="••••••••"
              {...register("password", {
                required: "Password provided by admin is required",
              })}
            />
            {errors.password && (
              <span className="error-text">{errors.password.message}</span>
            )}
          </div>

          <button
            type="submit"
            className="continue-btn"
            style={{
              alignSelf: "center",
              width: "max-content",
              marginTop: "1rem",
            }}
          >
            Login
          </button>
        </form>

        {/* Notice for private admin-provisioned app */}
        <div className="admin-notice">
          <p>
            Accounts are provisioned by system administrators. If you do not
            have credentials or need a password reset, please contact IT support
            or the registrar.
          </p>
        </div>
        {/* 3. Paste the footer right here at the end, inside the main wrapper */}
      <div style={{
        textAlign: "center",
        padding: "1rem",
        marginTop: "auto", // This pushes the footer to the bottom
        color: "#6c757d", 
        fontSize: "0.875rem"
      }}>
        Starbooks prototype Restart 2026
      </div>
      </div>
    </main>
  );
}

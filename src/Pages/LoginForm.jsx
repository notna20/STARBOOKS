import { useParams, Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

export default function LoginForm() {
  const { role } = useParams(); // 'student' or 'teacher'
  const isTeacher = role === "teacher";
  const navigate = useNavigate(); // Added navigate hook

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => {
    console.log(`Authenticating ${role}:`, data);

    // Redirects to the dashboard instead of showing an alert
    navigate("/dashboard");
  };

  return (
    <main className="role-container">
      <div className="card-wrapper" style={{ maxWidth: "460px" }}>
        <header className="header-section">
          <div className="brand-badge">STARBOOK</div>
          <h1 className="title" style={{ textTransform: "capitalize" }}>
            {role} Portal Login
          </h1>
          <p className="subtitle">
            Please enter your school-issued credentials to continue.
          </p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          {/* Admin-issued ID or institutional email */}
          <div className="form-group">
            <label className="form-label">
              {isTeacher
                ? "Faculty / Employee ID or Email"
                : "Student ID or Institutional Email"}
            </label>
            <input
              type="text"
              className={`form-input ${errors.identifier ? "input-error" : ""}`}
              placeholder={
                isTeacher
                  ? "e.g., T-2024-001 or name@school.edu"
                  : "e.g., 2023-10045 or student@school.edu"
              }
              {...register("identifier", {
                required: "Your school ID or email is required",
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
            Log In to {isTeacher ? "Teacher Portal" : "Student Portal"}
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

        <div style={{ textAlign: "center", marginTop: "1.25rem" }}>
          <Link
            to="/"
            style={{
              color: "var(--primary)",
              fontSize: "0.9rem",
              textDecoration: "none",
            }}
          >
            ← Change Role
          </Link>
        </div>
      </div>
    </main>
  );
}

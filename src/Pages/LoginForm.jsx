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
    <main className="flex items-center justify-center min-h-screen bg-gray-50 p-4 font-sans">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-[460px] flex flex-col relative border border-gray-100">
        <header className="text-center mb-8">
          <div className="inline-block bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-full text-xs mb-4 tracking-widest uppercase">
            STARBOOK
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 capitalize">
            {role || "Portal"} Login
          </h1>
          <p className="text-gray-500 text-sm">
            Please enter your school-issued credentials to continue.
          </p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {/* Dynamic ID or email input */}
          <div className="flex flex-col text-left">
            <label className="text-sm font-semibold text-gray-700 mb-1">{idLabel}</label>
            <input
              type="text"
              className={`w-full px-4 py-2 border rounded-lg outline-none transition-all ${
                errors.identifier 
                  ? "border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500" 
                  : "border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              }`}
              placeholder={idPlaceholder}
              {...register("identifier", {
                required: "Your ID or email is required",
              })}
            />
            {errors.identifier && (
              <span className="text-red-500 text-xs mt-1 font-medium">{errors.identifier.message}</span>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col text-left">
            <label className="text-sm font-semibold text-gray-700 mb-1">Temporary / Master Password</label>
            <input
              type="password"
              className={`w-full px-4 py-2 border rounded-lg outline-none transition-all ${
                errors.password 
                  ? "border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500" 
                  : "border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              }`}
              placeholder="••••••••"
              {...register("password", {
                required: "Password provided by admin is required",
              })}
            />
            {errors.password && (
              <span className="text-red-500 text-xs mt-1 font-medium">{errors.password.message}</span>
            )}
          </div>

          <button
            type="submit"
            className="bg-indigo-600 text-white font-bold py-2 px-8 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm self-center mt-4 w-max"
          >
            Login
          </button>
        </form>

        {/* Notice for private admin-provisioned app */}
        <div className="mt-8 p-4 bg-yellow-50 text-yellow-800 text-xs rounded-lg text-center border border-yellow-200">
          <p>
            Accounts are provisioned by system administrators. If you do not
            have credentials or need a password reset, please contact IT support
            or the registrar.
          </p>
        </div>
        
        {/* Footer */}
        <div className="text-center p-4 mt-auto text-gray-500 text-sm border-t border-gray-100 mt-6 pt-6">
          Starbooks prototype Restart 2026
        </div>
      </div>
    </main>
  );
}

import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import heroBg from "../assets/starbooksbackground.jpg";
import starbooksLogo from "../assets/starbookslogo.svg";
import { useAuth } from "../auth/useAuth";

const DASHBOARD_PATHS = {
  student: "/student-dashboard",
  teacher: "/teacher-dashboard",
  school_admin: "/admin-dashboard",
  system_admin: "/system-admin-dashboard",
};

export default function LoginForm() {
  const navigate = useNavigate();
  const { login, error: authError } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const user = await login(data.email.trim().toLowerCase(), data.password);
      const destination = DASHBOARD_PATHS[user.role];

      if (!destination) {
        setError("root", {
          type: "manual",
          message: "This account does not have an assigned dashboard.",
        });
      } else {
        navigate(destination, { replace: true });
      }
    } catch (loginError) {
      setError("root", {
        type: "manual",
        message:
          loginError instanceof Error ? loginError.message : "Unable to sign in.",
      });
    }
  };

  return (
    <main
      className="flex items-center justify-center min-h-screen p-4 font-sans bg-cover bg-center bg-white"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      <div className="bg-white/80 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-2xl shadow-rose-900/10 w-full max-w-[460px] flex flex-col relative border border-white/60">

        {/* Header */}
        <header className="text-center mb-10">
          <div className="flex flex-col items-center justify-center mb-6 gap-3">
            <img
              src={starbooksLogo}
              alt="Starbooks Logo"
              className="w-20 h-20 object-contain bg-white rounded-full p-2 shadow-lg shadow-rose-500/20"
            />
            <div className="inline-block bg-gradient-to-r from-rose-400 to-orange-400 text-white font-bold px-4 py-1.5 rounded-full text-xs tracking-[0.2em] shadow-md shadow-rose-500/20">
              STARBOOKS
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800 mb-2 tracking-tight">
            Portal Login
          </h1>
          <p className="text-gray-500 text-sm font-medium">
            Please enter your school-issued credentials.
          </p>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">

          {/* Email */}
          <div className="flex flex-col text-left">
            <label className="text-sm font-bold text-gray-700 mb-1.5 ml-1">
              School email
            </label>
            <input
              type="email"
              className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border rounded-xl outline-none transition-all duration-300 ${
                errors.email
                  ? "border-red-400 focus:ring-2 focus:ring-red-400 focus:border-red-400 bg-red-50/50"
                  : "border-white/80 focus:ring-2 focus:ring-rose-400 focus:border-rose-400 focus:bg-white shadow-sm hover:border-gray-300"
              }`}
              placeholder="e.g., student@school.edu.ph"
              autoComplete="username"
              {...register("email", {
                required: "Your school email is required",
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: "Enter a valid email address",
                },
              })}
            />
            {errors.email && (
              <span className="text-red-500 text-xs mt-1.5 font-semibold ml-1">
                {errors.email.message}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col text-left">
            <label className="text-sm font-bold text-gray-700 mb-1.5 ml-1">
              Password
            </label>
            <input
              type="password"
              className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border rounded-xl outline-none transition-all duration-300 ${
                errors.password
                  ? "border-red-400 focus:ring-2 focus:ring-red-400 focus:border-red-400 bg-red-50/50"
                  : "border-white/80 focus:ring-2 focus:ring-rose-400 focus:border-rose-400 focus:bg-white shadow-sm hover:border-gray-300"
              }`}
              placeholder="••••••••"
              autoComplete="current-password"
              {...register("password", {
                required: "Password is required",
              })}
            />
            {errors.password && (
              <span className="text-red-500 text-xs mt-1.5 font-semibold ml-1">
                {errors.password.message}
              </span>
            )}
          </div>

          {(errors.root || authError) && (
            <p role="alert" className="text-sm font-semibold text-red-600">
              {errors.root?.message ?? authError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold py-3.5 px-8 rounded-xl hover:from-rose-600 hover:to-orange-600 transition-all duration-300 shadow-lg shadow-rose-500/30 transform hover:-translate-y-0.5 mt-4 text-base"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Notice */}
        <div className="mt-8 p-4 bg-white/40 backdrop-blur-md text-gray-600 text-xs rounded-xl text-center border border-white/50 leading-relaxed shadow-sm">
          Accounts are provisioned by system administrators. If you do not
          have credentials, please contact IT support.
        </div>

        {/* Footer */}
        <div className="text-center mt-6 pt-6 text-gray-400/80 text-xs font-medium border-t border-gray-200/50">
          Starbooks prototype Restart 2026
        </div>
      </div>
    </main>
  );
}

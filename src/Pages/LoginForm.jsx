import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import starbooksLogo from "../assets/STARBOOKS LOGO DOST.png";
import dostStiiLogo from "../assets/DOST-STII.png";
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
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const user = await login(data.username.trim().toLowerCase(), data.password);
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
      className="relative flex min-h-screen flex-col bg-[#F0F6FA] p-4 font-sans"
      style={{
        backgroundImage:
          "radial-gradient(circle at 12% 18%, rgba(0, 153, 216, 0.12), transparent 32%), radial-gradient(circle at 88% 80%, rgba(250, 204, 21, 0.14), transparent 30%), radial-gradient(circle at 88% 12%, rgba(225, 29, 72, 0.05), transparent 24%)",
      }}
    >
      <div className="absolute -top-3 left-2 z-10 sm:-top-4 sm:left-3">
        <img
          src={dostStiiLogo}
          alt="DOST-STII — OneDOST4U: Solutions and Opportunities for All"
          className="h-auto w-[220px] object-contain sm:w-[290px] md:w-[330px]"
        />
      </div>
      <div className="h-24 shrink-0 sm:h-28" aria-hidden="true" />
      <div className="flex flex-1 items-center justify-center">
        <div className="relative flex w-full max-w-[460px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/10 sm:p-10">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-1.5 overflow-hidden">
            <span className="flex-1 bg-[#0099D8]" />
            <span className="flex-1 bg-[#F59E0B]" />
            <span className="flex-1 bg-[#DC2626]" />
          </div>

        {/* Header */}
        <header className="text-center mb-10">
          <div className="flex flex-col items-center justify-center mb-6 gap-3">
            <img
              src={starbooksLogo}
              alt="Starbooks Logo"
              className="h-20 w-20 rounded-full bg-white object-contain p-2 shadow-lg shadow-cyan-700/15 ring-4 ring-[#0099D8]/10"
            />
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0099D8]/20 bg-[#0099D8]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#0077B6]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
              STARBOOKS
            </div>
          </div>
          <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-slate-800">
            Portal Login
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Please enter your school-issued credentials.
          </p>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">

          {/* Username */}
          <div className="flex flex-col text-left">
            <label className="mb-1.5 ml-1 text-sm font-bold text-slate-700">
              Username
            </label>
            <input
              type="text"
              className={`w-full rounded-xl border bg-white px-4 py-3 text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 ${
                errors.username
                  ? "border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20"
                  : "border-slate-200 shadow-sm hover:border-slate-300 focus:border-[#0099D8] focus:ring-2 focus:ring-[#0099D8]/20"
              }`}
              placeholder="Enter your username"
              autoComplete="username"
              {...register("username", {
                required: "Your username is required",
              })}
            />
            {errors.username && (
              <span className="ml-1 mt-1.5 text-xs font-semibold text-red-600">
                {errors.username.message}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col text-left">
            <label className="mb-1.5 ml-1 text-sm font-bold text-slate-700">
              Password
            </label>
            <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className={`w-full rounded-xl border bg-white py-3 pl-4 pr-12 text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 ${
                errors.password
                  ? "border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20"
                  : "border-slate-200 shadow-sm hover:border-slate-300 focus:border-[#0099D8] focus:ring-2 focus:ring-[#0099D8]/20"
              }`}
              placeholder="••••••••"
              autoComplete="current-password"
              {...register("password", {
                required: "Password is required",
              })}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:text-[#0077B6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0099D8]/40"
            >
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                {showPassword ? (
                  <>
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A10.9 10.9 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.4-2.4 3.5M6.2 6.2C4.3 7.4 3 9.3 2.5 12c1 2.8 4.5 7 9.5 7 1.1 0 2.2-.2 3.1-.6" />
                  </>
                ) : (
                  <>
                    <path d="M2.5 12s3.2-7 9.5-7 9.5 7 9.5 7-3.2 7-9.5 7-9.5-7-9.5-7z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </>
                )}
              </svg>
            </button>
            </div>
            {errors.password && (
              <span className="ml-1 mt-1.5 text-xs font-semibold text-red-600">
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
            className="mt-4 w-full rounded-xl bg-[#0099D8] px-8 py-3.5 text-base font-semibold text-white shadow-md shadow-cyan-500/20 transition-all hover:-translate-y-0.5 hover:bg-[#007EB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0099D8]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Notice */}
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs leading-relaxed text-slate-600 shadow-sm">
          Accounts are provisioned by system administrators. If you do not
          have credentials, please contact IT support.
        </div>

        {/* Footer */}
        <div className="mt-6 border-t border-slate-200 pt-6 text-center text-xs font-medium text-slate-400">
          Starbooks prototype Restart 2026
        </div>
        </div>
      </div>
    </main>
  );
}

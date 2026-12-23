
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { register } from "../../services/api";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password.length > 72) {
      setError("Password must not exceed 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        name: trimmedName,
        email: normalizedEmail,
        password,
      });

      if (!result.success) {
        setError(result.message || "Registration failed. Please try again.");
        return;
      }

      setSuccess("Account created successfully! Redirecting to sign in...");

      window.setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: { registeredEmail: normalizedEmail },
        });
      }, 1200);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-sm text-white placeholder-gray-500 outline-none transition-all focus:border-cyan-500/50 focus:bg-white/10 focus:ring-1 focus:ring-cyan-500/50 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-black text-white selection:bg-cyan-500/30">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="/assets/auth-bg.jpg"
          alt="Developer Workspace"
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/80" />
        <div className="absolute inset-0 bg-blue-900/10 mix-blend-color-burn" />
      </div>

      <div className="relative z-10 grid min-h-screen w-full lg:grid-cols-2">
        {/* Left side */}
        <section className="hidden flex-col justify-between p-10 lg:flex xl:p-14">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link to="/" className="group flex w-fit items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-xl font-bold text-white shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all duration-300 group-hover:shadow-[0_0_30px_rgba(34,211,238,0.6)]">
                D
              </div>
              <span className="bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
                DevFlow
              </span>
            </Link>
          </motion.div>

          <motion.div
            className="mb-10"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white drop-shadow-lg xl:text-6xl">
              One workspace.
              <span className="block bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Everything you need.
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-gray-300 drop-shadow">
              Organize projects, collaborate in real time, connect GitHub, use
              AI-powered insights and understand your entire development
              workflow.
            </p>
          </motion.div>
        </section>

        {/* Registration panel */}
        <section className="flex items-center justify-center overflow-y-auto p-6 sm:p-10 lg:p-14">
          <motion.div
            className="relative my-auto w-full max-w-[440px] overflow-hidden rounded-3xl border border-white/10 bg-black/40 p-8 shadow-[0_0_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:p-10"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="pointer-events-none absolute left-1/2 top-0 h-20 w-3/4 -translate-x-1/2 bg-cyan-500/20 blur-[50px]" />

            {/* Mobile logo */}
            <div className="mb-10 flex justify-center lg:hidden">
              <Link to="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-lg font-bold text-white shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                  D
                </div>
                <span className="text-xl font-bold tracking-tight text-white">
                  DevFlow
                </span>
              </Link>
            </div>

            {/* Tabs */}
            <div className="mb-10 flex items-center gap-6 border-b border-white/10 pb-4">
              <Link
                to="/login"
                className="text-sm font-medium text-gray-400 transition-colors hover:text-white"
              >
                Sign In
              </Link>
              <div className="relative">
                <span className="text-sm font-semibold text-white">
                  Create Account
                </span>
                <div className="absolute -bottom-[17px] left-0 h-0.5 w-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white">Create Account</h2>
              <p className="mt-2 text-sm text-gray-400">
                Join DevFlow and start building.
              </p>
            </div>

            {/* Feedback */}
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300"
              >
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Form */}
            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="text-xs font-semibold uppercase tracking-wider text-gray-400"
                >
                  Full name
                </label>
                <div className="relative mt-2">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <User size={18} />
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Your full name"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className={inputClass}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="text-xs font-semibold uppercase tracking-wider text-gray-400"
                >
                  Email address
                </label>
                <div className="relative mt-2">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <Mail size={18} />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={inputClass}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="text-xs font-semibold uppercase tracking-wider text-gray-400"
                >
                  Password
                </label>
                <div className="relative mt-2">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <Lock size={18} />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={inputClass}
                    disabled={loading}
                    minLength={8}
                    maxLength={72}
                    required
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Use at least 8 characters.
                </p>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="text-xs font-semibold uppercase tracking-wider text-gray-400"
                >
                  Confirm Password
                </label>
                <div className="relative mt-2">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <Lock size={18} />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    className={inputClass}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Terms */}
              <label className="group flex cursor-pointer items-start gap-3 pt-2">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(event) => setAcceptedTerms(event.target.checked)}
                  disabled={loading}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-cyan-400"
                />
                <span className="text-xs leading-5 text-gray-400">
                  I agree to the{" "}
                  <button
                    type="button"
                    className="font-medium text-cyan-400 transition-colors hover:text-cyan-300"
                    onClick={() =>
                      setError("Terms of Service page is not configured yet.")
                    }
                  >
                    Terms of Service
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    className="font-medium text-cyan-400 transition-colors hover:text-cyan-300"
                    onClick={() =>
                      setError("Privacy Policy page is not configured yet.")
                    }
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-sm font-semibold text-white shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight
                      size={16}
                      strokeWidth={2.5}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Security */}
            <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-gray-500">
              <ShieldCheck size={16} className="text-cyan-500/80" />
              Secure account creation
            </div>

            {/* Mobile home link */}
            <div className="mt-6 text-center lg:hidden">
              <Link
                to="/"
                className="inline-block text-xs font-medium text-gray-600 transition hover:text-gray-400"
              >
                ← Back to homepage
              </Link>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}

export default Register;

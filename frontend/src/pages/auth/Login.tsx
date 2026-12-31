
import { useState, type FormEvent } from "react";
import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  ArrowRight,
  ShieldCheck,
  Mail,
  Lock,
} from "lucide-react";

import { motion } from "framer-motion";

import {
  login,
  startGitHubLogin,
} from "../../services/api";

import { useAuth } from "../../context/useAuth";

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { loginWithToken } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  const [error, setError] = useState("");

  // ============================================
  // GITHUB OAUTH ERROR HANDLING
  // ============================================

  const githubError = searchParams.get("github_error");

  const githubErrorMessages: Record<string, string> = {
    authorization_denied:
      "GitHub authorization was cancelled. Please try again.",

    missing_code:
      "GitHub did not return an authorization code. Please try again.",

    invalid_state:
      "GitHub authentication session expired or is invalid. Please try again.",

    verified_email_required:
      "Your GitHub account must have a verified primary email address.",

    email_already_registered:
      "An account with this email already exists. Sign in using your email and password, then connect GitHub from Settings.",

    account_inactive:
      "Your DevFlow account is currently inactive. Please contact support.",

    login_failed:
      "GitHub login failed. Please try again.",
  };

  const displayedError = githubError
    ? githubErrorMessages[githubError] ||
      "Unable to sign in with GitHub. Please try again."
    : error;

  // ============================================
  // EMAIL AND PASSWORD LOGIN
  // ============================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await login({
        email,
        password,
      });

      if (!result.success || !result.data?.token) {
        throw new Error(
          result.message || "Login failed.",
        );
      }

      await loginWithToken(result.data.token);

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  // ============================================
  // GITHUB LOGIN / SIGNUP
  // ============================================

  async function handleGitHubLogin() {
    setError("");
    setGithubLoading(true);

    try {
      const result = await startGitHubLogin();

      if (
        !result.success ||
        !result.authorizationUrl
      ) {
        throw new Error(
          "Unable to start GitHub authentication. Please try again.",
        );
      }

      // Redirect user to GitHub OAuth authorization.
      window.location.assign(result.authorizationUrl);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to GitHub. Please try again.",
      );

      setGithubLoading(false);
    }
  }

  // ============================================
  // UI
  // ============================================

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-black text-white selection:bg-cyan-500/30">

      {/* BACKGROUND */}

      <div className="absolute inset-0 z-0">
        <img
          src="/assets/auth-bg.jpg"
          alt="Developer Workspace"
          className="h-full w-full object-cover opacity-90"
        />

        <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/40 to-black/80" />

        <div className="absolute inset-0 bg-blue-900/10 mix-blend-color-burn" />
      </div>

      <div className="relative z-10 grid min-h-screen w-full lg:grid-cols-2">

        {/* LEFT BRANDING SECTION */}

        <section className="hidden flex-col justify-between p-10 lg:flex xl:p-14">

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link
              to="/"
              className="group flex w-fit items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-cyan-400 to-blue-600 text-xl font-bold text-white shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all duration-300 group-hover:shadow-[0_0_30px_rgba(34,211,238,0.6)]">
                D
              </div>

              <span className="bg-linear-to-r from-white to-cyan-100 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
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
              Build better software.

              <span className="block bg-linear-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Together.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-lg leading-relaxed text-gray-300 drop-shadow">
              Bring your projects, GitHub activity, team
              collaboration, analytics and AI-powered
              development workflow into one unified workspace.
            </p>
          </motion.div>

        </section>

        {/* LOGIN SECTION */}

        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-14">

          <motion.div
            className="relative w-full max-w-110 overflow-hidden rounded-3xl border border-white/10 bg-black/40 p-8 shadow-[0_0_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:p-10"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >

            <div className="pointer-events-none absolute left-1/2 top-0 h-20 w-3/4 -translate-x-1/2 bg-cyan-500/20 blur-[50px]" />

            {/* MOBILE BRANDING */}

            <div className="mb-10 flex justify-center lg:hidden">
              <Link
                to="/"
                className="flex items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-cyan-400 to-blue-600 text-lg font-bold text-white shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                  D
                </div>

                <span className="text-xl font-bold tracking-tight text-white">
                  DevFlow
                </span>
              </Link>
            </div>

            {/* AUTH NAVIGATION */}

            <div className="mb-10 flex items-center gap-6 border-b border-white/10 pb-4">

              <div className="relative">
                <span className="text-sm font-semibold text-white">
                  Sign In
                </span>

                <div className="absolute -bottom-4.25 left-0 h-0.5 w-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
              </div>

              <Link
                to="/register"
                className="text-sm font-medium text-gray-400 transition-colors hover:text-white"
              >
                Create Account
              </Link>

            </div>

            {/* HEADING */}

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white">
                Welcome back
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Continue building and collaborating.
              </p>
            </div>

            {/* EMAIL PASSWORD FORM */}

            <form
              className="space-y-5"
              onSubmit={handleSubmit}
            >

              {/* EMAIL */}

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
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    disabled={loading || githubLoading}
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition-all placeholder:text-gray-500 focus:border-cyan-500/50 focus:bg-white/10 focus:ring-1 focus:ring-cyan-500/50 disabled:opacity-60"
                  />

                </div>
              </div>

              {/* PASSWORD */}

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
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={loading || githubLoading}
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition-all placeholder:text-gray-500 focus:border-cyan-500/50 focus:bg-white/10 focus:ring-1 focus:ring-cyan-500/50 disabled:opacity-60"
                  />

                </div>
              </div>

              {/* REMEMBER AND FORGOT PASSWORD */}

              <div className="flex items-center justify-between">

                <label className="group flex cursor-pointer items-center gap-2">

                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-cyan-400"
                  />

                  <span className="text-xs text-gray-400 transition-colors group-hover:text-gray-300">
                    Remember me
                  </span>

                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-cyan-400 underline-offset-4 transition hover:text-cyan-300 hover:underline"
                >
                  Forgot password?
                </Link>

              </div>

              {/* ERROR MESSAGE */}

              {displayedError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {displayedError}
                </p>
              )}

              {/* SIGN IN BUTTON */}

              <button
                type="submit"
                disabled={loading || githubLoading}
                className="group mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 text-sm font-semibold text-white shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
              >
                {loading ? "Signing in..." : "Sign In"}

                {!loading && (
                  <ArrowRight
                    size={16}
                    strokeWidth={2.5}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}

              </button>

            </form>

            {/* DIVIDER */}

            <div className="my-8 flex items-center gap-4">

              <div className="h-px flex-1 bg-linear-to-r from-transparent via-white/10 to-white/10" />

              <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                OR
              </span>

              <div className="h-px flex-1 bg-linear-to-l from-transparent via-white/10 to-white/10" />

            </div>

            {/* GITHUB LOGIN BUTTON */}

            <button
              type="button"
              onClick={handleGitHubLogin}
              disabled={loading || githubLoading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/5 text-sm font-medium text-white transition-all hover:border-white/20 hover:bg-white/10 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >

              {githubLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                  Connecting to GitHub...
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.24c3-.34 6-1.53 6-6.76a5.2 5.2 0 0 0-1.46-3.7 4.9 4.9 0 0 0-.14-3.65s-1.18-.35-3.9 1.48a13.38 13.38 0 0 0-7 0c-2.72-1.83-3.9-1.48-3.9-1.48a4.9 4.9 0 0 0-.14 3.65A5.2 5.2 0 0 0 3 12c0 5.23 3 6.42 6 6.76a4.8 4.8 0 0 0-1 3.24v4" />

                    <path d="M3 19.5 4 20" />
                  </svg>

                  Continue with GitHub
                </>
              )}

            </button>

            {/* SECURITY */}

            <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-gray-500">

              <ShieldCheck
                size={16}
                className="text-cyan-500/80"
              />

              Secure and private

            </div>

            {/* MOBILE HOMEPAGE LINK */}

            <div className="mt-6 text-center lg:hidden">

              <Link
                to="/"
                className="inline-block text-xs font-medium text-gray-600 transition hover:text-gray-400"
              >
                Back to homepage
              </Link>

            </div>

          </motion.div>

        </section>

      </div>

    </main>
  );
}

export default Login;

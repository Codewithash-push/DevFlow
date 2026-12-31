
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GitBranch,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../../context/useAuth";

function GitHubAuthCallback() {
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  const authenticationPromise = useRef<Promise<void> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const token = new URLSearchParams(
    window.location.hash.slice(1),
  ).get("token");

  useEffect(() => {
    if (!token || authenticationPromise.current) {
      return;
    }

    // Remove the token from the URL immediately.
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );

    authenticationPromise.current = (async () => {
      try {
        await loginWithToken(token);
        navigate("/dashboard", { replace: true });
      } catch {
        setError(
          "GitHub authentication failed. Please try signing in again.",
        );
      }
    })();
  }, [token, loginWithToken, navigate]);

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-white/10 bg-white/3 p-8 text-center shadow-2xl backdrop-blur-xl"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <GitBranch className="h-8 w-8 text-white" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            DevFlow
          </h1>

          {!token ? (
            <>
              <div className="mx-auto mt-7 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
                <AlertCircle className="h-6 w-6 text-red-400" />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-white">
                Authentication failed
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                No authentication token was received from GitHub.
                Please try signing in again.
              </p>

              <Link
                to="/login"
                className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-gray-200"
              >
                Back to Login
              </Link>
            </>
          ) : error ? (
            <>
              <div className="mx-auto mt-7 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
                <AlertCircle className="h-6 w-6 text-red-400" />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-white">
                Login unsuccessful
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                {error}
              </p>

              <Link
                to="/login"
                className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-gray-200"
              >
                Try Again
              </Link>
            </>
          ) : (
            <>
              <div className="mx-auto mt-7 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10">
                <ShieldCheck className="h-6 w-6 text-emerald-400" />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-white">
                Completing your login
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                Your GitHub account is being securely connected
                to DevFlow. Please wait.
              </p>

              <div className="mt-7 flex items-center justify-center gap-2 text-sm text-gray-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying your account...
              </div>
            </>
          )}
        </motion.div>

        <p className="mt-6 text-center text-xs text-gray-600">
          Secure authentication powered by GitHub OAuth
        </p>
      </div>
    </div>
  );
}

export default GitHubAuthCallback;

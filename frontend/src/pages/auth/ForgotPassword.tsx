import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

function ForgotPassword() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-cyan-500/30 relative flex overflow-hidden">
      {/* ================= BACKGROUND ================= */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/assets/auth-bg.jpg" 
          alt="Developer Workspace" 
          className="h-full w-full object-cover opacity-90"
        />
        {/* Overlays for better contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/80" />
        <div className="absolute inset-0 bg-blue-900/10 mix-blend-color-burn" />
      </div>

      <div className="grid min-h-screen w-full lg:grid-cols-2 relative z-10">
        {/* ================= LEFT SIDE ================= */}
        <section className="hidden lg:flex flex-col justify-between p-10 xl:p-14">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link to="/" className="flex w-fit items-center gap-3 group">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-xl font-bold text-white shadow-[0_0_20px_rgba(34,211,238,0.4)] group-hover:shadow-[0_0_30px_rgba(34,211,238,0.6)] transition-all duration-300">
                D
              </div>
              <span className="text-2xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-cyan-100">
                DevFlow
              </span>
            </Link>
          </motion.div>

          <motion.div 
            className="mb-10 max-w-lg"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-6xl text-white drop-shadow-lg">
              Get back to
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                building software.
              </span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-gray-300 drop-shadow">
              Enter the email associated with your DevFlow account and
              we'll help you securely reset your password.
            </p>

            <motion.div 
              className="mt-10 rounded-2xl border border-white/10 bg-black/40 p-5 backdrop-blur-xl relative overflow-hidden group shadow-lg"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] group-hover:border-cyan-500/50 group-hover:bg-cyan-500/10 transition-colors">
                  <ShieldCheck size={18} strokeWidth={2} className="text-cyan-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    Secure recovery
                  </p>
                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    Password reset links are time-limited and securely
                    associated with your account.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* ================= RIGHT SIDE (Panel) ================= */}
        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-14 overflow-y-auto">
          <motion.div 
            className="w-full max-w-[440px] rounded-3xl border border-white/10 bg-black/40 p-8 sm:p-10 backdrop-blur-2xl shadow-[0_0_40px_rgba(0,0,0,0.5)] relative overflow-hidden my-auto"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Inner Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-20 bg-cyan-500/20 blur-[50px] pointer-events-none" />

            {/* Mobile Logo */}
            <div className="mb-10 flex justify-center lg:hidden">
              <Link to="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-lg font-bold text-white shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                  D
                </div>
                <span className="text-xl font-bold tracking-tight text-white">DevFlow</span>
              </Link>
            </div>

            {/* Back to sign in */}
            <div className="mb-8">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-white"
              >
                <ArrowLeft size={16} strokeWidth={2} />
                Back to sign in
              </Link>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 shadow-[0_0_15px_rgba(255,255,255,0.05)] mb-6">
                <Mail size={20} strokeWidth={2} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Forgot password?</h2>
              <p className="mt-2 text-sm text-gray-400">
                No problem. Enter your email and we'll send you a secure
                password reset link.
              </p>
            </div>

            {/* Form */}
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
              }}
            >
              {/* Email */}
              <div>
                <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Email address
                </label>
                <div className="relative mt-2">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <Mail size={18} />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-sm text-white placeholder-gray-500 outline-none transition-all focus:border-cyan-500/50 focus:bg-white/10 focus:ring-1 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-sm font-semibold text-white shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] hover:scale-[1.02] active:scale-[0.98] group"
              >
                Send reset link
                <ArrowRight size={16} strokeWidth={2.5} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            {/* Help */}
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
              <p className="text-xs leading-5 text-gray-400">
                If you don't receive an email within a few minutes, check
                your spam folder or make sure you entered the email
                associated with your account.
              </p>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}

export default ForgotPassword;
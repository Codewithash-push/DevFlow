import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ShieldCheck, LockKeyhole } from "lucide-react";
import { motion } from "framer-motion";

function ResetPassword() {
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
              Create a new
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                secure password.
              </span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-gray-300 drop-shadow">
              Protect your DevFlow workspace with a strong password that
              keeps your projects, team data and development activity secure.
            </p>

            <motion.div 
              className="mt-10 rounded-2xl border border-white/10 bg-black/40 p-5 backdrop-blur-xl relative overflow-hidden group shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <p className="text-sm font-semibold text-white">
                Password requirements
              </p>

              <div className="mt-5 space-y-3">
                {[
                  "At least 8 characters",
                  "A combination of letters and numbers",
                  "Avoid commonly used passwords",
                ].map((item, i) => (
                  <motion.div
                    key={item}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.5 + (i * 0.1) }}
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-cyan-400">
                      <Check size={12} strokeWidth={2.5} />
                    </div>
                    <span className="text-sm font-medium text-gray-300">
                      {item}
                    </span>
                  </motion.div>
                ))}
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

            {/* Back */}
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
                <LockKeyhole size={20} strokeWidth={2} className="text-white" />
              </div>

              <h2 className="text-2xl font-bold text-white">
                Reset your password
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                Choose a new password for your DevFlow account.
              </p>
            </div>

            {/* Form */}
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
              }}
            >
              {/* New password */}
              <div>
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  New password
                </label>
                <div className="relative mt-2">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <LockKeyhole size={18} />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter your new password"
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-sm text-white placeholder-gray-500 outline-none transition-all focus:border-cyan-500/50 focus:bg-white/10 focus:ring-1 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Confirm new password
                </label>
                <div className="relative mt-2">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <Check size={18} />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Repeat your new password"
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-sm text-white placeholder-gray-500 outline-none transition-all focus:border-cyan-500/50 focus:bg-white/10 focus:ring-1 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-sm font-semibold text-white shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] hover:scale-[1.02] active:scale-[0.98] group"
              >
                Update password
                <ArrowRight size={16} strokeWidth={2.5} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            {/* Security */}
            <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-gray-500">
              <ShieldCheck size={16} className="text-emerald-500" />
              Your password is securely protected
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}

export default ResetPassword;
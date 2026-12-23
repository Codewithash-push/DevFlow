import { motion } from "framer-motion";

function GitHubSection() {
  return (
    <section
      id="github"
      className="relative px-6 py-32"
    >
      <div className="mx-auto max-w-7xl">

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium uppercase tracking-widest text-gray-500">
            GitHub Integration
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Your code.
            <br />
            <span className="text-gray-500">
              Connected to your workflow.
            </span>
          </h2>

          <p className="mt-6 text-base leading-7 text-gray-400 md:text-lg">
            Connect GitHub repositories with DevFlow and
            bring your development activity directly into
            your project workspace.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="
            mt-16
            overflow-hidden
            rounded-2xl
            border
            border-white/10
            bg-[#0a0d14]
          "
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div>
              <p className="text-sm font-medium text-white">
                devflow-app
              </p>
              <p className="mt-1 text-xs text-gray-500">
                github.com/devflow-app
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-400">
              Connected
            </div>
          </div>

          {/* Repository Stats */}
          <div className="grid border-b border-white/10 sm:grid-cols-3">

            <div className="border-b border-white/10 p-6 sm:border-b-0 sm:border-r">
              <p className="text-xs uppercase tracking-wider text-gray-600">
                Commits
              </p>
              <p className="mt-2 text-2xl font-semibold text-white">
                248
              </p>
            </div>

            <div className="border-b border-white/10 p-6 sm:border-b-0 sm:border-r">
              <p className="text-xs uppercase tracking-wider text-gray-600">
                Pull Requests
              </p>
              <p className="mt-2 text-2xl font-semibold text-white">
                32
              </p>
            </div>

            <div className="p-6">
              <p className="text-xs uppercase tracking-wider text-gray-600">
                Contributors
              </p>
              <p className="mt-2 text-2xl font-semibold text-white">
                12
              </p>
            </div>

          </div>

          {/* Activity */}
          <div className="p-6">

            <p className="text-xs uppercase tracking-wider text-gray-600">
              Recent Activity
            </p>

            <div className="mt-5 space-y-3">

              <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <div>
                  <p className="text-sm text-white">
                    Updated authentication flow
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    main • 8 minutes ago
                  </p>
                </div>

                <span className="text-xs text-gray-500">
                  commit
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <div>
                  <p className="text-sm text-white">
                    Added dashboard analytics
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    feature/analytics • 24 minutes ago
                  </p>
                </div>

                <span className="text-xs text-gray-500">
                  PR #32
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <div>
                  <p className="text-sm text-white">
                    Fixed notification service
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    backend • 1 hour ago
                  </p>
                </div>

                <span className="text-xs text-gray-500">
                  commit
                </span>
              </div>

            </div>

          </div>
        </motion.div>

      </div>
    </section>
  );
}

export default GitHubSection;
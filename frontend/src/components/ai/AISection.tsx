import { motion } from "framer-motion";

function AISection() {
  return (
    <section
      id="ai"
      className="relative px-6 py-32"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium uppercase tracking-widest text-gray-500">
            AI Intelligence
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Let AI understand
            <span className="text-gray-500">
              {" "}your project.
            </span>
          </h2>

          <p className="mt-6 text-base leading-7 text-gray-400 md:text-lg">
            DevFlow uses AI to analyze issues, break down
            complex tasks and help your team make better
            development decisions.
          </p>
        </motion.div>

        {/* AI Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="
            mt-16
            grid
            overflow-hidden
            rounded-2xl
            border
            border-white/10
            bg-[#0a0d14]
            lg:grid-cols-[1.3fr_0.7fr]
          "
        >

          {/* AI Analysis */}
          <div className="border-b border-white/10 p-7 lg:border-b-0 lg:border-r">

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-600">
                  Issue Analyzer
                </p>

                <h3 className="mt-2 text-lg font-semibold text-white">
                  Authentication fails after token refresh
                </h3>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-400">
                AI Analysis
              </div>
            </div>

            {/* Analysis Results */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3">

              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="text-xs text-gray-600">
                  Priority
                </p>

                <p className="mt-2 text-sm font-medium text-white">
                  High
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="text-xs text-gray-600">
                  Complexity
                </p>

                <p className="mt-2 text-sm font-medium text-white">
                  Medium
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="text-xs text-gray-600">
                  Category
                </p>

                <p className="mt-2 text-sm font-medium text-white">
                  Authentication
                </p>
              </div>

            </div>

            {/* Suggested Solution */}
            <div className="mt-6 rounded-xl border border-white/5 bg-white/[0.02] p-5">

              <p className="text-xs uppercase tracking-wider text-gray-600">
                Suggested Solution
              </p>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                Review refresh-token rotation and session
                invalidation logic. Verify that expired
                access tokens are correctly replaced before
                retrying protected requests.
              </p>

            </div>

            {/* Suggested Tasks */}
            <div className="mt-6">

              <p className="text-xs uppercase tracking-wider text-gray-600">
                Suggested Tasks
              </p>

              <div className="mt-3 space-y-2">

                <div className="rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3 text-sm text-gray-400">
                  Review refresh token service
                </div>

                <div className="rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3 text-sm text-gray-400">
                  Add token rotation tests
                </div>

                <div className="rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3 text-sm text-gray-400">
                  Verify session invalidation
                </div>

              </div>

            </div>

          </div>

          {/* Project Health */}
          <div className="p-7">

            <p className="text-xs uppercase tracking-wider text-gray-600">
              Project Health
            </p>

            <div className="mt-6">

              <p className="text-5xl font-semibold tracking-tight text-white">
                86
              </p>

              <p className="mt-1 text-sm text-gray-500">
                / 100 health score
              </p>

            </div>

            <div className="mt-8 space-y-5">

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">
                    Task Completion
                  </span>

                  <span className="text-gray-400">
                    91%
                  </span>
                </div>

                <div className="mt-2 h-1.5 rounded-full bg-white/5">
                  <div className="h-1.5 w-[91%] rounded-full bg-white/40" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">
                    Team Activity
                  </span>

                  <span className="text-gray-400">
                    84%
                  </span>
                </div>

                <div className="mt-2 h-1.5 rounded-full bg-white/5">
                  <div className="h-1.5 w-[84%] rounded-full bg-white/40" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">
                    Release Progress
                  </span>

                  <span className="text-gray-400">
                    76%
                  </span>
                </div>

                <div className="mt-2 h-1.5 rounded-full bg-white/5">
                  <div className="h-1.5 w-[76%] rounded-full bg-white/40" />
                </div>
              </div>

            </div>

            <div className="mt-8 rounded-xl border border-white/5 bg-white/[0.02] p-4">

              <p className="text-xs text-gray-600">
                AI Recommendation
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                Focus on the authentication issues before
                starting the next release milestone.
              </p>

            </div>

          </div>

        </motion.div>

      </div>
    </section>
  );
}

export default AISection;
import { motion } from "framer-motion";

const metrics = [
  {
    label: "Tasks Completed",
    value: "78%",
  },
  {
    label: "Sprint Velocity",
    value: "42",
  },
  {
    label: "Issues Resolved",
    value: "124",
  },
  {
    label: "Team Activity",
    value: "89%",
  },
];

const activity = [
  {
    label: "Frontend",
    value: "92%",
  },
  {
    label: "Backend",
    value: "86%",
  },
  {
    label: "Database",
    value: "74%",
  },
];

function AnalyticsSection() {
  return (
    <section
      className="relative px-6 py-32"
    >
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium uppercase tracking-widest text-gray-500">
            Analytics
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Understand your
            <span className="text-gray-500">
              {" "}development flow.
            </span>
          </h2>

          <p className="mt-6 text-base leading-7 text-gray-400 md:text-lg">
            Track project progress, sprint velocity,
            issue resolution and team activity from
            a single analytics workspace.
          </p>
        </motion.div>

        {/* Analytics Dashboard */}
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

          {/* Metrics */}
          <div className="grid border-b border-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric, index) => (
              <div
                key={metric.label}
                className={`
                  p-6
                  ${
                    index !== metrics.length - 1
                      ? "border-b border-white/10 lg:border-b-0 lg:border-r"
                      : ""
                  }
                `}
              >
                <p className="text-xs uppercase tracking-wider text-gray-600">
                  {metric.label}
                </p>

                <p className="mt-3 text-3xl font-semibold text-white">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-[1.4fr_0.6fr]">

            {/* Progress Chart */}
            <div className="border-b border-white/10 p-7 lg:border-b-0 lg:border-r">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-600">
                    Sprint Progress
                  </p>

                  <p className="mt-2 text-lg font-semibold text-white">
                    Release v1.0
                  </p>
                </div>

                <span className="text-sm text-gray-500">
                  78%
                </span>
              </div>

              {/* Fake Chart */}
              <div className="mt-10 flex h-56 items-end gap-2 border-b border-white/5">

                <div className="h-[25%] flex-1 rounded-t bg-white/10" />
                <div className="h-[35%] flex-1 rounded-t bg-white/10" />
                <div className="h-[30%] flex-1 rounded-t bg-white/10" />
                <div className="h-[48%] flex-1 rounded-t bg-white/10" />
                <div className="h-[55%] flex-1 rounded-t bg-white/10" />
                <div className="h-[68%] flex-1 rounded-t bg-white/20" />
                <div className="h-[78%] flex-1 rounded-t bg-white/30" />

              </div>

              <div className="mt-4 flex justify-between text-xs text-gray-600">
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Week 4</span>
              </div>

            </div>

            {/* Team Activity */}
            <div className="p-7">

              <p className="text-xs uppercase tracking-wider text-gray-600">
                Team Performance
              </p>

              <div className="mt-7 space-y-6">

                {activity.map((item) => (
                  <div key={item.label}>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        {item.label}
                      </span>

                      <span className="text-xs text-gray-500">
                        {item.value}
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 rounded-full bg-white/5">
                      <div
                        className="h-1.5 rounded-full bg-white/30"
                        style={{
                          width: item.value,
                        }}
                      />
                    </div>

                  </div>
                ))}

              </div>

              <div className="mt-8 rounded-xl border border-white/5 bg-white/[0.02] p-4">

                <p className="text-xs text-gray-600">
                  Project Insight
                </p>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Development velocity is improving while
                  unresolved issues remain within the target range.
                </p>

              </div>

            </div>

          </div>

        </motion.div>

      </div>
    </section>
  );
}

export default AnalyticsSection;
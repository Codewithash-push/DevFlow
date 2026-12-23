import { motion } from "framer-motion";

const products = [
  {
    title: "Project Management",
    description:
      "Plan projects, manage tasks, track progress and keep your entire team aligned.",
    number: "01",
  },
  {
    title: "GitHub Integration",
    description:
      "Connect your repositories and bring commits, pull requests and code activity into DevFlow.",
    number: "02",
  },
  {
    title: "AI Intelligence",
    description:
      "Analyze issues, break down tasks and get intelligent insights about your project.",
    number: "03",
  },
];

function ProductOverview() {
  return (
    <section
      id="product"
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
            One Developer Workspace
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Everything your team needs
            <span className="text-gray-500">
              {" "}to build better software.
            </span>
          </h2>

          <p className="mt-6 text-base leading-7 text-gray-400 md:text-lg">
            DevFlow combines project management, GitHub,
            real-time collaboration and AI into one
            unified developer workspace.
          </p>
        </motion.div>

        {/* Product Cards */}
        <div className="mt-16 grid gap-4 md:grid-cols-3">

          {products.map((product, index) => (
            <motion.div
              key={product.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
              }}
              className="
                group
                rounded-2xl
                border
                border-white/10
                bg-white/[0.02]
                p-7
                transition-all
                duration-300
                hover:-translate-y-1
                hover:bg-white/[0.04]
              "
            >

              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  {product.number}
                </span>

                <div className="h-2 w-2 rounded-full bg-white/30 transition group-hover:bg-white" />
              </div>

              <h3 className="mt-12 text-xl font-semibold text-white">
                {product.title}
              </h3>

              <p className="mt-4 text-sm leading-6 text-gray-500">
                {product.description}
              </p>

              <div className="mt-8 h-px w-full bg-white/5" />

              <span className="mt-5 inline-block text-sm text-gray-400 transition group-hover:text-white">
                Explore →
              </span>

            </motion.div>
          ))}

        </div>

      </div>
    </section>
  );
}

export default ProductOverview;
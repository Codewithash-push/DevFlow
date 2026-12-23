import { motion } from "framer-motion";
import Button from "../ui/Button";

function CTASection() {
  return (
    <section className="relative px-6 py-32">
      <div className="mx-auto max-w-5xl">

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="
            relative
            overflow-hidden
            rounded-3xl
            border
            border-white/10
            bg-[#0a0d14]
            px-6
            py-20
            text-center
            md:px-12
          "
        >

          {/* Background Grid */}
          <div
            className="
              pointer-events-none
              absolute
              inset-0
              opacity-[0.035]
              [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)]
              [background-size:48px_48px]
            "
          />

          {/* Content */}
          <div className="relative z-10">

            <p className="text-sm font-medium uppercase tracking-widest text-gray-500">
              Start Building
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
              Build better software.
              <br />
              <span className="text-gray-500">
                Together.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-gray-400 md:text-lg">
              Bring your projects, code, team and AI
              into one powerful developer workspace.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button>
                Get Started
              </Button>

              <Button variant="secondary">
                Explore DevFlow
              </Button>
            </div>

            <p className="mt-6 text-xs text-gray-600">
              Built for developers. Designed for teams.
            </p>

          </div>

        </motion.div>

      </div>
    </section>
  );
}

export default CTASection;
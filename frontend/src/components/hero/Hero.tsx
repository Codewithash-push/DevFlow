import { motion } from "framer-motion";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import BackgroundGlow from "./BackgroundGlow";
import DevFlowScene from "../../3d/DevFlowScene";

function Hero() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pt-16">

      {/* Background */}
      <BackgroundGlow />

      {/* Grid */}
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-[0.035]
          [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)]
          [background-size:64px_64px]
        "
      />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto max-w-4xl text-center">

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge>
            AI-Powered Developer Platform
          </Badge>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-8 text-5xl font-bold tracking-tight text-white md:text-7xl"
        >
          Build Better.
          <br />

          <span className="text-gray-400">
            Collaborate Smarter.
          </span>

          <br />

          Ship Faster.
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mx-auto mt-6 max-w-2xl text-base leading-7 text-gray-400 md:text-lg"
        >
          DevFlow brings project management, GitHub,
          real-time collaboration and AI into one
          powerful developer workspace.
        </motion.p>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button>
            Get Started
          </Button>

          <Button variant="secondary">
            Explore Platform
          </Button>
        </motion.div>

        <div
  className="
    mx-auto
    mt-16
    h-[360px]
    w-full
    max-w-6xl
    overflow-hidden
    rounded-2xl
    border
    border-white/10
    bg-[#0a0d14]
    sm:mt-20
    sm:h-[420px]
    md:h-[480px]
  "
>
  <DevFlowScene />
</div>

      </div>

    </section>
  );
}

export default Hero;
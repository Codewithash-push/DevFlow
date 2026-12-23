import { motion } from "framer-motion";
import FeatureCard from "./FeatureCard";

const features = [
  {
    number: "01",
    title: "Smart Project Management",
    description:
      "Manage projects, tasks, issues and releases from one organized workspace.",
  },
  {
    number: "02",
    title: "Real-Time Collaboration",
    description:
      "See task updates, comments, activity and team changes instantly.",
  },
  {
    number: "03",
    title: "GitHub Integration",
    description:
      "Connect repositories and track commits, pull requests and development activity.",
  },
  {
    number: "04",
    title: "AI-Powered Intelligence",
    description:
      "Analyze issues, break down complex tasks and get intelligent project insights.",
  },
  {
    number: "05",
    title: "Project Analytics",
    description:
      "Understand team performance, project progress and development velocity.",
  },
  {
    number: "06",
    title: "Interactive 3D Workspace",
    description:
      "Visualize your project architecture and development activity through an interactive 3D environment.",
  },
];

function Features() {
  return (
    <section
      id="features"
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
            Platform Features
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Built for modern
            <span className="text-gray-500">
              {" "}development teams.
            </span>
          </h2>

          <p className="mt-6 text-base leading-7 text-gray-400 md:text-lg">
            From planning and collaboration to GitHub,
            AI and analytics, DevFlow gives your team
            everything needed to ship better software.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <FeatureCard
              key={feature.number}
              number={feature.number}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>

      </div>
    </section>
  );
}

export default Features;
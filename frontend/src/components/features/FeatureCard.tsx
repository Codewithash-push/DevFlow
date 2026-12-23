import { motion } from "framer-motion";

interface FeatureCardProps {
  number: string;
  title: string;
  description: string;
}

function FeatureCard({
  number,
  title,
  description,
}: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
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
          {number}
        </span>

        <div className="h-2 w-2 rounded-full bg-white/20 transition group-hover:bg-white" />
      </div>

      <h3 className="mt-10 text-xl font-semibold text-white">
        {title}
      </h3>

      <p className="mt-4 text-sm leading-6 text-gray-500">
        {description}
      </p>

      <div className="mt-8 h-px w-full bg-white/5" />

      <div className="mt-5 text-sm text-gray-500 transition group-hover:text-white">
        Learn more →
      </div>
    </motion.div>
  );
}

export default FeatureCard;
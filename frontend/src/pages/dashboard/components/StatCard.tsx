import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  changeType?: "positive" | "negative";
  icon: ReactNode;
}

function StatCard({
  title,
  value,
  change,
  changeType = "positive",
  icon,
}: StatCardProps) {
  const changeColor =
    changeType === "positive"
      ? "text-emerald-400"
      : "text-red-400";

  return (
    <div
      className="
        group
        rounded-2xl
        border
        border-white/10
        bg-[#0a0d14]
        p-5
        transition-all
        duration-300
        hover:border-white/15
        hover:bg-white/[0.03]
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {title}
        </p>

        <div
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-lg
            border
            border-white/10
            bg-white/[0.03]
            text-gray-500
            transition
            group-hover:text-white
          "
        >
          {icon}
        </div>
      </div>

      {/* Value */}
      <div className="mt-5 flex items-end justify-between">
        <h3 className="text-3xl font-semibold tracking-tight text-white">
          {value}
        </h3>

        <span className={`text-xs font-medium ${changeColor}`}>
          {change}
        </span>
      </div>

      {/* Bottom line */}
      <div className="mt-5 h-px w-full bg-white/5" />

      <p className="mt-3 text-xs text-gray-600">
        Compared to last month
      </p>
    </div>
  );
}

export default StatCard;
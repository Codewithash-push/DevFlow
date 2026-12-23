interface BadgeProps {
    children: React.ReactNode;
  }
  
  function Badge({ children }: BadgeProps) {
    return (
      <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-gray-300">
        {children}
      </span>
    );
  }
  
  export default Badge;
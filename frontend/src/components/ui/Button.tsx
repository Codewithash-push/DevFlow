interface ButtonProps {
    children: React.ReactNode;
    variant?: "primary" | "secondary" | "ghost";
    onClick?: () => void;
  }
  
  function Button({
    children,
    variant = "primary",
    onClick,
  }: ButtonProps) {
    const baseStyles =
      "rounded-lg px-5 py-2.5 text-sm font-medium transition-all duration-200";
  
    const variants = {
      primary:
        "bg-white text-black hover:bg-gray-200",
      secondary:
        "border border-white/10 bg-white/5 text-white hover:bg-white/10",
      ghost:
        "text-gray-400 hover:bg-white/5 hover:text-white",
    };
  
    return (
      <button
        onClick={onClick}
        className={`${baseStyles} ${variants[variant]}`}
      >
        {children}
      </button>
    );
  }
  
  export default Button;
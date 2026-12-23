import { Link } from "react-router-dom";

import Button from "../ui/Button";

function Navbar() {
  return (
    <nav className="fixed top-0 z-50 w-full border-b border-white/5 bg-[#05070d]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-black">
            D
          </div>

          <span className="text-lg font-semibold tracking-tight text-white">
            DevFlow
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#product"
            className="text-sm text-gray-400 transition hover:text-white"
          >
            Product
          </a>

          <a
            href="#features"
            className="text-sm text-gray-400 transition hover:text-white"
          >
            Features
          </a>

          <a
            href="#github"
            className="text-sm text-gray-400 transition hover:text-white"
          >
            GitHub
          </a>

          <a
            href="#ai"
            className="text-sm text-gray-400 transition hover:text-white"
          >
            AI
          </a>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">

          {/* Sign In */}
          <Link
            to="/login"
            className="hidden text-sm text-gray-400 transition hover:text-white sm:block"
          >
            Sign In
          </Link>

          {/* Get Started */}
          <Link to="/login">
            <Button>
              Get Started
            </Button>
          </Link>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
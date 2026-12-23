function Footer() {
    return (
      <footer className="border-t border-white/10 px-6 py-12">
        <div className="mx-auto max-w-7xl">
  
          <div className="flex flex-col justify-between gap-10 md:flex-row">
  
            {/* Brand */}
            <div className="max-w-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-black">
                  D
                </div>
  
                <span className="text-lg font-semibold tracking-tight text-white">
                  DevFlow
                </span>
              </div>
  
              <p className="mt-4 text-sm leading-6 text-gray-500">
                An AI-powered developer workspace built to
                help teams plan, collaborate and ship better
                software.
              </p>
            </div>
  
            {/* Links */}
            <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
  
              <div>
                <p className="text-sm font-medium text-white">
                  Product
                </p>
  
                <div className="mt-4 space-y-3 text-sm text-gray-500">
                  <a
                    href="#features"
                    className="block transition hover:text-white"
                  >
                    Features
                  </a>
  
                  <a
                    href="#github"
                    className="block transition hover:text-white"
                  >
                    GitHub
                  </a>
  
                  <a
                    href="#ai"
                    className="block transition hover:text-white"
                  >
                    AI
                  </a>
  
                  <a
                    href="#"
                    className="block transition hover:text-white"
                  >
                    Analytics
                  </a>
                </div>
              </div>
  
              <div>
                <p className="text-sm font-medium text-white">
                  Resources
                </p>
  
                <div className="mt-4 space-y-3 text-sm text-gray-500">
                  <a
                    href="#"
                    className="block transition hover:text-white"
                  >
                    Documentation
                  </a>
  
                  <a
                    href="#"
                    className="block transition hover:text-white"
                  >
                    API
                  </a>
  
                  <a
                    href="#"
                    className="block transition hover:text-white"
                  >
                    GitHub
                  </a>
                </div>
              </div>
  
              <div>
                <p className="text-sm font-medium text-white">
                  Company
                </p>
  
                <div className="mt-4 space-y-3 text-sm text-gray-500">
                  <a
                    href="#"
                    className="block transition hover:text-white"
                  >
                    About
                  </a>
  
                  <a
                    href="#"
                    className="block transition hover:text-white"
                  >
                    Contact
                  </a>
  
                  <a
                    href="#"
                    className="block transition hover:text-white"
                  >
                    GitHub
                  </a>
                </div>
              </div>
  
            </div>
          </div>
  
          {/* Bottom */}
          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/5 pt-6 text-xs text-gray-600 sm:flex-row">
  
            <p>
              © 2026 DevFlow. All rights reserved.
            </p>
  
            <div className="flex gap-5">
              <a
                href="#"
                className="transition hover:text-gray-300"
              >
                Privacy
              </a>
  
              <a
                href="#"
                className="transition hover:text-gray-300"
              >
                Terms
              </a>
            </div>
  
          </div>
  
        </div>
      </footer>
    );
  }
  
  export default Footer;
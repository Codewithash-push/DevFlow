function WorkspacePreview() {
    return (
      <div className="relative mx-auto mt-20 w-full max-w-6xl">
        
        {/* Outer Glow */}
        <div className="absolute -inset-4 rounded-3xl bg-purple-500/5 blur-3xl" />
  
        {/* Workspace Container */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0d14] shadow-2xl">
  
          {/* Top Bar */}
          <div className="flex h-12 items-center justify-between border-b border-white/5 px-5">
            
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
            </div>
  
            <span className="text-xs text-gray-500">
              DevFlow Workspace
            </span>
  
            <div className="w-12" />
          </div>
  
          {/* Workspace Area */}
          <div className="relative h-[420px]">
  
            {/* Center */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-purple-400/20 bg-purple-500/10 shadow-lg shadow-purple-500/10">
                <span className="text-sm font-semibold text-white">
                  Project
                </span>
              </div>
            </div>
  
            {/* Frontend Node */}
            <div className="absolute left-[18%] top-[25%] rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 backdrop-blur">
              <span className="text-sm text-gray-300">
                Frontend
              </span>
            </div>
  
            {/* Backend Node */}
            <div className="absolute right-[18%] top-[25%] rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 backdrop-blur">
              <span className="text-sm text-gray-300">
                Backend
              </span>
            </div>
  
            {/* Database Node */}
            <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 backdrop-blur">
              <span className="text-sm text-gray-300">
                Database
              </span>
            </div>
  
            {/* Connection Lines */}
            <div className="absolute left-[28%] top-[36%] h-px w-[22%] rotate-[18deg] bg-white/10" />
  
            <div className="absolute right-[28%] top-[36%] h-px w-[22%] -rotate-[18deg] bg-white/10" />
  
            <div className="absolute left-1/2 top-[55%] h-[18%] w-px -translate-x-1/2 bg-white/10" />
  
          </div>
  
          {/* Bottom Status Bar */}
          <div className="flex items-center justify-between border-t border-white/5 px-5 py-3">
            <span className="text-xs text-gray-500">
              Interactive Developer Workspace
            </span>
  
            <span className="text-xs text-green-400">
              ● Live
            </span>
          </div>
  
        </div>
      </div>
    );
  }
  
  export default WorkspacePreview;
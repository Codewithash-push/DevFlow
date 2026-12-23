interface NodeDetailsPanelProps {
    node: string | null;
    onClose: () => void;
  }
  
  interface NodeDetail {
    description: string;
    technology?: string;
    status?: string;
    stats?: { label: string; value: string | number }[];
  }

  const nodeDetails: Record<string, NodeDetail> = {
    Project: {
      description: "Main DevFlow project workspace",
      technology: "Full Stack",
      status: "Active",
    },
  
    Frontend: {
      description: "User interface and client application",
      technology: "React + TypeScript",
      status: "Active",
    },
  
    Backend: {
      description: "Server-side API and business logic",
      technology: "Node.js + Express",
      status: "Active",
    },
  
    Database: {
      description: "Application data and relational storage",
      technology: "PostgreSQL",
      status: "Connected",
    },

    GitHub: {
      description: "Source control and pull request integration",
      stats: [
        { label: "repositories", value: 3 },
        { label: "commits", value: 248 },
        { label: "pull requests", value: 32 },
        { label: "contributors", value: 12 },
      ],
    },

    AI: {
      description: "AI-assisted code generation and review",
      stats: [
        { label: "AI insights", value: 15 },
        { label: "issue analysis", value: "98%" },
        { label: "task breakdown", value: 42 },
        { label: "project health", value: "Excellent" },
      ],
    },

    Tasks: {
      description: "Task and issue tracking system",
      stats: [
        { label: "total tasks", value: 145 },
        { label: "completed", value: 89 },
        { label: "in progress", value: 34 },
        { label: "overdue", value: 12 },
      ],
    },

    Analytics: {
      description: "Project metrics and performance tracking",
      stats: [
        { label: "project health", value: "92%" },
        { label: "completion", value: "64%" },
        { label: "velocity", value: "24 pts/wk" },
        { label: "team activity", value: "High" },
      ],
    },
  };
  
  function NodeDetailsPanel({
    node,
    onClose,
  }: NodeDetailsPanelProps) {
    if (!node) {
      return null;
    }
  
    const details =
      nodeDetails[node as keyof typeof nodeDetails];
  
    return (
      <div className="absolute right-5 top-5 z-20 w-72 rounded-2xl border border-white/10 bg-[#0d111a]/95 p-5 shadow-2xl backdrop-blur-xl">
  
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-gray-500">
              Workspace Node
            </p>
  
            <h3 className="mt-1 text-lg font-semibold text-white">
              {node}
            </h3>
          </div>
  
          <button
            onClick={onClose}
            className="text-gray-500 transition hover:text-white"
          >
            ×
          </button>
        </div>
  
        {/* Description */}
        <p className="mt-5 text-sm leading-6 text-gray-400">
          {details.description}
        </p>
  
        {/* Information */}
        <div className="mt-5 space-y-3">
  
          {details.technology && (
            <div className="rounded-lg border border-white/5 bg-white/[0.03] p-3">
              <p className="text-xs text-gray-500">
                Technology
              </p>
    
              <p className="mt-1 text-sm text-white">
                {details.technology}
              </p>
            </div>
          )}
  
          {details.status && (
            <div className="rounded-lg border border-white/5 bg-white/[0.03] p-3">
              <p className="text-xs text-gray-500">
                Status
              </p>
    
              <p className="mt-1 text-sm text-green-400">
                ● {details.status}
              </p>
            </div>
          )}

          {details.stats && details.stats.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {details.stats.map((stat, i) => (
                <div key={i} className="rounded-lg border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[10px] uppercase text-gray-500">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          )}
  
        </div>
  
      </div>
    );
  }
  
  export default NodeDetailsPanel;
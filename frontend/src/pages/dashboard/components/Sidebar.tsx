
import { useState } from "react";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  CircleAlert,
  GitBranch,
  Sparkles,
  BarChart3,
  Settings,
  ChevronDown,
  X,
  LogOut,
  Check,
  Plus,
  Loader2,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";
import { useWorkspace } from "../../../context/useWorkspace";

import { createWorkspace } from "../../../services/api";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Projects", icon: FolderKanban, path: "/projects" },
  { label: "Tasks", icon: CheckSquare, path: "/tasks" },
  { label: "Issues", icon: CircleAlert, path: "/issues" },
  { label: "GitHub", icon: GitBranch, path: "/github" },
  { label: "AI Assistant", icon: Sparkles, path: "/ai" },
  { label: "Analytics", icon: BarChart3, path: "/analytics" },
];

interface SidebarProps {
  onClose?: () => void;
}

function Sidebar({ onClose }: SidebarProps) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  // GLOBAL WORKSPACE CONTEXT
  const {
    workspaces,
    activeWorkspace,
    activeWorkspaceId,
    setActiveWorkspaceId,
    refreshWorkspaces,
    loading: loadingWorkspaces,
    error: workspaceError,
  } = useWorkspace();

  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [newWorkspaceDescription, setNewWorkspaceDescription] =
    useState("");

  const [creatingWorkspace, setCreatingWorkspace] = useState(false);
  const [createError, setCreateError] = useState("");

  // ============================================
  // CREATE WORKSPACE
  // ============================================

  const handleCreateWorkspace = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const name = newWorkspaceName.trim();

    if (name.length < 2) {
      setCreateError(
        "Workspace name must contain at least 2 characters.",
      );
      return;
    }

    try {
      setCreatingWorkspace(true);
      setCreateError("");

      const response = await createWorkspace({
        name,
        description: newWorkspaceDescription.trim() || undefined,
      });

      const newWorkspace = response.data;

      // Refresh global workspace state and select new workspace
      await refreshWorkspaces(newWorkspace.id);

      setNewWorkspaceName("");
      setNewWorkspaceDescription("");

      setShowCreateForm(false);
      setWorkspaceOpen(false);
    } catch (error) {
      setCreateError(
        error instanceof Error
          ? error.message
          : "Unable to create workspace",
      );
    } finally {
      setCreatingWorkspace(false);
    }
  };

  // ============================================
  // LOGOUT
  // ============================================

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // ============================================
  // USER INITIALS
  // ============================================

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AR";

  return (
    <aside className="relative z-50 flex h-screen w-64 shrink-0 flex-col border-r border-white/5 bg-black/80 backdrop-blur-xl">

      {/* LOGO */}
      <div className="flex h-16 items-center justify-between border-b border-white/5 px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-sm font-bold text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            D
          </div>

          <span className="text-lg font-semibold tracking-tight text-white">
            DevFlow
          </span>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-slate-400 transition-colors hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* WORKSPACE SELECTOR */}
      <div className="relative px-4 pt-5">
        <button
          type="button"
          aria-expanded={workspaceOpen}
          onClick={() => {
            setWorkspaceOpen((previous) => !previous);
            setShowCreateForm(false);
          }}
          className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-left transition-all hover:border-blue-500/30 hover:bg-white/10"
        >
          <div className="min-w-0">
            <p className="text-xs text-slate-400">
              Workspace
            </p>

            <p className="mt-1 truncate text-sm font-medium text-white">
              {loadingWorkspaces
                ? "Loading workspaces..."
                : activeWorkspace?.name || "Select Workspace"}
            </p>
          </div>

          <ChevronDown
            size={15}
            strokeWidth={1.7}
            className={`shrink-0 text-slate-400 transition-transform ${
              workspaceOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* WORKSPACE DROPDOWN */}
        {workspaceOpen && (
          <div className="absolute left-4 right-4 top-full z-[60] mt-2 overflow-hidden rounded-lg border border-white/10 bg-[#101522] shadow-2xl">

            <div className="border-b border-white/5 px-3 py-2">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Your Workspaces
              </p>
            </div>

            {/* LOADING */}
            {loadingWorkspaces ? (
              <div className="flex items-center gap-2 px-3 py-4 text-sm text-slate-400">
                <Loader2 size={15} className="animate-spin" />
                Loading workspaces...
              </div>
            ) : workspaceError ? (
              <div className="px-3 py-4">
                <p className="text-xs text-red-400">
                  {workspaceError}
                </p>

                <button
                  type="button"
                  onClick={() => void refreshWorkspaces()}
                  className="mt-2 text-xs text-blue-400 hover:text-blue-300"
                >
                  Try again
                </button>
              </div>
            ) : workspaces.length === 0 ? (
              <p className="px-3 py-4 text-sm text-slate-400">
                No workspaces found.
              </p>
            ) : (
              <div className="max-h-56 overflow-y-auto p-1">
                {workspaces.map((workspace) => (
                  <button
                    key={workspace.id}
                    type="button"
                    onClick={() => {
                      setActiveWorkspaceId(workspace.id);
                      setWorkspaceOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {workspace.name}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {workspace.role}
                      </p>
                    </div>

                    {activeWorkspaceId === workspace.id && (
                      <Check
                        size={16}
                        className="shrink-0 text-blue-400"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* CREATE WORKSPACE BUTTON */}
            <div className="border-t border-white/5 p-2">
              {!showCreateForm ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(true);
                    setCreateError("");
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500/10 hover:text-blue-300"
                >
                  <Plus size={16} />
                  Create Workspace
                </button>
              ) : (
                <form
                  onSubmit={handleCreateWorkspace}
                  className="space-y-3 p-2"
                >
                  <p className="text-sm font-semibold text-white">
                    New Workspace
                  </p>

                  <input
                    type="text"
                    value={newWorkspaceName}
                    onChange={(event) =>
                      setNewWorkspaceName(event.target.value)
                    }
                    placeholder="Workspace name"
                    maxLength={60}
                    autoFocus
                    required
                    className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />

                  <textarea
                    value={newWorkspaceDescription}
                    onChange={(event) =>
                      setNewWorkspaceDescription(event.target.value)
                    }
                    placeholder="Description (optional)"
                    maxLength={500}
                    rows={2}
                    className="w-full resize-none rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />

                  {createError && (
                    <p className="text-xs text-red-400">
                      {createError}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={creatingWorkspace}
                      onClick={() => {
                        setShowCreateForm(false);
                        setCreateError("");
                      }}
                      className="flex-1 rounded-md border border-white/10 px-2 py-2 text-xs text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={
                        creatingWorkspace ||
                        newWorkspaceName.trim().length < 2
                      }
                      className="flex flex-1 items-center justify-center gap-1 rounded-md bg-blue-600 px-2 py-2 text-xs font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {creatingWorkspace ? (
                        <>
                          <Loader2
                            size={13}
                            className="animate-spin"
                          />
                          Creating
                        </>
                      ) : (
                        "Create"
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MAIN NAVIGATION */}
      <nav className="mt-6 flex-1 overflow-y-auto px-3">
        <p className="px-3 text-[10px] font-medium uppercase tracking-widest text-slate-500">
          Menu
        </p>

        <div className="mt-3 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `relative flex w-full items-center gap-3 overflow-hidden rounded-lg px-3 py-2.5 text-sm transition-all duration-300 ${
                    isActive
                      ? "bg-blue-500/10 text-blue-400 before:pointer-events-none before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:to-blue-500/10 after:absolute after:right-0 after:top-1/2 after:h-1/2 after:w-1 after:-translate-y-1/2 after:rounded-l-full after:bg-blue-500 after:shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  }`
                }
              >
                <Icon size={17} strokeWidth={1.7} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* BOTTOM SECTION */}
      <div className="border-t border-white/5 p-3">

        {/* SETTINGS */}
        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `relative flex w-full items-center gap-3 overflow-hidden rounded-lg px-3 py-2.5 text-sm transition-all duration-300 ${
              isActive
                ? "bg-blue-500/10 text-blue-400 before:pointer-events-none before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:to-blue-500/10 after:absolute after:right-0 after:top-1/2 after:h-1/2 after:w-1 after:-translate-y-1/2 after:rounded-l-full after:bg-blue-500 after:shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            }`
          }
        >
          <Settings size={17} strokeWidth={1.7} />
          <span>Settings</span>
        </NavLink>

        {/* USER PROFILE */}
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-transparent px-3 py-3 transition hover:border-white/10 hover:bg-white/5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-xs font-medium text-white shadow-[0_0_10px_rgba(139,92,246,0.4)]">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {user?.name || "Developer"}
            </p>

            <p className="truncate text-xs text-slate-500">
              {user?.email || "developer@devflow.app"}
            </p>
          </div>
        </div>

        {/* LOGOUT */}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/60"
        >
          <LogOut size={17} strokeWidth={1.7} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

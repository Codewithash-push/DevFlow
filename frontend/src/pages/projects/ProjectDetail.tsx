import { useEffect, useRef, useState } from "react";

import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  GitBranch,
  MoreHorizontal,
  Plus,
  Users,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import {
  getProjectDetails,
  updateProject,
  type Project,
} from "../../services/api";
import { useWorkspace } from "../../context/useWorkspace";

import ProjectTasks from "./components/ProjectTasks";
import ProjectIssues from "./components/ProjectIssues";
import ProjectGitHub from "./components/ProjectGitHub";
import ProjectAnalytics from "./components/ProjectAnalytics";
import ProjectActivity from "./components/ProjectActivity";
import ProjectSettings from "./components/settings/ProjectSettings";

function ProjectDetail() {

  // =========================
  // SECTION REFS
  // =========================

  const overviewRef = useRef<HTMLDivElement>(null);
  const tasksRef = useRef<HTMLDivElement>(null);
  const issuesRef = useRef<HTMLDivElement>(null);
  const githubRef = useRef<HTMLDivElement>(null);
  const analyticsRef = useRef<HTMLDivElement>(null);

  // =========================
  // STATE
  // =========================

  const [activeTab, setActiveTab] = useState("overview");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isEditProjectModalOpen, setIsEditProjectModalOpen] = useState(false);
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isProjectSaving, setIsProjectSaving] = useState(false);
  const [editProjectError, setEditProjectError] = useState<string | null>(null);
  const [editProjectName, setEditProjectName] = useState("");
  const [editProjectDescription, setEditProjectDescription] = useState("");
  const [editProjectStatus, setEditProjectStatus] = useState<Project["status"]>("PLANNING");

  // =========================
  // BACKEND PROJECT DATA
  // =========================

  const { projectId } = useParams<{ projectId: string }>();
  const { activeWorkspaceId } = useWorkspace();

  const [project, setProject] = useState<Project | null>(null);
  const [isProjectLoading, setIsProjectLoading] = useState(true);
  const [projectError, setProjectError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadProject() {
      if (!activeWorkspaceId || !projectId) {
        setProjectError("Workspace or project information is missing.");
        setIsProjectLoading(false);
        return;
      }

      const parsedProjectId = Number(projectId);

      if (!Number.isSafeInteger(parsedProjectId) || parsedProjectId <= 0) {
        setProjectError("Invalid project ID.");
        setIsProjectLoading(false);
        return;
      }

      setIsProjectLoading(true);
      setProjectError(null);

      try {
        const response = await getProjectDetails(
          activeWorkspaceId,
          parsedProjectId,
        );

        if (!isCancelled) {
          setProject(response.data);
        }
      } catch (error) {
        if (!isCancelled) {
          setProjectError(
            error instanceof Error
              ? error.message
              : "Unable to load project details.",
          );
        }
      } finally {
        if (!isCancelled) {
          setIsProjectLoading(false);
        }
      }
    }

    loadProject();

    return () => {
      isCancelled = true;
    };
  }, [activeWorkspaceId, projectId]);

  const projectStatusLabel = project
    ? project.status
        .split("_")
        .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
        .join(" ")
    : "";

  async function handleSaveProjectChanges() {
    if (!project || !activeWorkspaceId || !projectId) {
      setEditProjectError("Project or workspace information is missing.");
      return;
    }

    const parsedProjectId = Number(projectId);
    const trimmedName = editProjectName.trim();

    if (trimmedName.length < 2) {
      setEditProjectError("Project name must contain at least 2 characters.");
      return;
    }

    if (trimmedName.length > 80) {
      setEditProjectError("Project name cannot exceed 80 characters.");
      return;
    }

    if (editProjectDescription.trim().length > 500) {
      setEditProjectError("Description cannot exceed 500 characters.");
      return;
    }

    setIsProjectSaving(true);
    setEditProjectError(null);

    try {
      const response = await updateProject(
        activeWorkspaceId,
        parsedProjectId,
        {
          name: trimmedName,
          description: editProjectDescription.trim() || null,
          status: editProjectStatus,
        },
      );

      setProject(response.data);
      setIsEditProjectModalOpen(false);
    } catch (error) {
      setEditProjectError(
        error instanceof Error
          ? error.message
          : "Unable to update project. Please try again.",
      );
    } finally {
      setIsProjectSaving(false);
    }
  }

  // =========================
  // INTERSECTION OBSERVER
  // =========================

  useEffect(() => {
    const sections = [
      { id: "overview", ref: overviewRef },
      { id: "tasks", ref: tasksRef },
      { id: "issues", ref: issuesRef },
      { id: "github", ref: githubRef },
      { id: "analytics", ref: analyticsRef },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries.find(
          (entry) => entry.isIntersecting
        );

        if (visibleSection) {
          const sectionId =
            visibleSection.target.getAttribute("data-section");

          if (sectionId) {
            setActiveTab(sectionId);
          }
        }
      },
      {
        root: null,
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      }
    );

    sections.forEach(({ ref }) => {
      if (ref.current) {
        observer.observe(ref.current);
      }
    });

    return () => observer.disconnect();
  }, []);

  // =========================
  // CLOSE MORE MENU
  // =========================

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (!target.closest("[data-more-menu]")) {
        setIsMoreMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // =========================
  // SCROLL FUNCTION
  // =========================

  const scrollToSection = (section: HTMLDivElement | null) => {
    section?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // =========================
  // RENDER
  // =========================

  if (isProjectLoading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-8 text-sm text-gray-400">
        Loading project details...
      </div>
    );
  }

  if (projectError || !project) {
    return (
      <div className="space-y-5">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-white"
        >
          <ArrowLeft size={16} strokeWidth={1.8} />
          Back to Projects
        </Link>

        <div className="rounded-2xl border border-red-500/20 bg-[#0a0d14] p-6">
          <h2 className="text-base font-semibold text-white">
            Unable to load project
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {projectError || "The requested project could not be found."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* =====================================================
          BACK TO PROJECTS
      ====================================================== */}

      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-white"
      >
        <ArrowLeft size={16} strokeWidth={1.8} />
        Back to Projects
      </Link>

      {/* =====================================================
          PROJECT HEADER
      ====================================================== */}

      <section className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6 sm:p-7">

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">

          {/* -------------------------
              PROJECT INFORMATION
          -------------------------- */}

          <div className="min-w-0">

            <div className="flex flex-wrap items-center gap-3">

              {/* Project Icon */}

              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]">
                <GitBranch
                  size={19}
                  strokeWidth={1.7}
                  className="text-gray-300"
                />
              </div>

              {/* Project Name */}

              <div>
                <p className="text-xs text-gray-600">
                  Project
                </p>

                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {project.name}
                </h1>
              </div>

              {/* Project Status */}

              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-gray-400">
                {projectStatusLabel}
              </span>

            </div>

            <p className="mt-5 max-w-2xl text-sm leading-6 text-gray-500">
              {project.description || "No description provided."}
            </p>

          </div>

          {/* -------------------------
              HEADER ACTIONS
          -------------------------- */}

          <div className="flex items-center gap-2">

            {/* Team Button */}

            <button
              type="button"
              onClick={() => setIsTeamModalOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/[0.08] hover:text-white"
            >
              <Users
                size={15}
                strokeWidth={1.8}
              />

              Team
            </button>

            {/* Add Task Button */}

            <button
              type="button"
              onClick={() => setIsTaskModalOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
            >
              <Plus
                size={15}
                strokeWidth={1.8}
              />

              Add Task
            </button>

            {/* More Menu */}

            <div
              data-more-menu
              className="relative"
            >

              <button
                type="button"
                onClick={() =>
                  setIsMoreMenuOpen((prev) => !prev)
                }
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-500 transition hover:bg-white/[0.08] hover:text-white"
              >
                <MoreHorizontal
                  size={18}
                  strokeWidth={1.8}
                />
              </button>

              {isMoreMenuOpen && (
                <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-white/10 bg-[#0a0d14] p-1.5 shadow-2xl">

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setEditProjectName(project.name);
                      setEditProjectDescription(project.description || "");
                      setEditProjectStatus(project.status);
                      setEditProjectError(null);
                      setIsEditProjectModalOpen(true);
                    }}
                    className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                  >
                    Edit Project
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setIsDuplicateModalOpen(true);
                    }}
                    className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                  >
                    Duplicate Project
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setIsArchiveModalOpen(true);
                    }}
                    className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                  >
                    Archive Project
                  </button>

                  <div className="my-1 border-t border-white/10" />

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setIsDeleteModalOpen(true);
                    }}
                    className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                  >
                    Delete Project
                  </button>

                </div>
              )}

            </div>

          </div>

        </div>

        {/* =================================================
            PROJECT NAVIGATION
        ================================================== */}

        <div className="mt-6 flex gap-6 overflow-x-auto border-t border-white/10 pt-5">

          {/* Overview */}

          <button
            type="button"
            onClick={() => {
              setActiveTab("overview");
              scrollToSection(overviewRef.current);
            }}
            className={`whitespace-nowrap pb-3 text-sm transition ${activeTab === "overview"
              ? "border-b border-white text-white"
              : "text-gray-600 hover:text-gray-300"
              }`}
          >
            Overview
          </button>

          {/* Tasks */}

          <button
            type="button"
            onClick={() => {
              setActiveTab("tasks");
              scrollToSection(tasksRef.current);
            }}
            className={`whitespace-nowrap pb-3 text-sm transition ${activeTab === "tasks"
              ? "border-b border-white text-white"
              : "text-gray-600 hover:text-gray-300"
              }`}
          >
            Tasks
          </button>

          {/* Issues */}

          <button
            type="button"
            onClick={() => {
              setActiveTab("issues");
              scrollToSection(issuesRef.current);
            }}
            className={`whitespace-nowrap pb-3 text-sm transition ${activeTab === "issues"
              ? "border-b border-white text-white"
              : "text-gray-600 hover:text-gray-300"
              }`}
          >
            Issues
          </button>

          {/* GitHub */}

          <button
            type="button"
            onClick={() => {
              setActiveTab("github");
              scrollToSection(githubRef.current);
            }}
            className={`whitespace-nowrap pb-3 text-sm transition ${activeTab === "github"
              ? "border-b border-white text-white"
              : "text-gray-600 hover:text-gray-300"
              }`}
          >
            GitHub
          </button>

          {/* Analytics */}

          <button
            type="button"
            onClick={() => {
              setActiveTab("analytics");
              scrollToSection(analyticsRef.current);
            }}
            className={`whitespace-nowrap pb-3 text-sm transition ${activeTab === "analytics"
              ? "border-b border-white text-white"
              : "text-gray-600 hover:text-gray-300"
              }`}
          >
            Analytics
          </button>

        </div>

      </section>

      {/* =====================================================
          SUMMARY STATS
      ====================================================== */}

      <section
        ref={overviewRef}
        data-section="overview"
        className="scroll-mt-24 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >

        {/* Progress */}

        <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">

          <div className="flex items-center justify-between">

            <p className="text-xs text-gray-600">
              Progress
            </p>

            <CheckCircle2
              size={16}
              strokeWidth={1.7}
              className="text-gray-500"
            />

          </div>

          <div className="mt-4 flex items-end justify-between">

            <p className="text-2xl font-semibold text-white">
              —
            </p>

            <span className="text-xs text-gray-600">
              Task data not connected
            </span>

          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full w-0 rounded-full bg-white" />
          </div>

        </div>

        {/* Open Issues */}

        <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">

          <div className="flex items-center justify-between">

            <p className="text-xs text-gray-600">
              Open Issues
            </p>

            <CircleAlert
              size={16}
              strokeWidth={1.7}
              className="text-gray-500"
            />

          </div>

          <p className="mt-4 text-2xl font-semibold text-white">
            —
          </p>

          <p className="mt-2 text-xs text-gray-600">
            Issue data not connected
          </p>

        </div>

        {/* Team */}

        <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">

          <div className="flex items-center justify-between">

            <p className="text-xs text-gray-600">
              Team Members
            </p>

            <Users
              size={16}
              strokeWidth={1.7}
              className="text-gray-500"
            />

          </div>

          <p className="mt-4 text-2xl font-semibold text-white">
            —
          </p>

          <p className="mt-2 text-xs text-gray-600">
            Member data not connected
          </p>

        </div>

        {/* Due Date */}

        <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">

          <div className="flex items-center justify-between">

            <p className="text-xs text-gray-600">
              Due Date
            </p>

            <CalendarDays
              size={16}
              strokeWidth={1.7}
              className="text-gray-500"
            />

          </div>

          <p className="mt-4 text-2xl font-semibold text-white">
            Not set
          </p>

          <p className="mt-2 text-xs text-gray-600">
            No due date available
          </p>

        </div>

      </section>

      {/* =====================================================
          MAIN PROJECT INFORMATION
      ====================================================== */}

      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">

        {/* Project Overview */}

        <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-6">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-sm font-medium text-white">
                Project Overview
              </h2>

              <p className="mt-1 text-xs text-gray-600">
                Development progress and project information
              </p>
            </div>

            <ArrowUpRight
              size={17}
              strokeWidth={1.7}
              className="text-gray-600"
            />

          </div>

          {/* Overall Progress */}

          <div className="mt-7">

            <div className="flex items-center justify-between">

              <span className="text-xs text-gray-500">
                Overall completion
              </span>

              <span className="text-xs font-medium text-gray-300">
                Not available
              </span>

            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full w-0 rounded-full bg-white" />
            </div>

          </div>

          {/* Metrics */}

          <div className="mt-8 grid gap-4 sm:grid-cols-2">

            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-xs text-gray-600">
                Completed Tasks
              </p>

              <p className="mt-2 text-xl font-semibold text-white">
                —
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-xs text-gray-600">
                Remaining Tasks
              </p>

              <p className="mt-2 text-xl font-semibold text-white">
                —
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-xs text-gray-600">
                Open Issues
              </p>

              <p className="mt-2 text-xl font-semibold text-white">
                —
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-xs text-gray-600">
                GitHub PRs
              </p>

              <p className="mt-2 text-xl font-semibold text-white">
                —
              </p>
            </div>

          </div>

        </div>

        {/* Project Health */}

        <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-6">

          <div>
            <h2 className="text-sm font-medium text-white">
              Project Health
            </h2>

            <p className="mt-1 text-xs text-gray-600">
              AI-generated project health summary
            </p>
          </div>

          <div className="mt-7 flex items-center gap-5">

            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">

              <div className="text-center">

                <p className="text-2xl font-semibold text-white">
                  —
                </p>

                <p className="text-[10px] text-gray-600">
                  Not scored
                </p>

              </div>

            </div>

            <div>

              <p className="text-sm font-medium text-gray-300">
                Awaiting project data
              </p>

              <p className="mt-2 text-xs leading-5 text-gray-600">
                Health insights will appear when task, issue, and activity data are connected.
              </p>

            </div>

          </div>

          {/* Health Metrics */}

          <div className="mt-7 space-y-4">

            <div>

              <div className="flex items-center justify-between">

                <span className="text-xs text-gray-600">
                  Delivery
                </span>

                <span className="text-xs text-gray-400">
                  Not available
                </span>

              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-0 rounded-full bg-white" />
              </div>

            </div>

            <div>

              <div className="flex items-center justify-between">

                <span className="text-xs text-gray-600">
                  Team Activity
                </span>

                <span className="text-xs text-gray-400">
                  Not available
                </span>

              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-0 rounded-full bg-white" />
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          TASKS
      ====================================================== */}

      <div
        ref={tasksRef}
        data-section="tasks"
        className="scroll-mt-24"
      >
        <ProjectTasks />
      </div>

      {/* =====================================================
          ISSUES
      ====================================================== */}

      <div
        ref={issuesRef}
        data-section="issues"
        className="scroll-mt-24"
      >
        <ProjectIssues />
      </div>

      {/* =====================================================
          GITHUB
      ====================================================== */}

      <div
        ref={githubRef}
        data-section="github"
        className="scroll-mt-24"
      >
        <ProjectGitHub />
      </div>

      {/* =====================================================
          ANALYTICS
      ====================================================== */}

      <div
        ref={analyticsRef}
        data-section="analytics"
        className="scroll-mt-24"
      >
        <ProjectAnalytics />
      </div>

      {/* =====================================================
          ACTIVITY
      ====================================================== */}

      <div className="scroll-mt-24">
        <ProjectActivity />
      </div>

      {/* =====================================================
          SETTINGS
      ====================================================== */}

      <div className="scroll-mt-24">
        <ProjectSettings />
      </div>

      {/* =====================================================
          TEAM MEMBERS MODAL
      ====================================================== */}

      {isTeamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0a0d14] p-6 shadow-2xl">

            {/* Modal Header */}

            <div className="flex items-start justify-between">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Team Members
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage members working on this project.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsTeamModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                ×
              </button>

            </div>

            {/* Members */}

            <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm text-gray-300">
                Workspace member information is not connected to this project view yet.
              </p>
            </div>

            {/* Footer */}

            <div className="mt-6 flex justify-end">

              <button
                type="button"
                onClick={() => setIsTeamModalOpen(false)}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =====================================================
          ADD TASK MODAL
      ====================================================== */}

      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0a0d14] p-6 shadow-2xl">

            {/* Modal Header */}

            <div className="flex items-start justify-between">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Create New Task
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add a new task to this project.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsTaskModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                ×
              </button>

            </div>

            {/* Form */}

            <div className="mt-6 space-y-4">

              {/* Task Title */}

              <div>

                <label className="text-xs text-gray-500">
                  Task Title
                </label>

                <input
                  type="text"
                  placeholder="e.g. Implement authentication flow"
                  className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-white/20"
                />

              </div>

              {/* Description */}

              <div>

                <label className="text-xs text-gray-500">
                  Description
                </label>

                <textarea
                  rows={4}
                  placeholder="Describe what needs to be done..."
                  className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-white/20"
                />

              </div>

              {/* Priority + Due Date */}

              <div className="grid gap-4 sm:grid-cols-2">

                {/* Priority */}

                <div>

                  <label className="text-xs text-gray-500">
                    Priority
                  </label>

                  <select
                    defaultValue="Medium"
                    className="mt-2 w-full rounded-lg border border-white/10 bg-[#0a0d14] px-3 py-2.5 text-sm text-gray-300 outline-none"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>

                </div>

                {/* Due Date */}

                <div>

                  <label className="text-xs text-gray-500">
                    Due Date
                  </label>

                  <input
                    type="date"
                    className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none"
                  />

                </div>

              </div>

            </div>

            {/* Footer Buttons */}

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() => setIsTaskModalOpen(false)}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => setIsTaskModalOpen(false)}
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Create Task
              </button>

            </div>

          </div>

        </div>
      )}

    {/* =====================================================
    EDIT PROJECT MODAL
====================================================== */}

{isEditProjectModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
    <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0a0d14] p-6 shadow-2xl">

      {/* Modal Header */}

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Edit Project
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Update your project information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsEditProjectModalOpen(false)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/5 hover:text-white"
        >
          ×
        </button>
      </div>

      {/* Form */}

      <div className="mt-6 space-y-5">

        {/* Project Name */}

        <div>
          <label className="text-xs text-gray-500">
            Project Name
          </label>

          <input
            type="text"
            value={editProjectName}
            onChange={(event) => setEditProjectName(event.target.value)}
            maxLength={80}
            className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-white/20"
          />
        </div>

        {/* Description */}

        <div>
          <label className="text-xs text-gray-500">
            Description
          </label>

          <textarea
            rows={4}
            value={editProjectDescription}
            onChange={(event) => setEditProjectDescription(event.target.value)}
            maxLength={500}
            className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none focus:border-white/20"
          />
        </div>

        {/* Project Status */}

        <div>
          <label className="text-xs text-gray-500">
            Project Status
          </label>

          <select
            value={editProjectStatus}
            onChange={(event) => setEditProjectStatus(event.target.value as Project["status"])}
            className="mt-2 w-full rounded-lg border border-white/10 bg-[#0a0d14] px-3 py-2.5 text-sm text-gray-300 outline-none"
          >
            <option value="PLANNING">Planning</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

      </div>

      {editProjectError && (
        <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-300">
          {editProjectError}
        </p>
      )}

      {/* Footer */}

      <div className="mt-7 flex justify-end gap-3">

        <button
          type="button"
          disabled={isProjectSaving}
          onClick={() => setIsEditProjectModalOpen(false)}
          className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={isProjectSaving}
          onClick={handleSaveProjectChanges}
          className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isProjectSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>

    </div>
  </div>
)}


{/* =====================================================
    DUPLICATE PROJECT MODAL
====================================================== */}

{isDuplicateModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0a0d14] p-6 shadow-2xl">

      {/* Modal Header */}

      <div className="flex items-start justify-between">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Duplicate Project
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Create a copy of this project with its current
            configuration, tasks, issues, and project settings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsDuplicateModalOpen(false)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/5 hover:text-white"
        >
          ×
        </button>
      </div>

      {/* Project Preview */}

      <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-sm font-semibold text-white">
            D
          </div>

          <div>
            <p className="text-sm font-medium text-white">
              {project.name}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {project.description || "No description provided."}
            </p>
          </div>

        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">

          <div className="rounded-lg border border-white/5 bg-black/10 p-3">
            <p className="text-[11px] text-gray-500">
              Tasks
            </p>

            <p className="mt-1 text-sm font-semibold text-white">
              42
            </p>
          </div>

          <div className="rounded-lg border border-white/5 bg-black/10 p-3">
            <p className="text-[11px] text-gray-500">
              Issues
            </p>

            <p className="mt-1 text-sm font-semibold text-white">
              8
            </p>
          </div>

          <div className="rounded-lg border border-white/5 bg-black/10 p-3">
            <p className="text-[11px] text-gray-500">
              Members
            </p>

            <p className="mt-1 text-sm font-semibold text-white">
              6
            </p>
          </div>

        </div>
      </div>

      {/* Information */}

      <div className="mt-4 rounded-lg border border-blue-400/10 bg-blue-400/5 px-4 py-3">

        <p className="text-xs leading-5 text-blue-200/70">
          The duplicated project will receive a new project ID.
          GitHub connections and external integrations will be
          configured separately.
        </p>

      </div>

      {/* Footer */}

      <div className="mt-7 flex justify-end gap-3">

        <button
          type="button"
          onClick={() => setIsDuplicateModalOpen(false)}
          className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => setIsDuplicateModalOpen(false)}
          className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
        >
          Duplicate Project
        </button>

      </div>

    </div>
  </div>
)}


{/* =====================================================
    ARCHIVE PROJECT MODAL
====================================================== */}

{isArchiveModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0a0d14] p-6 shadow-2xl">

      {/* Modal Header */}

      <div className="flex items-start justify-between">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Archive Project
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Are you sure you want to archive this project?
            Archived projects will no longer appear in your
            active project list.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsArchiveModalOpen(false)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/5 hover:text-white"
        >
          ×
        </button>

      </div>

      {/* Project Information */}

      <div className="mt-6 rounded-xl border border-yellow-400/10 bg-yellow-400/[0.04] p-4">

        <p className="text-xs text-yellow-400">
          PROJECT
        </p>

        <p className="mt-2 text-sm font-medium text-white">
          {project.name}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          You can restore the project later from archived projects.
        </p>

      </div>

      {/* Footer */}

      <div className="mt-7 flex justify-end gap-3">

        <button
          type="button"
          onClick={() => setIsArchiveModalOpen(false)}
          className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => setIsArchiveModalOpen(false)}
          className="rounded-lg bg-yellow-500 px-4 py-2.5 text-sm font-medium text-black transition hover:bg-yellow-400"
        >
          Archive Project
        </button>

      </div>

    </div>
  </div>
)}


{/* =====================================================
    DELETE PROJECT MODAL
====================================================== */}

{isDeleteModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md rounded-2xl border border-red-500/10 bg-[#0a0d14] p-6 shadow-2xl">

      {/* Modal Header */}

      <div className="flex items-start justify-between">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Delete Project
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            This action cannot be undone. All project data,
            tasks, issues, and activity will be permanently deleted.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsDeleteModalOpen(false)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/5 hover:text-white"
        >
          ×
        </button>

      </div>

      {/* Danger Zone */}

      <div className="mt-6 rounded-xl border border-red-500/10 bg-red-500/[0.04] p-4">

        <p className="text-xs text-red-400">
          Danger Zone
        </p>

        <p className="mt-2 text-sm font-medium text-white">
          {project.name}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          Type the project name below to confirm deletion.
        </p>

      </div>

      {/* Confirmation Input */}

      <div className="mt-5">

        <label className="text-xs text-gray-500">
          Project Name
        </label>

        <input
          type="text"
          placeholder={project.name}
          className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-red-500/30"
        />

      </div>

      {/* Footer */}

      <div className="mt-7 flex justify-end gap-3">

        <button
          type="button"
          onClick={() => setIsDeleteModalOpen(false)}
          className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => setIsDeleteModalOpen(false)}
          className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-400"
        >
          Delete Project
        </button>

      </div>

    </div>
  </div>
)}

    </div>
  );
}

export default ProjectDetail; 
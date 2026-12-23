import { useMemo, useState } from "react";
import {
  Archive,
  Check,
  Globe2,
  Lock,
  MoreHorizontal,
  Save,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

type Visibility = "Private" | "Public";

interface ProjectForm {
  name: string;
  key: string;
  description: string;
}

interface TeamMember {
  id: string;
  initials: string;
  name: string;
  role: string;
  permission: string;
}

const initialProject: ProjectForm = {
  name: "DevFlow Platform",
  key: "DEV",
  description:
    "AI-powered developer collaboration and project management platform.",
};

const initialTeam: TeamMember[] = [
  {
    id: "member-1",
    initials: "AR",
    name: "Ashish Ranjan",
    role: "Frontend Developer",
    permission: "Owner",
  },
  {
    id: "member-2",
    initials: "RK",
    name: "Rahul Kumar",
    role: "Backend Developer",
    permission: "Developer",
  },
  {
    id: "member-3",
    initials: "PS",
    name: "Priya Sharma",
    role: "UI/UX Designer",
    permission: "Developer",
  },
  {
    id: "member-4",
    initials: "AV",
    name: "Aman Verma",
    role: "Full Stack Developer",
    permission: "Developer",
  },
];

function ProjectSettings() {
  const [project, setProject] =
    useState<ProjectForm>(initialProject);

  const [savedProject, setSavedProject] =
    useState<ProjectForm>(initialProject);

  const [visibility, setVisibility] =
    useState<Visibility>("Private");

  const [permissions, setPermissions] = useState({
    createTasks: true,
    createIssues: true,
    inviteMembers: false,
    archiveProject: false,
  });

  const [team, setTeam] = useState<TeamMember[]>(initialTeam);

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const [isTeamModalOpen, setIsTeamModalOpen] =
    useState(false);

  const [isArchiveModalOpen, setIsArchiveModalOpen] =
    useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] =
    useState(false);

  const [isArchived, setIsArchived] = useState(false);

  const hasUnsavedChanges = useMemo(() => {
    return (
      project.name !== savedProject.name ||
      project.key !== savedProject.key ||
      project.description !== savedProject.description
    );
  }, [project, savedProject]);

  function updateProject(
    field: keyof ProjectForm,
    value: string,
  ) {
    setProject((current) => ({
      ...current,
      [field]: field === "key"
        ? value.toUpperCase()
        : value,
    }));

    setSaveMessage("");
  }

  function saveChanges() {
    if (!project.name.trim()) {
      setSaveMessage("Project name is required.");
      return;
    }

    if (!project.key.trim()) {
      setSaveMessage("Project key is required.");
      return;
    }

    setIsSaving(true);
    setSaveMessage("");

    window.setTimeout(() => {
      setSavedProject(project);
      setIsSaving(false);
      setSaveMessage("Changes saved successfully.");

      window.setTimeout(() => {
        setSaveMessage("");
      }, 2500);
    }, 600);
  }

  function togglePermission(
    permission: keyof typeof permissions,
  ) {
    setPermissions((current) => ({
      ...current,
      [permission]: !current[permission],
    }));
  }

  function removeMember(id: string) {
    setTeam((current) =>
      current.filter((member) => member.id !== id),
    );
  }

  function archiveProject() {
    setIsArchived(true);
    setIsArchiveModalOpen(false);
  }

  function deleteProject() {
    setIsDeleteModalOpen(false);

    setProject({
      name: "",
      key: "",
      description: "",
    });

    setSavedProject({
      name: "",
      key: "",
      description: "",
    });

    setSaveMessage(
      "Project deletion is simulated in frontend mode.",
    );
  }

  return (
    <>
      <section className="mt-8 space-y-6">
        {/* Header */}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-gray-500">
              Project Settings
            </p>

            {isArchived && (
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[9px] text-gray-400">
                Archived
              </span>
            )}
          </div>

          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
            Configure your project
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage project information, visibility and
            project-level controls.
          </p>
        </div>

        {/* General Information */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
              <MoreHorizontal className="h-4 w-4 text-gray-400" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                General information
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Basic information about this project.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-medium text-gray-400">
                Project name
              </label>

              <input
                type="text"
                value={project.name}
                onChange={(event) =>
                  updateProject("name", event.target.value)
                }
                className="w-full rounded-lg border border-white/10 bg-black/20 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-white/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-gray-400">
                Project key
              </label>

              <input
                type="text"
                value={project.key}
                maxLength={8}
                onChange={(event) =>
                  updateProject("key", event.target.value)
                }
                className="w-full rounded-lg border border-white/10 bg-black/20 px-3.5 py-2.5 text-sm uppercase text-white outline-none transition focus:border-white/20"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-xs font-medium text-gray-400">
                Description
              </label>

              <textarea
                rows={4}
                value={project.description}
                onChange={(event) =>
                  updateProject(
                    "description",
                    event.target.value,
                  )
                }
                className="w-full resize-none rounded-lg border border-white/10 bg-black/20 px-3.5 py-3 text-sm leading-6 text-white outline-none transition focus:border-white/20"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-col items-start justify-end gap-3 sm:flex-row sm:items-center">
            {hasUnsavedChanges && (
              <span className="text-[10px] text-gray-600">
                Unsaved changes
              </span>
            )}

            {saveMessage && (
              <span
                className={`text-[10px] ${
                  saveMessage.includes("successfully")
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {saveMessage}
              </span>
            )}

            <button
              type="button"
              onClick={saveChanges}
              disabled={isSaving || !hasUnsavedChanges}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" />

              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>

        {/* Visibility */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
              <Globe2 className="h-4 w-4 text-gray-400" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                Project visibility
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Control who can access this project.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <VisibilityOption
              icon={<Lock className="h-4 w-4" />}
              title="Private"
              description="Only project members can access this project."
              selected={visibility === "Private"}
              onClick={() => setVisibility("Private")}
            />

            <VisibilityOption
              icon={<Globe2 className="h-4 w-4" />}
              title="Public"
              description="Anyone with the project link can view it."
              selected={visibility === "Public"}
              onClick={() => setVisibility("Public")}
            />
          </div>

          <div className="mt-4 text-[10px] text-gray-700">
            Current visibility:{" "}
            <span className="text-gray-500">
              {visibility}
            </span>
          </div>
        </div>

        {/* Team */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                <Users className="h-4 w-4 text-gray-400" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">
                  Team access
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Manage members who can work on this project.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsTeamModalOpen(true)}
              className="w-fit rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-gray-300 transition hover:bg-white/10 hover:text-white"
            >
              Manage team
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {team.map((member) => (
              <div
                key={member.id}
                title={member.name}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/10 text-[11px] font-medium text-gray-300"
              >
                {member.initials}
              </div>
            ))}
          </div>

          <p className="mt-3 text-[10px] text-gray-700">
            {team.length} project members
          </p>
        </div>

        {/* Permissions */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
              <Shield className="h-4 w-4 text-gray-400" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                Project permissions
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Define what project members can do.
              </p>
            </div>
          </div>

          <div className="mt-5 divide-y divide-white/5 rounded-xl border border-white/5">
            <PermissionRow
              title="Members can create tasks"
              enabled={permissions.createTasks}
              onClick={() =>
                togglePermission("createTasks")
              }
            />

            <PermissionRow
              title="Members can create issues"
              enabled={permissions.createIssues}
              onClick={() =>
                togglePermission("createIssues")
              }
            />

            <PermissionRow
              title="Members can invite teammates"
              enabled={permissions.inviteMembers}
              onClick={() =>
                togglePermission("inviteMembers")
              }
            />

            <PermissionRow
              title="Members can archive the project"
              enabled={permissions.archiveProject}
              onClick={() =>
                togglePermission("archiveProject")
              }
            />
          </div>
        </div>

        {/* Lifecycle */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
              <Archive className="h-4 w-4 text-gray-400" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                Project lifecycle
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Archive or permanently remove this project.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <ActionRow
              title="Archive project"
              description="Remove the project from active project lists without deleting its data."
              buttonText={isArchived ? "Archived" : "Archive"}
              disabled={isArchived}
              onClick={() => setIsArchiveModalOpen(true)}
            />

            <ActionRow
              title="Delete project"
              description="Permanently delete this project and its associated data."
              buttonText="Delete"
              danger
              onClick={() => setIsDeleteModalOpen(true)}
            />
          </div>
        </div>
      </section>

      {/* Team Modal */}
      {isTeamModalOpen && (
        <Modal
          title="Manage team"
          onClose={() => setIsTeamModalOpen(false)}
        >
          <div className="space-y-3">
            {team.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[9px] text-gray-400">
                  {member.initials}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-gray-300">
                    {member.name}
                  </p>

                  <p className="mt-1 text-[10px] text-gray-700">
                    {member.role} · {member.permission}
                  </p>
                </div>

                {member.permission !== "Owner" && (
                  <button
                    type="button"
                    onClick={() => removeMember(member.id)}
                    className="rounded-md p-2 text-gray-700 transition hover:bg-white/[0.05] hover:text-gray-300"
                    title="Remove member"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs text-gray-500 transition hover:bg-white/[0.06] hover:text-white"
            >
              <UserPlus size={13} />
              Invite teammate
            </button>
          </div>
        </Modal>
      )}

      {/* Archive Modal */}
      {isArchiveModalOpen && (
        <ConfirmModal
          icon={<Archive size={16} />}
          title="Archive project?"
          description="The project will be removed from active project lists. Its data will remain available."
          confirmText="Archive project"
          onCancel={() => setIsArchiveModalOpen(false)}
          onConfirm={archiveProject}
        />
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <ConfirmModal
          icon={<Trash2 size={16} />}
          title="Delete project?"
          description="This action is irreversible in the real application. In this frontend prototype, deletion is simulated."
          confirmText="Delete project"
          danger
          onCancel={() => setIsDeleteModalOpen(false)}
          onConfirm={deleteProject}
        />
      )}
    </>
  );
}

function VisibilityOption({
  icon,
  title,
  description,
  selected = false,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  selected?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
        selected
          ? "border-white/20 bg-white/[0.045]"
          : "border-white/10 bg-black/10 hover:bg-white/[0.04]"
      }`}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-gray-400">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-white">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-gray-500">
          {description}
        </p>
      </div>

      <div
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          selected
            ? "border-white bg-white text-black"
            : "border-white/20 text-transparent"
        }`}
      >
        <Check className="h-3 w-3" />
      </div>
    </button>
  );
}

function PermissionRow({
  title,
  enabled,
  onClick,
}: {
  title: string;
  enabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-white/[0.02]"
    >
      <span className="text-xs text-gray-400">
        {title}
      </span>

      <div
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
          enabled
            ? "border-white/20 bg-white text-black"
            : "border-white/10 bg-transparent"
        }`}
      >
        {enabled && <Check className="h-3 w-3" />}
      </div>
    </button>
  );
}

function ActionRow({
  title,
  description,
  buttonText,
  danger = false,
  disabled = false,
  onClick,
}: {
  title: string;
  description: string;
  buttonText: string;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-white/5 bg-black/10 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium text-white">
          {title}
        </p>

        <p className="mt-1 max-w-2xl text-xs leading-5 text-gray-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
          danger
            ? "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
            : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
        }`}
      >
        {danger && <Trash2 className="h-3.5 w-3.5" />}
        {buttonText}
      </button>
    </div>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <h3 className="text-sm font-medium text-white">
            {title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-gray-600 transition hover:bg-white/[0.05] hover:text-white"
          >
            <X size={15} />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function ConfirmModal({
  icon,
  title,
  description,
  confirmText,
  danger = false,
  onCancel,
  onConfirm,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  confirmText: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-400">
            {icon}
          </div>

          <h3 className="mt-4 text-sm font-semibold text-white">
            {title}
          </h3>

          <p className="mt-2 text-xs leading-5 text-gray-500">
            {description}
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs text-gray-500 transition hover:bg-white/[0.06] hover:text-white"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className={`rounded-lg px-4 py-2.5 text-xs font-medium transition ${
                danger
                  ? "bg-white text-black hover:bg-gray-200"
                  : "bg-white text-black hover:bg-gray-200"
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectSettings;
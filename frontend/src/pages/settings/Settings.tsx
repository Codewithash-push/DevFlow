
import { useEffect, useState } from "react";
import {
  User,
  Building2,
  Users,
  Bell,
  Shield,
  KeyRound,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  UserPlus,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  getCurrentUser,
  getMyWorkspaces,
  updateProfile,
  updateWorkspace,
  getWorkspaceMembers,
  addWorkspaceMember,
  updateWorkspaceMemberRole,
  removeWorkspaceMember,
  changePassword,
  getNotificationPreferences,
  updateNotificationPreferences,
  type AuthUser,
  type Workspace,
  type WorkspaceMember,
  type WorkspaceMemberRole,
  type NotificationPreferences,
} from "../../services/api";

const defaultNotificationPreferences: NotificationPreferences = {
  notifyTaskAssignments: true,
  notifyTaskUpdates: true,
  notifyIssueUpdates: true,
  notifyComments: true,
  notifyGitHubActivity: true,
};

function Settings() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");

  const [workspaceName, setWorkspaceName] = useState("");
  const [workspaceDescription, setWorkspaceDescription] = useState("");

  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] =
    useState<"ADMIN" | "DEVELOPER">("DEVELOPER");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Notification preferences state
  const [notificationPreferences, setNotificationPreferences] =
    useState<NotificationPreferences>(defaultNotificationPreferences);

  const [loadingPreferences, setLoadingPreferences] = useState(true);
  const [savingPreference, setSavingPreference] =
    useState<keyof NotificationPreferences | null>(null);
  const [notificationError, setNotificationError] = useState("");
  const [notificationSuccess, setNotificationSuccess] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingWorkspace, setSavingWorkspace] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [memberActionId, setMemberActionId] = useState<number | null>(null);

  const [showAddMember, setShowAddMember] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [teamError, setTeamError] = useState("");
  const [teamSuccess, setTeamSuccess] = useState("");

  const isOwner = workspace?.role?.toUpperCase() === "OWNER";

  const canManageTeam =
    workspace?.role?.toUpperCase() === "OWNER" ||
    workspace?.role?.toUpperCase() === "ADMIN";

  const workspaceId = workspace?.id;

  // ============================================
  // LOAD PROFILE AND WORKSPACE
  // ============================================

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        setLoading(true);
        setError("");

        const token = sessionStorage.getItem("devflow_access_token");

        if (!token) {
          throw new Error("Please login to access settings.");
        }

        const [profileResponse, workspaceResponse] = await Promise.all([
          getCurrentUser(token),
          getMyWorkspaces(),
        ]);

        if (!profileResponse.success || !profileResponse.data?.user) {
          throw new Error("Unable to load your profile.");
        }

        const currentUser = profileResponse.data.user;
        const currentWorkspace = workspaceResponse.data?.[0] ?? null;

        if (!active) return;

        setUser(currentUser);
        setName(currentUser.name ?? "");
        setEmail(currentUser.email ?? "");
        setUsername(currentUser.username ?? "");

        setWorkspace(currentWorkspace);
        setWorkspaceName(currentWorkspace?.name ?? "");
        setWorkspaceDescription(currentWorkspace?.description ?? "");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load settings.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      active = false;
    };
  }, []);

  // ============================================
  // LOAD TEAM MEMBERS
  // ============================================

  useEffect(() => {
    if (!workspaceId) return;

    let active = true;

    async function loadMembers() {
      try {
        setLoadingMembers(true);
        setTeamError("");

        const response = await getWorkspaceMembers(Number(workspaceId));

        if (!response.success) {
          throw new Error("Unable to load team members.");
        }

        if (active) {
          setMembers(response.data ?? []);
        }
      } catch (err) {
        if (active) {
          setTeamError(
            err instanceof Error
              ? err.message
              : "Unable to load team members.",
          );
        }
      } finally {
        if (active) {
          setLoadingMembers(false);
        }
      }
    }

    void loadMembers();

    return () => {
      active = false;
    };
  }, [workspaceId]);

  // ============================================
  // LOAD NOTIFICATION PREFERENCES
  // ============================================

  useEffect(() => {
    let active = true;

    async function loadPreferences() {
      try {
        setLoadingPreferences(true);
        setNotificationError("");

        const response = await getNotificationPreferences();

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to load notification preferences.",
          );
        }

        if (active) {
          setNotificationPreferences(response.data.preferences);
        }
      } catch (err) {
        if (active) {
          setNotificationError(
            err instanceof Error
              ? err.message
              : "Unable to load notification preferences.",
          );
        }
      } finally {
        if (active) {
          setLoadingPreferences(false);
        }
      }
    }

    void loadPreferences();

    return () => {
      active = false;
    };
  }, []);

  // ============================================
  // UPDATE NOTIFICATION PREFERENCE
  // ============================================

  async function handleNotificationPreferenceChange(
    key: keyof NotificationPreferences,
  ) {
    if (savingPreference) return;

    const previousValue = notificationPreferences[key];
    const newValue = !previousValue;

    setNotificationError("");
    setNotificationSuccess("");

    setNotificationPreferences((current) => ({
      ...current,
      [key]: newValue,
    }));

    setSavingPreference(key);

    try {
      const response = await updateNotificationPreferences({
        [key]: newValue,
      });

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to save notification preference.",
        );
      }

      setNotificationPreferences(response.data.preferences);
      setNotificationSuccess("Notification preference saved.");

    } catch (err) {
      setNotificationPreferences((current) => ({
        ...current,
        [key]: previousValue,
      }));

      setNotificationError(
        err instanceof Error
          ? err.message
          : "Unable to save notification preference.",
      );
    } finally {
      setSavingPreference(null);
    }
  }

  // ============================================
  // REFRESH TEAM MEMBERS
  // ============================================

  async function refreshMembers() {
    if (!workspace) return;

    setLoadingMembers(true);
    setTeamError("");

    try {
      const response = await getWorkspaceMembers(workspace.id);

      if (!response.success) {
        throw new Error("Unable to refresh team members.");
      }

      setMembers(response.data ?? []);
    } catch (err) {
      setTeamError(
        err instanceof Error
          ? err.message
          : "Unable to refresh team members.",
      );
    } finally {
      setLoadingMembers(false);
    }
  }

  // ============================================
  // PROFILE UPDATE
  // ============================================

  async function handleProfileSave(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSavingProfile(true);
    setSuccess("");
    setError("");

    try {
      const response = await updateProfile({
        name: name.trim(),
        email: email.trim(),
        username: username.trim() || null,
      });

      if (!response.success || !response.data?.user) {
        throw new Error(response.message || "Profile update failed.");
      }

      const updatedUser = response.data.user;

      setUser(updatedUser);
      setName(updatedUser.name ?? "");
      setEmail(updatedUser.email);
      setUsername(updatedUser.username ?? "");

      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  // ============================================
  // WORKSPACE UPDATE
  // ============================================

  async function handleWorkspaceSave(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!workspace) {
      setError("No workspace found to update.");
      return;
    }

    if (!isOwner) {
      setError("Only workspace owners can update workspace details.");
      return;
    }

    setSavingWorkspace(true);
    setSuccess("");
    setError("");

    try {
      const response = await updateWorkspace(workspace.id, {
        name: workspaceName.trim(),
        description: workspaceDescription.trim() || null,
      });

      if (!response.success || !response.data) {
        throw new Error(response.message || "Workspace update failed.");
      }

      setWorkspace(response.data);
      setWorkspaceName(response.data.name);
      setWorkspaceDescription(response.data.description ?? "");

      setSuccess("Workspace updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update workspace.",
      );
    } finally {
      setSavingWorkspace(false);
    }
  }

  // ============================================
  // CHANGE PASSWORD
  // ============================================

  async function handlePasswordChange(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "New password and confirm password do not match.",
      );
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from your current password.",
      );
      return;
    }

    setChangingPassword(true);

    try {
      const response = await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (!response.success) {
        throw new Error(
          response.message || "Unable to change password.",
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      setPasswordSuccess(
        response.message || "Password changed successfully.",
      );
    } catch (err) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : "Unable to change password. Please try again.",
      );
    } finally {
      setChangingPassword(false);
    }
  }

  function closePasswordForm() {
    if (changingPassword) return;

    setShowPasswordForm(false);

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setPasswordError("");
    setPasswordSuccess("");

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  }

  // ============================================
  // ADD TEAM MEMBER
  // ============================================

  async function handleAddMember(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!workspace) return;

    setAddingMember(true);
    setTeamError("");
    setTeamSuccess("");

    try {
      const response = await addWorkspaceMember(workspace.id, {
        email: memberEmail.trim(),
        role: memberRole,
      });

      if (!response.success) {
        throw new Error(response.message || "Unable to add team member.");
      }

      setMemberEmail("");
      setMemberRole("DEVELOPER");
      setShowAddMember(false);

      setTeamSuccess("Team member added successfully.");
      await refreshMembers();
    } catch (err) {
      setTeamError(
        err instanceof Error
          ? err.message
          : "Unable to add team member.",
      );
    } finally {
      setAddingMember(false);
    }
  }

  // ============================================
  // CHANGE MEMBER ROLE
  // ============================================

  async function handleRoleChange(
    member: WorkspaceMember,
    role: WorkspaceMemberRole,
  ) {
    if (!workspace || member.role === role) return;

    setMemberActionId(member.memberId);
    setTeamError("");
    setTeamSuccess("");

    try {
      const response = await updateWorkspaceMemberRole(
        workspace.id,
        member.memberId,
        { role: role as "ADMIN" | "DEVELOPER" },
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to update member role.");
      }

      setTeamSuccess("Member role updated successfully.");
      await refreshMembers();
    } catch (err) {
      setTeamError(
        err instanceof Error
          ? err.message
          : "Unable to update member role.",
      );
    } finally {
      setMemberActionId(null);
    }
  }

  // ============================================
  // REMOVE TEAM MEMBER
  // ============================================

  async function handleRemoveMember(member: WorkspaceMember) {
    if (!workspace) return;

    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.name || member.email} from this workspace?`,
    );

    if (!confirmed) return;

    setMemberActionId(member.memberId);
    setTeamError("");
    setTeamSuccess("");

    try {
      const response = await removeWorkspaceMember(
        workspace.id,
        member.memberId,
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to remove team member.");
      }

      setTeamSuccess("Team member removed successfully.");
      await refreshMembers();
    } catch (err) {
      setTeamError(
        err instanceof Error
          ? err.message
          : "Unable to remove team member.",
      );
    } finally {
      setMemberActionId(null);
    }
  }

  // ============================================
  // HELPERS
  // ============================================

  const avatar = (user?.name || user?.email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const inputClass =
    "mt-2 h-10 w-full rounded-lg border border-white/10 bg-white/3 px-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-white/20 disabled:opacity-50";

  const sectionClass =
    "rounded-2xl border border-white/10 bg-[#0a0d14]";

  function getMemberAvatar(member: WorkspaceMember) {
    return (member.name || member.email || "U")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  const notificationItems: {
    key: keyof NotificationPreferences;
    title: string;
    description: string;
  }[] = [
    {
      key: "notifyTaskAssignments",
      title: "Task assignments",
      description: "Receive notifications when a task is assigned to you.",
    },
    {
      key: "notifyTaskUpdates",
      title: "Task updates",
      description: "Receive notifications when assigned tasks change.",
    },
    {
      key: "notifyIssueUpdates",
      title: "Issue activity",
      description: "Get updates about issues you are involved in.",
    },
    {
      key: "notifyComments",
      title: "Comments",
      description: "Receive notifications when someone comments on your work.",
    },
    {
      key: "notifyGitHubActivity",
      title: "GitHub activity",
      description: "Receive notifications for repository activity.",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={26} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-500">Workspace</p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your account, workspace, team and security preferences.
        </p>
      </div>

      {/* Global Feedback */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-400">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      {/* Profile */}
      <section className={sectionClass}>
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/3 text-gray-400">
              <User size={17} strokeWidth={1.7} />
            </div>

            <div>
              <h2 className="text-sm font-medium text-white">Profile</h2>
              <p className="mt-1 text-xs text-gray-600">
                Your personal account information.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleProfileSave}>
          <div className="flex items-center gap-4 border-b border-white/5 px-6 py-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/10 text-lg font-semibold text-white">
              {avatar}
            </div>

            <div>
              <p className="text-sm font-medium text-white">
                {user?.name || "DevFlow User"}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {user?.email}
              </p>

              <p className="mt-1 text-[11px] text-gray-600">
                Account ID: #{user?.id}
              </p>
            </div>
          </div>

          <div className="grid gap-6 p-6 md:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500" htmlFor="profile-name">
                Full name
              </label>

              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                maxLength={100}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-xs text-gray-500" htmlFor="profile-email">
                Email address
              </label>

              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                maxLength={254}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-xs text-gray-500" htmlFor="profile-username">
                Username
              </label>

              <input
                id="profile-username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter a username"
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9_]+"
                className={inputClass}
              />

              <p className="mt-2 text-[11px] text-gray-600">
                Letters, numbers and underscores only.
              </p>
            </div>

            <div>
              <label className="text-xs text-gray-500">Workspace role</label>

              <div className="mt-2 flex h-10 items-center rounded-lg border border-white/10 bg-white/3 px-3 text-sm capitalize text-gray-400">
                {workspace?.role?.toLowerCase() || "Member"}
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-white/10 px-6 py-4">
            <button
              type="submit"
              disabled={savingProfile || !name.trim() || !email.trim()}
              className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingProfile && (
                <Loader2 size={15} className="animate-spin" />
              )}
              {savingProfile ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      {/* Workspace */}
      <section className={sectionClass}>
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/3 text-gray-400">
              <Building2 size={17} strokeWidth={1.7} />
            </div>

            <div>
              <h2 className="text-sm font-medium text-white">Workspace</h2>
              <p className="mt-1 text-xs text-gray-600">
                Your current workspace information.
              </p>
            </div>
          </div>
        </div>

        {workspace ? (
          <form onSubmit={handleWorkspaceSave}>
            <div className="grid gap-6 p-6 md:grid-cols-2">
              <div>
                <label
                  className="text-xs text-gray-500"
                  htmlFor="workspace-name"
                >
                  Workspace name
                </label>

                <input
                  id="workspace-name"
                  type="text"
                  value={workspaceName}
                  onChange={(event) => setWorkspaceName(event.target.value)}
                  maxLength={60}
                  minLength={2}
                  required
                  disabled={savingWorkspace || !isOwner}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-xs text-gray-500">
                  Workspace URL
                </label>

                <div className="mt-2 flex h-10 items-center overflow-hidden rounded-lg border border-white/10 bg-white/3 px-3 text-sm text-gray-400">
                  <span className="truncate">
                    devflow.app/{workspace.slug}
                  </span>
                </div>
              </div>

              <div className="md:col-span-2">
                <label
                  className="text-xs text-gray-500"
                  htmlFor="workspace-description"
                >
                  Workspace description
                </label>

                <textarea
                  id="workspace-description"
                  value={workspaceDescription}
                  onChange={(event) =>
                    setWorkspaceDescription(event.target.value)
                  }
                  placeholder="Describe your workspace..."
                  maxLength={500}
                  rows={3}
                  disabled={savingWorkspace || !isOwner}
                  className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-white/3 px-3 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-white/20 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/10 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-600">
                {isOwner
                  ? "Only workspace owners can edit these details."
                  : "Only the workspace owner can edit these details."}
              </p>

              <button
                type="submit"
                disabled={
                  savingWorkspace ||
                  !isOwner ||
                  !workspaceName.trim()
                }
                className="flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingWorkspace && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                {savingWorkspace ? "Updating..." : "Update workspace"}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 text-sm text-gray-500">
            No workspace found for this account.
          </div>
        )}
      </section>

      {/* Team Members */}
      <section className={sectionClass}>
        <div className="flex flex-col gap-4 border-b border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/3 text-gray-400">
              <Users size={17} strokeWidth={1.7} />
            </div>

            <div>
              <h2 className="text-sm font-medium text-white">
                Team members
              </h2>

              <p className="mt-1 text-xs text-gray-600">
                {members.length} workspace member{members.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {canManageTeam && (
            <button
              type="button"
              onClick={() => {
                setShowAddMember((current) => !current);
                setTeamError("");
                setTeamSuccess("");
              }}
              className="flex items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-black transition hover:bg-gray-200"
            >
              {showAddMember ? <X size={14} /> : <Plus size={14} />}
              {showAddMember ? "Close" : "Add member"}
            </button>
          )}
        </div>

        {teamError && (
          <div className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>{teamError}</p>
          </div>
        )}

        {teamSuccess && (
          <div className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-400">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            <p>{teamSuccess}</p>
          </div>
        )}

        {showAddMember && canManageTeam && (
          <form
            onSubmit={handleAddMember}
            className="m-6 rounded-xl border border-white/10 bg-white/2 p-5"
          >
            <div className="mb-4 flex items-center gap-2">
              <UserPlus size={17} className="text-gray-400" />
              <h3 className="text-sm font-medium text-white">
                Add workspace member
              </h3>
            </div>

            <p className="mb-4 text-xs text-gray-500">
              Enter the email address of an existing DevFlow user.
            </p>

            <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
              <div>
                <label
                  htmlFor="member-email"
                  className="text-xs text-gray-500"
                >
                  Member email
                </label>

                <input
                  id="member-email"
                  type="email"
                  value={memberEmail}
                  onChange={(event) => setMemberEmail(event.target.value)}
                  placeholder="member@example.com"
                  maxLength={254}
                  required
                  disabled={addingMember}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="member-role"
                  className="text-xs text-gray-500"
                >
                  Workspace role
                </label>

                <select
                  id="member-role"
                  value={memberRole}
                  onChange={(event) =>
                    setMemberRole(
                      event.target.value as "ADMIN" | "DEVELOPER",
                    )
                  }
                  disabled={addingMember || !isOwner}
                  className={inputClass}
                >
                  <option value="DEVELOPER">Developer</option>
                  {isOwner && <option value="ADMIN">Admin</option>}
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                disabled={addingMember || !memberEmail.trim()}
                className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addingMember && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                {addingMember ? "Adding..." : "Add to workspace"}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-white/5">
          {loadingMembers ? (
            <div className="flex items-center justify-center gap-3 px-6 py-10 text-sm text-gray-500">
              <Loader2 size={18} className="animate-spin" />
              Loading team members...
            </div>
          ) : members.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <Users size={28} className="mb-3 text-gray-600" />

              <p className="text-sm font-medium text-gray-300">
                No team members found
              </p>

              <p className="mt-2 max-w-sm text-xs text-gray-600">
                Workspace members will appear here when they join your team.
              </p>
            </div>
          ) : (
            members.map((member) => {
              const isCurrentUser = member.memberId === user?.id;
              const isMemberOwner = member.role === "OWNER";
              const isMemberAdmin = member.role === "ADMIN";

              const canEditMember =
                canManageTeam &&
                !isMemberOwner &&
                (isOwner || !isMemberAdmin);

              return (
                <div
                  key={member.id}
                  className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/6 text-xs font-semibold text-gray-300">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name || "Member"}
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        getMemberAvatar(member)
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {member.name || "DevFlow User"}
                        {isCurrentUser && (
                          <span className="ml-2 text-[10px] text-gray-500">
                            You
                          </span>
                        )}
                      </p>

                      <p className="mt-1 truncate text-xs text-gray-500">
                        {member.email}
                      </p>

                      {member.username && (
                        <p className="mt-1 text-[11px] text-gray-600">
                          @{member.username}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-end">
                    {memberActionId === member.memberId ? (
                      <Loader2
                        size={16}
                        className="animate-spin text-gray-400"
                      />
                    ) : canEditMember ? (
                      <>
                        <select
                          aria-label={`Role for ${member.name || member.email}`}
                          value={member.role}
                          onChange={(event) =>
                            void handleRoleChange(
                              member,
                              event.target.value as WorkspaceMemberRole,
                            )
                          }
                          className="h-9 rounded-lg border border-white/10 bg-[#11151e] px-3 text-xs text-gray-300 outline-none focus:border-white/20"
                        >
                          <option value="DEVELOPER">Developer</option>
                          {isOwner && (
                            <option value="ADMIN">Admin</option>
                          )}
                        </select>

                        <button
                          type="button"
                          onClick={() => void handleRemoveMember(member)}
                          title="Remove member"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/5 text-red-400 transition hover:bg-red-500/10"
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    ) : (
                      <span className="rounded-full border border-white/10 bg-white/3 px-3 py-1.5 text-[10px] font-medium text-gray-400">
                        {member.role}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-white/10 px-6 py-4">
          <p className="text-xs text-gray-600">
            Owners have full control. Admins can manage developers and
            developers have standard workspace access.
          </p>
        </div>
      </section>

      {/* Notifications */}
      <section className={sectionClass}>
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/3 text-gray-400">
              <Bell size={17} strokeWidth={1.7} />
            </div>

            <div>
              <h2 className="text-sm font-medium text-white">
                Notifications
              </h2>

              <p className="mt-1 text-xs text-gray-600">
                Choose which activities you want to be notified about.
              </p>
            </div>
          </div>
        </div>

        {notificationError && (
          <div className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>{notificationError}</p>
          </div>
        )}

        {notificationSuccess && (
          <div className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-400">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            <p>{notificationSuccess}</p>
          </div>
        )}

        <div className="divide-y divide-white/5">
          {loadingPreferences ? (
            <div className="flex items-center justify-center gap-3 px-6 py-10 text-sm text-gray-500">
              <Loader2 size={18} className="animate-spin" />
              Loading notification preferences...
            </div>
          ) : (
            notificationItems.map((item) => {
              const enabled = notificationPreferences[item.key];
              const saving = savingPreference === item.key;

              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-6 px-6 py-5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-gray-600">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={`Toggle ${item.title}`}
                    disabled={savingPreference !== null}
                    onClick={() =>
                      void handleNotificationPreferenceChange(item.key)
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                      enabled
                        ? "border-emerald-500/40 bg-emerald-500/20"
                        : "border-white/10 bg-white/5"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full transition-all ${
                        enabled
                          ? "translate-x-6 bg-emerald-400"
                          : "translate-x-1 bg-gray-500"
                      }`}
                    />

                    {saving && (
                      <Loader2
                        size={11}
                        className="absolute -right-5 animate-spin text-gray-400"
                      />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-white/10 px-6 py-4">
          <p className="text-xs text-gray-600">
            Your notification preferences are saved automatically and apply
            to your DevFlow account.
          </p>
        </div>
      </section>

      {/* Security */}
      <section className={sectionClass}>
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/3 text-gray-400">
              <Shield size={17} strokeWidth={1.7} />
            </div>

            <div>
              <h2 className="text-sm font-medium text-white">Security</h2>

              <p className="mt-1 text-xs text-gray-600">
                Manage your account security.
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-white/5">
          {/* Password */}
          <div className="px-6 py-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <KeyRound size={17} className="text-gray-500" />

                <div>
                  <p className="text-sm font-medium text-white">Password</p>

                  <p className="mt-1 text-xs text-gray-600">
                    Secure your account with a strong password.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm((current) => !current);
                  setPasswordError("");
                  setPasswordSuccess("");
                }}
                className="rounded-lg border border-white/10 bg-white/3 px-3 py-2 text-xs text-gray-300 transition hover:bg-white/6"
              >
                {showPasswordForm ? "Close form" : "Change password"}
              </button>
            </div>

            {passwordError && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <p>{passwordError}</p>
              </div>
            )}

            {passwordSuccess && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-400">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                <p>{passwordSuccess}</p>
              </div>
            )}

            {showPasswordForm && (
              <form
                onSubmit={handlePasswordChange}
                className="mt-6 rounded-xl border border-white/10 bg-white/2 p-5"
              >
                <div className="mb-5">
                  <h3 className="text-sm font-medium text-white">
                    Update your password
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Enter your current password and choose a new one.
                  </p>
                </div>

                {/* Current Password */}
                <div className="mb-4">
                  <label
                    htmlFor="current-password"
                    className="text-xs text-gray-500"
                  >
                    Current password
                  </label>

                  <div className="relative">
                    <input
                      id="current-password"
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(event) =>
                        setCurrentPassword(event.target.value)
                      }
                      placeholder="Enter current password"
                      maxLength={72}
                      autoComplete="current-password"
                      required
                      disabled={changingPassword}
                      className={`${inputClass} pr-11`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowCurrentPassword((current) => !current)
                      }
                      aria-label={
                        showCurrentPassword
                          ? "Hide current password"
                          : "Show current password"
                      }
                      className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-gray-500 transition hover:text-white"
                    >
                      {showCurrentPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="mb-4">
                  <label
                    htmlFor="new-password"
                    className="text-xs text-gray-500"
                  >
                    New password
                  </label>

                  <div className="relative">
                    <input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(event) =>
                        setNewPassword(event.target.value)
                      }
                      placeholder="Enter new password"
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      required
                      disabled={changingPassword}
                      className={`${inputClass} pr-11`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowNewPassword((current) => !current)
                      }
                      aria-label={
                        showNewPassword
                          ? "Hide new password"
                          : "Show new password"
                      }
                      className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-gray-500 transition hover:text-white"
                    >
                      {showNewPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 text-[11px] text-gray-600">
                    Password must contain at least 8 characters.
                  </p>
                </div>

                {/* Confirm Password */}
                <div className="mb-5">
                  <label
                    htmlFor="confirm-password"
                    className="text-xs text-gray-500"
                  >
                    Confirm new password
                  </label>

                  <div className="relative">
                    <input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="Re-enter new password"
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      required
                      disabled={changingPassword}
                      className={`${inputClass} pr-11`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((current) => !current)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-gray-500 transition hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  {confirmPassword.length > 0 && (
                    <p
                      className={`mt-2 text-[11px] ${
                        newPassword === confirmPassword
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {newPassword === confirmPassword
                        ? "Passwords match."
                        : "Passwords do not match."}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closePasswordForm}
                    disabled={changingPassword}
                    className="rounded-lg border border-white/10 bg-white/3 px-4 py-2 text-xs text-gray-300 transition hover:bg-white/6 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      changingPassword ||
                      !currentPassword ||
                      newPassword.length < 8 ||
                      !confirmPassword ||
                      newPassword !== confirmPassword
                    }
                    className="flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {changingPassword && (
                      <Loader2 size={14} className="animate-spin" />
                    )}

                    {changingPassword
                      ? "Updating password..."
                      : "Update password"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Active Sessions */}
          <div className="flex items-center justify-between gap-6 px-6 py-5">
            <div>
              <p className="text-sm font-medium text-white">
                Active sessions
              </p>

              <p className="mt-1 text-xs text-gray-600">
                Session management is not configured yet.
              </p>
            </div>

            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-lg border border-white/10 bg-white/3 px-3 py-2 text-xs text-gray-500 opacity-60"
            >
              Manage sessions
            </button>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-2xl border border-red-500/20 bg-[#0a0d14]">
        <div className="border-b border-red-500/10 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/5 text-red-400">
              <Trash2 size={17} strokeWidth={1.7} />
            </div>

            <div>
              <h2 className="text-sm font-medium text-white">
                Danger zone
              </h2>

              <p className="mt-1 text-xs text-gray-600">
                Permanent actions that cannot be easily undone.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-white">
              Delete workspace
            </p>

            <p className="mt-1 text-xs text-gray-600">
              Permanently delete this workspace and its data.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-2 text-xs font-medium text-red-400 opacity-50"
          >
            Delete workspace
          </button>
        </div>
      </section>
    </div>
  );
}

export default Settings;

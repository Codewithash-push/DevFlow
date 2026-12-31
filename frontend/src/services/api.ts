
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

// ============================================
// AUTH TYPES
// ============================================

export interface AuthUser {
  id: number;
  email: string;
  username: string | null;
  name: string | null;
  avatarUrl?: string | null;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token?: string;
    tokenType?: string;
    expiresIn?: number;
    user: AuthUser;
  };
  errors?: Record<string, string[]>;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  username?: string | null;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}

// ============================================
// WORKSPACE TYPES
// ============================================

export interface Workspace {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  createdById: number;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceListResponse {
  success: boolean;
  count: number;
  data: Workspace[];
}

export interface WorkspaceDetailResponse {
  success: boolean;
  data: Workspace;
  message?: string;
}

export interface UpdateWorkspaceInput {
  name?: string;
  description?: string | null;
}

export interface UpdateWorkspaceResponse {
  success: boolean;
  message: string;
  data: Workspace;
}

// ============================================
// WORKSPACE TEAM TYPES
// ============================================

export type WorkspaceMemberRole = "OWNER" | "ADMIN" | "DEVELOPER";

export interface WorkspaceMember {
  id: number;
  memberId: number;
  name: string | null;
  email: string;
  username: string | null;
  avatarUrl: string | null;
  role: WorkspaceMemberRole;
}

export interface WorkspaceMembersResponse {
  success: boolean;
  count: number;
  data: WorkspaceMember[];
}

export interface WorkspaceMemberResponse {
  success: boolean;
  message: string;
  data: WorkspaceMember;
}

export interface AddWorkspaceMemberInput {
  email: string;
  role?: "ADMIN" | "DEVELOPER";
}

export interface UpdateWorkspaceMemberRoleInput {
  role: "ADMIN" | "DEVELOPER";
}

export interface WorkspaceMemberRoleUpdateResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    workspaceId: number;
    userId: number;
    role: WorkspaceMemberRole;
  };
}

export interface RemoveWorkspaceMemberResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    removedUserId: number;
  };
}

// ============================================
// PROJECT TYPES
// ============================================

export interface Project {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  status: "PLANNING" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED";
  workspaceId: number;
  createdById: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectListResponse {
  success: boolean;
  count: number;
  data: Project[];
}

export interface ProjectResponse {
  success: boolean;
  message?: string;
  data: Project;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string | null;
  status?: Project["status"];
}

// ============================================
// TASK TYPES
// ============================================

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "DONE";

export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: number;
  createdById: number;
  assigneeId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskListResponse {
  success: boolean;
  data: Task[];
}

export interface TaskResponse {
  success: boolean;
  message?: string;
  data: Task;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: number | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: number | null;
}

export interface DeleteTaskResponse {
  success: boolean;
  message: string;
}

// ============================================
// ISSUE TYPES
// ============================================

export type IssueStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED";

export type IssuePriority =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "LOW";

export interface Issue {
  id: number;
  title: string;
  description: string | null;
  status: IssueStatus;
  priority: IssuePriority;
  labels: string[];
  workspaceId: number;
  projectId: number;
  createdById: number;
  assigneeId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface IssueListResponse {
  issues: Issue[];
}

export interface IssueResponse {
  message: string;
  issue: Issue;
}

export interface CreateIssueInput {
  title: string;
  description?: string;
  projectId: number;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: number | null;
  labels?: string[];
}

export interface UpdateIssueInput {
  title?: string;
  description?: string | null;
  projectId?: number;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: number | null;
  labels?: string[];
}

export interface DeleteIssueResponse {
  message: string;
}

// ============================================
// COMMENT TYPES
// ============================================

export interface Comment {
  id: number;
  content: string;
  userId: number;
  taskId: number | null;
  issueId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommentListResponse {
  success: boolean;
  data: Comment[];
}

export interface CommentResponse {
  success: boolean;
  message?: string;
  data: Comment;
}

export interface DeleteCommentResponse {
  success: boolean;
  message: string;
}

// ============================================
// GITHUB TYPES
// ============================================

export interface GitHubConnection {
  githubUserId: number;
  githubUsername: string;
  githubAvatarUrl: string | null;
  scopes: string[];
  connectedAt: string;
}

export interface GitHubStatusResponse {
  success: boolean;
  connected: boolean;
  connection: GitHubConnection | null;
}

export interface GitHubConnectResponse {
  success: boolean;
  authorizationUrl: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  default_branch: string;
  updated_at: string;
  pushed_at: string | null;
  private: boolean;
  fork: boolean;
}

export interface GitHubRepositoriesResponse {
  success: boolean;
  count: number;
  repositories: GitHubRepository[];
}

export interface GitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string | null;
      date: string | null;
    } | null;
  };
  author: {
    login: string;
    avatar_url: string;
  } | null;
}

export interface GitHubCommitsResponse {
  success: boolean;
  count: number;
  commits: GitHubCommit[];
}

export interface GitHubPullRequest {
  id: number;
  number: number;
  title: string;
  state: string;
  html_url: string;
  user: {
    login: string;
    avatar_url: string;
  } | null;
  created_at: string;
  updated_at: string;
  draft: boolean;
  head: {
    ref: string;
  };
  base: {
    ref: string;
  };
}

export type GitHubPullRequestState = "open" | "closed" | "all";

export interface GitHubPullRequestsResponse {
  success: boolean;
  count: number;
  pullRequests: GitHubPullRequest[];
}

// ============================================
// AI TYPES
// ============================================

export interface AIChatResponse {
  success: boolean;
  data: {
    answer: string;
  };
}

export interface AIChatInput {
  prompt: string;
}

// ============================================
// NOTIFICATION TYPES
// ============================================

export interface Notification {
  id: number;
  userId: number;
  type: string;
  title: string;
  message: string;
  actionUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationListResponse {
  success: boolean;
  data: {
    notifications: Notification[];
    unreadCount: number;
  };
}

export interface NotificationResponse {
  success: boolean;
  data: Notification;
}

export interface MarkAllNotificationsReadResponse {
  success: boolean;
  data: {
    updatedCount: number;
  };
}

// ============================================
// NOTIFICATION PREFERENCES TYPES
// ============================================

export interface NotificationPreferences {
  notifyTaskAssignments: boolean;
  notifyTaskUpdates: boolean;
  notifyIssueUpdates: boolean;
  notifyComments: boolean;
  notifyGitHubActivity: boolean;
}

export interface NotificationPreferencesResponse {
  success: boolean;
  message: string;
  data: {
    preferences: NotificationPreferences;
  };
}

export type UpdateNotificationPreferencesInput =
  Partial<NotificationPreferences>;

// ============================================
// BASE API REQUEST
// ============================================

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Cannot connect to DevFlow server. Please check that the backend is running.",
    );
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorBody = body as ApiErrorBody | null;

    const validationMessages = errorBody?.errors
      ? Object.values(errorBody.errors).flat()
      : [];

    throw new Error(
      validationMessages[0] ||
        errorBody?.message ||
        `Request failed with status ${response.status}`,
    );
  }

  return body as T;
}

// ============================================
// REGISTER
// ============================================

export function register(input: {
  name?: string;
  email: string;
  password: string;
  username?: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// ============================================
// LOGIN
// ============================================

export function login(input: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// ============================================
// START GITHUB LOGIN / SIGNUP
// ============================================

export async function startGitHubLogin(): Promise<GitHubConnectResponse> {
  return request<GitHubConnectResponse>(
    "/api/github/login",
    {
      method: "GET",
      credentials: "include",
    },
  );
}

// ============================================
// GET CURRENT AUTHENTICATED USER
// ============================================

export function getCurrentUser(
  token: string,
): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

// ============================================
// AUTHENTICATED WORKSPACE REQUEST
// ============================================

async function workspaceRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem("devflow_access_token");

  if (!token) {
    throw new Error("Please login to continue.");
  }

  return request<T>(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });
}

// ============================================
// UPDATE CURRENT USER PROFILE
// ============================================

export function updateProfile(
  input: UpdateProfileInput,
): Promise<UpdateProfileResponse> {
  return workspaceRequest<UpdateProfileResponse>(
    "/api/auth/me",
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// CHANGE CURRENT USER PASSWORD
// ============================================

export function changePassword(
  input: ChangePasswordInput,
): Promise<ChangePasswordResponse> {
  return workspaceRequest<ChangePasswordResponse>(
    "/api/auth/change-password",
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// GET NOTIFICATION PREFERENCES
// ============================================

export function getNotificationPreferences(): Promise<NotificationPreferencesResponse> {
  return workspaceRequest<NotificationPreferencesResponse>(
    "/api/auth/notification-preferences",
    {
      method: "GET",
    },
  );
}

// ============================================
// UPDATE NOTIFICATION PREFERENCES
// ============================================

export function updateNotificationPreferences(
  input: UpdateNotificationPreferencesInput,
): Promise<NotificationPreferencesResponse> {
  return workspaceRequest<NotificationPreferencesResponse>(
    "/api/auth/notification-preferences",
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// GET MY WORKSPACES
// ============================================

export function getMyWorkspaces(): Promise<WorkspaceListResponse> {
  return workspaceRequest<WorkspaceListResponse>("/api/workspaces", {
    method: "GET",
  });
}

// ============================================
// CREATE WORKSPACE
// ============================================

export function createWorkspace(input: {
  name: string;
  description?: string;
}): Promise<WorkspaceDetailResponse> {
  return workspaceRequest<WorkspaceDetailResponse>("/api/workspaces", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// ============================================
// GET WORKSPACE DETAILS
// ============================================

export function getWorkspaceDetails(
  workspaceId: number,
): Promise<WorkspaceDetailResponse> {
  return workspaceRequest<WorkspaceDetailResponse>(
    `/api/workspaces/${workspaceId}`,
    {
      method: "GET",
    },
  );
}

// ============================================
// UPDATE WORKSPACE
// ============================================

export function updateWorkspace(
  workspaceId: number,
  input: UpdateWorkspaceInput,
): Promise<UpdateWorkspaceResponse> {
  return workspaceRequest<UpdateWorkspaceResponse>(
    `/api/workspaces/${workspaceId}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// TEAM MANAGEMENT: GET MEMBERS
// ============================================

export function getWorkspaceMembers(
  workspaceId: number,
): Promise<WorkspaceMembersResponse> {
  return workspaceRequest<WorkspaceMembersResponse>(
    `/api/workspaces/${workspaceId}/members`,
    {
      method: "GET",
    },
  );
}

// ============================================
// TEAM MANAGEMENT: ADD MEMBER
// ============================================

export function addWorkspaceMember(
  workspaceId: number,
  input: AddWorkspaceMemberInput,
): Promise<WorkspaceMemberResponse> {
  return workspaceRequest<WorkspaceMemberResponse>(
    `/api/workspaces/${workspaceId}/members`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// TEAM MANAGEMENT: UPDATE MEMBER ROLE
// ============================================

export function updateWorkspaceMemberRole(
  workspaceId: number,
  userId: number,
  input: UpdateWorkspaceMemberRoleInput,
): Promise<WorkspaceMemberRoleUpdateResponse> {
  return workspaceRequest<WorkspaceMemberRoleUpdateResponse>(
    `/api/workspaces/${workspaceId}/members/${userId}/role`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// TEAM MANAGEMENT: REMOVE MEMBER
// ============================================

export function removeWorkspaceMember(
  workspaceId: number,
  userId: number,
): Promise<RemoveWorkspaceMemberResponse> {
  return workspaceRequest<RemoveWorkspaceMemberResponse>(
    `/api/workspaces/${workspaceId}/members/${userId}`,
    {
      method: "DELETE",
    },
  );
}

// ============================================
// GET WORKSPACE PROJECTS
// ============================================

export function getWorkspaceProjects(
  workspaceId: number,
): Promise<ProjectListResponse> {
  return workspaceRequest<ProjectListResponse>(
    `/api/projects/${workspaceId}`,
    {
      method: "GET",
    },
  );
}

// ============================================
// GET PROJECT DETAILS
// ============================================

export function getProjectDetails(
  workspaceId: number,
  projectId: number,
): Promise<ProjectResponse> {
  return workspaceRequest<ProjectResponse>(
    `/api/projects/${workspaceId}/${projectId}`,
    {
      method: "GET",
    },
  );
}

// ============================================
// CREATE PROJECT
// ============================================

export function createProject(input: {
  workspaceId: number;
  name: string;
  description?: string;
  status?: Project["status"];
}): Promise<ProjectResponse> {
  const { workspaceId, ...projectData } = input;

  return workspaceRequest<ProjectResponse>(
    `/api/projects/${workspaceId}`,
    {
      method: "POST",
      body: JSON.stringify(projectData),
    },
  );
}

// ============================================
// UPDATE PROJECT
// ============================================

export function updateProject(
  workspaceId: number,
  projectId: number,
  input: UpdateProjectInput,
): Promise<ProjectResponse> {
  return workspaceRequest<ProjectResponse>(
    `/api/projects/${workspaceId}/${projectId}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// GET PROJECT TASKS
// ============================================

export function getProjectTasks(
  workspaceId: number,
  projectId: number,
): Promise<TaskListResponse> {
  return workspaceRequest<TaskListResponse>(
    `/api/tasks/${workspaceId}/${projectId}`,
    {
      method: "GET",
    },
  );
}

// ============================================
// CREATE TASK
// ============================================

export function createTask(
  workspaceId: number,
  projectId: number,
  input: CreateTaskInput,
): Promise<TaskResponse> {
  return workspaceRequest<TaskResponse>(
    `/api/tasks/${workspaceId}/${projectId}`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// UPDATE TASK
// ============================================

export function updateTask(
  workspaceId: number,
  projectId: number,
  taskId: number,
  input: UpdateTaskInput,
): Promise<TaskResponse> {
  return workspaceRequest<TaskResponse>(
    `/api/tasks/${workspaceId}/${projectId}/${taskId}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// DELETE TASK
// ============================================

export function deleteTask(
  workspaceId: number,
  projectId: number,
  taskId: number,
): Promise<DeleteTaskResponse> {
  return workspaceRequest<DeleteTaskResponse>(
    `/api/tasks/${workspaceId}/${projectId}/${taskId}`,
    {
      method: "DELETE",
    },
  );
}

// ============================================
// GET WORKSPACE ISSUES
// ============================================

export function getWorkspaceIssues(
  workspaceId: number,
): Promise<IssueListResponse> {
  return workspaceRequest<IssueListResponse>(
    `/api/issues/${workspaceId}`,
    {
      method: "GET",
    },
  );
}

// ============================================
// CREATE ISSUE
// ============================================

export function createIssue(
  workspaceId: number,
  input: CreateIssueInput,
): Promise<IssueResponse> {
  return workspaceRequest<IssueResponse>(
    `/api/issues/${workspaceId}`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// UPDATE ISSUE
// ============================================

export function updateIssue(
  workspaceId: number,
  issueId: number,
  input: UpdateIssueInput,
): Promise<IssueResponse> {
  return workspaceRequest<IssueResponse>(
    `/api/issues/${workspaceId}/${issueId}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

// ============================================
// DELETE ISSUE
// ============================================

export function deleteIssue(
  workspaceId: number,
  issueId: number,
): Promise<DeleteIssueResponse> {
  return workspaceRequest<DeleteIssueResponse>(
    `/api/issues/${workspaceId}/${issueId}`,
    {
      method: "DELETE",
    },
  );
}

// ============================================
// COMMENT AUTHENTICATED REQUEST
// ============================================

async function commentRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem("devflow_access_token");

  if (!token) {
    throw new Error("Please login to use comments.");
  }

  return request<T>(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });
}

// ============================================
// GET TASK COMMENTS
// ============================================

export function getTaskComments(
  taskId: number,
): Promise<CommentListResponse> {
  return commentRequest<CommentListResponse>(
    `/api/comments/task/${taskId}`,
    {
      method: "GET",
    },
  );
}

// ============================================
// CREATE TASK COMMENT
// ============================================

export function createTaskComment(
  taskId: number,
  content: string,
): Promise<CommentResponse> {
  return commentRequest<CommentResponse>(
    `/api/comments/task/${taskId}`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    },
  );
}

// ============================================
// GET ISSUE COMMENTS
// ============================================

export function getIssueComments(
  issueId: number,
): Promise<CommentListResponse> {
  return commentRequest<CommentListResponse>(
    `/api/comments/issue/${issueId}`,
    {
      method: "GET",
    },
  );
}

// ============================================
// CREATE ISSUE COMMENT
// ============================================

export function createIssueComment(
  issueId: number,
  content: string,
): Promise<CommentResponse> {
  return commentRequest<CommentResponse>(
    `/api/comments/issue/${issueId}`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    },
  );
}

// ============================================
// DELETE COMMENT
// ============================================

export function deleteComment(
  commentId: number,
): Promise<DeleteCommentResponse> {
  return commentRequest<DeleteCommentResponse>(
    `/api/comments/${commentId}`,
    {
      method: "DELETE",
    },
  );
}

// ============================================
// GITHUB AUTHENTICATED REQUEST
// ============================================

async function githubRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem("devflow_access_token");

  if (!token) {
    throw new Error("Please login to continue.");
  }

  return request<T>(endpoint, {
    ...options,
    credentials: "include",
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });
}

// ============================================
// CONNECT GITHUB
// ============================================

export async function connectGitHub(): Promise<GitHubConnectResponse> {
  return githubRequest<GitHubConnectResponse>(
    "/api/github/connect",
    {
      method: "GET",
    },
  );
}

// ============================================
// GET GITHUB CONNECTION STATUS
// ============================================

export function getGitHubStatus(): Promise<GitHubStatusResponse> {
  return githubRequest<GitHubStatusResponse>(
    "/api/github/status",
    {
      method: "GET",
    },
  );
}

// ============================================
// GET GITHUB REPOSITORIES
// ============================================

export function getGitHubRepositories(): Promise<GitHubRepositoriesResponse> {
  return githubRequest<GitHubRepositoriesResponse>(
    "/api/github/repositories",
    {
      method: "GET",
    },
  );
}

// ============================================
// GET GITHUB REPOSITORY COMMITS
// ============================================

export function getGitHubCommits(
  owner: string,
  repo: string,
): Promise<GitHubCommitsResponse> {
  return githubRequest<GitHubCommitsResponse>(
    `/api/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits`,
    {
      method: "GET",
    },
  );
}

// ============================================
// GET GITHUB PULL REQUESTS
// ============================================

export function getGitHubPullRequests(
  owner: string,
  repo: string,
  state: GitHubPullRequestState = "all",
): Promise<GitHubPullRequestsResponse> {
  return githubRequest<GitHubPullRequestsResponse>(
    `/api/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pull-requests?state=${state}`,
    {
      method: "GET",
    },
  );
}

// ============================================
// AI AUTHENTICATED REQUEST
// ============================================

async function aiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem("devflow_access_token");

  if (!token) {
    throw new Error("Please login to use DevFlow AI.");
  }

  return request<T>(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });
}

// ============================================
// DEVFLOW AI CHAT
// ============================================

export function chatWithAI(
  input: AIChatInput,
): Promise<AIChatResponse> {
  return aiRequest<AIChatResponse>("/api/ai/chat", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// ============================================
// NOTIFICATION AUTHENTICATED REQUEST
// ============================================

async function notificationRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem("devflow_access_token");

  if (!token) {
    throw new Error("Please login to view notifications.");
  }

  return request<T>(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });
}

// ============================================
// GET NOTIFICATIONS
// ============================================

export function getNotifications(): Promise<NotificationListResponse> {
  return notificationRequest<NotificationListResponse>(
    "/api/notifications",
    {
      method: "GET",
    },
  );
}

// ============================================
// MARK SINGLE NOTIFICATION AS READ
// ============================================

export function markNotificationAsRead(
  notificationId: number,
): Promise<NotificationResponse> {
  return notificationRequest<NotificationResponse>(
    `/api/notifications/${notificationId}/read`,
    {
      method: "PATCH",
    },
  );
}

// ============================================
// MARK ALL NOTIFICATIONS AS READ
// ============================================

export function markAllNotificationsAsRead(): Promise<MarkAllNotificationsReadResponse> {
  return notificationRequest<MarkAllNotificationsReadResponse>(
    "/api/notifications/read-all",
    {
      method: "PATCH",
    },
  );
}

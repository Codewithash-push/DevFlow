
import { useCallback, useEffect, useState } from "react";
import {
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  ExternalLink,
  CircleCheck,
  CircleAlert,
  RefreshCw,
  ShieldCheck,
  Star,
  GitFork,
  LockKeyhole,
  Globe,
  Code2,
} from "lucide-react";

import {
  connectGitHub,
  getGitHubStatus,
  getGitHubRepositories,
  getGitHubCommits,
  getGitHubPullRequests,
  type GitHubConnection,
} from "../../services/api";

interface Repository {
  id: number;
  name: string;
  fullName: string;
  description: string;
  htmlUrl: string;
  isPrivate: boolean;
  language: string;
  stars: number;
  forks: number;
  updatedAt: string;
}

interface Commit {
  sha: string;
  message: string;
  htmlUrl: string;
  author: string;
  date: string;
}

interface PullRequest {
  number: number;
  title: string;
  state: string;
  htmlUrl: string;
  author: string;
  createdAt: string;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null) {
    return value as Record<string, unknown>;
  }

  return {};
}

function readString(
  record: Record<string, unknown>,
  ...keys: string[]
): string {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string") {
      return value;
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return "";
}

function readNumber(
  record: Record<string, unknown>,
  ...keys: string[]
): number {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "number") {
      return value;
    }
  }

  return 0;
}

function readBoolean(
  record: Record<string, unknown>,
  ...keys: string[]
): boolean {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "boolean") {
      return value;
    }
  }

  return false;
}

function extractArray(result: unknown): unknown[] {
  const record = asRecord(result);

  const candidates = [
    record.data,
    record.repositories,
    record.commits,
    record.pullRequests,
    record.items,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }

    const nested = asRecord(candidate);

    for (const key of ["data", "repositories", "commits", "pullRequests"]) {
      if (Array.isArray(nested[key])) {
        return nested[key] as unknown[];
      }
    }
  }

  return [];
}

function normalizeRepository(value: unknown): Repository {
  const item = asRecord(value);

  return {
    id: readNumber(item, "id"),
    name: readString(item, "name"),
    fullName: readString(item, "fullName", "full_name"),
    description: readString(item, "description"),
    htmlUrl: readString(item, "htmlUrl", "html_url", "url"),
    isPrivate: readBoolean(item, "isPrivate", "private"),
    language: readString(item, "language"),
    stars: readNumber(item, "stars", "stargazersCount", "stargazers_count"),
    forks: readNumber(item, "forks", "forksCount", "forks_count"),
    updatedAt: readString(item, "updatedAt", "updated_at"),
  };
}

function normalizeCommit(value: unknown): Commit {
  const item = asRecord(value);
  const commitData = asRecord(item.commit);
  const authorData = asRecord(commitData.author);
  const author = asRecord(item.author);

  return {
    sha: readString(item, "sha"),
    message: readString(item, "message") ||
      readString(commitData, "message"),
    htmlUrl: readString(item, "htmlUrl", "html_url"),
    author: readString(item, "authorName", "author") ||
      readString(author, "login") ||
      readString(authorData, "name"),
    date: readString(item, "date", "createdAt") ||
      readString(authorData, "date"),
  };
}

function normalizePullRequest(value: unknown): PullRequest {
  const item = asRecord(value);
  const user = asRecord(item.user);
  const author = asRecord(item.author);

  return {
    number: readNumber(item, "number"),
    title: readString(item, "title"),
    state: readString(item, "state"),
    htmlUrl: readString(item, "htmlUrl", "html_url"),
    author: readString(item, "author") ||
      readString(user, "login") ||
      readString(author, "login"),
    createdAt: readString(item, "createdAt", "created_at"),
  };
}

function formatDate(value: string): string {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function GitHub() {
  const [connection, setConnection] = useState<GitHubConnection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);

  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [selectedRepository, setSelectedRepository] =
    useState<Repository | null>(null);

  const [commits, setCommits] = useState<Commit[]>([]);
  const [pullRequests, setPullRequests] = useState<PullRequest[]>([]);

  const [isLoadingActivity, setIsLoadingActivity] = useState(false);
  const [activityError, setActivityError] = useState("");

  const [notice, setNotice] = useState(() => {
    const params = new URLSearchParams(window.location.search);

    return params.get("github_connected") === "true"
      ? "GitHub account connected successfully!"
      : "";
  });

  const [error, setError] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const githubError = params.get("github_error");

    const messages: Record<string, string> = {
      invalid_state: "GitHub connection expired or was invalid. Please try again.",
      authorization_denied: "GitHub authorization was cancelled.",
      missing_code: "GitHub authorization code was not received.",
      account_already_connected:
        "This GitHub account is already connected to another DevFlow user.",
      connection_failed: "GitHub connection failed. Please try again.",
    };

    return githubError
      ? messages[githubError] ?? "GitHub connection failed."
      : "";
  });

  const loadRepositories = useCallback(async () => {
    try {
      const result = await getGitHubRepositories();
      const items = extractArray(result).map(normalizeRepository);

      setRepositories(items);

      setSelectedRepository((current) => {
        if (!current) return items[0] ?? null;

        return items.find((item) => item.id === current.id) ?? items[0] ?? null;
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load GitHub repositories.",
      );
    }
  }, []);

  const loadGitHubStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const result = await getGitHubStatus();
      const activeConnection = result.connected ? result.connection : null;

      setConnection(activeConnection);

      if (activeConnection) {
        await loadRepositories();
      } else {
        setRepositories([]);
        setSelectedRepository(null);
        setCommits([]);
        setPullRequests([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load GitHub connection status.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [loadRepositories]);

  useEffect(() => {
    let cancelled = false;

    const url = new URL(window.location.href);
    url.searchParams.delete("github_connected");
    url.searchParams.delete("github_error");

    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );

    async function fetchStatus() {
      try {
        const result = await getGitHubStatus();

        if (cancelled) return;

        const activeConnection = result.connected
          ? result.connection
          : null;

        setConnection(activeConnection);

        if (activeConnection) {
          const repositoriesResult = await getGitHubRepositories();

          if (cancelled) return;

          const items = extractArray(repositoriesResult)
            .map(normalizeRepository);

          setRepositories(items);
          setSelectedRepository(items[0] ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load GitHub information.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!connection || !selectedRepository) {
      return;
    }
  
    let cancelled = false;
  
    async function fetchRepositoryActivity() {
      try {
        setIsLoadingActivity(true);
        setActivityError("");
  
        const [commitResult, pullRequestResult] = await Promise.all([
          getGitHubCommits(
            connection!.githubUsername,
            selectedRepository!.name,
          ),
          getGitHubPullRequests(
            connection!.githubUsername,
            selectedRepository!.name,
            "all",
          ),
        ]);
  
        if (cancelled) return;
  
        setCommits(extractArray(commitResult).map(normalizeCommit));
  
        setPullRequests(
          extractArray(pullRequestResult).map(normalizePullRequest),
        );
      } catch (err) {
        if (!cancelled) {
          setActivityError(
            err instanceof Error
              ? err.message
              : "Unable to load repository activity.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingActivity(false);
        }
      }
    }
  
    void fetchRepositoryActivity();
  
    return () => {
      cancelled = true;
    };
  }, [connection, selectedRepository]);

  const handleRefresh = async () => {
    setCommits([]);
    setPullRequests([]);
    setActivityError("");
    await loadGitHubStatus();
  };

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      setError("");
      setNotice("");

      const result = await connectGitHub();

      window.location.assign(result.authorizationUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start GitHub connection.",
      );

      setIsConnecting(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm text-gray-500">Developer Workspace</p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            GitHub Integration
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Connect GitHub and monitor your development activity inside DevFlow.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4">
          <CircleAlert size={18} className="mt-0.5 shrink-0 text-red-400" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
          <CircleCheck size={18} className="mt-0.5 shrink-0 text-emerald-400" />
          <p className="text-sm text-emerald-300">{notice}</p>
        </div>
      )}

      {/* GitHub Account */}
      <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
              {connection?.githubAvatarUrl ? (
                <img
                  src={connection.githubAvatarUrl}
                  alt={`${connection.githubUsername} GitHub avatar`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <GitBranch size={27} className="text-gray-300" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-white">
                  {isLoading
                    ? "Checking connection..."
                    : connection
                      ? connection.githubUsername
                      : "GitHub Account"}
                </h2>

                {!isLoading && connection && (
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/5 px-2 py-0.5 text-[10px] text-emerald-400">
                    ● Connected
                  </span>
                )}

                {!isLoading && !connection && (
                  <span className="rounded-full border border-yellow-400/20 bg-yellow-400/5 px-2 py-0.5 text-[10px] text-yellow-400">
                    ● Not Connected
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs text-gray-500">
                {isLoading
                  ? "Retrieving GitHub account information..."
                  : connection
                    ? `GitHub ID: ${connection.githubUserId}`
                    : "Connect your GitHub account to get started."}
              </p>
            </div>
          </div>

          {connection ? (
            <a
              href={`https://github.com/${encodeURIComponent(connection.githubUsername)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-fit items-center gap-2 text-xs text-gray-400 transition hover:text-white"
            >
              Open on GitHub
              <ExternalLink size={13} />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleConnect}
              disabled={isLoading || isConnecting}
              className="flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200 disabled:opacity-50"
            >
              <GitBranch size={17} />
              {isConnecting ? "Connecting..." : "Connect GitHub"}
            </button>
          )}
        </div>

        {connection && (
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-gray-500" />
                <span className="text-xs text-gray-500">
                  Authorized Permissions
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {connection.scopes.length > 0 ? (
                  connection.scopes.map((scope) => (
                    <span
                      key={scope}
                      className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-[10px] text-gray-400"
                    >
                      {scope}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-gray-600">
                    No permission details available
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <div className="flex items-center gap-2">
                <CircleCheck size={15} className="text-gray-500" />
                <span className="text-xs text-gray-500">Connected Since</span>
              </div>

              <p className="mt-3 text-sm text-gray-300">
                {new Date(connection.connectedAt).toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {!isLoading && !connection && (
          <div className="mt-7 rounded-xl border border-dashed border-white/10 bg-white/[0.015] p-5">
            <p className="text-sm font-medium text-gray-300">
              Your GitHub account is not connected yet.
            </p>
            <p className="mt-2 text-xs leading-5 text-gray-500">
              Connect securely using GitHub OAuth to load your public
              repositories and development activity.
            </p>
          </div>
        )}
      </div>

      {/* Repository Statistics */}
      {connection && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">Repositories</p>
                <GitBranch size={17} className="text-gray-500" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-white">
                {repositories.length}
              </p>
              <p className="mt-1 text-[11px] text-gray-600">
                Public repositories loaded
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">Recent Commits</p>
                <GitCommitHorizontal size={17} className="text-gray-500" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-white">
                {commits.length}
              </p>
              <p className="mt-1 text-[11px] text-gray-600">
                Selected repository
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">Pull Requests</p>
                <GitPullRequest size={17} className="text-gray-500" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-white">
                {pullRequests.length}
              </p>
              <p className="mt-1 text-[11px] text-gray-600">
                Selected repository
              </p>
            </div>
          </div>

          {/* Repositories */}
          <section>
            <div className="mb-4">
              <h2 className="text-sm font-medium text-white">
                Your Repositories
              </h2>
              <p className="mt-1 text-xs text-gray-600">
                Select a repository to inspect its commits and pull requests.
              </p>
            </div>

            {repositories.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-7 text-center">
                <GitBranch className="mx-auto text-gray-600" size={25} />
                <p className="mt-3 text-sm text-gray-300">
                  No repositories found
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  No public repositories were returned by GitHub.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {repositories.map((repository) => {
                  const selected = selectedRepository?.id === repository.id;

                  return (
                    <button
                      type="button"
                      key={repository.id}
                      onClick={() => setSelectedRepository(repository)}
                      className={`rounded-xl border p-5 text-left transition ${
                        selected
                          ? "border-indigo-400/40 bg-indigo-400/[0.06]"
                          : "border-white/10 bg-[#0a0d14] hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <GitBranch size={19} className="shrink-0 text-gray-400" />
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-medium text-white">
                              {repository.name}
                            </h3>
                            <p className="mt-1 truncate text-[11px] text-gray-600">
                              {repository.fullName}
                            </p>
                          </div>
                        </div>

                        {repository.isPrivate ? (
                          <LockKeyhole size={15} className="shrink-0 text-gray-500" />
                        ) : (
                          <Globe size={15} className="shrink-0 text-gray-500" />
                        )}
                      </div>

                      <p className="mt-4 line-clamp-2 min-h-9 text-xs leading-5 text-gray-500">
                        {repository.description || "No description provided."}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-gray-500">
                        {repository.language && (
                          <span className="flex items-center gap-1.5">
                            <Code2 size={13} />
                            {repository.language}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Star size={13} />
                          {repository.stars}
                        </span>
                        <span className="flex items-center gap-1">
                          <GitFork size={13} />
                          {repository.forks}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                        <span className="text-[10px] text-gray-600">
                          Updated {formatDate(repository.updatedAt)}
                        </span>
                        <span className="text-[10px] text-indigo-300">
                          {selected ? "Selected" : "View activity"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Repository Activity */}
          {selectedRepository && (
            <section className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-medium text-white">
                    Repository Activity
                  </h2>
                  <p className="mt-1 text-xs text-gray-600">
                    {selectedRepository.fullName || selectedRepository.name}
                  </p>
                </div>

                <a
                  href={selectedRepository.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-fit items-center gap-2 text-xs text-gray-400 hover:text-white"
                >
                  View Repository
                  <ExternalLink size={13} />
                </a>
              </div>

              {activityError && (
                <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-xs text-red-300">
                  {activityError}
                </div>
              )}

              {isLoadingActivity ? (
                <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-8 text-center">
                  <RefreshCw className="mx-auto animate-spin text-gray-500" size={20} />
                  <p className="mt-3 text-xs text-gray-500">
                    Loading repository activity...
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 xl:grid-cols-2">
                  {/* Commits */}
                  <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <GitCommitHorizontal size={17} className="text-gray-400" />
                      <h3 className="text-sm font-medium text-white">
                        Recent Commits
                      </h3>
                      <span className="ml-auto text-[10px] text-gray-600">
                        {commits.length} loaded
                      </span>
                    </div>

                    {commits.length === 0 ? (
                      <p className="py-6 text-center text-xs text-gray-600">
                        No commits found.
                      </p>
                    ) : (
                      <div className="divide-y divide-white/5">
                        {commits.map((commit) => (
                          <div key={commit.sha} className="py-3 first:pt-0 last:pb-0">
                            <a
                              href={commit.htmlUrl || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="line-clamp-2 text-xs font-medium text-gray-300 transition hover:text-white"
                            >
                              {commit.message || "Commit message unavailable"}
                            </a>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-gray-600">
                              <span>{commit.author || "Unknown author"}</span>
                              <span>·</span>
                              <span>{formatDate(commit.date)}</span>
                            </div>
                            {commit.sha && (
                              <p className="mt-1 font-mono text-[10px] text-gray-700">
                                {commit.sha.slice(0, 7)}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Pull Requests */}
                  <div className="rounded-xl border border-white/10 bg-[#0a0d14] p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <GitPullRequest size={17} className="text-gray-400" />
                      <h3 className="text-sm font-medium text-white">
                        Pull Requests
                      </h3>
                      <span className="ml-auto text-[10px] text-gray-600">
                        {pullRequests.length} loaded
                      </span>
                    </div>

                    {pullRequests.length === 0 ? (
                      <p className="py-6 text-center text-xs text-gray-600">
                        No pull requests found.
                      </p>
                    ) : (
                      <div className="divide-y divide-white/5">
                        {pullRequests.map((pullRequest) => (
                          <div
                            key={pullRequest.number}
                            className="py-3 first:pt-0 last:pb-0"
                          >
                            <a
                              href={pullRequest.htmlUrl || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="line-clamp-2 text-xs font-medium text-gray-300 transition hover:text-white"
                            >
                              #{pullRequest.number} {pullRequest.title}
                            </a>

                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-gray-600">
                              <span
                                className={
                                  pullRequest.state.toLowerCase() === "open"
                                    ? "text-emerald-400"
                                    : "text-gray-500"
                                }
                              >
                                {pullRequest.state || "Unknown"}
                              </span>
                              <span>·</span>
                              <span>{pullRequest.author || "Unknown author"}</span>
                              <span>·</span>
                              <span>{formatDate(pullRequest.createdAt)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* Security */}
      <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <ShieldCheck size={17} className="text-gray-400" />
          </div>

          <div>
            <h2 className="text-sm font-medium text-white">
              Secure GitHub Integration
            </h2>
            <p className="mt-2 text-xs leading-6 text-gray-500">
              DevFlow uses GitHub OAuth for account authorization. Your GitHub
              access token is stored encrypted on the backend and is never
              exposed to the frontend.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GitHub;

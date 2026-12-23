import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  RefreshCw,
  Search,
  Star,
  Users,
  X,
} from "lucide-react";

type PullRequestStatus = "Open" | "Merged";

interface Commit {
  id: string;
  message: string;
  author: string;
  time: string;
  hash: string;
  branch: string;
}

interface PullRequest {
  id: string;
  title: string;
  status: PullRequestStatus;
  author: string;
  description: string;
  branch: string;
}

const initialCommits: Commit[] = [
  {
    id: "commit-1",
    message: "Add authentication API",
    author: "AR",
    time: "18 min ago",
    hash: "a82f31c",
    branch: "main",
  },
  {
    id: "commit-2",
    message: "Improve dashboard loading state",
    author: "RK",
    time: "42 min ago",
    hash: "c91d42e",
    branch: "main",
  },
  {
    id: "commit-3",
    message: "Connect GitHub repository",
    author: "PS",
    time: "1 hr ago",
    hash: "f71a92b",
    branch: "main",
  },
  {
    id: "commit-4",
    message: "Fix analytics empty state",
    author: "AM",
    time: "2 hrs ago",
    hash: "e42c17d",
    branch: "develop",
  },
];

const initialPullRequests: PullRequest[] = [
  {
    id: "#128",
    title: "Add JWT authentication",
    status: "Open",
    author: "AR",
    description:
      "Adds access and refresh token authentication to the project API.",
    branch: "feature/jwt-auth",
  },
  {
    id: "#127",
    title: "Update dashboard components",
    status: "Merged",
    author: "RK",
    description:
      "Improves dashboard components and loading states.",
    branch: "feature/dashboard-ui",
  },
  {
    id: "#126",
    title: "Improve analytics charts",
    status: "Merged",
    author: "AM",
    description:
      "Fixes empty analytics states and improves chart rendering.",
    branch: "fix/analytics",
  },
];

function ProjectGitHub() {
  // ============================================================
  // DATA
  // ============================================================

  const [commits] = useState<Commit[]>(initialCommits);

  const [pullRequests, setPullRequests] =
    useState<PullRequest[]>(initialPullRequests);

  // ============================================================
  // UI STATE
  // ============================================================

  const [searchQuery, setSearchQuery] = useState("");

  const [branchFilter, setBranchFilter] =
    useState("All");

  const [prStatusFilter, setPrStatusFilter] =
    useState<PullRequestStatus | "All">("All");

  const [selectedCommit, setSelectedCommit] =
    useState<Commit | null>(null);

  const [selectedPullRequest, setSelectedPullRequest] =
    useState<PullRequest | null>(null);

  const [isSyncing, setIsSyncing] =
    useState(false);

  const [lastSynced, setLastSynced] =
    useState("18 min ago");

  const [isRepositoryOpen, setIsRepositoryOpen] =
    useState(false);

  // ============================================================
  // BRANCHES
  // ============================================================

  const branches = useMemo(() => {
    return Array.from(
      new Set(commits.map((commit) => commit.branch))
    );
  }, [commits]);

  // ============================================================
  // FILTERED COMMITS
  // ============================================================

  const filteredCommits = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return commits.filter((commit) => {
      const matchesSearch =
        !query ||
        commit.message.toLowerCase().includes(query) ||
        commit.author.toLowerCase().includes(query) ||
        commit.hash.toLowerCase().includes(query);

      const matchesBranch =
        branchFilter === "All" ||
        commit.branch === branchFilter;

      return matchesSearch && matchesBranch;
    });
  }, [commits, searchQuery, branchFilter]);

  // ============================================================
  // FILTERED PRS
  // ============================================================

  const filteredPullRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return pullRequests.filter((pullRequest) => {
      const matchesSearch =
        !query ||
        pullRequest.title.toLowerCase().includes(query) ||
        pullRequest.id.toLowerCase().includes(query) ||
        pullRequest.author.toLowerCase().includes(query) ||
        pullRequest.branch.toLowerCase().includes(query);

      const matchesStatus =
        prStatusFilter === "All" ||
        pullRequest.status === prStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [
    pullRequests,
    searchQuery,
    prStatusFilter,
  ]);

  // ============================================================
  // PR COUNTS
  // ============================================================

  const openPullRequests = pullRequests.filter(
    (pullRequest) =>
      pullRequest.status === "Open"
  ).length;

  const mergedPullRequests = pullRequests.filter(
    (pullRequest) =>
      pullRequest.status === "Merged"
  ).length;

  // ============================================================
  // SYNC
  // ============================================================

  const handleSync = () => {
    if (isSyncing) {
      return;
    }

    setIsSyncing(true);

    window.setTimeout(() => {
      setIsSyncing(false);
      setLastSynced("Just now");
    }, 1200);
  };

  // ============================================================
  // TOGGLE PR STATUS
  // ============================================================

  const togglePullRequestStatus = (
    pullRequestId: string
  ) => {
    setPullRequests((currentPullRequests) =>
      currentPullRequests.map((pullRequest) => {
        if (pullRequest.id !== pullRequestId) {
          return pullRequest;
        }

        return {
          ...pullRequest,
          status:
            pullRequest.status === "Open"
              ? "Merged"
              : "Open",
        };
      })
    );

    setSelectedPullRequest((current) => {
      if (!current || current.id !== pullRequestId) {
        return current;
      }

      return {
        ...current,
        status:
          current.status === "Open"
            ? "Merged"
            : "Open",
      };
    });
  };

  return (
    <>
      <section className="rounded-xl border border-white/10 bg-white/[0.03]">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">

          <div className="flex items-center gap-3">

            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
              <GitBranch
                size={17}
                strokeWidth={1.7}
                className="text-gray-300"
              />
            </div>

            <div>
              <h2 className="text-sm font-medium text-white">
                GitHub
              </h2>

              <p className="mt-1 text-xs text-gray-600">
                devflow-app · main
              </p>
            </div>

          </div>

          <div className="flex flex-wrap items-center gap-4">

            <button
              type="button"
              onClick={() => setIsRepositoryOpen(true)}
              className="flex items-center gap-2 text-xs text-gray-500 transition hover:text-white"
            >
              Open Repository

              <ArrowUpRight
                size={13}
                strokeWidth={1.7}
              />
            </button>

            <button
              type="button"
              onClick={handleSync}
              disabled={isSyncing}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-gray-500 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={
                  isSyncing
                    ? "animate-spin"
                    : ""
                }
              />

              {isSyncing ? "Syncing..." : "Sync"}
            </button>

          </div>

        </div>

        {/* =====================================================
            REPOSITORY STATS
        ====================================================== */}

        <div className="grid grid-cols-2 border-b border-white/[0.06] sm:grid-cols-4">

          <div className="px-5 py-4">
            <div className="flex items-center gap-2 text-gray-600">
              <GitCommitHorizontal size={13} />
              <span className="text-[11px]">
                Commits
              </span>
            </div>

            <p className="mt-2 text-lg font-semibold text-white">
              248
            </p>
          </div>

          <div className="border-l border-white/[0.06] px-5 py-4">
            <div className="flex items-center gap-2 text-gray-600">
              <GitPullRequest size={13} />
              <span className="text-[11px]">
                Pull Requests
              </span>
            </div>

            <p className="mt-2 text-lg font-semibold text-white">
              32
            </p>

            <p className="mt-1 text-[9px] text-gray-700">
              {openPullRequests} open ·{" "}
              {mergedPullRequests} merged shown
            </p>
          </div>

          <div className="border-t border-white/[0.06] px-5 py-4 sm:border-l sm:border-t-0">
            <div className="flex items-center gap-2 text-gray-600">
              <Users size={13} />
              <span className="text-[11px]">
                Contributors
              </span>
            </div>

            <p className="mt-2 text-lg font-semibold text-white">
              12
            </p>
          </div>

          <div className="border-l border-white/[0.06] border-t px-5 py-4 sm:border-t-0">
            <div className="flex items-center gap-2 text-gray-600">
              <Star size={13} />
              <span className="text-[11px]">
                Stars
              </span>
            </div>

            <p className="mt-2 text-lg font-semibold text-white">
              24
            </p>
          </div>

        </div>

        {/* =====================================================
            FILTER BAR
        ====================================================== */}

        <div className="flex flex-col gap-3 border-b border-white/[0.06] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">

          <div className="relative w-full lg:max-w-sm">

            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Search commits or pull requests..."
              className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-9 pr-8 text-xs text-white outline-none transition placeholder:text-gray-700 focus:border-white/20"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-600 hover:text-white"
                aria-label="Clear search"
              >
                <X size={12} />
              </button>
            )}

          </div>

          <div className="flex flex-wrap gap-2">

            <select
              value={branchFilter}
              onChange={(event) =>
                setBranchFilter(event.target.value)
              }
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-gray-400 outline-none focus:border-white/20"
            >
              <option value="All">
                All Branches
              </option>

              {branches.map((branch) => (
                <option
                  key={branch}
                  value={branch}
                >
                  {branch}
                </option>
              ))}
            </select>

            <select
              value={prStatusFilter}
              onChange={(event) =>
                setPrStatusFilter(
                  event.target.value as
                    | PullRequestStatus
                    | "All"
                )
              }
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-gray-400 outline-none focus:border-white/20"
            >
              <option value="All">
                All PR Status
              </option>

              <option value="Open">
                Open
              </option>

              <option value="Merged">
                Merged
              </option>
            </select>

          </div>

        </div>

        {/* =====================================================
            ACTIVITY
        ====================================================== */}

        <div className="grid gap-0 lg:grid-cols-2">

          {/* =================================================
              COMMITS
          ================================================== */}

          <div className="border-b border-white/[0.06] lg:border-b-0 lg:border-r">

            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">

              <h3 className="text-xs font-medium text-gray-300">
                Recent Commits
              </h3>

              <span className="text-[10px] text-gray-700">
                {filteredCommits.length} shown
              </span>

            </div>

            <div className="divide-y divide-white/[0.06]">

              {filteredCommits.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <p className="text-xs text-gray-600">
                    No commits found.
                  </p>
                </div>
              ) : (
                filteredCommits.map((commit) => (
                  <button
                    key={commit.id}
                    type="button"
                    onClick={() =>
                      setSelectedCommit(commit)
                    }
                    className="flex w-full gap-3 px-5 py-4 text-left transition hover:bg-white/[0.02]"
                  >

                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[9px] font-medium text-gray-400">
                      {commit.author}
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="truncate text-xs text-gray-300 transition hover:text-white">
                        {commit.message}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-2">

                        <span className="text-[10px] text-gray-700">
                          {commit.time}
                        </span>

                        <span className="h-1 w-1 rounded-full bg-gray-800" />

                        <span className="font-mono text-[9px] text-gray-700">
                          {commit.hash}
                        </span>

                      </div>

                    </div>

                  </button>
                ))
              )}

            </div>

          </div>

          {/* =================================================
              PULL REQUESTS
          ================================================== */}

          <div>

            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">

              <h3 className="text-xs font-medium text-gray-300">
                Pull Requests
              </h3>

              <span className="text-[10px] text-gray-700">
                {filteredPullRequests.length} shown
              </span>

            </div>

            <div className="divide-y divide-white/[0.06]">

              {filteredPullRequests.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <p className="text-xs text-gray-600">
                    No pull requests found.
                  </p>
                </div>
              ) : (
                filteredPullRequests.map(
                  (pullRequest) => (
                    <button
                      key={pullRequest.id}
                      type="button"
                      onClick={() =>
                        setSelectedPullRequest(
                          pullRequest
                        )
                      }
                      className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-white/[0.02]"
                    >

                      <GitPullRequest
                        size={15}
                        strokeWidth={1.7}
                        className="shrink-0 text-gray-500"
                      />

                      <div className="min-w-0 flex-1">

                        <div className="flex items-center gap-2">

                          <span className="text-[10px] text-gray-700">
                            {pullRequest.id}
                          </span>

                          <p className="truncate text-xs text-gray-300">
                            {pullRequest.title}
                          </p>

                        </div>

                        <p className="mt-1 text-[10px] text-gray-700">
                          {pullRequest.author} ·{" "}
                          {pullRequest.branch}
                        </p>

                      </div>

                      <span
                        className={
                          pullRequest.status ===
                          "Merged"
                            ? "text-[10px] text-gray-600"
                            : "text-[10px] text-gray-400"
                        }
                      >
                        {pullRequest.status}
                      </span>

                    </button>
                  )
                )
              )}

            </div>

          </div>

        </div>

        {/* =====================================================
            FOOTER
        ====================================================== */}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-5 py-3">

          <span className="text-[10px] text-gray-700">
            Last synced {lastSynced}
          </span>

          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 text-[10px] text-gray-600 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={11}
              className={
                isSyncing
                  ? "animate-spin"
                  : ""
              }
            />

            {isSyncing
              ? "Syncing..."
              : "Sync now"}
          </button>

        </div>

      </section>

      {/* =======================================================
          COMMIT DETAILS MODAL
      ======================================================== */}

      {selectedCommit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCommit(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">

              <div>
                <span className="text-[10px] text-gray-600">
                  Commit
                </span>

                <h2 className="mt-1 text-base font-semibold text-white">
                  {selectedCommit.message}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedCommit(null)
                }
                className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                aria-label="Close commit details"
              >
                <X size={18} />
              </button>

            </div>

            <div className="space-y-4 px-6 py-5">

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">

                <p className="text-[10px] text-gray-600">
                  Commit hash
                </p>

                <p className="mt-1 font-mono text-sm text-gray-300">
                  {selectedCommit.hash}
                </p>

              </div>

              <div className="grid grid-cols-2 gap-3">

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[10px] text-gray-600">
                    Author
                  </p>

                  <p className="mt-1 text-sm text-gray-300">
                    {selectedCommit.author}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[10px] text-gray-600">
                    Branch
                  </p>

                  <p className="mt-1 text-sm text-gray-300">
                    {selectedCommit.branch}
                  </p>
                </div>

              </div>

              <p className="text-xs text-gray-600">
                Committed {selectedCommit.time}
              </p>

            </div>

            <div className="flex justify-end border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={() =>
                  setSelectedCommit(null)
                }
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

      {/* =======================================================
          PULL REQUEST DETAILS MODAL
      ======================================================== */}

      {selectedPullRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPullRequest(null);
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">

              <div>
                <span className="text-[10px] text-gray-600">
                  {selectedPullRequest.id}
                </span>

                <h2 className="mt-1 text-lg font-semibold text-white">
                  {selectedPullRequest.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedPullRequest(null)
                }
                className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                aria-label="Close pull request details"
              >
                <X size={18} />
              </button>

            </div>

            <div className="space-y-5 px-6 py-5">

              <div className="flex items-center gap-2">

                {selectedPullRequest.status ===
                "Merged" ? (
                  <CheckCircle2
                    size={15}
                    className="text-gray-500"
                  />
                ) : (
                  <GitPullRequest
                    size={15}
                    className="text-gray-400"
                  />
                )}

                <span className="text-xs text-gray-400">
                  {selectedPullRequest.status}
                </span>

              </div>

              <p className="text-sm leading-6 text-gray-500">
                {selectedPullRequest.description}
              </p>

              <div className="grid grid-cols-2 gap-3">

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[10px] text-gray-600">
                    Author
                  </p>

                  <p className="mt-1 text-sm text-gray-300">
                    {selectedPullRequest.author}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[10px] text-gray-600">
                    Branch
                  </p>

                  <p className="mt-1 text-sm text-gray-300">
                    {selectedPullRequest.branch}
                  </p>
                </div>

              </div>

            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={() =>
                  togglePullRequestStatus(
                    selectedPullRequest.id
                  )
                }
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                {selectedPullRequest.status ===
                "Open"
                  ? "Mark as Merged"
                  : "Reopen PR"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedPullRequest(null)
                }
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

      {/* =======================================================
          REPOSITORY MODAL
      ======================================================== */}

      {isRepositoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsRepositoryOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Repository
                </h2>

                <p className="mt-1 text-xs text-gray-600">
                  Connected GitHub repository
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setIsRepositoryOpen(false)
                }
                className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                aria-label="Close repository modal"
              >
                <X size={18} />
              </button>

            </div>

            <div className="space-y-4 px-6 py-5">

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                    <GitBranch
                      size={17}
                      className="text-gray-300"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      devflow-app
                    </p>

                    <p className="mt-1 text-[10px] text-gray-600">
                      main branch
                    </p>
                  </div>

                </div>

              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">

                <p className="text-[10px] text-gray-600">
                  Repository URL
                </p>

                <p className="mt-2 break-all text-xs text-gray-400">
                  github.com/devflow/devflow-app
                </p>

              </div>

              <p className="text-xs leading-5 text-gray-600">
                Real GitHub OAuth and repository API
                integration will be connected during the
                backend integration phase.
              </p>

            </div>

            <div className="flex justify-end border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={() =>
                  setIsRepositoryOpen(false)
                }
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}
    </>
  );
}

export default ProjectGitHub;
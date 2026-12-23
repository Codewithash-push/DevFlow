import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Send, Trash2 } from "lucide-react";

import {
  getTaskComments,
  createTaskComment,
  getIssueComments,
  createIssueComment,
  deleteComment,
  type Comment,
} from "../services/api";

interface CommentSectionProps {
  type: "task" | "issue";
  entityId: number;
  currentUserId?: number;
}

export default function CommentSection({
  type,
  entityId,
  currentUserId,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const loadComments = useCallback(async () => {
    try {
      const response =
        type === "task"
          ? await getTaskComments(entityId)
          : await getIssueComments(entityId);

      setComments(response.data ?? []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load comments.",
      );
    } finally {
      setLoading(false);
    }
  }, [type, entityId]);

  useEffect(() => {
    let active = true;

    async function fetchComments() {
      try {
        const response =
          type === "task"
            ? await getTaskComments(entityId)
            : await getIssueComments(entityId);

        if (active) {
          setComments(response.data ?? []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load comments.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchComments();

    return () => {
      active = false;
    };
  }, [type, entityId]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const response =
        type === "task"
          ? await createTaskComment(entityId, trimmedContent)
          : await createIssueComment(entityId, trimmedContent);

      setComments((previous) => [...previous, response.data]);
      setContent("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to post comment.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId: number) {
    if (deletingId !== null) return;

    setDeletingId(commentId);
    setError("");

    try {
      await deleteComment(commentId);

      setComments((previous) =>
        previous.filter((comment) => comment.id !== commentId),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete comment.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently";
    }

    return parsedDate.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <section className="mt-6 rounded-xl border border-white/10 bg-[#0d111b] p-5">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare size={18} className="text-blue-400" />

          <h3 className="text-base font-semibold text-white">
            Discussion
          </h3>
        </div>

        <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300">
          {comments.length} comments
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mb-5">
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a comment..."
          maxLength={5000}
          rows={3}
          className="w-full resize-none rounded-lg border border-white/10 bg-[#080b12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500"
        />

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-xs text-gray-500">
            {content.length}/5000 characters
          </span>

          <button
            type="submit"
            disabled={!content.trim() || submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={14} />
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
          <button
            type="button"
            onClick={() => void loadComments()}
            className="ml-2 underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-8 text-center text-sm text-gray-400">
          Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/10 py-8 text-center">
          <MessageSquare
            size={28}
            className="mx-auto mb-2 text-gray-600"
          />
          <p className="text-sm text-gray-400">No comments yet.</p>
          <p className="mt-1 text-xs text-gray-500">
            Start the discussion by adding the first comment.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-lg border border-white/5 bg-[#080b12] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-xs font-semibold text-blue-400">
                    U{comment.userId}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-200">
                      User #{comment.userId}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(comment.createdAt)}
                    </p>
                  </div>
                </div>

                {currentUserId === comment.userId && (
                  <button
                    type="button"
                    onClick={() => void handleDelete(comment.id)}
                    disabled={deletingId !== null}
                    title="Delete comment"
                    className="rounded-md p-2 text-gray-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-300">
                {comment.content}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

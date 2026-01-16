"use client";

import { useContext, useEffect, useState } from "react";
import { FileContext } from "./RepoShell";
import MarkdownViewer from "./MarkdownViewer";
import { fetchMarkdownFile, BlockedError } from "@/lib/github";
import MarkdownSkeleton from "./MarkdownSkeleton";
import BlockedScreen from "./BlockedScreen";

type Props = {
  owner: string;
  repo: string;
  branch: string;
  prevFile?: { path: string; title: string };
  nextFile?: { path: string; title: string };
  onNavigate: (path: string) => void;
  accessVersion: number;
};

export default function RepoContent({
  owner,
  repo,
  branch,
  prevFile,
  nextFile,
  onNavigate,
  accessVersion,
}: Props) {
  const fileCtx = useContext(FileContext);
  const activePath = fileCtx?.activePath ?? null;

  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
useEffect(() => {
  const retry = () => {
    setBlockedReason(null);
    setError(null);
    window.dispatchEvent(new Event("force-access-refresh"));
  };

  window.addEventListener("retry-access", retry);
  return () => window.removeEventListener("retry-access", retry);
}, []);


  useEffect(() => {
    if (!activePath) {
      setContent(null);
      return;
    }

    let cancelled = false;

    async function load() {
      try {
    setLoading(true);
    setError(null);
    setBlockedReason(null);

    const md = await fetchMarkdownFile(owner, repo, branch, activePath);
    if (!cancelled) setContent(md);
} catch (err) {
  if (cancelled) return;

  if (err instanceof BlockedError) {
    setBlockedReason(err.reason);
    setContent(null);
    setError(null);
    return;
  }

  setError("Failed to load note");
  setContent(null);
}

finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [activePath, owner, repo, branch, accessVersion]);
  /* ---------------- BLOCKED STATE ---------------- */
if (blockedReason) {
  return (
    <BlockedScreen
      reason={blockedReason}
      onRetry={() => {
        setBlockedReason(null);
        setError(null);

        window.dispatchEvent(new Event("retry-access"));
      }}
      onEnterToken={() => {
        window.dispatchEvent(new Event("open-token-modal"));
      }}
    />
  );
}



  /* ---------------- EMPTY STATE ---------------- */

  if (!activePath) {
    return (
      <div className="mt-24 flex justify-center px-4">
        <div className="max-w-md w-full text-center space-y-5 opacity-85">
          <h2 className="text-lg font-semibold tracking-tight">
            Learning Mode Ready
          </h2>

          <p className="text-sm text-[var(--ui-text-muted)] leading-relaxed">
            Pick a problem from the sidebar to begin. Each note is designed for
            clarity, recall, and interview readiness.
          </p>

          <div className="text-xs text-[var(--ui-text-muted)] space-y-1">
            <p>• One problem at a time</p>
            <p>• One scroll container</p>
            <p>• Zero distractions</p>
          </div>

          <p className="text-[11px] opacity-60">
            Start anywhere. Progress is non-linear.
          </p>
        </div>
      </div>
    );
  }

  /* ---------------- ERROR STATE ---------------- */

  if (error) {
    return (
      <div className="mt-24 text-center text-red-500">
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  /* ---------------- CONTENT ---------------- */

  return (
    <>
      {(prevFile || nextFile) && (
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs">
          {prevFile ? (
            <button
              onClick={() => onNavigate(prevFile.path)}
              className="group flex items-center gap-3 rounded-lg px-3 py-2 text-[var(--ui-text)] transition-all hover:bg-[var(--ui-hover)] hover:shadow-sm"
            >
              <span className="text-sm opacity-70 transition-transform duration-200 group-hover:-translate-x-1 group-hover:opacity-100">
                ←
              </span>
              <div className="flex flex-col items-start">
                <span className="text-[10px] uppercase tracking-wider opacity-70">
                  Previous
                </span>
                <span className="font-semibold uppercase tracking-wide">
                  {prevFile.title}
                </span>
              </div>
            </button>
          ) : (
            <span />
          )}

          {nextFile ? (
            <button
              onClick={() => onNavigate(nextFile.path)}
              className="group flex items-center gap-3 rounded-lg px-3 py-2 text-[var(--ui-text)] transition-all hover:bg-[var(--ui-hover)] hover:shadow-sm"
            >
              <div className="flex flex-col items-end sm:items-start">
                <span className="text-[10px] uppercase tracking-wider opacity-70">
                  Next
                </span>
                <span className="font-semibold uppercase tracking-wide">
                  {nextFile.title}
                </span>
              </div>
              <span className="text-sm opacity-70 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100">
                →
              </span>
            </button>
          ) : (
            <span />
          )}
        </div>
      )}

      {loading ? (
        <MarkdownSkeleton />
      ) : content ? (
        <MarkdownViewer content={content} />
      ) : null}
    </>
  );
}

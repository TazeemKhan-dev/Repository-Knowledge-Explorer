"use client";

import { useContext, useEffect, useState } from "react";
import { FileContext } from "./RepoShell";
import MarkdownViewer from "./MarkdownViewer";
import { fetchMarkdownFile, BlockedError } from "@/lib/github";
import MarkdownSkeleton from "./MarkdownSkeleton";

type Props = {
  owner: string;
  repo: string;
  branch: string;
  prevFile?: { path: string; title: string };
  nextFile?: { path: string; title: string };
  onNavigate: (path: string) => void;
  accessVersion: number;
  onBlocked: (reason: string) => void; 
};


export default function RepoContent({
  owner,
  repo,
  branch,
  prevFile,
  nextFile,
  onNavigate,
  accessVersion,
  onBlocked, 
}: Props) {
  const fileCtx = useContext(FileContext);
  const activePath = fileCtx?.activePath ?? null;

  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

        const md = await fetchMarkdownFile(owner, repo, branch, activePath);
        if (!cancelled) setContent(md);
      } catch (err) {
        if (cancelled) return;

        if (err instanceof BlockedError) {
          setContent(null);
          setError(null);
          onBlocked(err.reason);
          return;
        }

        setError("Failed to load note");
        setContent(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [activePath, owner, repo, branch, accessVersion]);
  /* ---------------- BLOCKED STATE ---------------- */

  /* ---------------- EMPTY STATE ---------------- */

  if (!activePath) {
    return (
      <div className="mt-24 flex justify-center px-4">
        <div className="max-w-md w-full text-center space-y-5 opacity-70">
          <h2 className="text-lg font-semibold tracking-tight">
            Learning Mode Ready
          </h2>

          <p className="text-sm text-[var(--ui-text-muted)] leading-relaxed">
            Pick a problem from the sidebar to begin. Each note is designed for
            clarity, recall, and interview readiness.
          </p>

          <div className="mt-3 space-y-1.5 text-xs text-[var(--ui-text-muted)]">
            <div>One problem at a time</div>
            <div>Single scroll container</div>
            <div>Zero distractions</div>
          </div>

          <p className="text-[11px] opacity-65">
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

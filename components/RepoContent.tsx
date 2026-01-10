"use client";

import { useContext, useEffect, useState } from "react";
import { FileContext } from "./RepoShell";
import MarkdownViewer from "./MarkdownViewer";
import { fetchMarkdownFile } from "@/lib/github";
import MarkdownSkeleton from "./MarkdownSkeleton";

type Props = {
  owner: string;
  repo: string;
  branch: string;
  prevFile?: { path: string; title: string };
  nextFile?: { path: string; title: string };
  onNavigate: (path: string) => void;
};

export default function RepoContent({
  owner,
  repo,
  branch,
  prevFile,
  nextFile,
  onNavigate,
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

  const path = activePath; 

  let cancelled = false;

  async function load() {
    try {
      setLoading(true);
      setError(null);

      const md = await fetchMarkdownFile(owner, repo, branch, path);

      if (!cancelled) setContent(md);
    } catch {
      if (!cancelled) {
        setError("Failed to load note");
        setContent(null);
      }
    } finally {
      if (!cancelled) setLoading(false);
    }
  }

  load();

  return () => {
    cancelled = true;
  };
}, [activePath, owner, repo, branch]);

if (!activePath) {
  return (
    <div className="mt-24 flex justify-center">
      <div className="max-w-md text-center space-y-4 opacity-80">
        <h2 className="text-lg font-semibold">👋 Welcome to DSA Notes</h2>

        <p className="text-sm">
          Select a topic from the sidebar to start learning.
        </p>

        <div className="text-xs text-[var(--ui-text-muted)] space-y-1">
          <p>
            • Use <kbd>Alt</kbd> + <kbd>→</kbd> / <kbd>←</kbd> to navigate
          </p>
          <p>
            • Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to search
          </p>
        </div>
      </div>
    </div>
  );
}


  if (error) {
    return (
      <div className="mt-24 text-center text-red-500">
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!content) return null;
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
    ) : error ? (
      <div className="mt-24 text-center text-red-500">
        <p className="text-sm">{error}</p>
      </div>
    ) : content ? (
      <MarkdownViewer content={content} />
    ) : null}
  </>
);


}

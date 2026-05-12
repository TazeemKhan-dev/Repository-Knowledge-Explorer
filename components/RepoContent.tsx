"use client";

import { useContext, useEffect, useMemo, useState } from "react";

import { FileContext } from "./RepoShell";

import FileViewer from "./FileViewer";

import { fetchFileContent } from "@/lib/github";
import MarkdownSkeleton from "./MarkdownSkeleton";

type Props = {
  owner: string;
  repo: string;
  branch: string;

  prevFile?: {
    path: string;
    title: string;
  };

  nextFile?: {
    path: string;
    title: string;
  };

  onNavigate: (path: string) => void;

  apiBase?: string;

  containerRef?: React.RefObject<HTMLDivElement | null>;

  activeScrollRef?: React.RefObject<HTMLDivElement | null>;

  hideTopButton?: boolean;

  scrollId?: "single" | "left" | "right";
};

export default function RepoContent({
  owner,
  repo,
  branch,
  prevFile,
  nextFile,
  onNavigate,
  apiBase = "/api/markdown",
  containerRef,
  activeScrollRef,
  hideTopButton,
  scrollId = "single",
}: Props) {
  const fileCtx = useContext(FileContext);

  const activePath = fileCtx?.activePath ?? null;

  const [content, setContent] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const isPdf = useMemo(() => {
    return activePath?.toLowerCase().endsWith(".pdf") ?? false;
  }, [activePath]);

  const pdfUrl = useMemo(() => {
    if (!activePath) return null;

    return (
      `https://raw.githubusercontent.com/` +
      `${owner}/${repo}/${branch}/` +
      `${activePath}`
    );
  }, [activePath, owner, repo, branch]);

  useEffect(() => {
    if (activePath == null) {
      setContent(null);
      return;
    }

    // PDFs are rendered directly
    if (isPdf) {
      setContent(null);
      setLoading(false);
      return;
    }

    const path = activePath;

    let cancelled = false;

    async function load() {
      try {
        setLoading(true);

        setError(null);

        const content = await fetchFileContent(
          owner,
          repo,
          branch,
          path,
          apiBase,
        );

        if (!cancelled) {
          setContent(content);
        }
      } catch {
        if (cancelled) return;

        setError("Failed to load file");

        setContent(null);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [activePath, owner, repo, branch, isPdf]);

  if (!activePath) {
    return (
      <div className="mt-24 flex justify-center px-4">
        <div className="max-w-md w-full text-center space-y-5 opacity-70">
          <h2 className="text-lg font-semibold tracking-tight">
            Repository Knowledge Explorer
          </h2>

          <p className="text-sm text-[var(--ui-text-muted)] leading-relaxed">
            Select a file from the sidebar to begin exploring repository
            content.
          </p>

          <p className="text-[11px] opacity-65">
            Markdown, text, and PDF files supported.
          </p>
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

  return (
    <>
      {(prevFile || nextFile) && (
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs">
          {prevFile ? (
            <button
              onClick={() => onNavigate(prevFile.path)}
              className="group flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-[var(--ui-hover)]"
            >
              ← {prevFile.title}
            </button>
          ) : (
            <span />
          )}

          {nextFile ? (
            <button
              onClick={() => onNavigate(nextFile.path)}
              className="group flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-[var(--ui-hover)]"
            >
              {nextFile.title} →
            </button>
          ) : (
            <span />
          )}
        </div>
      )}

      {loading ? (
        <MarkdownSkeleton />
      ) : isPdf && pdfUrl ? (
        <FileViewer
          path={activePath}
          fileUrl={pdfUrl}
        />
      ) : content ? (
        <FileViewer
          path={activePath}
          content={content}
          containerRef={containerRef}
          activeScrollRef={activeScrollRef}
          hideTopButton={hideTopButton}
          scrollId={scrollId}
        />
      ) : null}
    </>
  );
}

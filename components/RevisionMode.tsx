"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { fetchMarkdownFile, BlockedError } from "@/lib/github";
import { CodeBlock as MarkdownCodeBlock } from "./MarkdownViewer";

/* ================= TYPES ================= */

interface RevisionModeProps {
  owner: string;
  repo: string;
  branch: string;
  path: string;
  onExit: () => void;
}

type CardSide = "front" | "back";

type Approach = {
  title: string;
  raw: string;
};

/* ================= COMPONENT ================= */

export default function RevisionMode({
  owner,
  repo,
  branch,
  path,
  onExit,
}: RevisionModeProps) {
  const [markdown, setMarkdown] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [side, setSide] = useState<CardSide>("front");
  const [approachIndex, setApproachIndex] = useState(0);

  /* ---------- 1. Scroll Helper ---------- */
  // Forces the window to the top immediately after a state change
 const scrollToTop = useCallback(() => {
   requestAnimationFrame(() => {
     const scroller = document.querySelector("main");
     if (scroller) {
       scroller.scrollTo({ top: 0, behavior: "auto" });
     }
   });
 }, []);


  /* ---------- 2. Fetch Markdown ---------- */
  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    setLoading(true);

    async function load() {
      try {
        const md = await fetchMarkdownFile(owner, repo, branch, path);
        if (!cancelled) {
          setMarkdown(md);
          setSide("front");
          setApproachIndex(0);
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof BlockedError ? "BLOCKED" : "FAILED");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [owner, repo, branch, path]);

  /* ---------- 3. Scroll Trigger ---------- */
  // Trigger scroll whenever side or approach changes
  useEffect(() => {
    scrollToTop();
  }, [side, approachIndex, scrollToTop]);

  /* ---------- 4. Parsing Logic ---------- */
  const sections = useMemo(() => {
    if (!markdown) return {};
    return extractSections(markdown);
  }, [markdown]);

  const frontSection = useMemo(() => {
    return (
      sections["problem"] ||
      sections["problem statement"] ||
      sections["problem understanding"] ||
      sections["understand the problem"] ||
      getSectionBeforeExamples(sections)
    );
  }, [sections]);

  const examplesSection =
    sections["example"] ||
    sections["examples"] ||
    sections["examples & edge cases"];

  const approaches = useMemo<Approach[]>(() => {
    const raw = sections["approach"] || sections["approaches"];
    if (!raw) return [];
    return splitApproaches(raw);
  }, [sections]);

  const currentApproach = approaches[approachIndex];

  const approachResult = useMemo(() => {
    if (!currentApproach) return null;
    return extractPreferredCode(currentApproach.raw);
  }, [currentApproach]);

  /* ---------- 5. Interaction Handlers ---------- */
  const nextApproach = () => {
    if (approachIndex < approaches.length - 1) {
      setApproachIndex((prev) => prev + 1);
    }
  };

  const prevApproach = () => {
    if (approachIndex > 0) {
      setApproachIndex((prev) => prev - 1);
    }
  };

  const toggleSide = () => {
    setSide((prev) => (prev === "front" ? "back" : "front"));
  };

  /* ---------- 6. Keybinds ---------- */
  useEffect(() => {
    if (approaches.length === 0) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") prevApproach();
      if (e.key === "ArrowRight") nextApproach();
      if (e.key === " ") {
        e.preventDefault();
        toggleSide();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [approaches.length, approachIndex, side]);

  /* ---------- 7. Render ---------- */
  if (loading)
    return (
      <div className="flex items-center justify-center h-[60vh] opacity-60">
        Preparing revision cards…
      </div>
    );
  if (error || !markdown) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <p className="text-sm opacity-70">Unable to load this note.</p>
        <button onClick={onExit} className="px-4 py-2 rounded-md border">
          Back to Reading
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
        <div className="mx-auto max-w-7xl px-6 sm:px-12 pb-[20vh]">

        <article className="markdown-body">
          {side === "front" ? (
            <div className="animate-in fade-in duration-300">
              {frontSection && (
                <SectionBlock title="Problem">{frontSection}</SectionBlock>
              )}
              {examplesSection && (
                <SectionBlock title="Examples">{examplesSection}</SectionBlock>
              )}
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="mb-6 flex items-center justify-between border-b pb-2">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                  {currentApproach?.title}
                </h2>
                {approaches.length > 1 && (
                  <span className="text-sm font-medium text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-md">
                    {approachIndex + 1} / {approaches.length}
                  </span>
                )}
              </div>

              {approachResult ? (
                <div className="not-prose">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw, rehypeSanitize]}
                    components={{ code: MarkdownCodeBlock }}
                  >
                    {`\`\`\`${approachResult.lang}\n${approachResult.code}\n\`\`\``}
                  </ReactMarkdown>
                </div>
              ) : (
                <EmptyBlock label="No solution code or pseudocode found" />
              )}
            </div>
          )}
        </article>
      </div>

      {/* STICKY FOOTER CONTROLS */}
      <div className="fixed bottom-0 inset-x-0 z-[200] border-t bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-6 sm:px-12 py-3 flex items-center gap-3">
          <button
            onClick={prevApproach}
            disabled={side !== "back" || approachIndex === 0}
            className="px-4 py-2 rounded-md border disabled:opacity-20 bg-white dark:bg-slate-900 shadow-sm active:scale-95 transition-transform"
          >
            ← Prev
          </button>

          <button
            onClick={toggleSide}
            className="flex-1 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
          >
            {side === "front" ? "Show Solution" : "Show Problem"}
          </button>

          <button
            onClick={nextApproach}
            disabled={
              side !== "back" || approachIndex === approaches.length - 1
            }
            className="px-4 py-2 rounded-md border disabled:opacity-20 bg-white dark:bg-slate-900 shadow-sm active:scale-95 transition-transform"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= HELPERS ================= */

function getSectionBeforeExamples(
  sections: Record<string, string>,
): string | null {
  const keys = Object.keys(sections);
  const exampleIndex = keys.findIndex((k) => k.includes("example"));
  if (exampleIndex > 0) return sections[keys[exampleIndex - 1]];
  return null;
}

function normalizeHeading(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^\s*\d+[\.\)\-:]*\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractSections(markdown: string): Record<string, string> {
  const lines = markdown.split(/\r?\n/);
  const map: Record<string, string> = {};
  let currentKey: string | null = null;
  let buffer: string[] = [];

  for (const line of lines) {
    const match = line.match(/^##\s+(.*)/);
    if (match) {
      if (currentKey) map[currentKey] = buffer.join("\n").trim();
      currentKey = normalizeHeading(match[1]);
      buffer = [];
    } else if (currentKey) {
      buffer.push(line);
    }
  }
  if (currentKey) map[currentKey] = buffer.join("\n").trim();
  return map;
}

function splitApproaches(raw: string): Approach[] {
  const blocks = raw
    .split(/\n(?=#+\s*approach\s*\d+)/i)
    .map((b) => b.trim())
    .filter(Boolean);
  return blocks.map((block, index) => {
    const lines = block.split(/\r?\n/);
    const headingLine = lines[0].replace(/^#+\s*/i, "").trim();
    const match = headingLine.match(/approach\s*(\d+)\s*[:\-]?\s*(.*)/i);
    const num = match?.[1] ?? index + 1;
    const name = match?.[2]?.trim();
    return {
      title: name ? `Approach ${num}: ${name}` : `Approach ${num}`,
      raw: block,
    };
  });
}

/**
 * UPDATED EXTRACTION:
 * Handles missing language tags and prioritizes content correctly.
 */
function extractPreferredCode(
  block: string,
): { code: string; lang: string } | null {
  // Catch any triple backtick block, even those without language tags
  const codeBlockRegex = /```(\w*)\s*\n([\s\S]*?)```/g;
  const matches = Array.from(block.matchAll(codeBlockRegex));

  if (matches.length === 0) return null;

  // Search by priority
  const java = matches.find((m) => m[1]?.toLowerCase().includes("java"));
  if (java) return { lang: "java", code: java[2].trim() };

  const pseudo = matches.find(
    (m) =>
      m[1]?.toLowerCase().includes("pseudo") || m[1]?.toLowerCase() === "text",
  );
  if (pseudo) return { lang: "text", code: pseudo[2].trim() };

  // Fallback: return the first code block found
  return {
    lang: matches[0][1] || "text",
    code: matches[0][2].trim(),
  };
}

function SectionBlock({
  title,
  children,
}: {
  title: string;
  children: string;
}) {
  return (
    <div className="mb-8">
      <h3 className="font-semibold mb-4 text-xl border-b pb-2 text-slate-700 dark:text-slate-300">
        {title}
      </h3>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={{ code: MarkdownCodeBlock }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

function EmptyBlock({ label }: { label: string }) {
  return (
    <div className="text-sm opacity-60 italic py-12 text-center w-full border rounded-lg border-dashed">
      {label}
    </div>
  );
}

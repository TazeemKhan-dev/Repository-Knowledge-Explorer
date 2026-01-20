"use client";

import { useEffect, useMemo, useState } from "react";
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

  /* ---------- 1. Fetch Markdown ---------- */
  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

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

  /* ---------- 2. Parsing Logic ---------- */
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

  // Extraction logic to get just the code string
  const approachCode = useMemo(() => {
    if (!currentApproach) return null;
    return extractPreferredCode(currentApproach.raw);
  }, [currentApproach]);

  /* ---------- 3. Keybinds ---------- */
  useEffect(() => {
    if (approaches.length === 0) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") setApproachIndex((i) => Math.max(0, i - 1));
      if (e.key === "ArrowRight")
        setApproachIndex((i) => Math.min(approaches.length - 1, i + 1));
      if (e.key === " ") {
        e.preventDefault();
        setSide((s) => (s === "front" ? "back" : "front"));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [approaches.length]);

  /* ---------- 4. Render States ---------- */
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

  /* ---------- 5. Main Render ---------- */
  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-6 sm:px-12 pt-10 pb-[20vh]">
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
              {/* BACK HEADER: Consistent with Approach images */}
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

              {/* RENDER CODE: Wrapped in Markdown to trigger your custom CodeBlock container */}
              {approachCode ? (
                <div className="not-prose">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw, rehypeSanitize]}
                    components={{ code: MarkdownCodeBlock }}
                  >
                    {`\`\`\`java\n${approachCode}\n\`\`\``}
                  </ReactMarkdown>
                </div>
              ) : (
                <EmptyBlock label="No code found for this approach" />
              )}
            </div>
          )}
        </article>
      </div>

      {/* STICKY CONTROLS */}
      <div className="fixed bottom-0 inset-x-0 z-[200] border-t bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-6 sm:px-12 py-3 flex items-center gap-3">
          <button
            onClick={() => setApproachIndex((i) => Math.max(0, i - 1))}
            disabled={side !== "back" || approachIndex === 0}
            className="px-4 py-2 rounded-md border disabled:opacity-30"
          >
            ← Prev
          </button>
          <button
            onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
            className="flex-1 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
          >
            {side === "front" ? "Show Solution" : "Show Problem"}
          </button>
          <button
            onClick={() =>
              setApproachIndex((i) => Math.min(approaches.length - 1, i + 1))
            }
            disabled={
              side !== "back" || approachIndex === approaches.length - 1
            }
            className="px-4 py-2 rounded-md border disabled:opacity-30"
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
  const lines = markdown.split("\n");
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
    const lines = block.split("\n");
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

function extractPreferredCode(block: string): string | null {
  // Regex to capture content between triple backticks
  const match = block.match(/```(?:java|javacopy)?\n([\s\S]*?)```/i);
  if (match) return match[1].trim();

  const genericMatch = block.match(/```\w*\n([\s\S]*?)```/);
  return genericMatch ? genericMatch[1].trim() : null;
}

/* ---------- UI Blocks ---------- */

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

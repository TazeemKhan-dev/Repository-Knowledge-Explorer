"use client";

import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { fetchMarkdownFile, BlockedError } from "@/lib/github";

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

  /* ---------- Fetch markdown ---------- */

  useEffect(() => {
    if (!path) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setMarkdown(null);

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

        if (err instanceof BlockedError) setError("BLOCKED");
        else setError("FAILED");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [owner, repo, branch, path]);

  function getSectionBeforeExamples(
    sections: Record<string, string>
  ): string | null {
    const keys = Object.keys(sections);
    const exampleIndex = keys.findIndex((k) => k.includes("example"));
    if (exampleIndex > 0) return sections[keys[exampleIndex - 1]];
    return null;
  }

  /* ---------- Parse sections ---------- */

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

  const currentCode = useMemo(() => {
    if (!currentApproach) return null;
    return extractPreferredCode(currentApproach.raw);
  }, [currentApproach]);
useEffect(() => {
  if (approaches.length === 0) return;

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowLeft") {
      setApproachIndex((i) => Math.max(0, i - 1));
    }

    if (e.key === "ArrowRight") {
      setApproachIndex((i) => Math.min(approaches.length - 1, i + 1));
    }

    if (e.key === " ") {
      e.preventDefault();
      setSide((s) => (s === "front" ? "back" : "front"));
    }
  }

  window.addEventListener("keydown", onKeyDown);
  return () => window.removeEventListener("keydown", onKeyDown);
}, [approaches.length]);

  /* ---------- States ---------- */

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh] opacity-60">
        Preparing revision cards…
      </div>
    );
  }

  if (error || !markdown) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <p className="text-sm opacity-70">
          Unable to load this note for revision.
        </p>
        <button onClick={onExit} className="px-4 py-2 rounded-md border">
          Back to Reading
        </button>
      </div>
    );
  }

  /* ---------- Render ---------- */

return (
  <div className="w-full">
    {/* CONTENT */}
    <div
      className="
        mx-auto
        max-w-7xl
        px-6 sm:px-12
        pt-10
        pb-[20vh]
      "
    >
      {side === "front" ? (
        <>
          {frontSection && (
            <SectionBlock title="Problem">{frontSection}</SectionBlock>
          )}

          {examplesSection && (
            <SectionBlock title="Examples">{examplesSection}</SectionBlock>
          )}
        </>
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{currentApproach?.title}</h2>

            {approaches.length > 1 && (
              <span className="text-xs opacity-60">
                {approachIndex + 1} / {approaches.length}
              </span>
            )}
          </div>

          {currentCode ? (
            <CodeBlock code={currentCode} />
          ) : (
            <EmptyBlock label="No code found for this approach" />
          )}
        </>
      )}
    </div>

    {/* STICKY CONTROLS */}
    <div
      className="
        fixed
        bottom-0
        inset-x-0
        z-[200]
        border-t
        bg-[var(--content-bg)]
        backdrop-blur
      "
    >
      <div
        className="
          mx-auto
          max-w-7xl
          px-6 sm:px-12
          py-3
          flex
          items-center
          gap-3
        "
      >
        <button
          onClick={() => setApproachIndex((i) => Math.max(0, i - 1))}
          disabled={side !== "back" || approachIndex === 0}
          className="
  px-3 py-2 rounded-md border
  text-sm
  transition-colors
  disabled:pointer-events-none
  disabled:text-[var(--ui-text-muted)]
  disabled:border-[var(--ui-border)]
"
        >
          ← Prev
        </button>

        <button
          onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
          className="
            flex-1
            py-2
            rounded-md
            bg-blue-600
            text-white
            font-medium
          "
        >
          {side === "front" ? "Show Solution" : "Show Problem"}
        </button>

        <button
          onClick={() =>
            setApproachIndex((i) => Math.min(approaches.length - 1, i + 1))
          }
          disabled={side !== "back" || approachIndex === approaches.length - 1}
          className="px-3 py-2 rounded-md border disabled:opacity-30"
        >
          Next →
        </button>
      </div>
    </div>
  </div>
);


}

/* ================= HELPERS ================= */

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
    const title = name ? `Approach ${num}: ${name}` : `Approach ${num}`;

    return {
      title,
      raw: lines.slice(1).join("\n").trim(),
    };
  });
}

function extractPreferredCode(block: string): string | null {
  const codeBlocks = [...block.matchAll(/```(\w+)?\n([\s\S]*?)```/g)];
  if (codeBlocks.length === 0) return null;
  const java = codeBlocks.find((m) => m[1]?.toLowerCase() === "java");
  return (java ?? codeBlocks[0])[2].trim();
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
    <div className="mb-4">
      <h3 className="font-semibold mb-2">{title}</h3>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre
      className="
        overflow-x-auto
        overscroll-x-contain
        max-w-full
        text-sm
        leading-relaxed
        bg-black/5
        dark:bg-white/5
        p-4
        rounded-lg
      "
    >
      <code>{code}</code>
    </pre>
  );
}


function EmptyBlock({ label }: { label: string }) {
  return <div className="text-sm opacity-60 italic">{label}</div>;
}

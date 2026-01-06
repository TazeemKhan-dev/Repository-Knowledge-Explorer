"use client";

import { useContext, useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { Copy, Check, ArrowUp } from "lucide-react";
import { unified } from "unified";
import remarkParse from "remark-parse";
import { TocContext, ScrollContext } from "./RepoShell";

/* ---------- Types ---------- */
type Heading = {
  id: string;
  anchor: string;
  text: string;
  level: number;
};

/* ---------- Utils ---------- */
function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function extractText(children: any): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(extractText).join("");
  if (children?.props?.children) return extractText(children.props.children);
  return "";
}

/* ---------- Extract headings ---------- */
function extractHeadings(markdown: string): Heading[] {
  let counter = 0;
  const tree: any = unified().use(remarkParse).parse(markdown);
  const headings: Heading[] = [];

  function visit(node: any) {
    if (node.type === "heading" && (node.depth === 2 || node.depth === 3)) {
      const text = node.children
        .map((n: any) =>
          n.type === "text" || n.type === "inlineCode" ? n.value : ""
        )
        .join("");

      const base = slugify(text);
      headings.push({
        id: `${base}-${counter++}`,
        anchor: base,
        text,
        level: node.depth,
      });
    }
    if (node.children) node.children.forEach(visit);
  }

  visit(tree);
  return headings;
}

/* ---------- Code Block (FIXED) ---------- */
function CodeBlock({ inline, className, children }: any) {
  const [copied, setCopied] = useState(false);

  if (inline) {
    return (
  <code className="rounded bg-gray-100 px-1 text-[0.85em] font-mono">

  {children}
</code>

    );
  }

  const code = String(children).replace(/\n$/, "");

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="relative group my-4">
      <button
        onClick={handleCopy}
        className="absolute right-2 top-2 z-10 rounded-md border bg-white px-2 py-1 text-xs shadow-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity "
      >
        {copied ? (
          <span className="flex items-center gap-1 text-green-600">
            <Check size={14} /> Copied
          </span>
        ) : (
          <Copy size={14} />
        )}
      </button>

      {/* 🔑 CRITICAL FIX: not-prose */}
<pre className="not-prose overflow-x-auto w-full rounded-md p-3">

          <code className={`${className} block whitespace-pre-wrap break-words`}>

          {children}</code>
      </pre>
    </div>
  );
}

/* ---------- Markdown Viewer ---------- */
export default function MarkdownViewer({ content }: { content: string }) {
  const setHeadings = useContext(TocContext);
  const scrollCtx = useContext(ScrollContext);
  const scrollRef = scrollCtx?.scrollRef;

  const headings = useMemo(() => extractHeadings(content), [content]);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    setHeadings(headings);
  }, [headings, setHeadings]);

  useEffect(() => {
    const el = scrollRef?.current;
    if (!el) return;

    const onScroll = () => setShowTop(el.scrollTop > 400);
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, [scrollRef]);

  return (
    <>
      <article className="markdown-body">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw, rehypeSanitize]}
          components={{
            h2({ children }) {
              const text = extractText(children);
              return (
                <h2 id={slugify(text)} className="scroll-mt-14">
                  {children}
                </h2>
              );
            },
            h3({ children }) {
              const text = extractText(children);
              return (
                <h3 id={slugify(text)} className="scroll-mt-14">
                  {children}
                </h3>
              );
            },
            code: CodeBlock,
          }}
        >
          {content}
        </ReactMarkdown>
      </article>

      {showTop && (
        <button
          onClick={() =>
            scrollRef?.current?.scrollTo({ top: 0, behavior: "smooth" })
          }
          title="Back to top"
          className="fixed bottom-6 right-6 z-40 rounded-full p-2 shadow transition-colors"
          style={{
            backgroundColor: "var(--content-bg)",
            border: "1px solid var(--ui-border)",
            color: "var(--ui-text)",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "var(--ui-hover)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "var(--content-bg)")
          }
        >
          <ArrowUp size={16} />
        </button>
      )}
    </>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Fuse from "fuse.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

type Props = {
  index: any;
  owner: string;
  repo: string;
  onClose: () => void;
};

export default function SidebarSearch({ index, owner, repo, onClose }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const files = useMemo(
    () =>
      Object.values(index).flatMap((topic: any) =>
        topic.files.map((file: any) => ({
          title: file.title,
          path: file.path,
          topic: topic.title,
        }))
      ),
    [index]
  );

  const fuse = useMemo(
    () =>
      new Fuse(files, {
        keys: ["title", "topic"],
        threshold: 0.3,
      }),
    [files]
  );
const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
useEffect(() => {
  const el = itemRefs.current[activeIndex];
  if (el) {
    el.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }
}, [activeIndex]);

  const results = useMemo(
    () => (query ? fuse.search(query).slice(0, 10) : []),
    [fuse, query]
  );

  // Reset selection when typing
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  /* Keyboard Navigation Logic */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % Math.max(results.length, 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex(
          (prev) => (prev - 1 + results.length) % Math.max(results.length, 1)
        );
      } else if (e.key === "Enter" && results.length > 0) {
        e.preventDefault();
        const selected = results[activeIndex].item;
        const url = `/repo/${owner}/${repo}/file/${selected.path
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`;
        router.push(url);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, results, activeIndex, router, owner, repo]);

  function handleBackdropClick(e: React.MouseEvent<HTMLDivElement>) {
    if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-[500] bg-black/40 flex items-start justify-center pt-24 backdrop-blur-sm"
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={panelRef}
        className="w-full max-w-lg rounded-xl shadow-2xl overflow-hidden border"
        style={{
          backgroundColor: "var(--ui-bg)",
          borderColor: "var(--ui-border)",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div
          className="flex items-center border-b p-1"
          style={{ borderColor: "var(--ui-border)" }}
        >
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            className="flex-1 px-4 py-3 text-base outline-none bg-transparent placeholder-[var(--ui-text-muted)]"
            style={{ color: "var(--ui-text)" }}
          />

          <button
            onClick={onClose}
            className="p-2 mr-2 rounded-lg transition-colors"
            style={{ color: "var(--ui-text-muted)" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "var(--ui-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <X size={20} />
          </button>
        </div>

        {/* Results List */}
        <ul className="max-h-[400px] overflow-y-auto p-2">
          {results.map(({ item }, index) => {
            const isActive = index === activeIndex;
            return (
              <li key={item.path}>
                <Link
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  href={`/repo/${owner}/${repo}/file/${item.path
                    .split("/")
                    .map(encodeURIComponent)
                    .join("/")}`}
                  onClick={onClose}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`block px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md"
                      : "hover:bg-[var(--ui-hover)]"
                  }`}
                  style={{
                    color: isActive ? "#ffffff" : "var(--ui-text)",
                  }}
                >
                  <div
                    className="font-semibold"
                    style={{
                      color: isActive ? "#ffffff" : "var(--ui-text)",
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    className="text-xs"
                    style={{
                      color: isActive ? "#dbeafe" : "var(--ui-text-muted)",
                    }}
                  >
                    {item.topic}
                  </div>
                </Link>
              </li>
            );
          })}

          {query && results.length === 0 && (
            <li
              className="px-6 py-10 text-center"
              style={{ color: "var(--ui-text-muted)" }}
            >
              <p>No results found for "{query}"</p>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

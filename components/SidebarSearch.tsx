"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Fuse from "fuse.js";
import Link from "next/link";
import { X } from "lucide-react";

type Props = {
  index: any;
  owner: string;
  repo: string;
  onClose: () => void;
};

export default function SidebarSearch({ index, owner, repo, onClose }: Props) {
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);

  /* ⌨️ ESC → close */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  /* 🖱️ Click outside → close */
  function handleBackdropClick(e: React.MouseEvent<HTMLDivElement>) {
    if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
      onClose();
    }
  }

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

  const results = query ? fuse.search(query).slice(0, 10) : [];

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 flex items-start justify-center pt-24"
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={panelRef}
        className="w-full max-w-lg rounded-lg bg-white shadow-lg"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center border-b">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files…"
            className="flex-1 px-4 py-3 text-sm outline-none bg-transparent"
          />
          <button
            onClick={onClose}
            className="p-2 mr-2 rounded hover:bg-gray-100"
            title="Close (Esc)"
          >
            <X size={18} />
          </button>
        </div>

        {/* Results */}
        <ul className="max-h-80 overflow-y-auto">
          {results.map(({ item }) => (
            <li key={item.path}>
              <Link
                href={`/repo/${owner}/${repo}/file/${item.path
                  .split("/")
                  .map(encodeURIComponent)
                  .join("/")}`}
                onClick={onClose}
                className="block px-4 py-2 text-sm hover:bg-gray-100"
              >
                <div className="font-medium">{item.title}</div>
                <div className="text-xs text-gray-500">{item.topic}</div>
              </Link>
            </li>
          ))}

          {query && results.length === 0 && (
            <li className="px-4 py-3 text-sm text-gray-500">
              No results found
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

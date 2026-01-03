"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, X, Folder } from "lucide-react";

type Page = {
  title: string;
  path: string;
};

type Topic = {
  id: number;
  title: string;
  files: Page[];
};

type SidebarProps = {
  owner: string;
  repo: string;
  index: Record<string, Topic>;
  onClose: () => void;
};

const Sidebar = forwardRef<{ toggleAll: () => void }, SidebarProps>(
  function Sidebar({ owner, repo, index, onClose }, ref) {
    const pathname = usePathname();
    const activeRef = useRef<HTMLAnchorElement | null>(null);

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

    const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});

    /* ---------------- Active topic detection ---------------- */

    const activeTopicKey = useMemo(() => {
      for (const [key, topic] of Object.entries(index)) {
        const match = topic.files.some((f) => {
          const href = `/repo/${owner}/${repo}/file/${f.path
            .split("/")
            .map(encodeURIComponent)
            .join("/")}`;
          return href === pathname;
        });
        if (match) return key;
      }
      return null;
    }, [index, pathname, owner, repo]);

    /* ---------------- Open active topic ---------------- */

    useEffect(() => {
      if (!activeTopicKey) return;

      setOpenTopics((prev) => ({
        ...prev,
        [activeTopicKey]: true,
      }));
    }, [activeTopicKey]);

    /* ---------------- Auto-scroll active file (FIXED) ---------------- */

    const activeTopicOpen = activeTopicKey && openTopics[activeTopicKey];

    useEffect(() => {
      if (!activeRef.current) return;
      if (!activeTopicOpen) return;

      requestAnimationFrame(() => {
        activeRef.current?.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      });
    }, [pathname, activeTopicOpen]);

    /* ---------------- Collapse / Expand All ---------------- */

    const allCollapsed =
      Object.keys(openTopics).length > 0 &&
      Object.values(openTopics).every((v) => v === false);

    function toggleAll() {
      const next: Record<string, boolean> = {};
      Object.keys(index).forEach((k) => {
        next[k] = allCollapsed;
      });
      setOpenTopics(next);
    }

    useImperativeHandle(ref, () => ({ toggleAll }));

    /* ---------------- Render ---------------- */

    return (
      <aside className="h-full overflow-y-auto px-2 py-2">
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-2">
          <span className="text-xs font-semibold text-gray-500">CONTENTS</span>
          {isMobile && (
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-gray-900"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Collapse all */}
        <button
          onClick={toggleAll}
          className="mb-2 ml-2 text-xs text-gray-500 hover:text-gray-800"
        >
          {allCollapsed ? "Expand all" : "Collapse all"}
        </button>

        {/* Topics */}
        <ul className="space-y-1">
          {Object.entries(index)
            .sort((a, b) => a[1].id - b[1].id)
            .map(([key, topic]) => {
              const open = openTopics[key] ?? false;

              return (
                <li key={key}>
                  {/* Folder */}
                  <button
                    onClick={() =>
                      setOpenTopics((prev) => ({
                        ...prev,
                        [key]: !open,
                      }))
                    }
                    className="flex w-full items-start gap-2 rounded px-2 py-1 text-left text-sm hover:bg-gray-100"
                  >
                    {open ? (
                      <ChevronDown
                        size={14}
                        className="mt-[2px] text-gray-700"
                      />
                    ) : (
                      <ChevronRight
                        size={14}
                        className="mt-[2px] text-gray-700"
                      />
                    )}

                    <Folder size={14} className="mt-[2px] text-gray-600" />

                    <span className="text-gray-800">{topic.title}</span>

                    <span className="ml-auto text-xs text-gray-400">
                      {topic.files.length}
                    </span>
                  </button>

                  {/* Files */}
                  {open && (
                    <ul className="ml-8 mt-1 space-y-1">
                      {topic.files.map((file, idx) => {
                        const href = `/repo/${owner}/${repo}/file/${file.path
                          .split("/")
                          .map(encodeURIComponent)
                          .join("/")}`;

                        const isActive = href === pathname;

                        return (
                          <li key={file.path}>
                            <Link
                              ref={isActive ? activeRef : null}
                              href={href}
                              onClick={() => isMobile && onClose()}
                              className={`flex items-start gap-2 rounded px-2 py-1 text-sm ${
                                isActive
                                  ? "bg-blue-100 text-blue-700"
                                  : "text-gray-700 hover:bg-gray-100"
                              }`}
                            >
                              <span className="mt-[1px] min-w-[2ch] text-gray-400 shrink-0">
                                {idx + 1}.
                              </span>

                              <span className="leading-snug">{file.title}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
        </ul>
      </aside>
    );
  }
);

export default Sidebar;

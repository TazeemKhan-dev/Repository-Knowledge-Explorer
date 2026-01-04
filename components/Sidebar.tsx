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

    // Track mobile state for internal behavior
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
      setIsMobile(window.innerWidth < 768);
    }, []);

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

    /* ---------------- Ensure active topic is open ---------------- */
    useEffect(() => {
      if (!activeTopicKey) return;
      setOpenTopics((prev) => ({
        ...prev,
        [activeTopicKey]: true,
      }));
    }, [activeTopicKey]);

    /* ---------------- Auto-scroll active file ---------------- */
    useEffect(() => {
      if (!activeRef.current) return;
      requestAnimationFrame(() => {
        activeRef.current?.scrollIntoView({
          block: "center",
          behavior: "instant",
        });
      });
    }, [pathname]); // Removed openTopics to prevent jumping while manually toggling folders

    /* ---------------- Collapse / Expand All (Shortcut Support) ---------------- */
    const allCollapsed = useMemo(() => {
      const values = Object.values(openTopics);
      return values.length > 0 && values.every((v) => v === false);
    }, [openTopics]);

    function toggleAll() {
      const next: Record<string, boolean> = {};
      const shouldOpen = allCollapsed || Object.keys(openTopics).length === 0;
      Object.keys(index).forEach((k) => {
        next[k] = shouldOpen;
      });
      setOpenTopics(next);
    }

    useImperativeHandle(ref, () => ({ toggleAll }));

    return (
      <aside className="h-full overflow-y-auto px-2 py-2 bg-white">
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Contents
          </span>
          {isMobile && (
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-gray-100 text-gray-400"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Expand/Collapse Toggle Button */}
        <button
          onClick={toggleAll}
          className="mb-4 ml-2 text-[11px] font-medium text-blue-600 hover:underline"
        >
          {allCollapsed ? "Expand all" : "Collapse all"}
        </button>

        {/* Topics List */}
        <ul className="space-y-0.5">
          {Object.entries(index)
            .sort((a, b) => a[1].id - b[1].id)
            .map(([key, topic]) => {
              const open = openTopics[key] ?? false;

              return (
                <li key={key} className="select-none">
                  {/* Folder Row */}
                  <button
                    onClick={() =>
                      setOpenTopics((prev) => ({
                        ...prev,
                        [key]: !open,
                      }))
                    }
                    className="flex w-full items-start gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-gray-50 transition-colors"
                  >
                    {open ? (
                      <ChevronDown
                        size={14}
                        className="mt-[3px] shrink-0 text-gray-400"
                      />
                    ) : (
                      <ChevronRight
                        size={14}
                        className="mt-[3px] shrink-0 text-gray-400"
                      />
                    )}

                    <Folder
                      size={14}
                      className={`mt-[3px] shrink-0 ${
                        open ? "text-blue-500" : "text-gray-400"
                      }`}
                    />

                    <span className="text-gray-700 font-medium truncate leading-tight">
                      {topic.title}
                    </span>

                    <span className="ml-auto text-[10px] font-mono text-gray-400 mt-[3px]">
                      {topic.files.length}
                    </span>
                  </button>

                  {/* Files List Under Folder */}
                  {open && (
                    <ul className="ml-4 mt-0.5 border-l border-gray-100 space-y-0.5">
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
                              className={`flex items-start gap-2 rounded-r-md ml-2 px-3 py-1.5 text-[13px] transition-colors ${
                                isActive
                                  ? "bg-blue-50 text-blue-700 font-semibold border-l-2 border-blue-600 -ml-[1px]"
                                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                              }`}
                            >
                              <span
                                className={`mt-[1px] min-w-[1.5ch] shrink-0 text-[11px] ${
                                  isActive ? "text-blue-400" : "text-gray-300"
                                }`}
                              >
                                {idx + 1}.
                              </span>

                              <span className="leading-snug break-words">
                                {file.title}
                              </span>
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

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
import { ChevronDown, ChevronRight, X } from "lucide-react";

type Page = {
  id?: number;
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

    /* ---------------- State ---------------- */

    const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});

    /* ---------------- Active file detection ---------------- */

    // eslint-disable-next-line react-hooks/preserve-manual-memoization
    const activeFile = useMemo(() => {
      for (const [key, topic] of Object.entries(index)) {
        const file = topic.files.find((f) => {
          const href = `/repo/${owner}/${repo}/file/${f.path
            .split("/")
            .map(encodeURIComponent)
            .join("/")}`;
          return href === pathname;
        });
        if (file) return { topicKey: key, file };
      }
      return null;
    }, [index, pathname, owner, repo]);

    const activeTopicKey = activeFile?.topicKey;

    /* ---------------- Open topic containing active file ---------------- */

    useEffect(() => {
      if (!activeTopicKey) return;

      setOpenTopics((prev) => ({
        ...prev,
        [activeTopicKey]: true,
      }));
    }, [activeTopicKey]);

    /* ---------------- Auto-scroll active file ---------------- */

    const activeTopicOpen = !!(activeTopicKey && openTopics[activeTopicKey]);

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

    useImperativeHandle(ref, () => ({
      toggleAll,
    }));

    /* ---------------- Render ---------------- */

    return (
      <aside className="h-full overflow-y-auto px-2 py-2">
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-2">
          <span className="text-xs font-semibold text-gray-500">CONTENTS</span>
          {isMobile && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-700"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Collapse all */}
        <button
          onClick={toggleAll}
          title="Collapse / Expand all (Ctrl + Shift + A)"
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
                  <button
                    onClick={() =>
                      setOpenTopics((prev) => ({
                        ...prev,
                        [key]: !open,
                      }))
                    }
                    className="flex w-full items-center gap-1 rounded px-2 py-1 text-left text-sm hover:bg-gray-100"
                  >
                    {open ? (
                      <ChevronDown size={14} />
                    ) : (
                      <ChevronRight size={14} />
                    )}
                    {topic.title}
                  </button>

                  {open && (
                    <ul className="ml-4 mt-1 space-y-1">
                      {topic.files.map((file) => {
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
                              onClick={() => {
                                if (isMobile) onClose();
                              }}
                              className={`block rounded px-2 py-1 text-sm ${
                                isActive
                                  ? "bg-blue-100 text-blue-700"
                                  : "hover:bg-gray-100"
                              }`}
                            >
                              {file.title}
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

/* eslint-disable react-hooks/preserve-manual-memoization */
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
  useContext,
} from "react";
import { ChevronDown, ChevronRight, X, Folder } from "lucide-react";
import { FileContext } from "./RepoShell";

const Sidebar = forwardRef<any, any>(function Sidebar(
  {  index, onClose },
  ref
) {
  const fileCtx = useContext(FileContext);

  const activeRef = useRef<HTMLAnchorElement | null>(null);
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  const activeTopicKey = useMemo(() => {
    if (!fileCtx?.activePath) return null;

    for (const [key, topic] of Object.entries(index)) {
      const match = (topic as any).files.some(
        (f: any) =>
          decodeURIComponent(f.path) === decodeURIComponent(fileCtx.activePath!)
      );
      if (match) return key;
    }
    return null;
  }, [index, fileCtx?.activePath]);

useEffect(() => {
  if (!activeTopicKey) return;

  setOpenTopics((prev) => {
    if (prev[activeTopicKey]) return prev;

    return {
      ...prev,
      [activeTopicKey]: true,
    };
  });
}, [activeTopicKey]);


  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeRef.current) {
        activeRef.current.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [fileCtx?.activePath]);

  const allCollapsed = useMemo(() => {
    const keys = Object.keys(index);
    if (keys.length === 0) return true;
    return keys.every((k) => !openTopics[k]);
  }, [openTopics, index]);

  function toggleAll() {
    const next: Record<string, boolean> = {};
    const shouldOpen = allCollapsed;
    Object.keys(index).forEach((k) => {
      next[k] = shouldOpen;
    });
    setOpenTopics(next);
  }

  useImperativeHandle(ref, () => ({ toggleAll }));

  return (
    <aside
      data-tour="sidebar"
      className="h-full flex flex-col select-none"
      style={{ backgroundColor: "var(--ui-bg)" }}
    >
      <div
        className="h-12 flex items-center justify-between px-4 border-b shrink-0 sticky top-0 z-20"
        style={{
          borderColor: "var(--ui-border)",
          backgroundColor: "var(--ui-bg)",
        }}
      >
        <span
          className="text-[10px] font-bold uppercase tracking-[0.15em]"
          style={{ color: "var(--ui-text-muted)" }}
        >
          Navigation
        </span>
        {isMobile && (
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-md text-gray-400"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div
        className="flex-1 overflow-y-auto p-2 scrollbar-thin"
        style={{ paddingBottom: "40vh" }}
      >
        <button
          onClick={toggleAll}
          className="w-full text-left px-2 mb-4 text-[11px] font-semibold transition-colors flex items-center gap-1.5 opacity-70 hover:opacity-100"
          style={{ color: "#58a6ff" }}
        >
          {allCollapsed ? (
            <ChevronRight size={12} />
          ) : (
            <ChevronDown size={12} />
          )}
          {allCollapsed ? "Expand all topics" : "Collapse all topics"}
        </button>

        <ul className="space-y-1">
          {Object.entries(index)
            .sort((a: any, b: any) => a[1].id - b[1].id)
            .map(([key, topic]: any) => {
              const isOpen = openTopics[key] ?? false;
              const fileCount = topic.files?.length || 0;
              const isParentOfActive = activeTopicKey === key;

              return (
                <li key={key} className="relative">
                  <button
                    onClick={() =>
                      setOpenTopics((p) => ({ ...p, [key]: !isOpen }))
                    }
                    className="flex items-center gap-2 py-2 px-4 sticky top-[-8px] z-10 transition-all group -mx-2 w-[calc(100%+1rem)]"
                    style={{
                      backgroundColor: "var(--ui-bg)",
                      borderBottom: isOpen
                        ? "1px solid var(--ui-border)"
                        : "none",
                      borderTop: isOpen
                        ? "1px solid rgba(255,255,255,0.05)"
                        : "none",
                    }}
                  >
                    <div
                      className={`${
                        isOpen ? "text-blue-400" : "text-gray-500"
                      } transition-colors`}
                    >
                      {isOpen ? (
                        <ChevronDown size={14} />
                      ) : (
                        <ChevronRight size={14} />
                      )}
                    </div>
                    <Folder
                      size={14}
                      className={
                        isOpen || isParentOfActive
                          ? "text-blue-500"
                          : "text-gray-500"
                      }
                    />
                    <span
                      className="text-[13px] truncate flex-1 text-left"
                      style={{
                        color:
                          isOpen || isParentOfActive
                            ? "var(--ui-text)"
                            : "var(--ui-text-muted)",
                        fontWeight: isOpen || isParentOfActive ? 600 : 400,
                      }}
                    >
                      {topic.title}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-500/10 text-gray-500 font-mono">
                      {fileCount}
                    </span>
                  </button>

                  {isOpen && (
                    <ul
                      className="ml-3 border-l mt-1"
                      style={{ borderColor: "var(--ui-border)" }}
                    >
                      {topic.files.map((file: any, idx: number) => {
                        const isActive =
                          fileCtx?.activePath &&
                          decodeURIComponent(file.path) ===
                            decodeURIComponent(fileCtx.activePath);

                        return (
                          <li key={file.path}>
                            <a
                              ref={isActive ? activeRef : null}
                              onMouseDown={(e) => {
                                if (
                                  !fileCtx ||
                                  e.metaKey ||
                                  e.ctrlKey ||
                                  e.shiftKey ||
                                  e.altKey ||
                                  e.button !== 0
                                ) {
                                  return;
                                }

                                e.preventDefault();
                                fileCtx.setActivePath(file.path);
                                if (isMobile) onClose();
                              }}
                              className="group relative flex items-start gap-2.5 py-2 pl-4 pr-2 text-[13px] transition-all hover:bg-white/5 rounded-r-md"
                              style={{
                                color: isActive
                                  ? "#58a6ff"
                                  : "var(--ui-text-muted)",
                                fontWeight: isActive ? 500 : 400,
                                cursor: "pointer",
                              }}
                            >
                              {isActive && (
                                <div className="absolute left-[-1px] top-2 bottom-2 w-[2px] bg-blue-600 rounded-full" />
                              )}
                              <span
                                className={`text-[10px] mt-0.5 font-mono ${
                                  isActive ? "text-blue-400" : "text-gray-500"
                                }`}
                              >
                                {(idx + 1).toString().padStart(2, "0")}
                              </span>
                              <span
                                className={`leading-snug ${
                                  isActive
                                    ? "uppercase font-semibold"
                                    : "uppercase"
                                }`}
                              >
                                {file.title}
                              </span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
        </ul>
      </div>

      {/* <div
        className="shrink-0 border-t px-4 py-3 flex items-center justify-between text-xs"
        style={{ borderColor: "var(--ui-border)" }}
      >
        <span style={{ color: "var(--ui-text-muted)" }}>
          Made by <strong>Tazeem</strong>
        </span>
        <a
          href="https://www.linkedin.com/in/tazeem-khan-662a24207/"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#0A66C2" }}
          className="p-1.5 rounded-md hover:bg-white/5 transition-colors"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
            <path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.22 8.98h4.56V24H.22zM8.98 8.98h4.38v2.05h.06c.61-1.16 2.1-2.38 4.32-2.38 4.62 0 5.47 3.04 5.47 6.99V24h-4.56v-6.79c0-1.62-.03-3.7-2.26-3.7-2.26 0-2.61 1.76-2.61 3.58V24H8.98z" />
          </svg>
        </a>
      </div> */}
    </aside>
  );
});

Sidebar.displayName = "Sidebar";
export default Sidebar;

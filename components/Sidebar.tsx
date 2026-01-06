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

const Sidebar = forwardRef(function Sidebar(
  { owner, repo, index, onClose }: any,
  ref
) {
  const pathname = usePathname();
  const activeRef = useRef<HTMLAnchorElement | null>(null);
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  // Compute which topic should be open based on current pathname
  const activeTopicKey = useMemo(() => {
    for (const [key, topic] of Object.entries(index)) {
      const match = (topic as any).files.some((f: any) => {
        const href = `/repo/${owner}/${repo}/file/${f.path
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`;
        // Use decodeURIComponent to ensure comparisons work regardless of encoding state
        return decodeURIComponent(href) === decodeURIComponent(pathname);
      });
      if (match) return key;
    }
    return null;
  }, [index, pathname, owner, repo]);

  // Ensure folder is open when active file is inside it
  // This triggers on mount and whenever the path/activeTopicKey changes
  useEffect(() => {
    if (activeTopicKey) {
      setOpenTopics((prev) => ({ ...prev, [activeTopicKey]: true }));
    }
  }, [activeTopicKey]);

  // Auto-scroll to active file
  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeRef.current) {
        activeRef.current.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      }
    }, 150); // Increased slightly to ensure rendering is complete
    return () => clearTimeout(timer);
  }, [pathname]);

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
        className="h-12 flex items-center justify-between px-4 border-b shrink-0"
        style={{ borderColor: "var(--ui-border)" }}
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
        className="flex-1 overflow-y-auto p-2"
        style={{
          paddingBottom: "40vh", // ~1.4 screen breathing space
        }}
      >
        <button
          onClick={toggleAll}
          title="Toggle all folders (Ctrl + Shift + A)"
          className="w-full text-left px-2 mb-4 text-[11px] font-medium transition-colors"
          style={{ color: "#58a6ff" }}
        >
          {allCollapsed ? "→ Expand all topics" : "↓ Collapse all topics"}
        </button>

        <ul className="space-y-1">
          {Object.entries(index)
            .sort((a: any, b: any) => a[1].id - b[1].id)
            .map(([key, topic]: any) => {
              const isOpen = openTopics[key] ?? false;
              return (
                <li key={key} className="space-y-0.5">
                  <button
                    onClick={() =>
                      setOpenTopics((p) => ({ ...p, [key]: !isOpen }))
                    }
                    className="flex w-full items-center gap-2 px-2 py-1.5 rounded-md transition-colors"
                    style={{
                      backgroundColor: isOpen
                        ? "var(--ui-active)"
                        : "transparent",
                    }}
                    onMouseEnter={(e) =>
                      !isOpen &&
                      (e.currentTarget.style.backgroundColor =
                        "var(--ui-hover)")
                    }
                    onMouseLeave={(e) =>
                      !isOpen &&
                      (e.currentTarget.style.backgroundColor = "transparent")
                    }
                  >
                    <div className="text-gray-400">
                      {isOpen ? (
                        <ChevronDown size={14} />
                      ) : (
                        <ChevronRight size={14} />
                      )}
                    </div>
                    <Folder
                      size={14}
                      className={isOpen ? "text-blue-500" : "text-gray-400"}
                    />
                    <span
                      className="text-[13px] truncate"
                      style={{
                        color: isOpen
                          ? "var(--ui-text)"
                          : "var(--ui-text-muted)",
                        fontWeight: isOpen ? 600 : 400,
                      }}
                    >
                      {topic.title}
                    </span>
                  </button>

                  {isOpen && (
                    <ul
                      className="ml-3 border-l"
                      style={{ borderColor: "var(--ui-border)" }}
                    >
                      {topic.files.map((file: any, idx: number) => {
                        const href = `/repo/${owner}/${repo}/file/${file.path
                          .split("/")
                          .map(encodeURIComponent)
                          .join("/")}`;
                        const isActive =
                          decodeURIComponent(href) ===
                          decodeURIComponent(pathname);
                        return (
                          <li key={file.path}>
                            <Link
                              ref={isActive ? activeRef : null}
                              href={href}
                              title={file.title}
                              onClick={() => isMobile && onClose()}
                              className="group relative flex items-start gap-2.5 py-2 pl-4 pr-2 text-[13px] transition-all"
                              style={{
                                color: isActive
                                  ? "#58a6ff"
                                  : "var(--ui-text-muted)",
                                fontWeight: isActive ? 600 : 400,
                              }}
                              onMouseEnter={(e) =>
                                !isActive &&
                                (e.currentTarget.style.color = "var(--ui-text)")
                              }
                              onMouseLeave={(e) =>
                                !isActive &&
                                (e.currentTarget.style.color =
                                  "var(--ui-text-muted)")
                              }
                            >
                              {isActive && (
                                <div className="absolute left-[-1px] top-1.5 bottom-1.5 w-[2px] bg-blue-600 rounded-full" />
                              )}
                              <span
                                className={`text-[10px] mt-0.5 font-mono ${
                                  isActive ? "text-blue-400" : "text-gray-300"
                                }`}
                              >
                                {(idx + 1).toString().padStart(2, "0")}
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
      </div>
      {/* SIDEBAR FOOTER */}
      <div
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
          title="Connect on LinkedIn"
          className="p-1.5 rounded-md"
          style={{ color: "#0A66C2" }} // LinkedIn blue (same in light & dark)
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "var(--ui-hover)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "transparent")
          }
        >
          {/* Inline LinkedIn SVG (no deps, not deprecated) */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-4 h-4"
          >
            <path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.22 8.98h4.56V24H.22zM8.98 8.98h4.38v2.05h.06c.61-1.16 2.1-2.38 4.32-2.38 4.62 0 5.47 3.04 5.47 6.99V24h-4.56v-6.79c0-1.62-.03-3.7-2.26-3.7-2.26 0-2.61 1.76-2.61 3.58V24H8.98z" />
          </svg>
        </a>
      </div>
    </aside>
  );
});

export default Sidebar;

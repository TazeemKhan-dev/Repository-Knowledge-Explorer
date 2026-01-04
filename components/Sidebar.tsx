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

  const activeTopicKey = useMemo(() => {
    for (const [key, topic] of Object.entries(index)) {
      const match = (topic as any).files.some((f: any) => {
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

  // Ensure folder is open when active file is inside it
  useEffect(() => {
    if (activeTopicKey) {
      setOpenTopics((prev) => ({ ...prev, [activeTopicKey]: true }));
    }
  }, [activeTopicKey]);

  // FIXED: Auto-scroll to active file after navigation/search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeRef.current) {
        activeRef.current.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [pathname, openTopics]); // Triggers when path changes or folder opens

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
    <aside className="h-full flex flex-col bg-white select-none">
      <div className="h-12 flex items-center justify-between px-4 border-b border-gray-50 shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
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

      <div className="flex-1 overflow-y-auto p-2">
        <button
          onClick={toggleAll}
          title="Toggle all folders (Ctrl + Shift + A)"
          className="w-full text-left px-2 mb-4 text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors"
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
                    className={`flex w-full items-center gap-2 px-2 py-1.5 rounded-md transition-colors ${
                      isOpen ? "bg-gray-50/50" : "hover:bg-gray-50"
                    }`}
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
                      className={`text-[13px] truncate ${
                        isOpen ? "text-gray-900 font-semibold" : "text-gray-600"
                      }`}
                    >
                      {topic.title}
                    </span>
                  </button>

                  {isOpen && (
                    <ul className="ml-3 border-l border-gray-100">
                      {topic.files.map((file: any, idx: number) => {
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
                              title={file.title}
                              onClick={() => isMobile && onClose()}
                              className={`group relative flex items-start gap-2.5 py-2 pl-4 pr-2 text-[13px] transition-all ${
                                isActive
                                  ? "text-blue-600 font-semibold"
                                  : "text-gray-500 hover:text-gray-900"
                              }`}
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
    </aside>
  );
});

export default Sidebar;

"use client";

import { useContext, useEffect, useState } from "react";
import { ScrollContext } from "./RepoShell";
import { X, AlignLeft } from "lucide-react";

export default function TableOfContents({ headings, open, onClose }: any) {
  const scrollCtx = useContext(ScrollContext);
  const scrollRef = scrollCtx?.scrollRef;
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (!open || !headings.length || !scrollRef?.current) return;
    const container = scrollRef.current;

    const handleScroll = () => {
      let current = "";
      for (const h of headings) {
        const el = document.getElementById(h.anchor);
        if (el && container.scrollTop >= el.offsetTop - 110) {
          current = h.id;
        } else {
          break;
        }
      }
      setActiveId(current || headings[0]?.id);
    };

    handleScroll();
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [headings, open, scrollRef]);

  if (!open || !headings.length) return null;

  return (
    <aside className="h-full flex flex-col bg-white border-l border-gray-100">
      <div className="h-12 flex items-center justify-between px-4 border-b border-gray-50 shrink-0 md:mt-4 md:border-none">
        <div className="flex items-center gap-2 text-gray-400">
          <AlignLeft size={14} />
          <span className="text-[10px] font-bold uppercase tracking-wider">
            On this page
          </span>
        </div>
        <button
          onClick={onClose}
          title="Close TOC"
          className="md:hidden p-1.5 text-gray-400 hover:bg-gray-50 rounded-md transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 relative custom-scrollbar">
        <div className="absolute left-4 top-4 bottom-4 w-[1px] bg-gray-100" />

        <ul className="space-y-4 relative">
          {headings.map((h: any) => (
            <li key={h.id} style={{ marginLeft: `${(h.level - 2) * 12}px` }}>
              <button
                onClick={() => {
                  const el = document.getElementById(h.anchor);
                  if (el && scrollRef?.current) {
                    scrollRef.current.scrollTo({
                      top: el.offsetTop - 70,
                      behavior: "smooth",
                    });
                    if (window.innerWidth < 768) onClose();
                  }
                }}
                title={h.text}
                className={`group relative flex items-start text-left text-[13px] transition-all pl-4 ${
                  activeId === h.id
                    ? "text-blue-600 font-medium"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {activeId === h.id && (
                  <div className="absolute left-[-4.5px] top-[6px] w-[9px] h-[9px] bg-blue-600 border-2 border-white rounded-full z-10 shadow-sm" />
                )}
                <span className="leading-relaxed">{h.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

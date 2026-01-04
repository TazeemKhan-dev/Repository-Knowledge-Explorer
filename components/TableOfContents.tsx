"use client";

import { useContext, useEffect, useState } from "react";
import { ScrollContext } from "./RepoShell";
import { X } from "lucide-react";

type Heading = {
  id: string; // unique key
  anchor: string; // DOM id
  text: string;
  level: number;
};

const NAV_OFFSET = 56; // navbar height

export default function TableOfContents({
  headings,
  open,
  onClose,
}: {
  headings: Heading[];
  open: boolean;
  onClose: () => void;
}) {
  const scrollCtx = useContext(ScrollContext);
  const scrollRef = scrollCtx?.scrollRef;
  const [active, setActive] = useState<string>("");

  /* ---------- ACTIVE HEADING (SCROLL-BASED) ---------- */
  useEffect(() => {
    if (!open || !headings.length || !scrollRef?.current) return;

    const container = scrollRef.current;

    const onScroll = () => {
      const scrollTop = container.scrollTop;
      let current: string | null = null;

      for (const h of headings) {
        const el = document.getElementById(h.anchor);
        if (!el) continue;

        const offsetTop = el.offsetTop - NAV_OFFSET - 10; // slight buffer

        if (scrollTop >= offsetTop) {
          current = h.id;
        } else {
          break;
        }
      }

      if (current) setActive(current);
    };

    onScroll();
    container.addEventListener("scroll", onScroll);
    return () => container.removeEventListener("scroll", onScroll);
  }, [headings, open, scrollRef]);

  if (!open || !headings.length) return null;

  return (
    <>
      {/* Mobile Backdrop - Only visible on small screens */}
      <div
        className="fixed inset-0 z-[60] bg-black/20 md:hidden"
        onClick={onClose}
      />

      <aside className="fixed inset-y-0 right-0 z-[70] w-72 bg-white border-l flex flex-col md:static md:w-full md:z-0 md:border-none shadow-xl md:shadow-none">
        {/* TOC Header */}
        <div className="h-12 flex items-center justify-between px-4 border-b md:border-none md:mt-4">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
            On this page
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto p-4 md:pt-0">
          <ul className="space-y-3 text-[13px]">
            {headings.map((h) => (
              <li key={h.id} style={{ marginLeft: `${h.level - 2}rem` }}>
                <button
                  className={`text-left transition-colors hover:text-blue-600 ${
                    active === h.id
                      ? "text-blue-600 font-semibold"
                      : "text-gray-600"
                  }`}
                  onClick={() => {
                    const el = document.getElementById(h.anchor);
                    const container = scrollRef?.current;
                    if (!el || !container) return;

                    const top = el.offsetTop - NAV_OFFSET;
                    setActive(h.id);

                    const isMobile = window.innerWidth < 768;

                    if (isMobile) {
                      onClose();
                      // Timeout prevents scroll/close animation conflict
                      setTimeout(() => {
                        container.scrollTo({ top, behavior: "smooth" });
                      }, 100);
                    } else {
                      container.scrollTo({ top, behavior: "smooth" });
                    }
                  }}
                >
                  {h.text}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

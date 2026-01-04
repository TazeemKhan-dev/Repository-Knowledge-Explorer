"use client";

import { useContext, useEffect, useState } from "react";
import { ScrollContext } from "./RepoShell";
import { X } from "lucide-react";

type Heading = { id: string; anchor: string; text: string; level: number };
const NAV_OFFSET = 56;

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

  useEffect(() => {
    if (!open || !headings.length || !scrollRef?.current) return;
    const container = scrollRef.current;
    const onScroll = () => {
      const scrollTop = container.scrollTop;
      let current: string | null = null;
      for (const h of headings) {
        const el = document.getElementById(h.anchor);
        if (!el) continue;
        const offsetTop = el.offsetTop - NAV_OFFSET - 10;
        if (scrollTop >= offsetTop) current = h.id;
        else break;
      }
      if (current) setActive(current);
    };
    onScroll();
    container.addEventListener("scroll", onScroll);
    return () => container.removeEventListener("scroll", onScroll);
  }, [headings, open, scrollRef]);

  if (!open || !headings.length) return null;

  return (
    <aside className="h-full flex flex-col bg-white">
      <div className="h-12 flex items-center justify-between px-4 border-b md:border-none md:mt-4 shrink-0">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
          On this page
        </span>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-gray-100 text-gray-400 md:hidden"
        >
          <X size={18} />
        </button>
      </div>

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
                  if (!el || !scrollRef?.current) return;
                  const top = el.offsetTop - NAV_OFFSET;
                  setActive(h.id);
                  if (window.innerWidth < 768) {
                    onClose();
                    setTimeout(() => {
                      scrollRef.current?.scrollTo({ top, behavior: "smooth" });
                    }, 150);
                  } else {
                    scrollRef.current.scrollTo({ top, behavior: "smooth" });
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
  );
}

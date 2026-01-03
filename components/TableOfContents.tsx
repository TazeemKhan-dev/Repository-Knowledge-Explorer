"use client";

import { useContext, useEffect, useState } from "react";
import { ScrollContext } from "./RepoShell";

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

  /* ---------- ACTIVE HEADING (SCROLL-BASED, STABLE) ---------- */
  useEffect(() => {
    if (!open || !headings.length || !scrollRef?.current) return;

    const container = scrollRef.current;

    const onScroll = () => {
      const scrollTop = container.scrollTop;
      let current: string | null = null;

      for (const h of headings) {
        const el = document.getElementById(h.anchor);
        if (!el) continue;

        const offsetTop = el.offsetTop - NAV_OFFSET;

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
    <aside className="h-full sticky top-0 flex flex-col px-4 py-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500">
          On this page
        </span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
          ✕
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto pr-1">
        <ul className="space-y-2 text-sm">
          {headings.map((h) => (
            <li key={h.id} className={h.level === 3 ? "ml-4" : ""}>
              <button
                className={`text-left hover:underline ${
                  active === h.id
                    ? "text-blue-600 font-medium"
                    : "text-gray-700"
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
                    requestAnimationFrame(() => {
                      container.scrollTo({
                        top,
                        behavior: "smooth",
                      });
                    });
                  } else {
                    container.scrollTo({
                      top,
                      behavior: "smooth",
                    });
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

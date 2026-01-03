"use client";

import { createContext, useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import TableOfContents from "./TableOfContents";
import TopNavbar from "./TopNavbar";
import SidebarSearch from "./SidebarSearch";

/* ---------- Contexts ---------- */

export const TocContext = createContext<
  (h: { id: string; text: string; level: number }[]) => void
>(() => {});

export const ScrollContext = createContext<{
  scrollRef: React.RefObject<HTMLDivElement>;
} | null>(null);

/* ---------- Component ---------- */

export default function RepoShell({
  owner,
  repo,
  index,
  children,
}: {
  owner: string;
  repo: string;
  index: any;
  children: React.ReactNode;
}) {
  /* ---------- Layout state ---------- */
const [sidebarOpen, setSidebarOpen] = useState(true);
const [tocOpen, setTocOpen] = useState(true);
useEffect(() => {
  const savedSidebar = localStorage.getItem("layout.sidebar");
  const savedToc = localStorage.getItem("layout.toc");

  if (savedSidebar === "closed") setSidebarOpen(false);
  if (savedToc === "closed") setTocOpen(false);
}, []);

useEffect(() => {
  localStorage.setItem("layout.sidebar", sidebarOpen ? "open" : "closed");
}, [sidebarOpen]);

useEffect(() => {
  localStorage.setItem("layout.toc", tocOpen ? "open" : "closed");
}, [tocOpen]);

  const [searchOpen, setSearchOpen] = useState(false);
const sidebarActionsRef = useRef<{ toggleAll: () => void } | null>(null);

  /* ---------- TOC data ---------- */
  const [headings, setHeadings] = useState<any[]>([]);

  /* ---------- Scroll ---------- */
  const scrollRef = useRef<HTMLDivElement>(null);

  /* ---------- Navbar visibility ---------- */
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollTop = useRef(0);

  /* ---------- Zoom ---------- */
  const [fontScale, setFontScale] = useState(1);

  useEffect(() => {
    const saved = localStorage.getItem("markdown.scale");
    if (saved) setFontScale(Number(saved));
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--markdown-scale",
      String(fontScale)
    );
    localStorage.setItem("markdown.scale", String(fontScale));
  }, [fontScale]);

  /* ---------- Keyboard shortcuts ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t?.tagName === "INPUT" || t?.tagName === "TEXTAREA") return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      // Ctrl + Shift + A → Collapse / Expand all sidebar topics
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "a"
      ) {
        e.preventDefault();
        sidebarActionsRef.current?.toggleAll();
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        e.shiftKey ? setTocOpen((v) => !v) : setSidebarOpen((v) => !v);
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "=") {
        e.preventDefault();
        setFontScale((s) => Math.min(1.4, s + 0.1));
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "-") {
        e.preventDefault();
        setFontScale((s) => Math.max(0.8, s - 0.1));
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault();
        setFontScale(1);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- Navbar auto-hide (container-based) ---------- */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

const SCROLL_DELTA = 8; // px — threshold to avoid jitter

const onScroll = () => {
  const el = scrollRef.current;
  if (!el) return;

  const current = el.scrollTop;
  const last = lastScrollTop.current;

  const diff = Math.abs(current - last);

  // Ignore tiny scroll movements (fixes vibration)
  if (diff < SCROLL_DELTA) return;

  if (current > last) {
    // scrolling down
    setNavVisible(false);
  } else {
    // scrolling up
    setNavVisible(true);
  }

  lastScrollTop.current = current;
};
     
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
      <ScrollContext.Provider value={{ scrollRef }}>
        <TocContext.Provider value={setHeadings}>
          <div className="flex h-screen flex-col ">
            {/* Navbar */}
            <div
              className={`fixed top-0 inset-x-0 z-50 transition-transform duration-300 ${
                navVisible ? "translate-y-0" : "-translate-y-full"
              }`}
            >
              <TopNavbar
                onToggleSidebar={() => setSidebarOpen((v) => !v)}
                onToggleToc={() => setTocOpen((v) => !v)}
                onSearch={() => setSearchOpen(true)}
                onZoomIn={() => setFontScale((s) => Math.min(1.4, s + 0.1))}
                onZoomOut={() => setFontScale((s) => Math.max(0.8, s - 0.1))}
              />
            </div>

            {/* Body */}
            <div
              className={`flex flex-1 min-h-0 transition-[padding] duration-300 ${
                navVisible ? "pt-12" : "pt-0"
              }`}
            >
              {sidebarOpen && (
                <div className="shrink-0 w-[280px] border-r">
                  <Sidebar
                    ref={sidebarActionsRef}
                    owner={owner}
                    repo={repo}
                    index={index}
                    onClose={() => setSidebarOpen(false)}
                  />
                </div>
              )}

              {/* SINGLE SCROLL CONTAINER */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0">
                <div className="mx-auto max-w-6xl px-8 pt-8 pb-[25vh]">
                  {children}
                </div>
              </div>

              {tocOpen && (
                <div className="shrink-0 w-[260px] border-l">
                  <TableOfContents
                    headings={headings}
                    open={tocOpen}
                    onClose={() => setTocOpen(false)}
                  />
                </div>
              )}
            </div>
            {searchOpen && (
              <SidebarSearch
                index={index}
                owner={owner}
                repo={repo}
                onClose={() => setSearchOpen(false)}
              />
            )}
          </div>
        </TocContext.Provider>
      </ScrollContext.Provider>
  );
}

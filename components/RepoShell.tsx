"use client";

import { createContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import TableOfContents from "./TableOfContents";
import TopNavbar from "./TopNavbar";
import SidebarSearch from "./SidebarSearch";
import DrawOverlay from "./DrawOverlay";


export const TocContext = createContext<
  (h: { id: string; text: string; level: number }[]) => void
>(() => {});

export const ScrollContext = createContext<{
  scrollRef: React.RefObject<HTMLDivElement>;
} | null>(null);

export default function RepoShell({
  owner,
  repo,
  index,
  children,
  prev,
  next,
}: {
  owner: string;
  repo: string;
  index: any;
  children: React.ReactNode;
  prev?: { path: string } | null;
  next?: { path: string } | null;
}) {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tocOpen, setTocOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headings, setHeadings] = useState<any[]>([]);
  const [navVisible, setNavVisible] = useState(true);
  const [fontScale, setFontScale] = useState(1);

  const sidebarActionsRef = useRef<{ toggleAll: () => void } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastScrollTop = useRef(0);
const [drawMode, setDrawMode] = useState(false);
useEffect(() => {
  setDrawMode(false);
}, [prev?.path, next?.path]);

  /* ---- persisted layout ---- */
  useEffect(() => {
    const s = localStorage.getItem("layout.sidebar");
    const t = localStorage.getItem("layout.toc");
    if (s === "closed") setSidebarOpen(false);
    if (t === "closed") setTocOpen(false);
  }, []);

  useEffect(() => {
    localStorage.setItem("layout.sidebar", sidebarOpen ? "open" : "closed");
  }, [sidebarOpen]);

  useEffect(() => {
    localStorage.setItem("layout.toc", tocOpen ? "open" : "closed");
  }, [tocOpen]);

  /* ---- zoom ---- */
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

  /* ---- keyboard shortcuts ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;

      if (
        t?.tagName === "INPUT" ||
        t?.tagName === "TEXTAREA" ||
        t?.isContentEditable
      ) {
        return;
      }

      // Ctrl / Cmd + K → Search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      // Ctrl / Cmd + Shift + A → Collapse all sidebar topics
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "a"
      ) {
        e.preventDefault();
        sidebarActionsRef.current?.toggleAll();
        return;
      }

      // Ctrl / Cmd + B → Sidebar | Ctrl / Cmd + Shift + B → TOC
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        e.shiftKey ? setTocOpen((v) => !v) : setSidebarOpen((v) => !v);
        return;
      }

      // Ctrl / Cmd + = / - / 0 → Zoom
      if ((e.ctrlKey || e.metaKey) && e.key === "=") {
        e.preventDefault();
        setFontScale((s) => Math.min(1.4, s + 0.1));
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "-") {
        e.preventDefault();
        setFontScale((s) => Math.max(0.8, s - 0.1));
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault();
        setFontScale(1);
        return;
      }
      // D → toggle draw
      if (e.key.toLowerCase() === "d") {
        e.preventDefault();
        setDrawMode((v) => !v);
        return;
      }

      // Esc → exit draw
      if (e.key === "Escape" && drawMode) {
        e.preventDefault();
        setDrawMode(false);
        return;
      }

      // ⭐ Alt + ← / → → Prev / Next problem
      if (e.altKey && e.key === "ArrowLeft" && prev) {
        e.preventDefault();
        router.push(
          `/repo/${owner}/${repo}/file/${prev.path
            .split("/")
            .map(encodeURIComponent)
            .join("/")}`
        );
        return;
      }

      if (e.altKey && e.key === "ArrowRight" && next) {
        e.preventDefault();
        router.push(
          `/repo/${owner}/${repo}/file/${next.path
            .split("/")
            .map(encodeURIComponent)
            .join("/")}`
        );
        return;
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [owner, repo, prev, next]);

  /* ---- navbar auto-hide ---- */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const SCROLL_DELTA = 8;

    const onScroll = () => {
      const cur = el.scrollTop;
      const last = lastScrollTop.current;
      if (Math.abs(cur - last) < SCROLL_DELTA) return;
      setNavVisible(cur < last);
      lastScrollTop.current = cur;
    };

    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <ScrollContext.Provider value={{ scrollRef }}>
      <TocContext.Provider value={setHeadings}>
        <div className="flex h-screen flex-col">
          <div
            className={`fixed top-0 inset-x-0 z-50 transition-transform duration-300 ${
              navVisible ? "translate-y-0" : "-translate-y-full"
            }`}
          >
            <TopNavbar
              drawActive={drawMode}
              onToggleDraw={() => setDrawMode((v) => !v)}
              owner={owner}
              repo={repo}
              onToggleSidebar={() => setSidebarOpen((v) => !v)}
              onToggleToc={() => setTocOpen((v) => !v)}
              onSearch={() => setSearchOpen(true)}
              onZoomIn={() => setFontScale((s) => Math.min(1.4, s + 0.1))}
              onZoomOut={() => setFontScale((s) => Math.max(0.8, s - 0.1))}
              prev={prev}
              next={next}
            />
          </div>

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
          {drawMode && (
            <DrawOverlay active={drawMode} onExit={() => setDrawMode(false)} />
          )}
        </div>
      </TocContext.Provider>
    </ScrollContext.Provider>
  );
}

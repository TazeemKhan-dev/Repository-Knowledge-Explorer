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
}: any) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tocOpen, setTocOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headings, setHeadings] = useState<any[]>([]);
  const [navVisible, setNavVisible] = useState(true);
  const [fontScale, setFontScale] = useState(1);
  const [drawMode, setDrawMode] = useState(false);

  const sidebarActionsRef = useRef<{ toggleAll: () => void } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastScrollTop = useRef(0);

  useEffect(() => {
    setDrawMode(false);
  }, [prev?.path, next?.path]);

  /* Persist Preferences */
  useEffect(() => {
    const s = localStorage.getItem("layout.sidebar");
    const t = localStorage.getItem("layout.toc");
    if (s === "closed") setSidebarOpen(false);
    if (t === "closed") setTocOpen(false);
    const savedScale = localStorage.getItem("markdown.scale");
    if (savedScale) setFontScale(Number(savedScale));
  }, []);

  useEffect(() => {
    localStorage.setItem("layout.sidebar", sidebarOpen ? "open" : "closed");
  }, [sidebarOpen]);
  useEffect(() => {
    localStorage.setItem("layout.toc", tocOpen ? "open" : "closed");
  }, [tocOpen]);
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--markdown-scale",
      String(fontScale)
    );
    localStorage.setItem("markdown.scale", String(fontScale));
  }, [fontScale]);

  /* Keyboard Shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (
        t?.tagName === "INPUT" ||
        t?.tagName === "TEXTAREA" ||
        t?.isContentEditable
      )
        return;

      const key = e.key.toLowerCase();
      const isCmd = e.ctrlKey || e.metaKey;

      if (isCmd && key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (isCmd && e.shiftKey && key === "a") {
        e.preventDefault();
        sidebarActionsRef.current?.toggleAll();
      } else if (isCmd && key === "b") {
        e.preventDefault();
        e.shiftKey ? setTocOpen((v) => !v) : setSidebarOpen((v) => !v);
      } else if (isCmd && key === "=") {
        e.preventDefault();
        setFontScale((s) => Math.min(1.4, s + 0.1));
      } else if (isCmd && key === "-") {
        e.preventDefault();
        setFontScale((s) => Math.max(0.8, s - 0.1));
      } else if (isCmd && key === "0") {
        e.preventDefault();
        setFontScale(1);
      } else if (key === "d") {
        e.preventDefault();
        setDrawMode((v) => !v);
      } else if (e.key === "Escape" && drawMode) {
        e.preventDefault();
        setDrawMode(false);
      } else if (e.altKey && e.key === "ArrowLeft" && prev) {
        e.preventDefault();
        router.push(
          `/repo/${owner}/${repo}/file/${prev.path
            .split("/")
            .map(encodeURIComponent)
            .join("/")}`
        );
      } else if (e.altKey && e.key === "ArrowRight" && next) {
        e.preventDefault();
        router.push(
          `/repo/${owner}/${repo}/file/${next.path
            .split("/")
            .map(encodeURIComponent)
            .join("/")}`
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [owner, repo, prev, next, drawMode, router]);

  /* Navbar Auto-hide */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const cur = el.scrollTop;
      if (Math.abs(cur - lastScrollTop.current) < 10) return;
      setNavVisible(cur < lastScrollTop.current || cur < 50);
      lastScrollTop.current = cur;
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <ScrollContext.Provider value={{ scrollRef }}>
      <TocContext.Provider value={setHeadings}>
        <div className="flex h-screen flex-col overflow-hidden bg-[#fafafa]">
          {/* Top Navbar */}
          <div
            className={`fixed top-0 inset-x-0 z-[120] transition-all duration-300 ${
              navVisible ? "translate-y-0" : "-translate-y-full"
            }`}
          >
            <TopNavbar
              drawActive={drawMode}
              onToggleDraw={() => setDrawMode(!drawMode)}
              owner={owner}
              repo={repo}
              onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
              onToggleToc={() => setTocOpen(!tocOpen)}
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
            {/* Sidebar Container */}
            <aside
              className={`fixed inset-y-0 left-0 z-[110] bg-white border-r border-gray-200 transition-all duration-300 ease-in-out md:static md:translate-x-0 ${
                sidebarOpen
                  ? "w-[290px] translate-x-0 opacity-100 pointer-events-auto"
                  : "-translate-x-full opacity-0 pointer-events-none md:w-0 md:translate-x-0"
              }`}
            >
              <div className="w-[290px] h-full overflow-hidden">
                <Sidebar
                  ref={sidebarActionsRef}
                  owner={owner}
                  repo={repo}
                  index={index}
                  onClose={() => setSidebarOpen(false)}
                />
              </div>
            </aside>

            {/* Main Content */}
            <main
              ref={scrollRef}
              className="flex-1 overflow-y-auto min-w-0 bg-[#fafafa] relative scroll-smooth touch-pan-y"
            >
              <div className="mx-auto max-w-4xl min-h-full bg-white shadow-sm border-x border-gray-200/50 px-6 sm:px-12 pt-10 pb-[25vh]">
                {children}
              </div>
            </main>

            {/* TOC Container */}
            <aside
              className={`fixed inset-y-0 right-0 z-[110] bg-white border-l border-gray-200 transition-all duration-300 ease-in-out md:static md:translate-x-0 ${
                tocOpen
                  ? "w-[270px] translate-x-0 opacity-100 pointer-events-auto"
                  : "translate-x-full opacity-0 pointer-events-none md:w-0 md:translate-x-0"
              }`}
            >
              <div className="w-[270px] h-full overflow-hidden">
                <TableOfContents
                  headings={headings}
                  open={tocOpen}
                  onClose={() => setTocOpen(false)}
                />
              </div>
            </aside>
          </div>

          {/* Mobile Overlay */}
          <div
            className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[105] md:hidden transition-opacity duration-300 ${
              sidebarOpen || tocOpen
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none"
            }`}
            onClick={() => {
              setSidebarOpen(false);
              setTocOpen(false);
            }}
          />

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

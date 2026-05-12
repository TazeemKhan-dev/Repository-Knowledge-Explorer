"use client";

import { createContext, useEffect, useMemo, useRef, useState } from "react";

import Sidebar from "./Sidebar";
import TableOfContents from "./TableOfContents";
import TopNavbar from "./TopNavbar";
import SidebarSearch from "./SidebarSearch";
import DrawOverlay from "./DrawOverlay";
import RepoContent from "./RepoContent";
import { getFileType } from "@/lib/file";

const CONTENT_CONTAINER_CLASS = `
  mx-auto
  w-full
  max-w-7xl
  min-h-screen
  bg-[var(--content-bg)]
  border-x
  border-[var(--ui-border)]
  px-4
  sm:px-6
  lg:px-8
  pt-6
  pb-[25vh]
`;

function decodePath(p: string) {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
}

function flattenIndex(nodes: any[]): any[] {
  const files: any[] = [];

  function walk(list: any[]) {
    for (const node of list) {
      if (node.type === "file") {
        files.push(node);
      }

      if (node.type === "folder" && node.children) {
        walk(node.children);
      }
    }
  }

  if (Array.isArray(nodes)) {
    walk(nodes);
  }

  return files;
}

export const TocContext = createContext<
  (h: { id: string; text: string; level: number }[]) => void
>(() => {});

export const ScrollContext = createContext<{
  scrollRef: React.RefObject<HTMLDivElement | null>;
} | null>(null);

export const FileContext = createContext<{
  activePath: string | null;
  setActivePath: (p: string) => void;
} | null>(null);

export default function RepoShell({
  owner,
  repo,
  index,
  initialPath,
  apiBase = "/api/markdown",
}: any) {
  const [activePath, setActivePath] = useState<string | null>(
    initialPath ?? null,
  );

  const orderedFiles = useMemo(() => {
    return flattenIndex(index).map((f: any) => ({
      ...f,
      normalizedPath: decodeURIComponent(f.path),
    }));
  }, [index]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [navIndex, setNavIndex] = useState<number>(-1);

  const [searchOpen, setSearchOpen] = useState(false);
  const [headings, setHeadings] = useState<any[]>([]);
  const [navVisible, setNavVisible] = useState(true);
  const [fontScale, setFontScale] = useState(1);
  const [drawMode, setDrawMode] = useState(false);
  const [windowWidth, setWindowWidth] = useState(1200);

  const scrollDirection = useRef<"up" | "down" | null>(null);

  const sidebarActionsRef = useRef<{ toggleAll: () => void } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const leftScrollRef = useRef<HTMLDivElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);

  const activeScrollRef = useRef<HTMLDivElement | null>(null);

  const lastScrollTop = useRef(0);

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof document !== "undefined") {
      const t = document.documentElement.dataset.theme;
      if (t === "dark" || t === "light") return t;
    }

    return "light";
  });

  const isValidActivePath =
    activePath &&
    orderedFiles.some(
      (f) => f.normalizedPath === decodeURIComponent(activePath),
    );

  const prevRepo = useRef(repo);

  const [splitMode, setSplitMode] = useState<
    "none" | "vertical" | "horizontal"
  >("none");

  const [splitRatio, setSplitRatio] = useState(0.5);
  const isDragging = useRef(false);
const currentFileType = activePath ? getFileType(activePath) : null;
  const startDrag = () => {
    isDragging.current = true;

    document.body.style.cursor =
      splitMode === "horizontal" ? "row-resize" : "col-resize";
  };

  const stopDrag = () => {
    isDragging.current = false;
    document.body.style.cursor = "";
  };

  useEffect(() => {
    const hash = window.location.hash.slice(1);

    if (hash) {
      setActivePath(decodePath(hash));
    }
  }, []);

  useEffect(() => {
    const onResize = () => {
      setWindowWidth(window.innerWidth);
    };

    onResize();

    window.addEventListener("resize", onResize);

    return () => window.removeEventListener("resize", onResize);
  }, []);


  useEffect(() => {
    if (prevRepo.current === repo) return;

    prevRepo.current = repo;

    setActivePath(null);
    setNavIndex(-1);

    history.replaceState(null, "", window.location.pathname);
  }, [repo]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!isDragging.current) return;

      if (splitMode === "vertical") {
        setSplitRatio(
          Math.min(0.75, Math.max(0.25, e.clientX / window.innerWidth)),
        );
      } else if (splitMode === "horizontal") {
        setSplitRatio(
          Math.min(0.75, Math.max(0.25, e.clientY / window.innerHeight)),
        );
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", stopDrag);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", stopDrag);
    };
  }, [splitMode]);

  useEffect(() => {
    if (!activePath) return;

    const hash = encodeURIComponent(activePath);

    if (window.location.hash.slice(1) !== hash) {
      const base = window.location.pathname;

      window.history.pushState(null, "", `${base}#${hash}`);
    }
  }, [activePath]);

  useEffect(() => {
    if (!activePath) return;

    scrollRef.current?.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [activePath]);

  useEffect(() => {
    if (!orderedFiles.length) return;
    if (!activePath) return;

    const decoded = decodePath(activePath);

    const exists = orderedFiles.some((f) => f.normalizedPath === decoded);

    if (!exists) {
      history.replaceState(null, "", window.location.pathname);
      setActivePath(null);
    }
  }, [orderedFiles, activePath]);

  useEffect(() => {
    const onPopState = () => {
      const hash = window.location.hash.slice(1);

      if (!hash) {
        setActivePath(null);
      } else {
        setActivePath(decodePath(hash));
      }
    };

    window.addEventListener("popstate", onPopState);

    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem("ui.theme");

    const initialTheme =
      savedTheme === "dark" || savedTheme === "light" ? savedTheme : "light";

    setTheme(initialTheme);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ui.theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    if (!activePath) {
      setNavIndex(-1);
      return;
    }

    const decoded = decodeURIComponent(activePath);

    const idx = orderedFiles.findIndex(
      (f: any) => f.normalizedPath === decoded,
    );

    if (idx !== -1) {
      setNavIndex(idx);
    }
  }, [activePath, orderedFiles]);

  const prevFile = navIndex > 0 ? orderedFiles[navIndex - 1] : null;

  const nextFile =
    navIndex >= 0 && navIndex < orderedFiles.length - 1
      ? orderedFiles[navIndex + 1]
      : null;

  useEffect(() => {
    if (splitMode === "none") {
      activeScrollRef.current = scrollRef.current;
    } else {
      activeScrollRef.current = leftScrollRef.current;
    }
  }, [splitMode]);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;

    const s = localStorage.getItem("layout.sidebar");
    const t = localStorage.getItem("layout.toc");

    if (!isMobile) {
      if (s !== "closed") setSidebarOpen(true);
      if (t !== "closed") setTocOpen(true);
    }

    const savedScale = localStorage.getItem("markdown.scale");

    if (savedScale) {
      setFontScale(Number(savedScale));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("layout.sidebar", sidebarOpen ? "open" : "closed");
  }, [sidebarOpen]);

  useEffect(() => {
    localStorage.setItem("layout.toc", tocOpen ? "open" : "closed");
  }, [tocOpen]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--markdown-font-scale",
      String(fontScale),
    );

    localStorage.setItem("markdown.scale", String(fontScale));
  }, [fontScale]);

  useEffect(() => {
    const savedSplit = localStorage.getItem("layout.splitMode");
    const savedRatio = localStorage.getItem("layout.splitRatio");

    if (savedSplit === "vertical" || savedSplit === "horizontal") {
      setSplitMode(savedSplit);
    }

    if (savedRatio) {
      setSplitRatio(Number(savedRatio));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("layout.splitMode", splitMode);
    localStorage.setItem("layout.splitRatio", String(splitRatio));
  }, [splitMode, splitRatio]);

  useEffect(() => {
    if (!activeScrollRef.current) {
      activeScrollRef.current = scrollRef.current;
    }
  }, []);

  useEffect(() => {
    let buffer = "";

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;

      if (
        t?.tagName === "INPUT" ||
        t?.tagName === "TEXTAREA" ||
        t?.isContentEditable
      ) {
        return;
      }

      const key = e.key.toLowerCase();

      const isCmd = e.ctrlKey || e.metaKey;
      const isAlt = e.altKey;

      if (isAlt && key === "=") {
        e.preventDefault();
        setFontScale((s) => Math.min(1.4, s + 0.1));
        return;
      }

      if (isAlt && key === "-") {
        e.preventDefault();
        setFontScale((s) => Math.max(0.8, s - 0.1));
        return;
      }

      if (isAlt && key === "0") {
        e.preventDefault();
        setFontScale(1);
        return;
      }

      if (isAlt && key === "n") {
        e.preventDefault();
        setNavVisible((v) => !v);
        return;
      }

      const scroller =
        splitMode === "none"
          ? scrollRef.current
          : (activeScrollRef.current ?? scrollRef.current);

      if (!scroller) return;

      function jumpTo(keyword: string) {
        const target = Array.from(
          scroller.querySelectorAll("[data-heading]"),
        ).find((h) => h.textContent?.toLowerCase().includes(keyword));

        target?.scrollIntoView({
          behavior: "smooth",
        });
      }

      if (key === "p") {
        jumpTo("problem");
        return;
      }

      if (key === "e" && !isCmd && !isAlt) {
        jumpTo("example");
        return;
      }

      if (/^[a-z0-9]$/i.test(key)) {
        buffer += key;
        buffer = buffer.slice(-2);
      } else {
        buffer = "";
      }

      const match = buffer.match(/^a([1-5])$/);

      if (match) {
        const idx = Number(match[1]) - 1;

        const approaches = Array.from(
          scroller.querySelectorAll("[data-heading]"),
        ).filter((h) => h.textContent?.toLowerCase().startsWith("approach"));

        const target = approaches[idx];

        target?.scrollIntoView({
          behavior: "smooth",
        });

        buffer = "";

        return;
      }

      if (isAlt && key === "arrowup") {
        scroller.scrollTo({
          top: 0,
          behavior: "smooth",
        });

        return;
      }

      if (key === "arrowdown" && !isCmd && !isAlt) {
        scroller.scrollBy({
          top: 40,
          behavior: "smooth",
        });

        return;
      }

      if (key === "arrowup" && !isCmd && !isAlt) {
        scroller.scrollBy({
          top: -40,
          behavior: "smooth",
        });

        return;
      }

      if (isCmd && e.shiftKey && key === "a") {
        e.preventDefault();
        sidebarActionsRef.current?.toggleAll();
        return;
      }

      if (windowWidth >= 768 && isCmd && e.code === "Backslash") {
        e.preventDefault();

        if (e.shiftKey) {
          setSplitMode("horizontal");
        } else {
          setSplitMode((m) => (m === "none" ? "vertical" : "none"));
        }

        return;
      }

      if (
        windowWidth >= 768 &&
        key === "t" &&
        !isCmd &&
        !isAlt &&
        !searchOpen
      ) {
        e.preventDefault();
        toggleTheme();
        return;
      }

      if (isAlt && key === "arrowright" && nextFile) {
        e.preventDefault();
        setNavIndex((i) => i + 1);
        setActivePath(nextFile.path);
      }

      if (isAlt && key === "arrowleft" && prevFile) {
        e.preventDefault();
        setNavIndex((i) => i - 1);
        setActivePath(prevFile.path);
      }

      if (e.key === "[" && !isCmd) {
        setSidebarOpen((v) => !v);
      } else if (e.key === "]" && !isCmd) {
        setTocOpen((v) => !v);
      } else if (isCmd && key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (key === "d" && !isCmd) {
        setDrawMode((v) => !v);
      } else if (e.key === "Escape") {
        setDrawMode(false);
        setSearchOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [splitMode, windowWidth, searchOpen, nextFile, prevFile]);

  useEffect(() => {
    if (drawMode) {
      (document.activeElement as HTMLElement | null)?.blur();
    }
  }, [drawMode]);

  useEffect(() => {
    const el = scrollRef.current;

    if (!el) return;

    const onScroll = () => {
      const cur = el.scrollTop;

      const maxScroll = el.scrollHeight - el.clientHeight;

      if (sidebarOpen || tocOpen) {
        setNavVisible(true);
        return;
      }

      if (cur <= 0 || cur >= maxScroll - 10) {
        setNavVisible(true);
        return;
      }

      const delta = cur - lastScrollTop.current;

      if (Math.abs(delta) < 20) return;

      const dir = delta > 0 ? "down" : "up";

      if (scrollDirection.current !== dir) {
        scrollDirection.current = dir;
        setNavVisible(dir === "up");
      }

      lastScrollTop.current = cur;
    };

    el.addEventListener("scroll", onScroll);

    return () => el.removeEventListener("scroll", onScroll);
  }, [sidebarOpen, tocOpen]);

  useEffect(() => {
    if (!activePath) return;

    if (window.innerWidth < 768) {
      setSidebarOpen(false);
      setTocOpen(false);
    }
  }, [activePath]);

  return (
    <ScrollContext.Provider value={{ scrollRef }}>
      <TocContext.Provider value={setHeadings}>
        <div
          className="flex h-[100dvh] flex-col overflow-hidden"
          style={{
            backgroundColor: "var(--ui-bg-soft)",
          }}
        >
          <div
            className={`fixed top-0 inset-x-0 z-[120] transition-all duration-300 ${
              navVisible || sidebarOpen || tocOpen
                ? "translate-y-0"
                : "-translate-y-full"
            }`}
          >
            <TopNavbar
              fileType={currentFileType}
              drawActive={drawMode}
              onToggleDraw={() => setDrawMode(!drawMode)}
              onNavigate={(path: string) => setActivePath(path)}
              prev={prevFile}
              next={nextFile}
              onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
              onToggleToc={() => setTocOpen(!tocOpen)}
              onSearch={() => setSearchOpen(true)}
              onZoomIn={() => setFontScale((s) => Math.min(2, s + 0.1))}
              onZoomOut={() => setFontScale((s) => Math.max(0.5, s - 0.1))}
              onToggleTheme={toggleTheme}
              theme={theme}
              splitMode={splitMode}
              onToggleSplit={() => {
                setSplitMode((m) => (m === "none" ? "vertical" : "none"));
              }}
            />
          </div>

          <FileContext.Provider value={{ activePath, setActivePath }}>
            <div
              className={`flex flex-1 min-h-0 ${
                navVisible || sidebarOpen || tocOpen ? "pt-12" : "pt-0"
              }`}
            >
              <aside
                className={`fixed inset-y-0 left-0 z-[110] bg-[var(--content-bg)] border-r border-gray-200 transition-all duration-300 md:static ${
                  sidebarOpen
                    ? "w-[290px] translate-x-0"
                    : "-translate-x-full md:w-0 opacity-0 pointer-events-none"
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

              <main
                ref={scrollRef}
                tabIndex={0}
                onMouseEnter={() => {
                  activeScrollRef.current = scrollRef.current;
                }}
                onClick={() => {
                  activeScrollRef.current = scrollRef.current;
                }}
                className="flex-1 overflow-y-auto min-w-0 relative scroll-smooth touch-auto no-focus-ring"
                style={{
                  backgroundColor: "var(--ui-bg-soft)",
                }}
              >
                {splitMode === "none" || windowWidth < 768 ? (
                  <div className="block w-full">
                    <div className={CONTENT_CONTAINER_CLASS}>
                      {isValidActivePath ? (
                        <RepoContent
                          owner={owner}
                          repo={repo}
                          branch="main"
                          prevFile={prevFile}
                          nextFile={nextFile}
                          onNavigate={(path) => setActivePath(path)}
                          apiBase={apiBase}
                          containerRef={scrollRef}
                          activeScrollRef={activeScrollRef}
                          scrollId="single"
                        />
                      ) : (
                        <div className="mt-24 flex justify-center px-4">
                          <div className="max-w-md w-full text-center space-y-5 opacity-70">
                            <h2 className="text-lg font-semibold tracking-tight">
                              Repository Knowledge Explorer
                            </h2>

                            <p className="text-sm text-[var(--ui-text-muted)] leading-relaxed">
                              Select a file from the sidebar to begin exploring
                              repository content.
                            </p>

                            <p className="text-[11px] opacity-65">
                              Markdown, text, and PDF files supported.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`flex h-full gap-2 px-2 ${
                      splitMode === "horizontal" ? "flex-col" : "flex-row"
                    }`}
                  >
                    <div
                      ref={leftScrollRef}
                      tabIndex={0}
                      onMouseEnter={() => {
                        activeScrollRef.current = leftScrollRef.current;
                      }}
                      onClick={() => {
                        activeScrollRef.current = leftScrollRef.current;
                      }}
                      style={{
                        flexBasis: `${splitRatio * 100}%`,
                      }}
                      className="min-w-0 overflow-y-auto bg-[var(--content-bg)] border border-[var(--ui-border)] rounded-lg p-6 no-focus-ring"
                    >
                      <RepoContent
                        owner={owner}
                        repo={repo}
                        branch="main"
                        prevFile={prevFile}
                        nextFile={nextFile}
                        onNavigate={(path) => setActivePath(path)}
                        apiBase={apiBase}
                        containerRef={leftScrollRef}
                        activeScrollRef={activeScrollRef}
                        hideTopButton
                        scrollId="left"
                      />
                    </div>

                    <div
                      onMouseDown={startDrag}
                      className={`bg-[var(--ui-border)] ${
                        splitMode === "horizontal"
                          ? "h-1 cursor-row-resize"
                          : "w-1 cursor-col-resize"
                      }`}
                      style={{ flexShrink: 0 }}
                    />

                    <div
                      ref={rightScrollRef}
                      tabIndex={0}
                      onMouseEnter={() => {
                        activeScrollRef.current = rightScrollRef.current;
                      }}
                      onClick={() => {
                        activeScrollRef.current = rightScrollRef.current;
                      }}
                      style={{
                        flexBasis: `${(1 - splitRatio) * 100}%`,
                      }}
                      className="min-w-0 overflow-y-auto bg-[var(--content-bg)] border border-[var(--ui-border)] rounded-lg p-6 no-focus-ring"
                    >
                      <RepoContent
                        owner={owner}
                        repo={repo}
                        branch="main"
                        prevFile={prevFile}
                        nextFile={nextFile}
                        onNavigate={(path) => setActivePath(path)}
                        apiBase={apiBase}
                        containerRef={rightScrollRef}
                        activeScrollRef={activeScrollRef}
                        hideTopButton
                        scrollId="right"
                      />
                    </div>
                  </div>
                )}
              </main>

              <aside
                className={`fixed inset-y-0 right-0 z-[110] bg-[var(--content-bg)] border-l border-gray-200 transition-all duration-300 md:static ${
                  tocOpen
                    ? "w-[270px] translate-x-0"
                    : "translate-x-full md:w-0 opacity-0 pointer-events-none"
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
          </FileContext.Provider>

          <div
            className={`fixed inset-0 bg-black/20 z-[105] md:hidden transition-opacity ${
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
              onClose={() => setSearchOpen(false)}
              onNavigate={(path: string) => setActivePath(path)}
            />
          )}

          {drawMode && (
            <DrawOverlay
              active={drawMode}
              onExit={() => setDrawMode(false)}
              theme={theme}
              splitMode={splitMode}
            />
          )}
        </div>
      </TocContext.Provider>
    </ScrollContext.Provider>
  );
}

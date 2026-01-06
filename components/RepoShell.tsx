"use client";

import { createContext, useEffect, useRef, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import TableOfContents from "./TableOfContents";
import TopNavbar from "./TopNavbar";
import SidebarSearch from "./SidebarSearch";
import DrawOverlay from "./DrawOverlay";
import { X, Keyboard } from "lucide-react";

export const TocContext = createContext<
  (h: { id: string; text: string; level: number }[]) => void
>(() => {});
export const ScrollContext = createContext<{
  scrollRef: React.RefObject<HTMLDivElement | null>;
} | null>(null);

const TOUR_STEPS = [
  {
    title: "Welcome to my Repo! 👋",
    content:
      "I'm Tazeem. These are my personal DSA notes, curated to make learning algorithms easier for everyone.",
  },
  {
    title: "The Note Explorer",
    content:
      "Browse through the collection here. Your folder states are saved automatically even if you refresh.",
  },
  {
    title: "Global Search",
    content:
      "Looking for something specific? The search bar helps you find any problem or algorithm instantly.",
  },
  {
    title: "Table of Contents",
    content:
      "For longer notes, use the right sidebar to jump between different sections of the explanation.",
  },
  {
    title: "Reading Comfort",
    content:
      "Adjust the font size using the zoom buttons in the navbar to make reading easier on your eyes.",
  },
  {
    title: "Sketch & Solve",
    content:
      "Use the pencil tool to draw over the notes. It's perfect for dry-running logic or visualizing structures.",
  },
  {
    id: "pro-nav",
    title: "Pro Navigation",
    content:
      "Power user? Press '?' on your keyboard to see all shortcuts for lightning-fast navigation.",
  },
];

export default function RepoShell({
  owner,
  repo,
  index,
  children,
  prev,
  next,
}: any) {
  const router = useRouter();

  // ALWAYS start closed to fix the "too many things open" issue on mobile
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [headings, setHeadings] = useState<any[]>([]);
  const [navVisible, setNavVisible] = useState(true);
  const [fontScale, setFontScale] = useState(1);
  const [drawMode, setDrawMode] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [windowWidth, setWindowWidth] = useState(1200);

  const sidebarActionsRef = useRef<{ toggleAll: () => void } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastScrollTop = useRef(0);
const [theme, setTheme] = useState<"light" | "dark">(() => {
  if (typeof document !== "undefined") {
    const t = document.documentElement.dataset.theme;
    if (t === "dark" || t === "light") return t;
  }
  return "light";
});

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
    if (typeof window !== "undefined") {
      setWindowWidth(window.innerWidth);
      const handleResize = () => setWindowWidth(window.innerWidth);
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);
const [mounted, setMounted] = useState(false);
useEffect(() => {
  setMounted(true);
}, []);

  const filteredTourSteps = useMemo(() => {
    return windowWidth < 768
      ? TOUR_STEPS.filter((step) => step.id !== "pro-nav")
      : TOUR_STEPS;
  }, [windowWidth]);

  useEffect(() => {
    const hasSeen = localStorage.getItem("dsa_tour_seen");
    if (!hasSeen) {
      const timer = setTimeout(() => setShowTour(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  /* Persistence Logic */
  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const s = localStorage.getItem("layout.sidebar");
    const t = localStorage.getItem("layout.toc");

    if (!isMobile) {
      if (s !== "closed") setSidebarOpen(true);
      if (t !== "closed") setTocOpen(true);
    }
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

      if (e.key === "?" && !isCmd) {
        if (windowWidth >= 768) {
          e.preventDefault();
          setShowKeys((v) => !v);
        }
        return;
      }
      if (key === "arrowdown" && !isCmd) {
        scrollRef.current?.scrollBy({ top: 40, behavior: "smooth" });
      } else if (key === "arrowup" && !isCmd) {
        scrollRef.current?.scrollBy({ top: -40, behavior: "smooth" });
      }

      if (e.key === "[" && !isCmd) setSidebarOpen((v) => !v);
      else if (e.key === "]" && !isCmd) setTocOpen((v) => !v);
      else if (isCmd && key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (key === "d" && !isCmd) setDrawMode((v) => !v);
      else if (e.key === "Escape") {
        setDrawMode(false);
        setShowKeys(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawMode, showKeys, searchOpen, windowWidth]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const cur = el.scrollTop;
      if (Math.abs(cur - lastScrollTop.current) < 10) return;
      setNavVisible(cur < 50 || cur < lastScrollTop.current);
      lastScrollTop.current = cur;
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const ShortcutRow = ({ label, keys }: { label: string; keys: string[] }) => (
    <div className="flex justify-between items-center py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-gray-600 text-sm font-medium">{label}</span>
      <div className="flex gap-1.5">
        {keys.map((k) => (
          <kbd
            key={k}
            className="px-2 py-1 bg-[var(--content-bg)] border border-gray-300 rounded shadow-[0_2px_0_0_rgba(0,0,0,0.1)] text-[11px] font-sans font-bold text-gray-800 min-w-[22px] text-center"
          >
            {k}
          </kbd>
        ))}
      </div>
    </div>
  );

  return (
    <ScrollContext.Provider value={{ scrollRef }}>
      <TocContext.Provider value={setHeadings}>
        <div
          className="flex h-[100dvh] flex-col overflow-hidden"
          style={{ backgroundColor: "var(--ui-bg-soft)" }}
        >
          {/* Nav */}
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
              onStartTour={() => {
                setShowTour(true);
                setCurrentStep(0);
              }}
              prev={prev}
              next={next}
              onToggleTheme={toggleTheme}
              theme={mounted ? theme : null}
            />
          </div>

          <div
            className={`flex flex-1 min-h-0 transition-[padding] duration-300 ${
              navVisible ? "pt-12" : "pt-0"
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
              className="flex-1 overflow-y-auto min-w-0 relative scroll-smooth touch-pan-y"
              style={{ backgroundColor: "var(--ui-bg-soft)" }}
            >
              <div className="block w-full">
                <div
                  className="mx-auto max-w-7xl min-h-screen bg-[var(--content-bg)] shadow-sm border-x border-x border-[var(--ui-border)]
 px-6 sm:px-12 pt-10 pb-[25vh]"
                >
                  {children}
                </div>
              </div>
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

          {/* Overlays */}
          {showKeys && (
            <div
              className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
              onClick={() => setShowKeys(false)}
            >
              <div
                className="bg-[var(--content-bg)] rounded-2xl shadow-2xl max-w-md w-full p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-3 mb-6 border-b pb-4">
                  <Keyboard size={20} className="text-blue-600" />
                  <h3 className="text-lg font-bold">Keyboard Shortcuts</h3>
                </div>
                <div className="space-y-0.5">
                  <ShortcutRow label="Sidebar" keys={["["]} />
                  <ShortcutRow label="ToC" keys={["]"]} />
                  <ShortcutRow label="Search" keys={["Ctrl", "K"]} />
                </div>
              </div>
            </div>
          )}

          {/* Mobile Backdrop */}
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

          {/* TOUR MODAL - FULL CODE RESTORED */}
          {showTour && (
            <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <div className="bg-[var(--content-bg)] rounded-2xl shadow-2xl max-w-sm w-full p-6 relative">
                <button
                  onClick={() => setShowTour(false)}
                  className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full text-gray-400"
                >
                  <X size={18} />
                </button>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {filteredTourSteps[currentStep]?.title}
                </h3>
                <p className="text-gray-600 text-[15px] mb-8 leading-relaxed">
                  {filteredTourSteps[currentStep]?.content}
                </p>
                <div className="flex justify-between items-center">
                  <div className="flex gap-1.5">
                    {filteredTourSteps.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 w-1.5 rounded-full ${
                          i === currentStep ? "bg-blue-600 w-4" : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={currentStep === 0}
                      onClick={() => setCurrentStep((s) => s - 1)}
                      className="px-3 py-1.5 text-sm font-bold text-gray-500 disabled:opacity-0"
                    >
                      Back
                    </button>
                    <button
                      onClick={() =>
                        currentStep === filteredTourSteps.length - 1
                          ? (setShowTour(false),
                            localStorage.setItem("dsa_tour_seen", "true"))
                          : setCurrentStep((s) => s + 1)
                      }
                      className="bg-blue-600 text-white px-5 py-2 rounded-xl font-bold text-sm"
                    >
                      {currentStep === filteredTourSteps.length - 1
                        ? "Finish"
                        : "Next"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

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

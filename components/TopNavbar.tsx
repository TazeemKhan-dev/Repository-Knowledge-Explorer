"use client";

import {
  Menu,
  List,
  Search,
  ArrowLeft,
  ArrowRight,
  Pencil,
  Plus,
  Minus,
  Info,
  Sun,
  Moon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function TopNavbar({
  owner,
  repo,
  drawActive,
  onToggleDraw,
  onZoomIn,
  onZoomOut,
  onToggleSidebar,
  onToggleToc,
  onSearch,
  onStartTour,
  prev,
  next,
  onToggleTheme,
  theme,
}: any) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isDark = theme === "dark";

  const goFile = (path: string) => {
    startTransition(() => {
      router.push(
        `/repo/${owner}/${repo}/file/${path
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`
      );
    });
  };

  const hoverBg = "var(--ui-hover)";

  return (
    <header
      className="h-12 border-b backdrop-blur-md flex items-center px-2 sm:px-3 shadow-sm select-none sticky top-0 z-50"
      style={{
        // We add 0.8 (80%) opacity to the background color
        backgroundColor: isDark
          ? "rgba(15, 23, 42, 0.8)"
          : "rgba(255, 255, 255, 0.8)",
        borderColor: "var(--ui-border)",
        color: "var(--ui-text)",
      }}
    >
      {/* LEFT */}
      <div className="flex items-center gap-1">
        {/* Sidebar toggle */}
        <button
          data-tour="sidebar"
          onClick={onToggleSidebar}
          title="Toggle Sidebar (Ctrl + B)"
          className="p-2 rounded-lg"
          style={{ color: isDark ? "#94a3b8" : "#1f2937" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = hoverBg;
            e.currentTarget.style.color = isDark ? "#e2e8f0" : "#020617";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.color = isDark ? "#94a3b8" : "#1f2937";
          }}
        >
          <Menu size={20} />
        </button>

        {/* Theme toggle */}
        {theme && (
          <button
            onClick={onToggleTheme}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="p-2 rounded-lg"
            style={{
              color: isDark ? "#fbbf24" : "#6d28d9",
              backgroundColor: isDark ? "transparent" : "rgba(109,40,217,0.06)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = hoverBg;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = isDark
                ? "transparent"
                : "rgba(109,40,217,0.06)";
            }}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}

        <div className="hidden xs:flex px-2.5 py-1 rounded-full bg-blue-600/90 text-white text-[10px] font-black tracking-widest ml-1 shadow-sm border border-blue-400/30">
          TAZEEM
        </div>
      </div>

      <div className="flex-1" />

      {/* RIGHT */}
      <div
        className={`flex items-center gap-1 sm:gap-2 ${
          isPending ? "opacity-70" : "opacity-100"
        }`}
      >
        {/* Prev / Next */}
        <div
          className="flex items-center rounded-lg p-0.5 border"
          style={{
            backgroundColor: "var(--ui-bg-soft)",
            borderColor: "var(--ui-border)",
          }}
        >
          <button
            onClick={() => prev && goFile(prev.path)}
            disabled={!prev || isPending}
            title="Previous Note (Alt + Left)"
            className="p-1.5 rounded-md disabled:opacity-30"
            style={{ color: isDark ? "#cbd5e1" : "#1f2937" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = hoverBg)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <ArrowLeft size={16} />
          </button>

          <button
            onClick={() => next && goFile(next.path)}
            disabled={!next || isPending}
            title="Next Note (Alt + Right)"
            className="p-1.5 rounded-md disabled:opacity-30"
            style={{ color: isDark ? "#cbd5e1" : "#1f2937" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = hoverBg)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Zoom */}
        <div
          className="hidden md:flex items-center gap-1 pr-2 mr-1 border-r"
          style={{ borderColor: "var(--ui-border)" }}
        >
          <button
            onClick={onZoomOut}
            title="Zoom Out (Alt + -)"
            className="p-1.5"
            style={{ color: isDark ? "#34d399" : "#047857" }}
          >
            <Minus size={14} />
          </button>
          <button
            onClick={onZoomIn}
            title="Zoom In (Alt + =)"
            className="p-1.5"
            style={{ color: isDark ? "#34d399" : "#047857" }}
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5">
          <button
            data-tour="search"
            onClick={onSearch}
            title="Search (Ctrl + K)"
            className="p-2 rounded-lg"
            style={{ color: isDark ? "#818cf8" : "#3730a3" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = hoverBg)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <Search size={18} />
          </button>
          <button
            data-tour="draw"
            onClick={onToggleDraw}
            className={`p-2 rounded-md transition-all flex items-center gap-2 ${
              drawActive
                ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)] scale-105"
                : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            {drawActive ? "✍️ Drawing" : "✏️ Draw"}
          </button>

          <button
            onClick={onStartTour}
            title="Repo Info"
            className="p-2 rounded-lg"
            style={{ color: isDark ? "#38bdf8" : "#0369a1" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = hoverBg)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <Info size={18} />
          </button>
        </div>

        {/* TOC toggle */}
        <button
          data-tour="toc"
          onClick={onToggleToc}
          title="Toggle TOC (Ctrl + Shift + B)"
          className="p-2 rounded-lg"
          style={{ color: isDark ? "#94a3b8" : "#1f2937" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = hoverBg;
            e.currentTarget.style.color = isDark ? "#e2e8f0" : "#020617";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.color = isDark ? "#94a3b8" : "#1f2937";
          }}
        >
          <List size={20} />
        </button>
      </div>
    </header>
  );
}

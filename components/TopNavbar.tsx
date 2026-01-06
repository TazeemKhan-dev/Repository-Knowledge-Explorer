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

  return (
    <header
      className="h-12 border-b backdrop-blur-md flex items-center px-2 sm:px-3 shadow-sm select-none"
      style={{
        backgroundColor: "var(--ui-bg)",
        borderColor: "var(--ui-border)",
        color: "var(--ui-text)",
      }}
    >
      <div className="flex items-center gap-1">
        <button
          onClick={onToggleSidebar}
          title="Toggle Sidebar (Ctrl + B)"
          className="p-2 rounded-lg hover:bg-[var(--ui-hover)] text-gray-600 active:scale-95 transition-transform"
        >
          <Menu size={20} />
        </button>
        {theme && (
          <button
            onClick={onToggleTheme}
            title={
              theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
            className="p-2 rounded-lg hover:bg-[var(--ui-hover)] text-gray-600 active:scale-95 transition-transform"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}

        <div className="hidden xs:flex px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-black tracking-widest ml-1 shadow-sm">
          TAZEEM
        </div>
      </div>

      <div className="flex-1" />

      <div
        className={`flex items-center gap-1 sm:gap-2 ${
          isPending ? "opacity-70" : "opacity-100"
        }`}
      >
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
            className="p-1.5 rounded-md disabled:opacity-30 active:scale-90"
            style={{
              color: "var(--ui-text)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "var(--ui-hover)")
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
            className="p-1.5 rounded-md disabled:opacity-30 active:scale-90"
            style={{
              color: "var(--ui-text)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "var(--ui-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <ArrowRight size={16} />
          </button>
        </div>

        <div
          className="hidden md:flex items-center gap-1 pr-2 mr-1 border-r"
          style={{ borderColor: "var(--ui-border)" }}
        >
          <button
            onClick={onZoomOut}
            title="Zoom Out (Ctrl + -)"
            className="p-1.5"
            style={{ color: "var(--ui-text-muted)" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--ui-text)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--ui-text-muted)")
            }
          >
            <Minus size={14} />
          </button>
          <button
            onClick={onZoomIn}
            title="Zoom In (Ctrl + =)"
            className="p-1.5"
            style={{ color: "var(--ui-text-muted)" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--ui-text)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--ui-text-muted)")
            }
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            onClick={onSearch}
            title="Search (Ctrl + K)"
            className="p-2 hover:bg-[var(--ui-hover)] text-gray-600"
          >
            <Search size={18} />
          </button>
          <button
            onClick={onToggleDraw}
            title="Sketch Mode (D)"
            className={`p-2 rounded-lg transition-all active:scale-95 ${
              drawActive
                ? "bg-blue-600 text-white shadow-md"
                : "hover:bg-[var(--ui-hover)] text-gray-600"
            }`}
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={onStartTour}
            title="Tazeem's Repo Info"
            className="p-2 text-blue-600 rounded-lg transition-colors"
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "var(--ui-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <Info size={18} />
          </button>
        </div>

        <button
          onClick={onToggleToc}
          title="Toggle TOC (Ctrl + Shift + B)"
          className="p-2 rounded-lg hover:bg-[var(--ui-hover)] text-gray-600 active:scale-95"
        >
          <List size={20} />
        </button>
      </div>
    </header>
  );
}

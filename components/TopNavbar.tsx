"use client";

import {
  Menu,
  List,
  Search,
  ArrowLeft,
  ArrowRight,
  Plus,
  Minus,
  Sun,
  Moon,
  Columns,
} from "lucide-react";

interface NavItem {
  path: string;
}

type FileType = "markdown" | "text" | "pdf";

interface TopNavbarProps {
  drawActive: boolean;

  onToggleDraw: () => void;

  onZoomIn: () => void;

  onZoomOut: () => void;

  onToggleSidebar: () => void;

  onToggleToc: () => void;

  onSearch: () => void;

  prev?: NavItem;

  next?: NavItem;

  onNavigate: (path: string) => void;

  onToggleTheme: () => void;

  theme: "light" | "dark";

  splitMode: "none" | "vertical" | "horizontal";

  onToggleSplit: () => void;

  fileType: FileType | null;

  // PDF
  pdfCurrentPage?: number;

  pdfTotalPages?: number;

  pdfZoom?: number;

  onSavePdfPage?: () => void;

  onGoToPdfPage?: () => void;

  onFitWidth?: () => void;

  onFullscreenPdf?: () => void;
}

export default function TopNavbar({
  drawActive,
  onToggleDraw,
  onZoomIn,
  onZoomOut,
  onToggleSidebar,
  onToggleToc,
  onSearch,
  prev,
  next,
  onNavigate,
  onToggleTheme,
  theme,
  splitMode,
  onToggleSplit,
  fileType,

  // PDF
  pdfCurrentPage,
  pdfTotalPages,
  pdfZoom,
  onSavePdfPage,
  onGoToPdfPage,
  onFitWidth,
  onFullscreenPdf,
}: TopNavbarProps) {
  const isDark = theme === "dark";

  const hoverBg = "var(--ui-hover)";

  const isPdf = fileType === "pdf";

  const supportsToc = fileType === "markdown";

  const supportsSplit = fileType !== "pdf";

  const supportsDraw = fileType !== "pdf";

  const supportsZoom =
    fileType === "markdown" || fileType === "text" || fileType === "pdf";

  return (
    <header
      className="h-12 border-b backdrop-blur-md flex items-center px-2 sm:px-3 shadow-sm select-none sticky top-0 z-50"
      style={{
        backgroundColor: isDark
          ? "rgba(15, 23, 42, 0.8)"
          : "rgba(255, 255, 255, 0.8)",

        borderColor: "var(--ui-border)",

        color: "var(--ui-text)",
      }}
    >
      {/* LEFT */}
      <div className="flex items-center gap-1 sm:gap-2 min-w-0">
        <button
          aria-label="Toggle Sidebar"
          onClick={onToggleSidebar}
          className="p-2 rounded-lg flex-shrink-0"
          style={{
            color: isDark ? "#94a3b8" : "#1f2937",
          }}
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

        <button
          aria-label="Toggle Theme"
          onClick={onToggleTheme}
          className="p-2 rounded-lg flex-shrink-0"
          style={{
            color: isDark ? "#fbbf24" : "#6d28d9",

            backgroundColor: isDark ? "transparent" : "rgba(109,40,217,0.06)",
          }}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* PDF Controls */}
        {isPdf && (
          <div
            className="hidden md:flex items-center gap-2 ml-4 px-3 py-1 rounded-xl border"
            style={{
              borderColor: "var(--ui-border)",

              backgroundColor: "var(--ui-bg-soft)",
            }}
          >
            {/* Page */}
            <div className="text-sm font-medium opacity-80 min-w-[90px]">
              {pdfCurrentPage || 1} / {pdfTotalPages || 0}
            </div>

            {/* Save */}
            <button
              onClick={onSavePdfPage}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
              title="Save Page"
            >
              🔖
            </button>

            {/* Jump */}
            <button
              onClick={onGoToPdfPage}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
              title="Go To Page"
            >
              #️⃣
            </button>

            {/* Fit Width */}
            <button
              onClick={onFitWidth}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
              title="Fit Width"
            >
              📐
            </button>

            {/* Fullscreen */}
            <button
              onClick={onFullscreenPdf}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
              title="Fullscreen"
            >
              ⛶
            </button>

            {/* Zoom */}
            <div className="text-xs opacity-70 min-w-[48px] text-center">
              {pdfZoom || 100}%
            </div>
          </div>
        )}
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0 ml-auto">
        {/* Mobile Prev */}
        <button
          className="md:hidden p-2 rounded-lg"
          onClick={() => prev && onNavigate(prev.path)}
        >
          <ArrowLeft size={18} />
        </button>

        {/* Mobile Next */}
        <button
          className="md:hidden p-2 rounded-lg"
          onClick={() => next && onNavigate(next.path)}
        >
          <ArrowRight size={18} />
        </button>

        {/* Desktop Prev/Next */}
        <div
          className="hidden md:flex items-center rounded-lg p-0.5 border"
          style={{
            backgroundColor: "var(--ui-bg-soft)",

            borderColor: "var(--ui-border)",
          }}
        >
          <button
            onClick={() => prev && onNavigate(prev.path)}
            disabled={!prev}
            className="p-1.5 rounded-md disabled:opacity-30"
          >
            <ArrowLeft size={16} />
          </button>

          <button
            onClick={() => next && onNavigate(next.path)}
            disabled={!next}
            className="p-1.5 rounded-md disabled:opacity-30"
          >
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Zoom */}
        {supportsZoom && (
          <div
            className="hidden md:flex items-center gap-1 pr-2 mr-1 border-r"
            style={{
              borderColor: "var(--ui-border)",
            }}
          >
            <button
              onClick={onZoomOut}
              className="p-1.5"
              style={{
                color: isDark ? "#34d399" : "#047857",
              }}
            >
              <Minus size={14} />
            </button>

            <button
              onClick={onZoomIn}
              className="p-1.5"
              style={{
                color: isDark ? "#34d399" : "#047857",
              }}
            >
              <Plus size={14} />
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={onSearch}
            className="p-2 rounded-lg"
            style={{
              color: isDark ? "#818cf8" : "#3730a3",
            }}
          >
            <Search size={18} />
          </button>

          {/* Split */}
          {supportsSplit && (
            <button
              onClick={onToggleSplit}
              className={`hidden md:flex p-2 rounded-lg transition-all ${
                splitMode !== "none"
                  ? "bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                  : ""
              }`}
              style={{
                color:
                  splitMode === "none"
                    ? isDark
                      ? "#94a3b8"
                      : "#1f2937"
                    : undefined,
              }}
            >
              <Columns size={18} />
            </button>
          )}

          {/* Draw */}
          {supportsDraw && (
            <button
              onClick={onToggleDraw}
              className={`p-2 rounded-md transition-all flex items-center gap-2 ${
                drawActive
                  ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)] scale-105"
                  : "hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              ✏️
            </button>
          )}
        </div>

        {/* TOC */}
        {supportsToc && (
          <button
            onClick={onToggleToc}
            className="p-2 rounded-lg"
            style={{
              color: isDark ? "#94a3b8" : "#1f2937",
            }}
          >
            <List size={20} />
          </button>
        )}
      </div>
    </header>
  );
}

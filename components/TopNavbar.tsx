"use client";

import {
  Menu,
  List,
  Search,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Pencil,
  Plus,
  Minus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";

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
  prev,
  next,
}: any) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const lastRefreshAt = useRef(0);

  const goFile = (path: string) => {
    router.push(
      `/repo/${owner}/${repo}/file/${path
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`
    );
  };

  const onRefresh = () => {
    const now = Date.now();
    if (now - lastRefreshAt.current < 800) return;
    lastRefreshAt.current = now;
    startTransition(() => router.refresh());
  };

  return (
    <header className="h-12 border-b bg-white/80 backdrop-blur-md flex items-center px-2 sm:px-3 shadow-sm">
      {/* LEFT SIDE: Menu & Brand */}
      <div className="flex items-center gap-1 sm:gap-2">
        <button
          onClick={onToggleSidebar}
          title="Toggle Sidebar (Ctrl + B)"
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
        >
          <Menu size={20} />
        </button>

        <button
          onClick={() => router.push(`/repo/${owner}/${repo}`)}
          title="Go to Repository Home"
          className="hidden xs:flex items-center gap-2 px-3 py-1 rounded-full bg-gray-900 text-white text-[11px] font-bold tracking-tighter hover:bg-gray-800 transition-colors"
        >
          DSA
        </button>
      </div>

      {/* SPACER */}
      <div className="flex-1" />

      {/* RIGHT SIDE: Action Controls */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        {/* 1. Prev/Next Navigation (Now on the Right) */}
        <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
          <button
            onClick={() => prev && goFile(prev.path)}
            disabled={!prev || isPending}
            title="Previous (Alt + ←)"
            className="p-1.5 rounded-md hover:bg-white disabled:opacity-30 transition-all text-gray-700"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="w-[1px] h-3 bg-gray-200 mx-0.5" />
          <button
            onClick={() => next && goFile(next.path)}
            disabled={!next || isPending}
            title="Next (Alt + →)"
            className="p-1.5 rounded-md hover:bg-white disabled:opacity-30 transition-all text-gray-700"
          >
            <ArrowRight size={16} />
          </button>
        </div>

        {/* 2. Zoom Controls */}
        <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200 p-0.5">
          <button
            onClick={onZoomOut}
            title="Font Smaller (Ctrl + -)"
            className="p-1.5 text-gray-500 hover:text-gray-900 active:bg-gray-200 rounded-md transition-colors"
          >
            <Minus size={14} strokeWidth={3} />
          </button>
          <button
            onClick={onZoomIn}
            title="Font Larger (Ctrl + =)"
            className="p-1.5 text-gray-500 hover:text-gray-900 active:bg-gray-200 rounded-md transition-colors"
          >
            <Plus size={14} strokeWidth={3} />
          </button>
        </div>

        {/* 3. Search & Draw */}
        <div className="flex items-center gap-0.5 sm:border-l sm:border-gray-100 sm:pl-1.5">
          <button
            onClick={onSearch}
            title="Search (Ctrl + K)"
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
          >
            <Search size={18} />
          </button>

          <button
            onClick={onToggleDraw}
            title="Toggle Draw Mode (D)"
            className={`p-2 rounded-lg transition-all ${
              drawActive
                ? "bg-blue-100 text-blue-600 shadow-inner"
                : "hover:bg-gray-100 text-gray-600"
            }`}
          >
            <Pencil size={18} />
          </button>
        </div>

        {/* 4. TOC Toggle */}
        <button
          onClick={onToggleToc}
          title="Toggle TOC (Ctrl + Shift + B)"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors ml-0.5"
        >
          <List size={20} />
        </button>
      </div>
    </header>
  );
}

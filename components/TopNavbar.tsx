"use client";

import {
  Menu,
  List,
  Search,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Pencil,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";

type NavItem = {
  path: string;
};

type Props = {
  owner: string;
  repo: string;
  drawActive: boolean;
  onToggleDraw: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleSidebar: () => void;
  onToggleToc: () => void;
  onSearch: () => void;
  prev?: NavItem | null;
  next?: NavItem | null;
};

const REFRESH_DEBOUNCE_MS = 800;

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
}: Props) {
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
    if (now - lastRefreshAt.current < REFRESH_DEBOUNCE_MS) return;
    lastRefreshAt.current = now;
    startTransition(() => router.refresh());
  };

  return (
    <header className="h-12 border-b bg-white flex items-center px-2 sm:px-3 gap-1 sm:gap-2">
      {/* 1. Sidebar Toggle */}
      <button
        onClick={onToggleSidebar}
        title="Toggle Sidebar (Ctrl + B)"
        className="p-1.5 rounded hover:bg-gray-100 shrink-0"
      >
        <Menu size={18} />
      </button>

      {/* 2. Home Label - Hidden on very small screens to save space */}
      <button
        onClick={() => router.push(`/repo/${owner}/${repo}`)}
        title="Home"
        className="hidden sm:block ml-1 text-sm font-semibold px-2 py-1 rounded hover:bg-gray-100 shrink-0"
      >
        DSA
      </button>

      <div className="flex-1" />

      {/* 3. Navigation Controls */}
      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
        <button
          onClick={() => prev && goFile(prev.path)}
          disabled={!prev || isPending}
          title="Previous Problem (Alt + ←)"
          className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 shrink-0"
        >
          <ArrowLeft size={18} />
        </button>

        <button
          onClick={() => next && goFile(next.path)}
          disabled={!next || isPending}
          title="Next Problem (Alt + →)"
          className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 shrink-0"
        >
          <ArrowRight size={18} />
        </button>
      </div>

      {/* 4. Refresh - Hidden on mobile to prevent crowding */}
      <button
        onClick={onRefresh}
        disabled={isPending}
        title="Refresh Repository"
        className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 hidden md:flex shrink-0"
      >
        <RotateCcw size={16} className={isPending ? "animate-spin" : ""} />
      </button>

      {/* 5. Draw Mode */}
      <button
        onClick={onToggleDraw}
        title="Draw Mode (D)"
        className={`p-1.5 rounded hover:bg-gray-100 shrink-0 ${
          drawActive ? "bg-gray-200" : ""
        }`}
      >
        <Pencil size={16} />
      </button>

      {/* 6. Search */}
      <button
        onClick={onSearch}
        title="Search (Ctrl + K)"
        className="p-1.5 rounded hover:bg-gray-100 shrink-0"
      >
        <Search size={18} />
      </button>

      {/* 7. Zoom Controls - Hidden on mobile, user can use pinch zoom */}
      <div className="hidden sm:flex items-center shrink-0">
        <button
          onClick={onZoomOut}
          title="Decrease font size"
          className="px-1.5 py-1 text-xs font-medium rounded hover:bg-gray-100"
        >
          A-
        </button>

        <button
          onClick={onZoomIn}
          title="Increase font size"
          className="px-1.5 py-1 text-xs font-medium rounded hover:bg-gray-100"
        >
          A+
        </button>
      </div>

      {/* 8. TOC Toggle */}
      <button
        onClick={onToggleToc}
        title="Toggle TOC (Ctrl + Shift + B)"
        className="p-1.5 rounded hover:bg-gray-100 shrink-0"
      >
        <List size={18} />
      </button>
    </header>
  );
}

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
    <header className="h-12 border-b bg-white flex items-center px-3 gap-2">
      <button
        onClick={onToggleSidebar}
        title="Toggle Sidebar (Ctrl + B)"
        className="p-1.5 rounded hover:bg-gray-100"
      >
        <Menu size={18} />
      </button>

      <button
        onClick={() => router.push("/repo/TazeemKhan-dev/DSA-Notes")}
        title="Home"
        className="ml-1 text-sm font-semibold px-2 py-1 rounded hover:bg-gray-100"
      >
        DSA
      </button>

      <div className="flex-1" />

      <button
        onClick={() => prev && goFile(prev.path)}
        disabled={!prev || isPending}
        title="Previous Problem (Alt + ←)"
        className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"
      >
        <ArrowLeft size={18} />
      </button>

      <button
        onClick={() => next && goFile(next.path)}
        disabled={!next || isPending}
        title="Next Problem (Alt + →)"
        className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"
      >
        <ArrowRight size={18} />
      </button>

      <button
        onClick={onRefresh}
        disabled={isPending}
        title="Refresh Repository"
        className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"
      >
        <RotateCcw size={16} className={isPending ? "animate-spin" : ""} />
      </button>

      {/* Draw Mode */}
      <button
        onClick={onToggleDraw}
        title="Draw Mode (D)"
        className={`p-1.5 rounded hover:bg-gray-100 ${
          drawActive ? "bg-gray-200" : ""
        }`}
      >
        <Pencil size={16} />
      </button>

      <button
        onClick={onSearch}
        title="Search (Ctrl + K)"
        className="p-1.5 rounded hover:bg-gray-100"
      >
        <Search size={18} />
      </button>

      <button
        onClick={onZoomOut}
        title="Decrease font size (Ctrl + -)"
        className="px-2 py-1 text-sm rounded hover:bg-gray-100"
      >
        A-
      </button>

      <button
        onClick={onZoomIn}
        title="Increase font size (Ctrl + +)"
        className="px-2 py-1 text-sm rounded hover:bg-gray-100"
      >
        A+
      </button>

      <button
        onClick={onToggleToc}
        title="Toggle TOC (Ctrl + Shift + B)"
        className="p-1.5 rounded hover:bg-gray-100"
      >
        <List size={18} />
      </button>
    </header>
  );
}

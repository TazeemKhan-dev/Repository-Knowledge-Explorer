"use client";

import {
  Menu,
  List,
  Search,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { useRouter } from "next/navigation";

type NavItem = {
  path: string;
};

type Props = {
  owner: string;
  repo: string;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleSidebar: () => void;
  onToggleToc: () => void;
  onSearch: () => void;
  prev?: NavItem | null;
  next?: NavItem | null;
};

export default function TopNavbar({
  owner,
  repo,
  onZoomIn,
  onZoomOut,
  onToggleSidebar,
  onToggleToc,
  onSearch,
  prev,
  next,
}: Props) {
  const router = useRouter();

  const goFile = (path: string) => {
    router.push(
      `/repo/${owner}/${repo}/file/${path
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`
    );
  };

  return (
    <header className="h-12 border-b bg-white flex items-center px-3 gap-2">
      {/* Sidebar toggle */}
      <button
        onClick={onToggleSidebar}
        title="Toggle Sidebar (Ctrl + B)"
        className="p-1.5 rounded hover:bg-gray-100"
      >
        <Menu size={18} />
      </button>

      {/* Home / Logo */}
      <button
        onClick={() => router.push("/")}
        title="Home"
        className="ml-1 text-sm font-semibold px-2 py-1 rounded hover:bg-gray-100"
      >
        DSA
      </button>

      <div className="flex-1" />

      {/* Prev */}
      <button
        onClick={() => prev && goFile(prev.path)}
        disabled={!prev}
        title="Previous Problem"
        className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"
      >
        <ArrowLeft size={18} />
      </button>

      {/* Next */}
      <button
        onClick={() => next && goFile(next.path)}
        disabled={!next}
        title="Next Problem"
        className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40"
      >
        <ArrowRight size={18} />
      </button>

      {/* Refresh */}
      <button
        onClick={() => router.refresh()}
        title="Refresh Repository"
        className="p-1.5 rounded hover:bg-gray-100"
      >
        <RotateCcw size={16} />
      </button>

      {/* Search */}
      <button
        onClick={onSearch}
        title="Search (Ctrl + K)"
        className="p-1.5 rounded hover:bg-gray-100"
      >
        <Search size={18} />
      </button>

      {/* Zoom */}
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

      {/* TOC */}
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

"use client";

import { Menu, List, Search } from "lucide-react";

type Props = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleSidebar: () => void;
  onToggleToc: () => void;
  onSearch: () => void;
};

export default function TopNavbar({
  onZoomIn,
  onZoomOut,
  onToggleSidebar,
  onToggleToc,
  onSearch,
}: Props) {
  return (
    <header className="h-12 border-b bg-white flex items-center px-3 gap-2">
      <button
        onClick={onToggleSidebar}
        title="Toggle Sidebar (Ctrl + B)"
        className="p-1.5 rounded hover:bg-gray-100"
      >
        <Menu size={18} />
      </button>

      <div className="flex-1" />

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

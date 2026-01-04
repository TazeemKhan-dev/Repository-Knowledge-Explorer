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
  prev,
  next,
}: any) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const goFile = (path: string) => {
    // startTransition ensures the UI stays responsive
    // and the "isPending" state can be used to dim buttons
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
    <header className="h-12 border-b bg-white/80 backdrop-blur-md flex items-center px-2 sm:px-3 shadow-sm select-none">
      {/* LEFT SIDE: Menu & Brand */}
      <div className="flex items-center gap-1 sm:gap-2">
        <button
          onClick={onToggleSidebar}
          title="Toggle Sidebar (Ctrl + B)"
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600 active:scale-95"
        >
          <Menu size={20} />
        </button>

        <button
          onClick={() => router.push(`/repo/${owner}/${repo}`)}
          className="hidden xs:flex items-center gap-2 px-3 py-1 rounded-full bg-gray-900 text-white text-[11px] font-bold tracking-tighter hover:bg-black transition-colors"
        >
          DSA
        </button>
      </div>

      <div className="flex-1" />

      {/* RIGHT SIDE: Action Controls */}
      <div
        className={`flex items-center gap-1 sm:gap-1.5 transition-opacity ${
          isPending ? "opacity-70" : "opacity-100"
        }`}
      >
        {/* Navigation */}
        <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
          <button
            onClick={() => prev && goFile(prev.path)}
            disabled={!prev || isPending}
            className="p-1.5 rounded-md hover:bg-white disabled:opacity-30 transition-all text-gray-700 active:scale-90"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="w-[1px] h-3 bg-gray-200 mx-0.5" />
          <button
            onClick={() => next && goFile(next.path)}
            disabled={!next || isPending}
            className="p-1.5 rounded-md hover:bg-white disabled:opacity-30 transition-all text-gray-700 active:scale-90"
          >
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Zoom */}
        <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200 p-0.5">
          <button
            onClick={onZoomOut}
            className="p-1.5 text-gray-500 hover:text-gray-900 active:bg-gray-200 rounded-md"
          >
            <Minus size={14} strokeWidth={3} />
          </button>
          <button
            onClick={onZoomIn}
            className="p-1.5 text-gray-500 hover:text-gray-900 active:bg-gray-200 rounded-md"
          >
            <Plus size={14} strokeWidth={3} />
          </button>
        </div>

        {/* Tools */}
        <div className="flex items-center gap-0.5 sm:border-l sm:border-gray-100 sm:pl-1.5">
          <button
            onClick={onSearch}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 active:scale-95"
          >
            <Search size={18} />
          </button>

          <button
            onClick={onToggleDraw}
            className={`p-2 rounded-lg transition-all active:scale-95 ${
              drawActive
                ? "bg-blue-600 text-white shadow-md"
                : "hover:bg-gray-100 text-gray-600"
            }`}
          >
            <Pencil size={18} />
          </button>
        </div>

        {/* TOC */}
        <button
          onClick={onToggleToc}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 active:scale-95"
        >
          <List size={20} />
        </button>
      </div>
    </header>
  );
}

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
    <header className="h-12 border-b bg-white/80 backdrop-blur-md flex items-center px-2 sm:px-3 shadow-sm select-none">
      <div className="flex items-center gap-1">
        <button
          onClick={onToggleSidebar}
          title="Toggle Sidebar (Ctrl + B)"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 active:scale-95 transition-transform"
        >
          <Menu size={20} />
        </button>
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
        <div className="flex items-center bg-gray-100 rounded-lg p-0.5 border border-gray-200">
          <button
            onClick={() => prev && goFile(prev.path)}
            disabled={!prev || isPending}
            title="Previous Note (Alt + Left)"
            className="p-1.5 rounded-md hover:bg-white disabled:opacity-30 text-gray-700 active:scale-90"
          >
            <ArrowLeft size={16} />
          </button>
          <button
            onClick={() => next && goFile(next.path)}
            disabled={!next || isPending}
            title="Next Note (Alt + Right)"
            className="p-1.5 rounded-md hover:bg-white disabled:opacity-30 text-gray-700 active:scale-90"
          >
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="hidden md:flex items-center gap-1 border-r pr-2 mr-1 border-gray-200">
          <button
            onClick={onZoomOut}
            title="Zoom Out (Ctrl + -)"
            className="p-1.5 text-gray-500 hover:text-black"
          >
            <Minus size={14} />
          </button>
          <button
            onClick={onZoomIn}
            title="Zoom In (Ctrl + =)"
            className="p-1.5 text-gray-500 hover:text-black"
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            onClick={onSearch}
            title="Search (Ctrl + K)"
            className="p-2 hover:bg-gray-100 text-gray-600"
          >
            <Search size={18} />
          </button>
          <button
            onClick={onToggleDraw}
            title="Sketch Mode (D)"
            className={`p-2 rounded-lg transition-all active:scale-95 ${
              drawActive
                ? "bg-blue-600 text-white shadow-md"
                : "hover:bg-gray-100 text-gray-600"
            }`}
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={onStartTour}
            title="Tazeem's Repo Info"
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Info size={18} />
          </button>
        </div>

        <button
          onClick={onToggleToc}
          title="Toggle TOC (Ctrl + Shift + B)"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 active:scale-95"
        >
          <List size={20} />
        </button>
      </div>
    </header>
  );
}

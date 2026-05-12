"use client";

import { Bookmark, Download, Expand, Minus, Plus, Search } from "lucide-react";

import { savePdfPage } from "@/utils/pdf-storage";

import { usePdf } from "./PdfContext";

type Props = {
  fileUrl: string;
};

export default function PdfToolbar({ fileUrl }: Props) {
  const { currentPage, totalPages, zoom, setZoom } = usePdf();

  return (
    <div
      className="
        sticky
        top-0
        z-40
        flex
        items-center
        justify-between
        gap-4
        border-b
        border-[var(--ui-border)]
        bg-[var(--content-bg)]
        px-4
        py-3
        backdrop-blur-md
      "
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        {/* Page */}
        <div
          className="
            rounded-lg
            border
            border-[var(--ui-border)]
            bg-[var(--ui-bg-soft)]
            px-3
            py-1.5
            text-sm
            font-medium
          "
        >
          {currentPage} / {totalPages}
        </div>

        {/* Zoom */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(50, z - 10))}
            className="
              rounded-lg
              border
              border-[var(--ui-border)]
              bg-[var(--ui-bg-soft)]
              p-2
              hover:bg-[var(--ui-hover)]
            "
          >
            <Minus size={16} />
          </button>

          <div
            className="
              rounded-lg
              border
              border-[var(--ui-border)]
              bg-[var(--ui-bg-soft)]
              px-3
              py-1.5
              text-sm
              min-w-[70px]
              text-center
            "
          >
            {zoom}%
          </div>

          <button
            onClick={() => setZoom((z) => Math.min(300, z + 10))}
            className="
              rounded-lg
              border
              border-[var(--ui-border)]
              bg-[var(--ui-bg-soft)]
              p-2
              hover:bg-[var(--ui-hover)]
            "
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <button
          className="
            rounded-lg
            border
            border-[var(--ui-border)]
            bg-[var(--ui-bg-soft)]
            p-2
            hover:bg-[var(--ui-hover)]
          "
        >
          <Search size={18} />
        </button>

        {/* Bookmark */}
        <button
          onClick={() => savePdfPage(fileUrl, currentPage)}
          className="
            rounded-lg
            border
            border-[var(--ui-border)]
            bg-[var(--ui-bg-soft)]
            p-2
            hover:bg-[var(--ui-hover)]
          "
        >
          <Bookmark size={18} />
        </button>

        {/* Fullscreen */}
        <button
          onClick={() => {
            document.documentElement.requestFullscreen();
          }}
          className="
            rounded-lg
            border
            border-[var(--ui-border)]
            bg-[var(--ui-bg-soft)]
            p-2
            hover:bg-[var(--ui-hover)]
          "
        >
          <Expand size={18} />
        </button>

        {/* Download */}
        <a
          href={fileUrl}
          download
          className="
            rounded-lg
            border
            border-[var(--ui-border)]
            bg-[var(--ui-bg-soft)]
            p-2
            hover:bg-[var(--ui-hover)]
          "
        >
          <Download size={18} />
        </a>
      </div>
    </div>
  );
}

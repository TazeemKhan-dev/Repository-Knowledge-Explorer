"use client";

import { ReactSketchCanvas, ReactSketchCanvasRef } from "react-sketch-canvas";
import { useEffect, useRef, useState, useCallback } from "react";

const LIGHT_COLORS = ["#111111", "#ef4444", "#3b82f6", "#22c55e", "#f59e0b"];
const DARK_COLORS = ["#e5e7eb", "#f87171", "#93c5fd", "#4ade80", "#fbbf24"];

type Props = {
  active: boolean;
  onExit: () => void;
  theme: "light" | "dark";
};

export default function DrawOverlay({ active, onExit, theme }: Props) {
  const canvasRef = useRef<ReactSketchCanvasRef | null>(null);
  const isDark = theme === "dark";
  const COLORS = isDark ? DARK_COLORS : LIGHT_COLORS;

  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(4);
  const [eraser, setEraser] = useState(false);
  const [isScrollMode, setIsScrollMode] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  /* ---------- Draggable Logic ---------- */
  const [panelPos, setPanelPos] = useState({ x: 16, y: 80 });
  const dragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  const toggleEraser = useCallback((val: boolean) => {
    setEraser(val);
    if (!val) {
      setTimeout(() => {
        canvasRef.current?.eraseMode(false);
      }, 20);
    } else {
      canvasRef.current?.eraseMode(true);
    }
    setIsScrollMode(false);
  }, []);

  useEffect(() => {
    setColor(isDark ? DARK_COLORS[0] : LIGHT_COLORS[0]);
  }, [isDark]);

  /* ---------- Keyboard Shortcuts ---------- */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!active) return;
      const key = e.key.toLowerCase();
      if (key === "z" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        canvasRef.current?.undo();
      }
      if (key === "s" && !e.ctrlKey && !e.metaKey)
        setIsScrollMode((prev) => !prev);
      if (key === "e" && !e.ctrlKey && !e.metaKey) toggleEraser(!eraser);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [active, eraser, toggleEraser]);

  if (!active) return null;

  /* ---------- Drag Handlers ---------- */
  const startDrag = (x: number, y: number) => {
    dragging.current = true;
    dragOffset.current = { x: x - panelPos.x, y: y - panelPos.y };
  };

  const onMove = (x: number, y: number) => {
    if (!dragging.current) return;
    setPanelPos({
      x: Math.max(
        0,
        Math.min(x - dragOffset.current.x, window.innerWidth - 100)
      ),
      y: Math.max(
        0,
        Math.min(y - dragOffset.current.y, window.innerHeight - 60)
      ),
    });
  };

  const stopDrag = () => {
    dragging.current = false;
  };

  useEffect(() => {
    window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY));
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener(
      "touchmove",
      (e) => onMove(e.touches[0].clientX, e.touches[0].clientY),
      { passive: false }
    );
    window.addEventListener("touchend", stopDrag);
    return () => {
      window.removeEventListener("mousemove", (e) =>
        onMove(e.clientX, e.clientY)
      );
      window.removeEventListener("mouseup", stopDrag);
      window.removeEventListener("touchend", stopDrag);
    };
  }, []);

  return (
    <>
      <div
        className="fixed inset-0 pointer-events-none z-[124] transition-opacity duration-500"
        style={{
          border: isDark
            ? "4px solid rgba(59, 130, 246, 0.4)"
            : "4px solid rgba(37, 99, 235, 0.25)",
          boxShadow: isDark
            ? "inset 0 0 60px rgba(59, 130, 246, 0.2)"
            : "inset 0 0 60px rgba(37, 99, 235, 0.15)",
          opacity: active ? 1 : 0,
        }}
      />

      {collapsed ? (
        <button
          onClick={() => setCollapsed(false)}
          className="fixed z-[130] right-6 top-24 rounded-full p-4 shadow-2xl transition-transform hover:scale-110"
          style={{
            backgroundColor: "var(--ui-bg)",
            border: "2px solid var(--ui-border)",
            color: "var(--ui-text)",
          }}
        >
          ✏️
        </button>
      ) : (
        <div
          className="fixed z-[130] flex flex-wrap items-center gap-y-3 gap-x-2 p-2 rounded-xl shadow-2xl select-none max-w-[95vw]"
          style={{
            left: panelPos.x,
            top: panelPos.y,
            backgroundColor: "var(--ui-bg)",
            border: "2px solid var(--ui-border)",
            color: "var(--ui-text)",
          }}
        >
          {/* DRAG HANDLE */}
          <div
            className="flex flex-col gap-0.5 px-1 cursor-move opacity-40 hover:opacity-100 touch-none"
            onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
            onTouchStart={(e) =>
              startDrag(e.touches[0].clientX, e.touches[0].clientY)
            }
          >
            {[...Array(3)].map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-current" />
            ))}
          </div>

          {/* MODE TOGGLE WITH LABELS */}
          <div className="flex flex-col items-center">
            <div className="relative flex p-1 rounded-lg bg-[var(--ui-bg-soft)] border border-[var(--ui-border)] w-28 h-8">
              <button
                onClick={() => setIsScrollMode(false)}
                className={`relative z-10 flex-1 text-[9px] font-bold ${
                  !isScrollMode ? "text-white" : "opacity-50"
                }`}
              >
                DRAW
              </button>
              <button
                onClick={() => setIsScrollMode(true)}
                className={`relative z-10 flex-1 text-[9px] font-bold ${
                  isScrollMode ? "text-white" : "opacity-50"
                }`}
              >
                SCROLL
              </button>
              <div
                className="absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] bg-blue-600 rounded-md transition-all duration-200"
                style={{
                  transform: isScrollMode
                    ? "translateX(100%)"
                    : "translateX(0%)",
                }}
              />
            </div>
            <span className="text-[7px] font-bold opacity-40 mt-1 uppercase tracking-tighter">
              {isScrollMode ? "Navigation Mode" : "Sketch Mode"}
            </span>
          </div>

          {/* COLORS */}
          <div className="flex gap-1.5 border-l border-[var(--ui-border)] pl-2 h-8 items-center">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  toggleEraser(false);
                }}
                className="h-5 w-5 rounded-full border border-black/10 transition-transform active:scale-90"
                style={{
                  backgroundColor: c,
                  border: color === c && !eraser ? "2px solid #2563eb" : "none",
                }}
              />
            ))}
          </div>

          {/* SLIDER & PREVIEW */}
          <div className="flex items-center gap-2 border-l border-[var(--ui-border)] pl-2 h-8">
            <input
              type="range"
              min="1"
              max="40"
              value={width}
              onChange={(e) => setWidth(parseInt(e.target.value))}
              className="w-16 sm:w-24 h-2 bg-gray-300 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-soft)]">
              <div
                style={{
                  width: `${Math.min(width, 24)}px`,
                  height: `${Math.min(width, 24)}px`,
                  backgroundColor: eraser ? "transparent" : color,
                  borderRadius: "50%",
                  border: eraser ? "2px dashed #ef4444" : "none",
                }}
              />
            </div>
          </div>

          {/* ACTIONS (Undo/Redo Restored) */}
          <div className="flex items-center gap-1 border-l border-[var(--ui-border)] pl-2">
            <button
              onClick={() => canvasRef.current?.undo()}
              className="w-8 h-8 flex items-center justify-center hover:bg-gray-500/10 rounded-lg border border-[var(--ui-border)]"
              title="Undo (Ctrl+Z)"
            >
              ↩
            </button>
            <button
              onClick={() => canvasRef.current?.redo()}
              className="w-8 h-8 flex items-center justify-center hover:bg-gray-500/10 rounded-lg border border-[var(--ui-border)]"
              title="Redo"
            >
              ↪
            </button>

            <button
              onClick={() => toggleEraser(!eraser)}
              className={`px-2 h-8 text-[9px] font-bold uppercase rounded-lg border transition-all ${
                eraser
                  ? "bg-red-500 text-white border-red-500"
                  : "border-[var(--ui-border)] opacity-80"
              }`}
            >
              {eraser ? "🧽" : "Eraser"}
            </button>
            <button
              onClick={() => canvasRef.current?.clearCanvas()}
              className="px-2 h-8 text-[9px] font-bold uppercase rounded-lg border border-[var(--ui-border)] hover:bg-red-500/10"
            >
              Clear
            </button>
          </div>

          {/* MINIMIZE & EXIT */}
          <div className="flex items-center gap-1 border-l border-[var(--ui-border)] pl-2 h-8">
            <button
              onClick={() => setCollapsed(true)}
              className="w-8 h-8 flex items-center justify-center opacity-50 hover:opacity-100 hover:text-blue-500 transition-colors"
              title="Minimize to Pencil"
            >
              <span className="text-lg font-bold">—</span>
            </button>
            <button
              onClick={onExit}
              className="w-8 h-8 flex items-center justify-center text-red-500 opacity-60 hover:opacity-100 transition-colors"
              title="Exit Sketch Tool"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* CANVAS */}
      <div
        className={`fixed inset-0 z-[125] ${
          isScrollMode ? "pointer-events-none" : "pointer-events-auto"
        }`}
        style={{
          cursor: isScrollMode
            ? "default"
            : eraser
            ? `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="${
                isDark ? "white" : "black"
              }" stroke="${
                isDark ? "black" : "white"
              }" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>'), auto`
            : `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${
                isDark ? "white" : "black"
              }" stroke-width="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>'), crosshair`,
        }}
      >
        <ReactSketchCanvas
          ref={canvasRef}
          className="h-full w-full"
          style={{ background: "transparent" }}
          strokeWidth={width}
          strokeColor={color}
          canvasColor="transparent"
        />
      </div>
    </>
  );
}

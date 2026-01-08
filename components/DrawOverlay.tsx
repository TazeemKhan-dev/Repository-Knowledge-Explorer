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

  const [color, setColor] = useState(COLORS[isDark ? 2 : 0]);
  const [width, setWidth] = useState(4);
  const [eraser, setEraser] = useState(false);
  const [isScrollMode, setIsScrollMode] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  /* ---------- Draggable Logic ---------- */
  const [panelPos, setPanelPos] = useState({ x: 16, y: 72 });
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
    setColor(isDark ? DARK_COLORS[2] : LIGHT_COLORS[0]);
  }, [isDark]);

  /* ---------- Keyboard Shortcuts ---------- */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!active) return;
      const key = e.key.toLowerCase();
      if (key === "s" && !e.ctrlKey && !e.metaKey) {
        setIsScrollMode((prev) => !prev);
      }
      if (key === "e" && !e.ctrlKey && !e.metaKey) {
        toggleEraser(!eraser);
      }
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
    // Keep panel within screen bounds roughly
    const newX = Math.max(
      0,
      Math.min(x - dragOffset.current.x, window.innerWidth - 100)
    );
    const newY = Math.max(
      0,
      Math.min(y - dragOffset.current.y, window.innerHeight - 100)
    );
    setPanelPos({ x: newX, y: newY });
  };

  const stopDrag = () => {
    dragging.current = false;
  };

  useEffect(() => {
    const mm = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const tm = (e: TouchEvent) =>
      onMove(e.touches[0].clientX, e.touches[0].clientY);
    window.addEventListener("mousemove", mm);
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("touchmove", tm, { passive: false });
    window.addEventListener("touchend", stopDrag);
    return () => {
      window.removeEventListener("mousemove", mm);
      window.removeEventListener("mouseup", stopDrag);
      window.removeEventListener("touchmove", tm);
      window.removeEventListener("touchend", stopDrag);
    };
  }, []);

  return (
    <>
      {/* ================= TOOLBAR ================= */}
      {collapsed ? (
        <button
          onClick={() => setCollapsed(false)}
          className="fixed z-[130] right-4 top-20 rounded-full p-4 shadow-lg hover:scale-105 transition-transform"
          style={{
            backgroundColor: "var(--ui-bg)",
            border: "1px solid var(--ui-border)",
            color: "var(--ui-text)",
          }}
        >
          ✏️
        </button>
      ) : (
        <div
          className="fixed z-[130] w-[90vw] max-w-[240px] rounded-xl shadow-2xl overflow-hidden transition-shadow"
          style={{
            left: panelPos.x,
            top: panelPos.y,
            backgroundColor: "var(--ui-bg)",
            border: "1px solid var(--ui-border)",
            color: "var(--ui-text)",
          }}
        >
          {/* Header - touch-action: none is key for mobile dragging */}
          <div
            className="flex items-center justify-between px-3 py-2 cursor-move select-none touch-none"
            style={{
              borderBottom: "1px solid var(--ui-border)",
              backgroundColor: "var(--ui-bg-soft)",
            }}
            onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
            onTouchStart={(e) =>
              startDrag(e.touches[0].clientX, e.touches[0].clientY)
            }
          >
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">
              Sketch Tool
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => setCollapsed(true)}
                className="p-1 hover:text-blue-500"
              >
                —
              </button>
              <button onClick={onExit} className="p-1 hover:text-red-500">
                ✕
              </button>
            </div>
          </div>

          <div className="p-3 space-y-4">
            {/* Toggle */}
            <div className="relative flex p-1 rounded-lg bg-[var(--ui-bg-soft)] border border-[var(--ui-border)]">
              <button
                onClick={() => setIsScrollMode(false)}
                className={`relative z-10 flex-1 py-1.5 text-[10px] font-bold transition-colors ${
                  !isScrollMode ? "text-white" : "opacity-50"
                }`}
              >
                DRAW
              </button>
              <button
                onClick={() => setIsScrollMode(true)}
                className={`relative z-10 flex-1 py-1.5 text-[10px] font-bold transition-colors ${
                  isScrollMode ? "text-white" : "opacity-50"
                }`}
              >
                SCROLL (S)
              </button>
              <div
                className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] bg-blue-600 rounded-md transition-all duration-200"
                style={{
                  transform: isScrollMode
                    ? "translateX(100%)"
                    : "translateX(0%)",
                }}
              />
            </div>

            {/* Colors */}
            <div className="flex gap-2 justify-center flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setColor(c);
                    toggleEraser(false);
                  }}
                  className="h-6 w-6 rounded-full border border-black/10 transition-transform active:scale-90"
                  style={{
                    backgroundColor: c,
                    boxShadow:
                      color === c && !eraser && !isScrollMode
                        ? `0 0 0 2px var(--ui-bg), 0 0 0 4px #2563eb`
                        : "none",
                  }}
                />
              ))}
            </div>

            {/* Slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold opacity-50">
                <span>THICKNESS</span>
                <span>{width}px</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value))}
                className="w-full h-1.5 bg-[var(--ui-bg-soft)] rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1 border-t border-[var(--ui-border)]">
              <button
                onClick={() => toggleEraser(!eraser)}
                className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-lg border transition-all ${
                  eraser
                    ? "bg-red-500/10 border-red-500 text-red-500"
                    : "border-[var(--ui-border)] opacity-80"
                }`}
              >
                {eraser ? "🧽 ERASING" : "✏️ ERASER (E)"}
              </button>
              <button
                onClick={() => canvasRef.current?.clearCanvas()}
                className="px-3 py-2 text-[10px] font-bold uppercase rounded-lg border border-[var(--ui-border)] hover:bg-gray-500/10"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CANVAS ================= */}
      <div
        className={`fixed inset-0 z-[125] ${
          isScrollMode ? "pointer-events-none" : "pointer-events-auto"
        }`}
        style={{
          cursor: isScrollMode
            ? "default"
            : eraser
            ? 'url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="black" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>\'), auto'
            : 'url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>\'), crosshair',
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

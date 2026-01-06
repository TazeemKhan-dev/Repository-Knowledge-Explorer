"use client";

import { ReactSketchCanvas, ReactSketchCanvasRef } from "react-sketch-canvas";
import { useEffect, useRef, useState } from "react";

const LIGHT_COLORS = ["#111111", "#ef4444", "#3b82f6", "#22c55e", "#f59e0b"];
const DARK_COLORS = ["#e5e7eb", "#f87171", "#93c5fd", "#4ade80", "#fbbf24"];

type Props = {
  active: boolean;
  onExit: () => void;
};

export default function DrawOverlay({ active, onExit }: Props) {
  const canvasRef = useRef<ReactSketchCanvasRef | null>(null);

  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.dataset.theme === "dark";

  const COLORS = isDark ? DARK_COLORS : LIGHT_COLORS;

  const [color, setColor] = useState(COLORS[isDark ? 2 : 0]);
  const [width, setWidth] = useState(3);
  const [eraser, setEraser] = useState(false);
  const [paused, setPaused] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  /* ---------- draggable panel ---------- */
  const [panelPos, setPanelPos] = useState({ x: 16, y: 72 });
  const dragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  /* ---------- eraser mode ---------- */
  useEffect(() => {
    canvasRef.current?.eraseMode(eraser);
  }, [eraser]);

  if (!active) return null;

  /* ---------- drag handlers ---------- */
  const startDrag = (x: number, y: number) => {
    dragging.current = true;
    dragOffset.current = { x: x - panelPos.x, y: y - panelPos.y };
  };

  const onMove = (x: number, y: number) => {
    if (!dragging.current) return;
    setPanelPos({ x: x - dragOffset.current.x, y: y - dragOffset.current.y });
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
    window.addEventListener("touchmove", tm);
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
          className="fixed z-[70] right-4 top-20 rounded-full p-3 shadow"
          style={{
            backgroundColor: "var(--ui-bg)",
            border: "1px solid var(--ui-border)",
            color: "var(--ui-text)",
          }}
          title="Show Draw Panel"
        >
          ✏️
        </button>
      ) : (
        <div
          className="fixed z-[70] w-[260px] rounded-md shadow"
          style={{
            left: panelPos.x,
            top: panelPos.y,
            backgroundColor: "var(--ui-bg)",
            border: "1px solid var(--ui-border)",
            color: "var(--ui-text)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-3 py-2 cursor-move select-none"
            style={{
              borderBottom: "1px solid var(--ui-border)",
              backgroundColor: "var(--ui-bg-soft)",
            }}
            onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
            onTouchStart={(e) =>
              startDrag(e.touches[0].clientX, e.touches[0].clientY)
            }
          >
            <span className="text-sm font-medium">Draw</span>

            <div className="flex gap-1">
              <button
                onClick={() => setCollapsed(true)}
                className="px-2 rounded"
                style={{ color: "var(--ui-text-muted)" }}
              >
                —
              </button>
              <button
                onClick={onExit}
                className="px-2 rounded"
                style={{ color: "var(--ui-text-muted)" }}
              >
                ✕
              </button>
            </div>
          </div>

          {/* Controls */}
          <div className="p-3 space-y-3">
            {/* Colors */}
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setColor(c);
                    setEraser(false);
                  }}
                  className="h-6 w-6 rounded-full border"
                  style={{
                    backgroundColor: c,
                    outline:
                      color === c && !eraser ? "2px solid #2563eb" : "none",
                  }}
                />
              ))}
            </div>

            {/* Width */}
            <div className="flex items-center gap-2 text-xs">
              <span>Width</span>
              <input
                type="range"
                min={1}
                max={10}
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="flex-1"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setEraser((v) => !v)}
                className="px-2 py-1 text-xs rounded border"
                style={{
                  backgroundColor: eraser ? "var(--ui-active)" : "transparent",
                  borderColor: "var(--ui-border)",
                }}
              >
                Eraser
              </button>

              <button
                onClick={() => setPaused((v) => !v)}
                className="px-2 py-1 text-xs rounded border"
                style={{ borderColor: "var(--ui-border)" }}
              >
                {paused ? "Resume" : "Pause"}
              </button>

              <button
                onClick={() => canvasRef.current?.clearCanvas()}
                className="px-2 py-1 text-xs rounded border"
                style={{ borderColor: "var(--ui-border)" }}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CANVAS ================= */}
      <div
        className={`fixed inset-0 z-[60] ${
          paused ? "pointer-events-none" : "pointer-events-auto"
        }`}
        style={{
          cursor: paused ? "default" : eraser ? "not-allowed" : "crosshair",
        }}
      >
        <ReactSketchCanvas
          ref={canvasRef}
          className="h-full w-full"
          strokeWidth={width}
          strokeColor={color}
          canvasColor="transparent"
        />
      </div>
    </>
  );
}

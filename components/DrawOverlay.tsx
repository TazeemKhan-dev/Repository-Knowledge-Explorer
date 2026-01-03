"use client";

import { ReactSketchCanvas, ReactSketchCanvasRef } from "react-sketch-canvas";
import { useEffect, useRef, useState } from "react";

const COLORS = ["#111111", "#ef4444", "#3b82f6", "#22c55e", "#f59e0b"];

type Props = {
  active: boolean;
  onExit: () => void;
};

export default function DrawOverlay({ active, onExit }: Props) {
  const canvasRef = useRef<ReactSketchCanvasRef | null>(null);

  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(3);
  const [eraser, setEraser] = useState(false);
  const [paused, setPaused] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  /* ---------- draggable panel ---------- */
  const [panelPos, setPanelPos] = useState({ x: 16, y: 72 });
  const dragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  /* ---------- imperative eraser control ---------- */
  useEffect(() => {
    if (!canvasRef.current) return;
    canvasRef.current.eraseMode(eraser);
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
        /* Collapsed floating button */
        <button
          onClick={() => setCollapsed(false)}
          className="fixed z-[70] right-4 top-20 rounded-full border bg-white p-3 shadow hover:bg-gray-100"
          title="Show Draw Panel"
        >
          ✏️
        </button>
      ) : (
        <div
          className="fixed z-[70] w-[260px] rounded-md border bg-white shadow"
          style={{ left: panelPos.x, top: panelPos.y }}
        >
          {/* Header (drag handle) */}
          <div
            className="flex items-center justify-between px-3 py-2 border-b bg-gray-50 cursor-move select-none"
            onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
            onTouchStart={(e) =>
              startDrag(e.touches[0].clientX, e.touches[0].clientY)
            }
          >
            <span className="text-sm font-medium">Draw</span>

            <div className="flex gap-1">
              <button
                onClick={() => setCollapsed(true)}
                title="Hide panel"
                className="px-2 text-sm rounded hover:bg-gray-200"
              >
                —
              </button>
              <button
                onClick={onExit}
                title="Exit draw mode"
                className="px-2 text-sm rounded hover:bg-gray-200"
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
                  className={`h-6 w-6 rounded-full border ${
                    color === c && !eraser ? "ring-2 ring-black" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            {/* Stroke width */}
            <div className="flex items-center gap-2">
              <span className="text-xs">Width</span>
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
                onClick={() => {
                  if (!canvasRef.current) return;
                  canvasRef.current.eraseMode(false); // force stroke end
                  setEraser((v) => !v);
                }}
                className={`px-2 py-1 text-xs rounded border ${
                  eraser ? "bg-red-100 border-red-300" : ""
                }`}
              >
                Eraser
              </button>

              <button
                onClick={() => setPaused((v) => !v)}
                className="px-2 py-1 text-xs rounded border"
              >
                {paused ? "Resume" : "Save"}
              </button>

              <button
                onClick={() => canvasRef.current?.clearCanvas()}
                className="px-2 py-1 text-xs rounded border"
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
          allowOnlyPointerType="all"
        />
      </div>
    </>
  );
}

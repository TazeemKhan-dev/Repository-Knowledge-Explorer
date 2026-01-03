"use client";

import { ReactSketchCanvas } from "react-sketch-canvas";
import { useRef, useState, useEffect } from "react";

type Props = {
  active: boolean;
  onExit: () => void;
};

const COLORS = ["#111", "#e11d48", "#2563eb", "#16a34a"];

export default function DrawOverlay({ active, onExit }: Props) {
  const canvasRef = useRef<ReactSketchCanvas | null>(null);

  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(3);
  const [paused, setPaused] = useState(false);
  const [eraser, setEraser] = useState(false);
  const [minimized, setMinimized] = useState(false);

  const [pos, setPos] = useState({ x: 24, y: 80 });
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);

  /* 🔑 REAL TOOL SWITCH — IMPERATIVE API */
  useEffect(() => {
    if (!canvasRef.current) return;

    if (eraser) {
      canvasRef.current.eraseMode(true);
    } else {
      canvasRef.current.eraseMode(false);
    }
  }, [eraser]);

  /* Reset on full exit */
  useEffect(() => {
    if (!active) {
      canvasRef.current?.clearCanvas();
      setPaused(false);
      setEraser(false);
      setMinimized(false);
      setColor(COLORS[0]);
      setWidth(3);
      setPos({ x: 24, y: 80 });
    }
  }, [active]);

  if (!active) return null;

  /* Drag logic */
  const startDrag = (e: React.MouseEvent) => {
    dragging.current = true;
    dragOffset.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    };
  };

  const onDrag = (e: MouseEvent) => {
    if (!dragging.current) return;
    setPos({
      x: e.clientX - dragOffset.current.x,
      y: e.clientY - dragOffset.current.y,
    });
  };

  const stopDrag = () => {
    dragging.current = false;
  };

  useEffect(() => {
    window.addEventListener("mousemove", onDrag);
    window.addEventListener("mouseup", stopDrag);
    return () => {
      window.removeEventListener("mousemove", onDrag);
      window.removeEventListener("mouseup", stopDrag);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[60] pointer-events-none">
      {/* Toolbar */}
      <div
        className="fixed z-[61] pointer-events-auto rounded-md border bg-white shadow"
        style={{ left: pos.x, top: pos.y }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between cursor-move px-2 py-1 border-b bg-gray-50"
          onMouseDown={startDrag}
        >
          <span className="text-xs font-medium">Draw</span>
          <button
            onClick={() => setMinimized((v) => !v)}
            className="text-xs px-1 hover:bg-gray-200 rounded"
          >
            {minimized ? "▢" : "—"}
          </button>
        </div>

        {!minimized && (
          <div className="flex flex-wrap items-center gap-2 p-2">
            {/* Colors */}
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  setEraser(false); // switch back to pen
                }}
                className={`h-5 w-5 rounded-full border ${
                  color === c && !eraser ? "ring-2 ring-black" : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}

            {/* Eraser */}
            <button
              onClick={() => setEraser((v) => !v)}
              className={`px-2 py-1 text-xs border rounded ${
                eraser ? "bg-red-100 text-red-700 border-red-300" : ""
              }`}
            >
              Eraser
            </button>

            {/* Stroke width */}
            <input
              type="range"
              min={2}
              max={12}
              value={width}
              disabled={paused}
              onChange={(e) => setWidth(Number(e.target.value))}
              className="w-20"
            />

            {/* Save / Resume */}
            {!paused ? (
              <button
                onClick={() => setPaused(true)}
                className="px-2 py-1 text-xs border rounded"
              >
                Save
              </button>
            ) : (
              <button
                onClick={() => setPaused(false)}
                className="px-2 py-1 text-xs border rounded"
              >
                Resume
              </button>
            )}

            <button
              onClick={() => canvasRef.current?.undo()}
              disabled={paused}
              className="px-2 py-1 text-xs border rounded disabled:opacity-40"
            >
              Undo
            </button>

            <button
              onClick={() => canvasRef.current?.clearCanvas()}
              disabled={paused}
              className="px-2 py-1 text-xs border rounded disabled:opacity-40"
            >
              Clear
            </button>

            <button
              onClick={onExit}
              className="px-2 py-1 text-xs border rounded"
            >
              Exit
            </button>
          </div>
        )}
      </div>

      {/* Canvas */}
      <div
        className={`fixed inset-0 ${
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
          eraserWidth={width}
          strokeColor={color}
          canvasColor="rgba(255,255,255,0.01)"
        />
      </div>
    </div>
  );
}

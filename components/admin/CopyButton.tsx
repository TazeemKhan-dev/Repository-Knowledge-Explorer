"use client";

import { useState } from "react";

export default function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <button
      onClick={copy}
      className="text-xs px-2 py-1 rounded border hover:bg-[var(--ui-hover)]"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

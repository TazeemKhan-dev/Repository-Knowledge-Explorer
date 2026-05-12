"use client";

export default function TextViewer({ content }: { content: string }) {
  return (
    <pre
      className="whitespace-pre-wrap break-words p-6"
      style={{
        fontSize: "calc(1rem * var(--markdown-font-scale, 1))",
      }}
    >
      {content}
    </pre>
  );
}

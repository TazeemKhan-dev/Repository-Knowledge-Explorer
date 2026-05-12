"use client";

import dynamic from "next/dynamic";

import MarkdownViewer from "./MarkdownViewer";

import TextViewer from "./TextViewer";

const PdfViewer = dynamic(() => import("./PdfViewer"), {
  ssr: false,
});

type Props = {
  path: string;

  content?: string;

  fileUrl?: string;

  containerRef?: React.RefObject<HTMLDivElement | null>;

  activeScrollRef?: React.RefObject<HTMLDivElement | null>;

  hideTopButton?: boolean;

  scrollId?: "single" | "left" | "right";
};

export default function FileViewer({
  path,
  content,
  fileUrl,
  containerRef,
  activeScrollRef,
  hideTopButton,
  scrollId,
}: Props) {
  const lowerPath = path.toLowerCase();

  // PDF
  if (lowerPath.endsWith(".pdf") && fileUrl) {
    return <PdfViewer fileUrl={fileUrl} />;
  }

  // TXT
  if (lowerPath.endsWith(".txt") && content) {
    return <TextViewer content={content} />;
  }

  // Markdown
  if (content) {
    return (
      <MarkdownViewer
        content={content}
        containerRef={containerRef}
        activeScrollRef={activeScrollRef}
        hideTopButton={hideTopButton}
        scrollId={scrollId}
      />
    );
  }

  return null;
}

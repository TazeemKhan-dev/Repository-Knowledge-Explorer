"use client";

import PdfScrollViewer from "./pdf/PdfScrollViewer ";

import PdfToolbar from "./pdf/PdfToolbar";

import { PdfProvider } from "./pdf/PdfContext";

type Props = {
  fileUrl: string;
};

export default function PdfViewer({ fileUrl }: Props) {
  return (
    <PdfProvider>
      <div className="w-full flex flex-col">
        <PdfToolbar fileUrl={fileUrl} />

        <PdfScrollViewer fileUrl={fileUrl} />
      </div>
    </PdfProvider>
  );
}

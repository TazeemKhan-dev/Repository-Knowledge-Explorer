"use client";

import { createContext, useContext, useMemo, useState } from "react";

type PdfContextType = {
  currentPage: number;

  setCurrentPage: (page: number) => void;

  totalPages: number;

  setTotalPages: (pages: number) => void;

  zoom: number;

  setZoom: (zoom: number) => void;
};

const PdfContext = createContext<PdfContextType | null>(null);

export function PdfProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState(1);

  const [totalPages, setTotalPages] = useState(0);

  const [zoom, setZoom] = useState(100);

  const value = useMemo(
    () => ({
      currentPage,
      setCurrentPage,

      totalPages,
      setTotalPages,

      zoom,
      setZoom,
    }),
    [currentPage, totalPages, zoom],
  );

  return <PdfContext.Provider value={value}>{children}</PdfContext.Provider>;
}

export function usePdf() {
  const ctx = useContext(PdfContext);

  if (!ctx) {
    throw new Error("usePdf must be used inside PdfProvider");
  }

  return ctx;
}

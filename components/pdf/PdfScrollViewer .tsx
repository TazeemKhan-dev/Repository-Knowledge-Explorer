"use client";

import { useEffect, useRef, useState } from "react";

import { Document, Page, pdfjs } from "react-pdf";

import { getSavedPdfPage, savePdfPage } from "@/utils/pdf-storage";

import { usePdf } from "./PdfContext";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type Props = {
  fileUrl: string;
};

export default function PdfScrollViewer({ fileUrl }: Props) {
  const [numPages, setNumPages] = useState(0);

  const [width, setWidth] = useState(1000);

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const currentSavedPage = useRef(1);

  const { zoom, setCurrentPage, setTotalPages } = usePdf();

  // Responsive width
  useEffect(() => {
    function handleResize() {
      const screenWidth = window.innerWidth;

      if (screenWidth < 768) {
        setWidth(screenWidth - 24);
      } else {
        setWidth(Math.min(screenWidth - 80, 1000));
      }
    }

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Restore saved page
  useEffect(() => {
    if (!numPages) return;

    let attempts = 0;

    const interval = setInterval(() => {
      const savedPage = getSavedPdfPage(fileUrl);

      const target = pageRefs.current[savedPage - 1];

      // Wait until target page exists
      if (target) {
        currentSavedPage.current = savedPage;

        setCurrentPage(savedPage);

        target.scrollIntoView({
          behavior: "instant",
          block: "start",
        });

        clearInterval(interval);
      }

      attempts++;

      // Safety stop
      if (attempts > 50) {
        clearInterval(interval);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [numPages, fileUrl, setCurrentPage]);

  // Track current visible page
  useEffect(() => {
    function handleScroll() {
      let closestPage = 1;

      let closestDistance = Infinity;

      pageRefs.current.forEach((ref, index) => {
        if (!ref) return;

        const rect = ref.getBoundingClientRect();

        const distance = Math.abs(
          rect.top + rect.height / 2 - window.innerHeight / 2,
        );

        if (distance < closestDistance) {
          closestDistance = distance;

          closestPage = index + 1;
        }
      });

      if (currentSavedPage.current !== closestPage) {
        currentSavedPage.current = closestPage;

        setCurrentPage(closestPage);

        savePdfPage(fileUrl, closestPage);
      }
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [fileUrl, setCurrentPage]);

  return (
    <div className="flex flex-col items-center gap-8 py-6">
      <Document
        file={fileUrl}
        onLoadSuccess={({ numPages }) => {
          setNumPages(numPages);

          setTotalPages(numPages);
        }}
        loading={<div className="py-20 text-center">Loading PDF...</div>}
      >
        {Array.from({ length: numPages }, (_, index) => (
          <div
            key={index}
            data-page={index + 1}
            ref={(el) => {
              pageRefs.current[index] = el;
            }}
            className="
                shadow-lg
                border
                rounded-lg
                overflow-hidden
                bg-white
              "
          >
            <Page pageNumber={index + 1} width={(width * zoom) / 100} />
          </div>
        ))}
      </Document>
    </div>
  );
}

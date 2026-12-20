'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Load the PDF.js worker matching the installed version
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/newportfolio';

pdfjs.GlobalWorkerOptions.workerSrc = `${BASE_PATH}/pdf.worker.min.mjs`;

interface PdfViewerProps {
  src: string;
  label: string;
  onDownload: () => void;
}

export default function PdfViewer({ src, label, onDownload }: PdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(800);
  const [numPages, setNumPages] = useState<number>(0);

  // Keep the PDF scaled cleanly to the container width on desktop & Android
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="flex w-full flex-col items-center gap-4 bg-bg-surface">
      <Document
        file={src}
        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
        loading={
          <div className="flex h-[60vh] w-full items-center justify-center font-mono text-xs text-text-muted">
            <span className="text-accent animate-pulse">&gt; rendering {label.toLowerCase()}...</span>
          </div>
        }
        error={
          <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-3 p-6 text-center font-mono text-xs text-text-muted">
            <p>Couldn&apos;t render {label} inline.</p>
            <button
              type="button"
              onClick={onDownload}
              className="cursor-pointer rounded-md border border-accent px-4 py-2 text-accent transition-colors hover:bg-accent hover:text-bg-boot"
            >
              [↓] Download {label}
            </button>
          </div>
        }
      >
        {Array.from({ length: numPages }, (_, index) => (
          <div
            key={`page_${index + 1}`}
            className="overflow-hidden bg-white shadow-xl"
          >
            <Page
              pageNumber={index + 1}
              width={containerWidth}
              renderAnnotationLayer={true}
              renderTextLayer={false}
            />
          </div>
        ))}
      </Document>
    </div>
  );
}

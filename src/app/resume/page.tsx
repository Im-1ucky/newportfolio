'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar/Navbar';

const PdfViewer = dynamic(() => import('@/components/PdfViewer'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[60vh] w-full items-center justify-center font-mono text-xs text-text-muted">
      <span className="text-accent animate-pulse">&gt; loading resume...</span>
    </div>
  ),
});

type DocTab = 'resume' | 'cover-letter';

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/newportfolio';
const RESUME_DL_KEY = 'lucky_resume_downloaded';

const DOCS: Record<
  DocTab,
  {
    label: string;
    src: string;
    downloadName: string;
  }
> = {
  resume: {
    label: 'Resume / CV',
    src: `${BASE_PATH}/resume.pdf`,
    downloadName: 'Lucky_Reddy_Resume.pdf',
  },
  'cover-letter': {
    label: 'Cover Letter',
    src: `${BASE_PATH}/cover-letter.pdf`,
    downloadName: 'Lucky_Reddy_Cover_Letter.pdf',
  },
};

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function ResumePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DocTab>('resume');

  const currentDoc = DOCS[activeTab];

  // Auto-download resume once per browser tab session
  useEffect(() => {
    try {
      if (sessionStorage.getItem(RESUME_DL_KEY) !== '1') {
        sessionStorage.setItem(RESUME_DL_KEY, '1');
        triggerDownload(DOCS.resume.src, DOCS.resume.downloadName);
      }
    } catch {
      // sessionStorage unavailable
    }
  }, []);

  // Keyboard shortcuts: Esc -> home, Tab -> toggle doc, d -> download
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        router.push('/');
      } else if (e.key === 'Tab') {
        e.preventDefault();
        setActiveTab((prev) => (prev === 'resume' ? 'cover-letter' : 'resume'));
      } else if (e.key.toLowerCase() === 'd') {
        e.preventDefault();
        triggerDownload(currentDoc.src, currentDoc.downloadName);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, currentDoc]);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <Navbar />

      <main className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 pt-12 pb-24 sm:px-6">
        {/* Top control bar + download button */}
        <div className="mb-5 flex w-full items-stretch justify-center gap-2.5">
          <div
            role="tablist"
            aria-label="Document switcher"
            className="grid grid-cols-2 items-center rounded-lg border border-text-muted/25 bg-bg-surface p-1 font-mono text-xs sm:text-sm"
          >
            <button
              role="tab"
              aria-selected={activeTab === 'resume'}
              onClick={() => setActiveTab('resume')}
              className={`cursor-pointer whitespace-nowrap rounded-md px-4 py-1.5 text-center font-medium transition-colors ${activeTab === 'resume'
                ? 'bg-accent text-bg-boot'
                : 'text-text-muted hover:text-text-primary'
                }`}
            >
              Resume
            </button>

            <button
              role="tab"
              aria-selected={activeTab === 'cover-letter'}
              onClick={() => setActiveTab('cover-letter')}
              className={`cursor-pointer whitespace-nowrap rounded-md px-4 py-1.5 text-center font-medium transition-colors ${activeTab === 'cover-letter'
                ? 'bg-accent text-bg-boot'
                : 'text-text-muted hover:text-text-primary'
                }`}
            >
              Cover Letter
            </button>
          </div>

          <button
            type="button"
            onClick={() => triggerDownload(currentDoc.src, currentDoc.downloadName)}
            aria-label={`Download ${currentDoc.label}`}
            className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-accent/60 bg-accent/10 px-3 font-mono text-xs font-medium text-accent transition-colors hover:bg-accent hover:text-bg-boot sm:px-4 sm:text-sm"
          >
            <span className="text-xs font-bold leading-none sm:text-sm sm:font-medium">[↓]</span>
            <span className="hidden sm:inline">&nbsp;Download PDF</span>
          </button>
        </div>

        {/* Document preview frame */}
        <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-text-muted/25 bg-bg-surface shadow-2xl">
          <PdfViewer
            key={currentDoc.src}
            src={currentDoc.src}
            label={currentDoc.label}
            onDownload={() => triggerDownload(currentDoc.src, currentDoc.downloadName)}
          />
        </div>
      </main>

      {/* Bottom status toast (desktop only) */}
      <div className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 sm:block">
        <div className="flex items-center gap-3 rounded-lg border border-text-muted/25 bg-bg-surface/90 px-4 py-2 font-mono text-[11px] text-text-muted shadow-lg backdrop-blur-sm whitespace-nowrap">
          <span>[Tab] Toggle Letter</span>
          <span className="text-text-muted/50">•</span>
          <span>[d] Download</span>
        </div>
      </div>
    </div>
  );
}

'use client';

interface KeySheetModalProps {
  open: boolean;
  onClose: () => void;
}

const KEYBINDINGS = [
  { description: 'Jump to section (I – VI)', keys: '1 – 6' },
  { description: 'Navigate through items', keys: 'h / j / k/ l' },
  { description: 'Open selected item', keys: 'Enter' },
  { description: 'Toggle theme (Dark / Light)', keys: 't' },
  { description: 'Download Resume', keys: 'r' },
  { description: 'Toggle this cheat-sheet', keys: '?' },
];

export default function KeySheetModal({ open, onClose }: KeySheetModalProps) {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 hidden items-center justify-center bg-black/70 p-4 font-mono backdrop-blur-xs md:flex"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="border-bg-surface bg-bg-boot text-text-primary w-full max-w-md border p-5"
      >
        <div className="border-bg-surface flex items-center justify-between border-b pb-3 text-xs">
          <span>
            <span className="text-accent">&gt;_</span> KEYBINDINGS.md
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-text-muted hover:text-text-primary cursor-pointer"
          >
            [ESC]
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          {KEYBINDINGS.map((item) => (
            <div key={item.keys} className="flex items-center justify-between">
              <span className="text-text-muted">{item.description}</span>
              <kbd className="border-bg-surface bg-bg-surface/50 border px-2 py-0.5">
                {item.keys}
              </kbd>
            </div>
          ))}
        </div>

        <p className="text-text-muted border-bg-surface mt-4 border-t border-dashed pt-3 text-[11px]">
          Press <kbd className="text-text-primary">Esc</kbd> or click outside to close.
        </p>
      </div>
    </div>
  );
}

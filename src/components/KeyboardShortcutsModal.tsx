import React from 'react';
import { Keyboard, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: '→ / Space / PgDn', desc: 'Turn to next page' },
    { key: '← / PgUp', desc: 'Turn to previous page' },
    { key: 'B', desc: 'Bookmark current page' },
    { key: 'Z', desc: 'Toggle edge-to-edge Focus Mode' },
    { key: 'F', desc: 'Toggle fullscreen mode' },
    { key: 'T', desc: 'Open Table of Contents' },
    { key: 'S', desc: 'Open Reading Settings' },
    { key: 'V', desc: 'Toggle Speech Audio narration' },
    { key: '/', desc: 'Search within book' },
    { key: 'Esc', desc: 'Close dialogs or exit Focus Mode' },
    { key: '⌘ + K / Ctrl + K', desc: 'Instant search palette' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-2xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-md w-full p-8 shadow-2xl space-y-6 animate-in zoom-in-95"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEA]">
          <div className="flex items-center gap-3 text-[#1F2421]">
            <div className="w-10 h-10 rounded-2xl bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center">
              <Keyboard className="w-5 h-5 stroke-[2]" />
            </div>
            <h3 className="font-editorial text-2xl font-bold">Keyboard Shortcuts</h3>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] flex items-center justify-center text-[#787670] hover:text-[#1F2421] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3.5 divide-y divide-[#F3F1EC]">
          {shortcuts.map((s, idx) => (
            <div key={idx} className="flex items-center justify-between pt-3 text-sm">
              <span className="text-[#555] font-medium">{s.desc}</span>
              <kbd className="px-3 py-1.5 bg-[#FAF9F5] border border-[#E0DED7] rounded-xl font-mono font-bold text-xs text-[#1F2421] shadow-2xs">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

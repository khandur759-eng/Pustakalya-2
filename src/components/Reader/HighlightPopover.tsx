import React, { useState } from 'react';
import { Highlighter, MessageSquare, Copy, Check, X } from 'lucide-react';
import { Highlight } from '../../types/book';

interface Props {
  selectedText: string;
  onHighlight: (color: Highlight['color'], note?: string) => void;
  onClose: () => void;
}

export const HighlightPopover: React.FC<Props> = ({ selectedText, onHighlight, onClose }) => {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const colors: { name: Highlight['color']; bg: string }[] = [
    { name: 'lavender', bg: '#818CF8' },
    { name: 'amber', bg: '#FBBF24' },
    { name: 'mint', bg: '#34D399' },
    { name: 'rose', bg: '#F472B6' },
  ];

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(selectedText);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        onClose();
      }, 1200);
    }
  };

  const handleColorClick = (color: Highlight['color']) => {
    onHighlight(color, note.trim() || undefined);
    onClose();
  };

  return (
    <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50 bg-white/98 backdrop-blur-md rounded-3xl border border-[#E8E6DF] p-4 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 max-w-md w-full mx-4">
      
      <div className="flex items-center justify-between gap-4 px-2">
        <div className="flex items-center gap-2">
          <Highlighter className="w-5 h-5 text-[#5E6AD2]" />
          <span className="text-sm font-bold text-[#1F2421]">Highlight</span>
        </div>

        {/* Color buttons */}
        <div className="flex items-center gap-3">
          {colors.map(c => (
            <button
              key={c.name}
              onClick={() => handleColorClick(c.name)}
              className="w-7 h-7 rounded-full hover:scale-125 transition-transform shadow-xs cursor-pointer"
              style={{ backgroundColor: c.bg }}
              title={`Highlight with ${c.name}`}
            />
          ))}
        </div>

        {/* Copy & Close */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNoteInput(!showNoteInput)}
            className="p-2 rounded-xl text-[#787670] hover:text-[#1F2421] hover:bg-[#FAF9F5] cursor-pointer"
            title="Add note"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
          <button
            onClick={handleCopy}
            className="p-2 rounded-xl text-[#787670] hover:text-[#1F2421] hover:bg-[#FAF9F5] cursor-pointer"
            title="Copy text"
          >
            {copied ? <Check className="w-5 h-5 text-emerald-600" /> : <Copy className="w-5 h-5" />}
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#8A8880] hover:text-[#1F2421] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showNoteInput && (
        <div className="pt-2 flex gap-2">
          <input
            type="text"
            placeholder="Add your note or reflection..."
            value={note}
            onChange={e => setNote(e.target.value)}
            className="flex-1 px-4 py-2.5 text-sm rounded-2xl bg-[#FAF9F5] border border-[#E8E6DF] focus:outline-none focus:border-[#5E6AD2]"
          />
          <button
            onClick={() => handleColorClick('lavender')}
            className="px-5 py-2.5 bg-[#5E6AD2] text-white text-sm font-semibold rounded-2xl hover:bg-[#4E5AC0] cursor-pointer"
          >
            Save Note
          </button>
        </div>
      )}

    </div>
  );
};

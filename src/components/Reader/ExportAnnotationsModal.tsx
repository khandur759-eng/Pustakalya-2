import React, { useState } from 'react';
import { Book } from '../../types/book';
import { Download, Copy, Check, X, FileText, Bookmark, Highlighter } from 'lucide-react';

interface Props {
  book: Book;
  isOpen: boolean;
  onClose: () => void;
}

export const ExportAnnotationsModal: React.FC<Props> = ({ book, isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const highlights = book.highlights || [];
  const bookmarks = book.bookmarks || [];
  const annotations = book.annotations || [];

  // Generate clean Obsidian / Markdown structure
  const markdownContent = [
    `# 📖 Reading Notes: ${book.title}`,
    `**Author**: ${book.author}`,
    `**Date Exported**: ${new Date().toLocaleDateString()}`,
    `**Progress**: ${book.progressPercent}% (Page ${book.currentPage} of ${book.totalPages})`,
    '',
    '---',
    '',
    `## 🔖 Bookmarks (${bookmarks.length})`,
    ...bookmarks.map(
      (bm, i) =>
        `${i + 1}. **Page ${bm.pageNumber}** ${bm.chapterTitle ? `_(${bm.chapterTitle})_` : ''}${
          bm.note ? `\n   > 📝 Note: ${bm.note}` : ''
        }`
    ),
    bookmarks.length === 0 ? '_No bookmarks saved._' : '',
    '',
    `## ✨ Highlights & Excerpts (${highlights.length})`,
    ...highlights.map(
      (hl, i) =>
        `### ${i + 1}. Page ${hl.pageNumber} [${hl.color.toUpperCase()}]\n> "${hl.text}"\n${
          hl.note ? `\n**Marginalia Note**: ${hl.note}\n` : ''
        }`
    ),
    highlights.length === 0 ? '_No highlights saved._' : '',
    '',
    '---',
    '_Exported from Pustakalya Digital Physical Book Reader._',
  ].join('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_annotations.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-[#1E2026] text-[#24211D] dark:text-[#E4E7EB] w-full max-w-xl rounded-2xl shadow-2xl border border-black/10 dark:border-white/10 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-black/5 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#5E6AD2]/10 text-[#5E6AD2]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-editorial font-bold text-lg">Export Reading Notes & Marginalia</h3>
              <p className="text-xs text-neutral-500">{book.title} by {book.author}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Preview */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 font-mono text-xs bg-neutral-50 dark:bg-[#15161A] text-neutral-800 dark:text-neutral-200 border-b border-black/5 dark:border-white/10 whitespace-pre-wrap select-all">
          {markdownContent}
        </div>

        {/* Actions Footer */}
        <div className="p-4 flex items-center justify-between gap-3 bg-neutral-100 dark:bg-[#1A1B20]">
          <div className="text-xs text-neutral-500 flex items-center gap-3">
            <span className="flex items-center gap-1"><Bookmark className="w-3.5 h-3.5" /> {bookmarks.length} Bookmarks</span>
            <span className="flex items-center gap-1"><Highlighter className="w-3.5 h-3.5" /> {highlights.length} Highlights</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied Markdown' : 'Copy Text'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-4 py-2 rounded-xl bg-[#5E6AD2] hover:bg-[#4E5AC0] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md hover:shadow-lg cursor-pointer transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Download .MD</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

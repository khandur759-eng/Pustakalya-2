import React, { useState } from 'react';
import { Search, X, ArrowRight, BookOpen } from 'lucide-react';
import { Book } from '../../types/book';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  book: Book;
  pages: string[];
  onJumpToPage: (pageNumber: number) => void;
}

export const InBookSearchModal: React.FC<Props> = ({
  isOpen,
  onClose,
  book,
  pages,
  onJumpToPage,
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  // Search through all pages
  const results: { pageNumber: number; snippet: string; chapterTitle: string }[] = [];

  if (query.trim().length >= 2) {
    const qLower = query.toLowerCase();
    pages.forEach((pageText, idx) => {
      const pageNum = idx + 1;
      const lower = pageText.toLowerCase();
      const matchIndex = lower.indexOf(qLower);

      if (matchIndex !== -1) {
        const start = Math.max(0, matchIndex - 50);
        const end = Math.min(pageText.length, matchIndex + query.length + 80);
        let snippet = pageText.substring(start, end).replace(/\n/g, ' ');
        if (start > 0) snippet = '...' + snippet;
        if (end < pageText.length) snippet = snippet + '...';

        const chapter = book.chapters
          .filter(c => c.pageNumber <= pageNum)
          .sort((a, b) => b.pageNumber - a.pageNumber)[0]?.title || `Page ${pageNum}`;

        results.push({ pageNumber: pageNum, snippet, chapterTitle: chapter });
      }
    });
  }

  const handleSelectResult = (pageNumber: number) => {
    onJumpToPage(pageNumber);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 bg-black/40 backdrop-blur-2xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-5 max-h-[85vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Header with 2x scale */}
        <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEA]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center">
              <Search className="w-5 h-5 stroke-[2]" />
            </div>
            <h3 className="font-editorial text-2xl font-bold text-[#1F2421]">
              Search in "{book.title}"
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] flex items-center justify-center text-[#787670] hover:text-[#1F2421] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8A8880]" />
          <input
            type="text"
            autoFocus
            placeholder="Type word or phrase to find in book..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full pl-12 pr-5 py-3.5 text-base rounded-2xl bg-[#FAF9F5] border border-[#E4E1D8] focus:outline-none focus:border-[#5E6AD2]"
          />
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 divide-y divide-[#F3F1EC]">
          {query.trim().length < 2 ? (
            <p className="text-sm text-[#8A8880] text-center py-8">
              Enter at least 2 characters to search across {pages.length} pages
            </p>
          ) : results.length === 0 ? (
            <p className="text-sm text-[#8A8880] text-center py-8">
              No occurrences found for "{query}"
            </p>
          ) : (
            results.map((res, index) => (
              <div
                key={index}
                onClick={() => handleSelectResult(res.pageNumber)}
                className="pt-3 pb-3 px-3 hover:bg-[#FAF9F5] rounded-2xl cursor-pointer transition-colors group"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-[#5E6AD2] font-mono text-xs px-2.5 py-0.5 rounded-md bg-[#5E6AD2]/10">
                    Page {res.pageNumber}
                  </span>
                  <span className="text-xs text-[#787670] font-medium">{res.chapterTitle}</span>
                </div>
                <p className="text-sm text-[#333] font-reading leading-relaxed">
                  {res.snippet}
                </p>
              </div>
            ))
          )}
        </div>

        {results.length > 0 && (
          <div className="text-xs text-[#8A8880] text-center pt-3 border-t border-[#F0EFEA] font-mono">
            Found {results.length} matching {results.length === 1 ? 'page' : 'pages'}
          </div>
        )}
      </div>
    </div>
  );
};

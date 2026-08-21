import React from 'react';
import { List, X, Check, BookOpen } from 'lucide-react';
import { Book } from '../../types/book';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  book: Book;
  currentPage: number;
  onJumpToPage: (pageNumber: number) => void;
}

export const TableOfContentsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  book,
  currentPage,
  onJumpToPage,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-2xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-lg w-full p-7 sm:p-8 shadow-2xl space-y-5 max-h-[85vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header with 2x scale */}
        <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEA]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center">
              <List className="w-5 h-5 stroke-[2]" />
            </div>
            <h3 className="font-editorial text-2xl font-bold text-[#1F2421]">
              Table of Contents
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] flex items-center justify-center text-[#787670] hover:text-[#1F2421] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chapters List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 divide-y divide-[#F3F1EC]">
          {book.chapters.map((chapter, index) => {
            const isCurrent =
              currentPage >= chapter.pageNumber &&
              (index === book.chapters.length - 1 || currentPage < book.chapters[index + 1].pageNumber);

            return (
              <button
                key={chapter.id}
                onClick={() => {
                  onJumpToPage(chapter.pageNumber);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-2xl transition-all flex items-center justify-between group cursor-pointer ${
                  isCurrent
                    ? 'bg-[#5E6AD2]/10 text-[#5E6AD2] font-bold'
                    : 'hover:bg-[#FAF9F5] text-[#242320]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-xs font-mono opacity-50 shrink-0 font-bold">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-editorial text-base truncate group-hover:text-[#5E6AD2]">
                    {chapter.title}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs font-mono opacity-70">
                    p. {chapter.pageNumber}
                  </span>
                  {isCurrent && <Check className="w-5 h-5 text-[#5E6AD2]" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-[#8A8880] text-center pt-3 border-t border-[#F0EFEA] font-mono">
          {book.chapters.length} chapters &bull; {book.totalPages} total pages
        </div>
      </div>
    </div>
  );
};

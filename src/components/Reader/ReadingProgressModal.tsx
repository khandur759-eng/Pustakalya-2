import React from 'react';
import { X, Clock, Gauge, BookOpen, Flame, CheckCircle2, TrendingUp } from 'lucide-react';
import { Book } from '../../types/book';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  book: Book;
  currentPage: number;
  totalPages: number;
}

export const ReadingProgressModal: React.FC<Props> = ({
  isOpen,
  onClose,
  book,
  currentPage,
  totalPages,
}) => {
  if (!isOpen) return null;

  const progressPercent = Math.min(100, Math.round((currentPage / Math.max(1, totalPages)) * 100));
  const pagesRemaining = Math.max(0, totalPages - currentPage);
  
  // Calculate reading velocity estimation (~250 words per page, 200 WPM average = ~1.25 min per page)
  const estimatedMinutesLeft = Math.round(pagesRemaining * 1.3);
  const hoursLeft = Math.floor(estimatedMinutesLeft / 60);
  const minsLeft = estimatedMinutesLeft % 60;
  const timeString = hoursLeft > 0 ? `${hoursLeft} hr ${minsLeft} min` : `${minsLeft} min`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-md w-full p-7 shadow-2xl space-y-6 animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEA]">
          <div className="flex items-center gap-3 text-[#1F2421]">
            <div className="w-12 h-12 rounded-2xl bg-[#5E6AD2]/10 border border-[#5E6AD2]/20 flex items-center justify-center text-[#5E6AD2]">
              <TrendingUp className="w-7 h-7 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-bold">Reading Progress</h3>
              <p className="text-sm text-[#787670] truncate max-w-[220px]">{book.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#FAF9F5] flex items-center justify-center text-[#787670] hover:text-[#1F2421] hover:bg-[#EFECE6] transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Big Percentage Card */}
        <div className="p-6 rounded-2xl bg-[#FAF9F5] border border-[#E8E6DF] text-center space-y-3">
          <div className="flex items-baseline justify-center gap-2">
            <span className="font-editorial text-5xl font-extrabold text-[#1F2421]">{progressPercent}%</span>
            <span className="text-base text-[#787670] font-mono">completed</span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-3 rounded-full bg-[#E5E2D8] overflow-hidden">
            <div
              className="h-full bg-[#5E6AD2] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-sm font-mono text-[#52504C] pt-1">
            <span>Page {currentPage}</span>
            <span>Total {totalPages} Pages</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3.5">
          <div className="p-4 rounded-2xl border border-[#E8E6DF] bg-white space-y-1">
            <div className="flex items-center gap-2 text-[#5E6AD2]">
              <Clock className="w-5 h-5" />
              <span className="text-xs font-mono uppercase tracking-wider text-[#787670]">Time Left</span>
            </div>
            <p className="font-editorial text-xl font-bold text-[#1F2421]">{timeString}</p>
            <p className="text-xs text-[#787670]">{pagesRemaining} pages left</p>
          </div>

          <div className="p-4 rounded-2xl border border-[#E8E6DF] bg-white space-y-1">
            <div className="flex items-center gap-2 text-[#FF7A00]">
              <Gauge className="w-5 h-5" />
              <span className="text-xs font-mono uppercase tracking-wider text-[#787670]">Reading Speed</span>
            </div>
            <p className="font-editorial text-xl font-bold text-[#1F2421]">~220 WPM</p>
            <p className="text-xs text-[#787670]">Comfortable pace</p>
          </div>
        </div>

        {/* Chapters overview */}
        <div className="space-y-2">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[#787670]">Current Position</h4>
          <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E8E6DF] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-[#5E6AD2]" />
              <span className="text-sm font-medium text-[#1F2421]">
                {book.chapters.slice().reverse().find(c => c.pageNumber <= currentPage)?.title || 'Chapter 1'}
              </span>
            </div>
            <span className="text-xs font-mono text-[#5E6AD2] font-semibold">Active</span>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-[#1F2421] hover:bg-black text-white text-base font-semibold transition-all cursor-pointer"
        >
          Back to Reading
        </button>
      </div>
    </div>
  );
};

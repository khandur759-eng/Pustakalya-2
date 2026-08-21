import React, { useState } from 'react';
import { ChevronRight, Play, BookOpen, ChevronLeft, Star, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ContinueReadingCard: React.FC = () => {
  const { books, openBook, setActiveTab, setLibraryCategory, toggleFavorite } = useApp();

  const readingBooks = books.filter(b => b.currentPage > 1);
  const displayBooks = readingBooks.length > 0 ? readingBooks : books.slice(0, 3);
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentBook = displayBooks[currentIndex] || books[0];

  if (!currentBook) return null;

  const handleResume = (e: React.MouseEvent) => {
    e.stopPropagation();
    openBook(currentBook.id, currentBook.currentPage || 1);
  };

  const handleViewAll = () => {
    setLibraryCategory('recent');
    setActiveTab('library');
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : displayBooks.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev < displayBooks.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="my-6 sm:my-8">
      <div className="bg-white rounded-3xl border border-[#E8E6DF] p-6 sm:p-8 shadow-xs hover:border-[#D5D2C9] transition-all">
        
        {/* Header line with 2x Typography */}
        <div className="flex items-center justify-between pb-5 border-b border-[#F0EFEA]">
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-bold text-[#1F2421] tracking-tight font-editorial">
              Continue Reading
            </h2>
            {displayBooks.length > 1 && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] text-xs font-mono text-[#787670]">
                {currentIndex + 1} of {displayBooks.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {displayBooks.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handlePrev}
                  className="p-1.5 rounded-full hover:bg-[#F0EFEA] text-[#787670] hover:text-[#1F2421] transition-all cursor-pointer"
                  aria-label="Previous book"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNext}
                  className="p-1.5 rounded-full hover:bg-[#F0EFEA] text-[#787670] hover:text-[#1F2421] transition-all cursor-pointer"
                  aria-label="Next book"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}

            <button
              id="btn-view-all-continue"
              onClick={handleViewAll}
              className="text-sm sm:text-base font-semibold text-[#5E6AD2] hover:text-[#4E5AC0] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>View all</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Book Card Body with 2x Larger Typography and Components */}
        <div 
          onClick={handleResume}
          className="pt-6 flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer group"
          id="continue-reading-book-card"
        >
          <div className="flex items-center gap-5 sm:gap-7 flex-1 min-w-0">
            {/* Book Cover */}
            <div className="relative w-22 sm:w-28 h-32 sm:h-40 rounded-2xl overflow-hidden shrink-0 border border-[#E0DED7] shadow-sm group-hover:scale-103 group-hover:shadow-md transition-all duration-300 bg-[#E8EEF5]">
              {currentBook.coverUrl ? (
                <img
                  src={currentBook.coverUrl}
                  alt={currentBook.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div 
                  className="w-full h-full flex flex-col justify-between p-3 text-center"
                  style={{ backgroundColor: currentBook.coverColor || '#E2E8F0' }}
                >
                  <BookOpen className="w-6 h-6 mx-auto text-[#4B5563] opacity-70" />
                  <p className="font-editorial text-xs leading-tight font-semibold text-[#1F2421] line-clamp-2">
                    {currentBook.title}
                  </p>
                  <span className="text-[10px] uppercase tracking-wider text-[#6B7280]">
                    {currentBook.format}
                  </span>
                </div>
              )}
            </div>

            {/* Book Info & Progress Bar */}
            <div className="flex-1 min-w-0 pr-2 space-y-3">
              <div>
                <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1F2421] truncate group-hover:text-[#5E6AD2] transition-colors">
                  {currentBook.title}
                </h3>
                <p className="text-base sm:text-lg text-[#787670] font-normal">
                  {currentBook.author}
                </p>
              </div>

              {/* Progress track with 2x prominence */}
              <div className="space-y-1.5 max-w-lg">
                <div className="flex items-center justify-between text-sm font-mono text-[#787670]">
                  <span className="font-semibold text-[#1F2421]">{currentBook.progressPercent}% completed</span>
                  <span>Page {currentBook.currentPage || 1} of {currentBook.totalPages}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-[#EFECE6] overflow-hidden">
                  <div
                    className="h-full bg-[#5E6AD2] rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(5, currentBook.progressPercent)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-[#F3F1EC]">
            <button
              id="btn-resume-reading"
              onClick={handleResume}
              className="px-8 py-3.5 rounded-2xl bg-[#5E6AD2] hover:bg-[#4E5AC0] text-white text-base font-semibold transition-all duration-200 active:scale-95 flex items-center gap-2.5 shadow-sm hover:shadow-md cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Resume Reading</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

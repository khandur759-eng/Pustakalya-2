import React, { useRef } from 'react';
import { ChevronRight, ChevronLeft, Heart, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Book } from '../types/book';

export const RecentlyAddedCarousel: React.FC = () => {
  const { books, openBook, toggleFavorite, setSelectedBookForDetails, setActiveTab, setLibraryCategory } = useApp();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleBookClick = (book: Book) => {
    setSelectedBookForDetails(book);
  };

  const handleViewAll = () => {
    setLibraryCategory('all');
    setActiveTab('library');
  };

  return (
    <section className="my-8 sm:my-10 relative">
      {/* Header with 2x Typography and Controls */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl sm:text-2xl font-bold text-[#1F2421] tracking-tight font-editorial">
          Recently Added
        </h2>
        <div className="flex items-center gap-3.5">
          <button
            id="btn-view-all-recently-added"
            onClick={handleViewAll}
            className="text-sm sm:text-base font-semibold text-[#5E6AD2] hover:text-[#4E5AC0] transition-colors cursor-pointer"
          >
            View all
          </button>
          
          {/* Scroll Nav Buttons */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => scroll('left')}
              className="w-10 h-10 rounded-full border border-[#E8E6DF] bg-white flex items-center justify-center text-[#5B5A56] hover:text-[#1F2421] hover:border-[#5E6AD2]/40 active:scale-95 transition-all shadow-xs cursor-pointer"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="w-10 h-10 rounded-full border border-[#E8E6DF] bg-white flex items-center justify-center text-[#5B5A56] hover:text-[#1F2421] hover:border-[#5E6AD2]/40 active:scale-95 transition-all shadow-xs cursor-pointer"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Carousel */}
      <div
        ref={scrollRef}
        className="flex items-stretch gap-5 sm:gap-6 overflow-x-auto no-scrollbar pb-4 pt-1 snap-x scroll-smooth"
      >
        {books.map((book) => (
          <div
            key={book.id}
            id={`book-card-${book.id}`}
            onClick={() => handleBookClick(book)}
            className="group shrink-0 w-44 sm:w-56 snap-start flex flex-col justify-between cursor-pointer select-none"
          >
            {/* Book Cover */}
            <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden border border-[#E4E1D8] shadow-xs group-hover:shadow-md group-hover:-translate-y-1.5 transition-all duration-300 bg-white">
              {book.coverUrl ? (
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div
                  className="w-full h-full p-4 flex flex-col justify-between"
                  style={{ backgroundColor: book.coverColor || '#F3F4F6' }}
                >
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#6B7280] font-mono font-bold">
                      {book.format}
                    </span>
                    <h3 className="font-editorial text-base font-bold text-[#1F2421] mt-2 line-clamp-3 leading-snug">
                      {book.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[#4B5563] truncate">
                    {book.author}
                  </p>
                </div>
              )}

              {/* Format Badge Overlay */}
              <span className="absolute top-2.5 left-2.5 text-[10px] uppercase tracking-wider font-mono font-bold px-2.5 py-0.5 rounded-md bg-white/90 text-[#1F2421] backdrop-blur-xs border border-black/5 shadow-2xs">
                {book.format}
              </span>

              {/* Favorite Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(book.id);
                }}
                className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
                  book.isFavorite
                    ? 'bg-rose-50 text-rose-500 shadow-xs'
                    : 'bg-white/80 text-[#8A8880] hover:text-rose-500 hover:bg-white opacity-0 group-hover:opacity-100'
                }`}
                aria-label="Toggle favorite"
              >
                <Heart className={`w-5 h-5 ${book.isFavorite ? 'fill-rose-500' : ''}`} />
              </button>

              {/* Progress bar at bottom of cover if in progress */}
              {book.progressPercent > 0 && (
                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/10">
                  <div
                    className="h-full bg-[#5E6AD2]"
                    style={{ width: `${book.progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            {/* Title & Author */}
            <div className="pt-3 px-1">
              <h3 className="font-editorial text-base sm:text-lg font-bold text-[#1F2421] truncate group-hover:text-[#5E6AD2] transition-colors">
                {book.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#787670] truncate mt-0.5 font-ui">
                {book.author}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { PageFlip } from 'page-flip';
import { Book, ReaderSettings } from '../../types/book';
import { BookPageRenderer } from './BookPageRenderer';
import { playPageTurnSound } from '../../utils/audio';
import { Bookmark, Sparkles } from 'lucide-react';

interface RealisticBookProps {
  book: Book;
  currentPage: number;
  totalPages: number;
  pages: string[];
  settings: ReaderSettings;
  mode: 'single' | 'double';
  onPageChange: (page: number) => void;
  onTextSelect?: (text: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export const RealisticBook: React.FC<RealisticBookProps> = ({
  book,
  currentPage,
  totalPages,
  pages,
  settings,
  mode,
  onPageChange,
  onTextSelect,
  isBookmarked,
  onToggleBookmark,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const pageFlipInstance = useRef<any>(null);
  const isInternalTurn = useRef<boolean>(false);
  const [isReady, setIsReady] = useState(false);

  const isDark = settings.theme === 'dark' || settings.theme === 'oled';

  // Hardcover theme colors
  const coverBg = book.coverColor || (isDark ? '#1C1E24' : '#2D3748');
  const leatherTheme = {
    light: 'bg-[#F2EFE9]',
    sepia: 'bg-[#EADDC9]',
    dark: 'bg-[#15161A]',
    oled: 'bg-[#000000]',
  }[settings.theme];

  // Initialize PageFlip
  const initPageFlip = useCallback(() => {
    if (!bookRef.current || !containerRef.current) return;

    if (pageFlipInstance.current) {
      try {
        pageFlipInstance.current.destroy();
      } catch (e) {
        console.warn('PageFlip destroy error:', e);
      }
      pageFlipInstance.current = null;
    }

    const containerWidth = containerRef.current.clientWidth || 800;
    const containerHeight = containerRef.current.clientHeight || 700;

    // Calculate optimal page dimensions
    const isSingle = mode === 'single' || containerWidth < 768;
    const targetPageWidth = isSingle 
      ? Math.min(620, Math.max(320, containerWidth - 32))
      : Math.min(540, Math.max(340, Math.floor((containerWidth - 64) / 2)));
    
    const targetPageHeight = Math.min(
      Math.floor(targetPageWidth * 1.38),
      Math.max(480, Math.min(840, containerHeight - 40))
    );

    try {
      const pageFlip = new PageFlip(bookRef.current, {
        width: targetPageWidth,
        height: targetPageHeight,
        size: 'stretch',
        minWidth: 280,
        maxWidth: 750,
        minHeight: 420,
        maxHeight: 1100,
        maxShadowOpacity: isDark ? 0.8 : 0.45,
        showCover: true,
        mobileScrollSupport: false,
        usePortrait: isSingle,
        startPage: Math.max(0, Math.min(totalPages, currentPage - 1)),
        drawShadow: true,
        flippingTime: 550,
        useMouseEvents: true,
        swipeDistance: 25,
        clickEventForward: true,
      });

      const pageElements = bookRef.current.querySelectorAll('.st-book-page');
      if (pageElements.length > 0) {
        pageFlip.loadFromHTML(pageElements as NodeListOf<HTMLElement>);
        pageFlipInstance.current = pageFlip;
        setIsReady(true);

        // Listen for flip events to synchronize with app state
        pageFlip.on('flip', (e: { data: number }) => {
          const newPageNum = e.data + 1;
          isInternalTurn.current = true;
          if (settings.pageTurnSound) {
            playPageTurnSound();
          }
          onPageChange(newPageNum);
          setTimeout(() => {
            isInternalTurn.current = false;
          }, 50);
        });
      }
    } catch (err) {
      console.error('Failed to initialize StPageFlip:', err);
    }
  }, [mode, totalPages, isDark, settings.pageTurnSound, onPageChange]);

  // Re-init when layout/theme/mode/pages change
  useEffect(() => {
    const timer = setTimeout(() => {
      initPageFlip();
    }, 60);

    return () => {
      clearTimeout(timer);
      if (pageFlipInstance.current) {
        try {
          pageFlipInstance.current.destroy();
        } catch (e) {
          // ignore
        }
        pageFlipInstance.current = null;
      }
    };
  }, [mode, settings.theme, settings.fontSize, settings.fontFamily, settings.margins, pages.length]);

  // Window resize observer
  useEffect(() => {
    let resizeTimer: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (pageFlipInstance.current) {
          pageFlipInstance.current.update();
        }
      }, 150);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Jump to page if changed externally (e.g. via slider, TOC, search)
  useEffect(() => {
    if (pageFlipInstance.current && !isInternalTurn.current && isReady) {
      const targetIndex = Math.max(0, Math.min(totalPages, currentPage - 1));
      const currentIndex = pageFlipInstance.current.getCurrentPageIndex();
      if (currentIndex !== targetIndex) {
        pageFlipInstance.current.flip(targetIndex);
      }
    }
  }, [currentPage, totalPages, isReady]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      if (!pageFlipInstance.current) return;

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        pageFlipInstance.current.flipNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        pageFlipInstance.current.flipPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Prepare page content array
  const allPageContents = pages.length > 0
    ? pages
    : Array.from({ length: totalPages }, (_, i) => `Page ${i + 1}\n\nReading ${book.title} by ${book.author}.`);

  return (
    <div
      ref={containerRef}
      className="w-full flex flex-col items-center justify-center relative py-4 px-2 sm:px-6 select-text"
    >
      {/* Outer Physical Book Table / Canvas Frame */}
      <div className="relative max-w-6xl w-full flex items-center justify-center">
        
        {/* Physical Headband (woven fabric spine ribbon at top and bottom) */}
        <div className="hidden md:block absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-2 rounded-t-sm bg-gradient-to-r from-[#B91C1C] via-[#FBBF24] to-[#B91C1C] shadow-sm z-0" />
        <div className="hidden md:block absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-8 h-2 rounded-b-sm bg-gradient-to-r from-[#B91C1C] via-[#FBBF24] to-[#B91C1C] shadow-sm z-0" />

        {/* Hardcover Casing Drop Shadow */}
        <div className="absolute -inset-3 sm:-inset-5 rounded-[26px] bg-black/10 dark:bg-black/40 blur-xl -z-30 pointer-events-none" />

        {/* PageFlip Container */}
        <div
          ref={bookRef}
          className="st-page-flip-book shadow-2xl rounded-2xl overflow-visible mx-auto"
        >
          {/* ================= 1. FRONT COVER (Hardcover) ================= */}
          <div
            className="st-book-page page-cover page-cover-top overflow-hidden rounded-l-md rounded-r-2xl select-none"
            data-density="hard"
            style={{
              backgroundColor: coverBg,
              color: '#FFFFFF',
              boxShadow: 'inset 0 0 40px rgba(0,0,0,0.5), inset 4px 0 10px rgba(255,255,255,0.15)',
            }}
          >
            <div className="w-full h-full p-8 sm:p-12 flex flex-col justify-between items-center text-center relative border-4 border-[#D4AF37]/40 rounded-xl m-2 sm:m-3">
              {/* Embossed Gold Foil Corner Ornaments */}
              <div className="absolute top-3 left-3 text-[#D4AF37] opacity-80 text-xl select-none">╔</div>
              <div className="absolute top-3 right-3 text-[#D4AF37] opacity-80 text-xl select-none">╗</div>
              <div className="absolute bottom-3 left-3 text-[#D4AF37] opacity-80 text-xl select-none">╚</div>
              <div className="absolute bottom-3 right-3 text-[#D4AF37] opacity-80 text-xl select-none">╝</div>

              {/* Cover Top Author */}
              <div className="space-y-2 pt-6">
                <p className="font-editorial text-sm sm:text-base tracking-widest uppercase text-[#F3E5AB] drop-shadow-sm">
                  {book.author}
                </p>
                <div className="w-12 h-[1px] bg-[#D4AF37]/60 mx-auto" />
              </div>

              {/* Cover Center Title */}
              <div className="space-y-4 max-w-xs">
                {book.coverUrl ? (
                  <div className="w-32 h-44 sm:w-36 sm:h-52 mx-auto rounded-lg overflow-hidden shadow-2xl border-2 border-[#D4AF37]/50">
                    <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full border-2 border-[#D4AF37]/60 flex items-center justify-center mx-auto text-[#D4AF37]">
                    <Sparkles className="w-9 h-9" />
                  </div>
                )}
                <h1 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#FFF8E7] drop-shadow-md">
                  {book.title}
                </h1>
                {book.subtitle && (
                  <p className="text-xs text-[#E5E7EB] font-reading italic">
                    {book.subtitle}
                  </p>
                )}
              </div>

              {/* Cover Bottom Publisher & Seal */}
              <div className="pb-4 space-y-1">
                <p className="text-[11px] font-mono tracking-widest text-[#D4AF37] uppercase">
                  PUSTAKALYA CLASSICS
                </p>
                <p className="text-[10px] text-white/50">
                  Tap corner or swipe to open
                </p>
              </div>
            </div>
          </div>

          {/* ================= 2. FRONT ENDPAPER (Inside Cover) ================= */}
          <div
            className="st-book-page page-endpaper overflow-hidden select-none"
            data-density="hard"
            style={{
              backgroundColor: isDark ? '#1F2228' : '#F5EEDC',
              color: isDark ? '#A0A4B2' : '#6B5A47',
            }}
          >
            <div className="w-full h-full p-8 flex flex-col justify-between items-center text-center relative border border-current/10">
              <div className="w-full text-left font-serif text-xs opacity-50">
                EX LIBRIS
              </div>
              <div className="space-y-3">
                <div className="w-16 h-16 rounded-full border border-current/30 flex items-center justify-center mx-auto text-2xl font-serif">
                  ❦
                </div>
                <h2 className="font-editorial text-xl font-semibold">{book.title}</h2>
                <p className="text-xs font-mono opacity-70">Volume I • Standard Edition</p>
              </div>
              <div className="w-full text-right font-serif text-xs opacity-50">
                PUSTAKALYA
              </div>
            </div>
          </div>

          {/* ================= 3. INNER BOOK PAGES ================= */}
          {allPageContents.map((content, idx) => {
            const pageNum = idx + 1;
            const isVerso = pageNum % 2 !== 0; // Verso / Recto alternating

            return (
              <div
                key={`page-${pageNum}`}
                className="st-book-page overflow-hidden"
                data-density="soft"
              >
                <BookPageRenderer
                  book={book}
                  pageNumber={pageNum}
                  totalPages={totalPages}
                  content={content}
                  settings={settings}
                  isVerso={isVerso}
                  isBookmarked={isBookmarked && currentPage === pageNum}
                  onToggleBookmark={onToggleBookmark}
                  onTextSelect={onTextSelect}
                />
              </div>
            );
          })}

          {/* ================= 4. BACK ENDPAPER ================= */}
          <div
            className="st-book-page page-endpaper overflow-hidden select-none"
            data-density="hard"
            style={{
              backgroundColor: isDark ? '#1F2228' : '#F5EEDC',
              color: isDark ? '#A0A4B2' : '#6B5A47',
            }}
          >
            <div className="w-full h-full p-8 flex flex-col justify-between items-center text-center relative border border-current/10">
              <div className="text-xs font-mono opacity-50">FINIS</div>
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-full border border-current/20 flex items-center justify-center mx-auto text-lg font-serif">
                  ❖
                </div>
                <p className="font-editorial text-lg">Thank you for reading</p>
                <p className="text-xs opacity-60">Created with Pustakalya Reader</p>
              </div>
              <div className="text-xs opacity-40 font-mono">PUSTAKALYA PRESS</div>
            </div>
          </div>

          {/* ================= 5. BACK COVER (Hardcover) ================= */}
          <div
            className="st-book-page page-cover page-cover-bottom overflow-hidden rounded-r-md rounded-l-2xl select-none"
            data-density="hard"
            style={{
              backgroundColor: coverBg,
              color: '#FFFFFF',
              boxShadow: 'inset 0 0 40px rgba(0,0,0,0.5), inset -4px 0 10px rgba(255,255,255,0.15)',
            }}
          >
            <div className="w-full h-full p-8 flex flex-col justify-between items-center text-center relative border-4 border-[#D4AF37]/40 rounded-xl m-2 sm:m-3">
              <div className="pt-4 text-[#D4AF37] font-editorial text-sm tracking-widest uppercase">
                {book.title}
              </div>
              <div className="space-y-3 max-w-xs text-xs text-[#E5E7EB] font-reading leading-relaxed">
                <p>"{book.description || `A timeless masterpiece by ${book.author}.`}"</p>
              </div>
              <div className="pb-4 space-y-1">
                <div className="font-mono text-xs tracking-widest text-[#D4AF37]">
                  ISBN 978-0-19-953556-9
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Tactile Instructions Hint (Gentle pill that shows corner hint) */}
      <div className="mt-4 flex items-center gap-4 text-xs text-[#787670] select-none font-ui">
        <span className="flex items-center gap-1.5 bg-black/5 dark:bg-white/5 px-3 py-1 rounded-full">
          <span>💡 Tip: Click, drag, or hover over corners to curl & turn pages</span>
        </span>
      </div>
    </div>
  );
};

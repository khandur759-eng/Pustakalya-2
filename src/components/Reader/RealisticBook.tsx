import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { PageFlip } from 'page-flip';
import { Book, Highlight, ReaderSettings, RibbonColor } from '../../types/book';
import { playPageTurnSound } from '../../utils/audio';
import { Sparkles, Bookmark as BookmarkIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { MultiRibbonBookmarks } from './MultiRibbonBookmarks';

// Helper function to render text with highlighted segments
function renderHighlightedText(text: string, highlights: Highlight[]) {
  if (!highlights || highlights.length === 0 || !text) return text;
  
  const matches: { start: number; end: number; highlight: Highlight }[] = [];
  
  highlights.forEach(h => {
    if (!h.text) return;
    const hText = h.text.trim();
    if (!hText) return;
    
    let searchIndex = 0;
    const lowerText = text.toLowerCase();
    const lowerHText = hText.toLowerCase();
    
    while (searchIndex < text.length) {
      const idx = lowerText.indexOf(lowerHText, searchIndex);
      if (idx === -1) break;
      matches.push({
        start: idx,
        end: idx + hText.length,
        highlight: h,
      });
      searchIndex = idx + hText.length;
    }
  });

  if (matches.length === 0) return text;

  // Sort matches by start index
  matches.sort((a, b) => a.start - b.start);

  // Filter overlapping highlights
  const nonOverlapping: { start: number; end: number; highlight: Highlight }[] = [];
  let currentEnd = 0;
  for (const m of matches) {
    if (m.start >= currentEnd) {
      nonOverlapping.push(m);
      currentEnd = m.end;
    }
  }

  const elements: React.ReactNode[] = [];
  let lastIndex = 0;

  const colorStyles: Record<string, string> = {
    amber: 'bg-amber-200/80 dark:bg-amber-500/40 text-amber-950 dark:text-amber-100 rounded-[2px] px-0.5 border-b border-amber-400/60',
    lavender: 'bg-indigo-200/80 dark:bg-indigo-500/40 text-indigo-950 dark:text-indigo-100 rounded-[2px] px-0.5 border-b border-indigo-400/60',
    mint: 'bg-emerald-200/80 dark:bg-emerald-500/40 text-emerald-950 dark:text-emerald-100 rounded-[2px] px-0.5 border-b border-emerald-400/60',
    rose: 'bg-rose-200/80 dark:bg-rose-500/40 text-rose-950 dark:text-rose-100 rounded-[2px] px-0.5 border-b border-rose-400/60',
  };

  nonOverlapping.forEach((m, i) => {
    if (m.start > lastIndex) {
      elements.push(text.substring(lastIndex, m.start));
    }
    const chunk = text.substring(m.start, m.end);
    const colorClass = colorStyles[m.highlight.color] || colorStyles.amber;
    elements.push(
      <mark
        key={`hl-${i}`}
        className={`font-inherit ${colorClass} transition-colors inline`}
        title={m.highlight.note ? `Note: ${m.highlight.note}` : 'Highlighted'}
      >
        {chunk}
      </mark>
    );
    lastIndex = m.end;
  });

  if (lastIndex < text.length) {
    elements.push(text.substring(lastIndex));
  }

  return elements;
}

interface Props {
  book: Book;
  currentPage: number;
  totalPages: number;
  pages: string[];
  settings: ReaderSettings;
  isDouble?: boolean;
  isFocusMode?: boolean;
  onPageChange: (pageNum: number) => void;
  onTextSelect?: (text: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onToggleRibbon?: (color: RibbonColor) => void;
}

export const RealisticBook: React.FC<Props> = ({
  book,
  currentPage,
  totalPages,
  pages,
  settings,
  isDouble = false,
  isFocusMode = false,
  onPageChange,
  onTextSelect,
  isBookmarked = false,
  onToggleBookmark,
  onToggleRibbon,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bookPagesContainerRef = useRef<HTMLDivElement>(null);
  const templatesContainerRef = useRef<HTMLDivElement>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const isTurningRef = useRef(false);
  const onPageChangeRef = useRef(onPageChange);
  onPageChangeRef.current = onPageChange;

  const playSoundRef = useRef(settings.pageTurnSound !== false);
  playSoundRef.current = settings.pageTurnSound !== false;

  // Window resize state for responsive book page sizing
  const [dimensions, setDimensions] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = dimensions.width < 640;
  const isTablet = dimensions.width >= 640 && dimensions.width < 1024;

  // Prepare page text data
  const pageData = useMemo(() => {
    if (pages && pages.length > 0) {
      return pages;
    }
    return Array.from({ length: totalPages }, (_, i) => {
      const pNum = i + 1;
      const ch = book.chapters?.slice().reverse().find(c => c.pageNumber <= pNum);
      const chTitle = ch ? ch.title : `Chapter ${pNum}`;
      return `${chTitle}\n\n${book.description || `Reading ${book.title} by ${book.author}.`}\n\n"Books are a uniquely portable magic."\n\nPage ${pNum} of ${totalPages}`;
    });
  }, [pages, totalPages, book]);

  // Handle text selection
  const handleMouseUp = useCallback(() => {
    if (!onTextSelect) return;
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) {
      onTextSelect(sel.toString().trim());
    }
  }, [onTextSelect]);

  // Theme styling definitions
  const themeClass = {
    light: 'theme-light bg-[#FAF8F5] text-[#24211D]',
    sepia: 'theme-sepia bg-[#F4ECD8] text-[#3D2E1E]',
    dark: 'theme-dark bg-[#1E2026] text-[#E4E7EB]',
    oled: 'theme-oled bg-[#0A0A0C] text-[#FFFFFF]',
  }[settings.theme || 'light'];

  const hardcoverCasingStyle = {
    light: 'bg-[#5C3A21] border-[#3E2413] shadow-[#3E2413]/30',
    sepia: 'bg-[#4A3319] border-[#2E1E0F] shadow-[#2E1E0F]/40',
    dark: 'bg-[#18191E] border-[#0D0E12] shadow-black/60',
    oled: 'bg-[#0E0E10] border-[#050506] shadow-black/80',
  }[settings.theme || 'light'];

  const paperBgStyle = {
    light: 'bg-[#FAF8F5] text-[#24211D]',
    sepia: 'bg-[#F4ECD8] text-[#3D2E1E]',
    dark: 'bg-[#1E2026] text-[#E4E7EB]',
    oled: 'bg-[#0E0E11] text-[#F3F3F3]',
  }[settings.theme || 'light'];

  const accentColorStyle = {
    light: 'text-[#5E6AD2]',
    sepia: 'text-[#8C5E3C]',
    dark: 'text-[#8A95FF]',
    oled: 'text-[#9AA5FF]',
  }[settings.theme || 'light'];

  const activeFontFamily = settings.fontFamily || 'Newsreader';
  const isLeftAlign = settings.alignment === 'left';
  const alignClass = isLeftAlign ? 'text-left' : 'realistic-book-text text-justify';

  // Calculate optical font size scaling per device so text scales accurately
  const opticalFontSize = useMemo(() => {
    const baseSize = settings.fontSize || 18;
    if (isMobile) {
      return Math.max(12, Math.round(baseSize * 0.85));
    }
    if (isTablet) {
      return Math.max(13, Math.round(baseSize * 0.92));
    }
    return Math.max(13, baseSize);
  }, [settings.fontSize, isMobile, isTablet]);

  const opticalLineHeight = useMemo(() => {
    const base = settings.lineHeight || 1.7;
    if (isMobile) return Math.max(1.35, base - 0.1);
    return base;
  }, [settings.lineHeight, isMobile]);

  const opticalLetterSpacing = `${settings.letterSpacing || 0}px`;

  // Margin calculations for Verso / Recto page bindings
  const getPaddingClasses = useCallback((isVerso: boolean) => {
    const margins = settings.margins || 'normal';
    if (isDouble && !isMobile) {
      if (margins === 'compact') {
        return isVerso
          ? 'pl-3 sm:pl-4 md:pl-5 pr-4 sm:pr-5 md:pr-6 pt-2 sm:pt-3 pb-2 sm:pb-3'
          : 'pr-3 sm:pr-4 md:pr-5 pl-4 sm:pl-5 md:pl-6 pt-2 sm:pt-3 pb-2 sm:pb-3';
      }
      if (margins === 'spacious') {
        return isVerso
          ? 'pl-6 sm:pl-8 md:pl-10 pr-8 sm:pr-11 md:pr-12 pt-4 sm:pt-6 pb-4 sm:pb-5'
          : 'pr-6 sm:pr-8 md:pr-10 pl-8 sm:pl-11 md:pl-12 pt-4 sm:pt-6 pb-4 sm:pb-5';
      }
      // normal
      return isVerso
        ? 'pl-5 sm:pl-7 md:pl-8 pr-7 sm:pr-9 md:pr-10 pt-3 sm:pt-5 pb-3 sm:pb-4'
        : 'pr-5 sm:pr-7 md:pr-8 pl-7 sm:pl-9 md:pl-10 pt-3 sm:pt-5 pb-3 sm:pb-4';
    }
    // Single page mode
    if (margins === 'compact') {
      return 'px-2.5 sm:px-4 md:px-6 pt-2 sm:pt-3 pb-2 sm:pb-3';
    }
    if (margins === 'spacious') {
      return 'px-5 sm:px-9 md:px-12 pt-4 sm:pt-7 pb-4 sm:pb-6';
    }
    return 'px-4 sm:px-7 md:px-9 pt-3 sm:pt-5 pb-3 sm:pb-4';
  }, [isDouble, isMobile, settings.margins]);

  // Sizing calculation for book container & PageFlip
  const bookDimensions = useMemo(() => {
    const vh = dimensions.height;
    const vw = dimensions.width;
    const mobile = vw < 640;
    const tablet = vw >= 640 && vw < 1024;

    if (isFocusMode) {
      // In focus mode, utilize full screen space edge-to-edge
      const targetHeight = Math.max(500, Math.min(1000, Math.round(vh - (mobile ? 24 : 48))));
      const targetPageWidth = isDouble && !mobile
        ? Math.min(620, Math.round((vw - (tablet ? 40 : 64)) / 2))
        : Math.min(780, Math.round(vw - (mobile ? 16 : 48)));
      return {
        pageWidth: Math.max(300, targetPageWidth),
        pageHeight: targetHeight,
      };
    }

    // Standard mode with elegant margins
    const targetHeight = Math.max(480, Math.min(840, Math.round(vh - (mobile ? 180 : 210))));
    const targetPageWidth = isDouble && !mobile
      ? (tablet ? 430 : 500)
      : mobile ? Math.min(380, vw - 32) : (tablet ? 450 : 530);

    return {
      pageWidth: Math.max(280, targetPageWidth),
      pageHeight: targetHeight,
    };
  }, [dimensions, isDouble, isFocusMode]);

  // Physical page stacks thickness calculation
  const totalSafePages = Math.max(1, totalPages);
  const leftStackWidth = Math.max(2, Math.min(20, Math.round((currentPage / totalSafePages) * 20)));
  const rightStackWidth = Math.max(2, Math.min(20, Math.round(((totalSafePages - currentPage) / totalSafePages) * 20)));

  // Initialize PageFlip instance with isolated mounting container & cloned nodes
  useEffect(() => {
    const bookContainer = bookPagesContainerRef.current;
    const templatesContainer = templatesContainerRef.current;
    if (!bookContainer || !templatesContainer) return;

    let pageFlipInstance: PageFlip | null = null;
    let mountDiv: HTMLDivElement | null = null;

    const timer = setTimeout(() => {
      try {
        const pageElements = templatesContainer.querySelectorAll('.realistic-page');
        if (!pageElements || pageElements.length === 0) return;

        // Clean out any previous children in mounting container
        bookContainer.innerHTML = '';

        // Create disposable child container that PageFlip can safely destroy without affecting React DOM tree
        mountDiv = document.createElement('div');
        mountDiv.className = 'st-page-flip-book w-full h-full';
        bookContainer.appendChild(mountDiv);

        // Clone page elements so React's template tree remains completely untouched
        const clonedPages = Array.from(pageElements).map(el => (el as HTMLElement).cloneNode(true) as HTMLElement);

        const mobileMode = window.innerWidth < 640;

        pageFlipInstance = new PageFlip(mountDiv, {
          width: bookDimensions.pageWidth,
          height: bookDimensions.pageHeight,
          size: 'stretch',
          minWidth: 260,
          maxWidth: 900,
          minHeight: 380,
          maxHeight: 1200,
          maxShadowOpacity: settings.theme === 'dark' || settings.theme === 'oled' ? 0.7 : 0.35,
          showCover: false,
          mobileScrollSupport: false,
          useMouseEvents: true,
          clickEventForward: true,
          swipeDistance: 12, // Ultra responsive touch gesture response
          drawShadow: true,
          flippingTime: 380, // Snappy realistic flip
          usePortrait: !isDouble || mobileMode,
          startPage: Math.max(0, Math.min(pageData.length - 1, currentPage - 1)),
          startZIndex: 5,
          autoSize: true,
        });

        pageFlipInstance.loadFromHTML(clonedPages as any);

        pageFlipInstance.on('flip', (e: any) => {
          isTurningRef.current = true;
          const targetIndex = (e.data as number) + 1;
          onPageChangeRef.current(targetIndex);
          if (playSoundRef.current) {
            playPageTurnSound('crisp');
          }
        });

        pageFlipInstance.on('changeState', (e: any) => {
          if (e.data === 'flipping' || e.data === 'user_fold') {
            isTurningRef.current = true;
          } else if (e.data === 'read') {
            isTurningRef.current = false;
          }
        });

        pageFlipRef.current = pageFlipInstance;
      } catch (err) {
        console.warn('PageFlip init error:', err);
      }
    }, 40);

    return () => {
      clearTimeout(timer);
      if (pageFlipInstance) {
        try {
          pageFlipInstance.destroy();
        } catch {
          // ignore
        }
      }
      pageFlipRef.current = null;
      if (bookContainer) {
        bookContainer.innerHTML = '';
      }
    };
  }, [
    isDouble,
    isFocusMode,
    book.id,
    pageData.length,
    settings.theme,
    settings.fontFamily,
    settings.fontSize,
    settings.lineHeight,
    settings.alignment,
    settings.letterSpacing,
    settings.margins,
    settings.pageWidth,
    settings.paragraphStyle,
    settings.showDropCap,
    bookDimensions.pageWidth,
    bookDimensions.pageHeight,
  ]);

  // Smoothly turn to page when currentPage changes from external UI
  useEffect(() => {
    if (pageFlipRef.current && !isTurningRef.current) {
      try {
        const currentInstancePage = pageFlipRef.current.getCurrentPageIndex() + 1;
        if (currentInstancePage !== currentPage) {
          pageFlipRef.current.turnToPage(Math.max(0, currentPage - 1));
        }
      } catch {
        // ignore
      }
    }
  }, [currentPage]);

  // Turn page helpers for floating corner click buttons
  const turnNext = () => {
    if (pageFlipRef.current) {
      pageFlipRef.current.flipNext('top');
    }
  };

  const turnPrev = () => {
    if (pageFlipRef.current) {
      pageFlipRef.current.flipPrev('top');
    }
  };

  const handleRibbonToggle = (color: RibbonColor) => {
    if (onToggleRibbon) {
      onToggleRibbon(color);
    } else if (onToggleBookmark) {
      onToggleBookmark();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full flex flex-col items-center justify-center select-text transition-all duration-300 ${
        isFocusMode ? 'py-1 sm:py-2' : 'py-2 sm:py-4'
      } ${themeClass}`}
      onMouseUp={handleMouseUp}
    >
      {/* Outer Hardcover Frame Backdrop */}
      <div 
        className={`relative w-full transition-all duration-300 ${
          isFocusMode
            ? 'max-w-5xl lg:max-w-6xl rounded-[20px] sm:rounded-[28px] p-2 sm:p-4 md:p-5 border-2 sm:border-3'
            : 'max-w-5xl rounded-[24px] sm:rounded-[32px] p-2 sm:p-4 md:p-6 border-2 sm:border-4'
        } ${hardcoverCasingStyle} shadow-2xl`}
        style={{
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.05) inset',
        }}
      >
        {/* Embossed Corner Brass Ornaments */}
        {!isFocusMode && (
          <>
            <div className="hidden sm:block absolute top-2 left-2 w-7 h-7 border-t-2 border-l-2 border-[#D4AF37]/50 rounded-tl-lg pointer-events-none" />
            <div className="hidden sm:block absolute top-2 right-2 w-7 h-7 border-t-2 border-r-2 border-[#D4AF37]/50 rounded-tr-lg pointer-events-none" />
            <div className="hidden sm:block absolute bottom-2 left-2 w-7 h-7 border-b-2 border-l-2 border-[#D4AF37]/50 rounded-bl-lg pointer-events-none" />
            <div className="hidden sm:block absolute bottom-2 right-2 w-7 h-7 border-b-2 border-r-2 border-[#D4AF37]/50 rounded-br-lg pointer-events-none" />

            {/* Woven Spine Headbands (Top & Bottom) */}
            <div className="hidden sm:block absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-2 rounded-t-sm bg-gradient-to-r from-[#8B1E1E] via-[#E5A93C] to-[#8B1E1E] shadow-sm z-10 pointer-events-none" />
            <div className="hidden sm:block absolute -bottom-2 left-1/2 -translate-x-1/2 w-12 h-2 rounded-b-sm bg-gradient-to-r from-[#8B1E1E] via-[#E5A93C] to-[#8B1E1E] shadow-sm z-10 pointer-events-none" />
          </>
        )}

        {/* Physical Stack Depth Edges (Left & Right Rim) */}
        <div 
          className="hidden sm:block absolute top-6 bottom-6 left-1 rounded-l-xs stacked-page-edge-left transition-all duration-300 opacity-80"
          style={{ width: `${leftStackWidth}px` }}
          title={`Left stack thickness: ${currentPage} pages`}
        />
        <div 
          className="hidden sm:block absolute top-6 bottom-6 right-1 rounded-r-xs stacked-page-edge-right transition-all duration-300 opacity-80"
          style={{ width: `${rightStackWidth}px` }}
          title={`Right stack thickness: ${totalPages - currentPage} pages remaining`}
        />

        {/* Multi-Ribbon Bookmarks (Crimson, Navy, Emerald) */}
        <MultiRibbonBookmarks
          currentPage={currentPage}
          bookmarks={book.bookmarks || []}
          onToggleRibbon={handleRibbonToggle}
          onJumpToPage={onPageChange}
        />

        {/* ================= VISIBLE PAGE-FLIP MOUNT CONTAINER ================= */}
        <div 
          ref={bookPagesContainerRef}
          className={`book-pages-wrapper relative w-full overflow-hidden shadow-inner ${
            isFocusMode ? 'rounded-none sm:rounded-[18px]' : 'rounded-[14px] sm:rounded-[20px]'
          }`}
          style={{
            height: `${bookDimensions.pageHeight}px`,
            minHeight: `${bookDimensions.pageHeight}px`,
          }}
        />

        {/* ================= HIDDEN REACT TEMPLATE PAGES (Source for cloning, never touched by PageFlip DOM) ================= */}
        <div ref={templatesContainerRef} className="hidden" aria-hidden="true">
          {pageData.map((content, idx) => {
            const pageNum = idx + 1;
            const isVerso = pageNum % 2 === 0;
            const paragraphs = content.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
            const currentChapter = book.chapters?.slice().reverse().find(c => c.pageNumber <= pageNum);
            const isChapterFirstPage = !!book.chapters?.find(c => c.pageNumber === pageNum) || pageNum === 1;

            // Margin calculations for Verso / Recto page bindings
            const paddingClasses = getPaddingClasses(isVerso);

            // Get annotations and highlights for this page
            const pageAnnotation = (book.annotations || []).find(a => a.pageNumber === pageNum);
            const pageHighlights = (book.highlights || []).filter(h => h.pageNumber === pageNum);

            return (
              <div
                key={`book-page-${pageNum}`}
                className={`realistic-page paper-fibers-texture deckle-edge-trim ${paperBgStyle} ${paddingClasses} flex flex-col justify-between relative overflow-hidden transition-colors duration-200`}
                data-density="soft"
                style={{
                  fontFamily: activeFontFamily,
                  fontSize: `${opticalFontSize}px`,
                  lineHeight: opticalLineHeight,
                  letterSpacing: opticalLetterSpacing,
                  textAlign: isLeftAlign ? 'left' : 'justify',
                }}
              >
                {/* Book Gutter Shadow along binding */}
                {isDouble && !isMobile && (
                  <div 
                    className={`absolute top-0 bottom-0 pointer-events-none z-10 ${
                      isVerso 
                        ? 'right-0 w-8 sm:w-12 bg-gradient-to-l from-black/10 dark:from-black/40 to-transparent' 
                        : 'left-0 w-8 sm:w-12 bg-gradient-to-r from-black/10 dark:from-black/40 to-transparent'
                    }`}
                  />
                )}

                {/* Lightweight SVG Layer for Saved Drawing Strokes */}
                {pageAnnotation?.strokes && pageAnnotation.strokes.length > 0 && (
                  <svg 
                    className="absolute inset-0 w-full h-full pointer-events-none z-20" 
                    viewBox="0 0 1000 1000" 
                    preserveAspectRatio="none"
                  >
                    {pageAnnotation.strokes.map((stroke, sIdx) => {
                      if (!stroke.points || stroke.points.length < 2) return null;
                      const d = stroke.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x * 1000} ${p.y * 1000}`).join(' ');
                      return (
                        <path
                          key={sIdx}
                          d={d}
                          stroke={stroke.color}
                          strokeWidth={stroke.width * (stroke.tool === 'highlighter' ? 6 : 2.5)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                          opacity={stroke.opacity ?? (stroke.tool === 'highlighter' ? 0.35 : 0.95)}
                        />
                      );
                    })}
                  </svg>
                )}

                {/* Running Header */}
                <header className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-1.5 text-[10px] sm:text-xs font-serif uppercase tracking-widest opacity-60 select-none shrink-0 mb-2">
                  {isDouble && !isMobile ? (
                    isVerso ? (
                      <>
                        <span className="truncate max-w-[70%] font-semibold">{book.author}</span>
                        <span className="font-mono text-[10px] opacity-75">{pageNum}</span>
                      </>
                    ) : (
                      <>
                        <span className="font-mono text-[10px] opacity-75">{pageNum}</span>
                        <span className="truncate max-w-[70%] italic">{currentChapter ? currentChapter.title : book.title}</span>
                      </>
                    )
                  ) : (
                    <>
                      <span className="truncate max-w-[65%] font-serif">{book.title}</span>
                      <span className="font-mono text-[10px] opacity-75">{pageNum}</span>
                    </>
                  )}
                </header>

                {/* Page Text Body - strictly bounded so text never overflows the page boundary */}
                <main 
                  className={`flex-1 overflow-hidden flex flex-col justify-start space-y-0 ${alignClass}`}
                  style={{
                    fontFamily: activeFontFamily,
                    fontSize: `${opticalFontSize}px`,
                    lineHeight: opticalLineHeight,
                    letterSpacing: opticalLetterSpacing,
                    textAlign: isLeftAlign ? 'left' : 'justify',
                  }}
                >
                  {paragraphs.map((p, pIdx) => {
                    const isFirstParagraph = pIdx === 0;
                    const isHeading = p.startsWith('Chapter') || p.startsWith('CHAPTER') || p.startsWith('Part ') || p.startsWith('PART ');

                    if (isHeading) {
                      return (
                        <div key={pIdx} className="text-center py-1 mb-1.5 shrink-0">
                          <span className={`text-[10px] sm:text-xs font-serif uppercase tracking-widest font-semibold ${accentColorStyle}`}>
                            {p}
                          </span>
                          <div className="flex items-center justify-center gap-1.5 opacity-30 text-[9px] mt-0.5 select-none">
                            <span>—</span>
                            <span>❦</span>
                            <span>—</span>
                          </div>
                        </div>
                      );
                    }

                    // Chapter start drop cap on the very first page or chapter opening
                    const showDropCap = isFirstParagraph && isChapterFirstPage && settings.showDropCap !== false;

                    if (showDropCap) {
                      const firstLetter = p.charAt(0);
                      const restOfText = p.slice(1);
                      return (
                        <p 
                          key={pIdx}
                          className={`mb-1.5 leading-relaxed relative ${alignClass} ${
                            settings.paragraphStyle === 'spaced' ? 'mb-2.5' : 'mb-1'
                          }`}
                          style={{
                            fontFamily: activeFontFamily,
                            letterSpacing: opticalLetterSpacing,
                          }}
                        >
                          <span className={`float-left text-3xl sm:text-4xl md:text-5xl font-editorial font-bold ${accentColorStyle} pr-2 pt-0.5 leading-none select-none drop-shadow-xs`}>
                            {firstLetter}
                          </span>
                          {renderHighlightedText(restOfText, pageHighlights)}
                        </p>
                      );
                    }

                    // Classical Book Paragraph with First-line Indent or Spaced Style
                    const isSpaced = settings.paragraphStyle === 'spaced';
                    const indentClass = isSpaced ? 'mb-2 sm:mb-2.5' : isFirstParagraph ? 'mb-1' : 'book-indent-para';

                    return (
                      <p 
                        key={pIdx}
                        className={`leading-relaxed transition-colors duration-150 ${alignClass} ${indentClass}`}
                        style={{
                          fontFamily: activeFontFamily,
                          letterSpacing: opticalLetterSpacing,
                        }}
                      >
                        {renderHighlightedText(p, pageHighlights)}
                      </p>
                    );
                  })}
                </main>

                {/* Running Footer Folio */}
                <footer className="pt-1.5 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[9px] sm:text-xs font-mono opacity-50 select-none shrink-0 mt-1">
                  <span className="truncate max-w-[120px] sm:max-w-[180px]">{book.title}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif text-[10px]">❦</span>
                    <span>{pageNum}</span>
                  </div>
                </footer>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Left/Right Navigation Hints */}
      <button
        onClick={turnPrev}
        className="hidden md:flex absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-lg items-center justify-center text-current opacity-70 hover:opacity-100 hover:scale-110 active:scale-95 transition-all cursor-pointer z-30"
        title="Previous Page"
        aria-label="Previous Page"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={turnNext}
        className="hidden md:flex absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-lg items-center justify-center text-current opacity-70 hover:opacity-100 hover:scale-110 active:scale-95 transition-all cursor-pointer z-30"
        title="Next Page"
        aria-label="Next Page"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Bottom Gesture guide */}
      {!isFocusMode && (
        <div className="flex items-center justify-center w-full max-w-5xl px-4 mt-3 select-none">
          <div className="flex items-center gap-2 text-[11px] font-mono opacity-60">
            <Sparkles className="w-3.5 h-3.5 text-[#5E6AD2]" />
            <span>Grab any corner to curl & flip • Stack depth reflects page {currentPage} of {totalPages}</span>
          </div>
        </div>
      )}
    </div>
  );
};

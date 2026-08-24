import React, { useEffect, useRef } from 'react';
import { ReaderSettings, Book, Highlight } from '../../types/book';
import { Bookmark } from 'lucide-react';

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

  matches.sort((a, b) => a.start - b.start);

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
  pages: string[];
  currentPage: number;
  totalPages: number;
  settings: ReaderSettings;
  onPageVisible: (pageNumber: number) => void;
  onTextSelect?: (selectedText: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export const ContinuousPageView: React.FC<Props> = ({
  book,
  pages,
  currentPage,
  totalPages,
  settings,
  onPageVisible,
  onTextSelect,
  isBookmarked,
  onToggleBookmark,
}) => {
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Theme styling rules
  const themeStyles = {
    light: {
      card: 'bg-[#FAF7EE] text-[#1E201E] border-[#E8E3D5]',
      accent: 'text-[#5E6AD2]',
      ribbon: 'bg-[#E11D48] text-white',
      shadow: '0 10px 30px -10px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04)',
      runningHeader: 'text-[#8A8880] border-[#E8E3D5]',
      divider: 'border-[#E8E3D5]',
    },
    sepia: {
      card: 'bg-[#F5EEDC] text-[#362719] border-[#E2D5BE]',
      accent: 'text-[#8C5E3C]',
      ribbon: 'bg-[#B91C1C] text-white',
      shadow: '0 10px 30px -10px rgba(60, 40, 20, 0.15), 0 0 0 1px rgba(60, 40, 20, 0.05)',
      runningHeader: 'text-[#8C7A65] border-[#E2D5BE]',
      divider: 'border-[#E2D5BE]',
    },
    dark: {
      card: 'bg-[#22242B] text-[#DEDFE5] border-[#31343D]',
      accent: 'text-[#8A95FF]',
      ribbon: 'bg-[#6366F1] text-white',
      shadow: '0 10px 30px -10px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.05)',
      runningHeader: 'text-[#7D8190] border-[#31343D]',
      divider: 'border-[#31343D]',
    },
    oled: {
      card: 'bg-[#0E0E10] text-[#D0D0D4] border-[#222226]',
      accent: 'text-[#9AA5FF]',
      ribbon: 'bg-[#818CF8] text-white',
      shadow: '0 10px 30px -10px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(255, 255, 255, 0.05)',
      runningHeader: 'text-[#686870] border-[#222226]',
      divider: 'border-[#222226]',
    },
  }[settings.theme];

  // Font family and sizing
  const fontStyle = {
    fontFamily: settings.fontFamily || 'Newsreader',
    fontSize: `${settings.fontSize}px`,
    lineHeight: settings.lineHeight || 1.75,
    letterSpacing: `${settings.letterSpacing || 0}px`,
    textAlign: (settings.alignment === 'left' ? 'left' : 'justify') as any,
  };

  const alignClass = settings.alignment === 'left' ? 'text-left' : 'text-justify realistic-book-text';

  // Max width container calculation
  const maxWidthClass = {
    narrow: 'max-w-xl',
    medium: 'max-w-3xl',
    wide: 'max-w-4xl',
  }[settings.pageWidth || 'medium'];

  // Track active page via IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageIndex = Number(entry.target.getAttribute('data-page-num'));
            if (pageIndex && pageIndex > 0) {
              onPageVisible(pageIndex);
            }
          }
        });
      },
      {
        rootMargin: '-30% 0px -50% 0px',
        threshold: 0.1,
      }
    );

    pageRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pages.length, onPageVisible]);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 2 && onTextSelect) {
      onTextSelect(selection.toString().trim());
    }
  };

  // Safe fallback if pages array is empty
  const renderPages = pages.length > 0 ? pages : Array.from({ length: totalPages }, (_, i) => `Page ${i + 1} content...`);

  return (
    <div 
      onMouseUp={handleMouseUp}
      className={`w-full ${maxWidthClass} mx-auto px-4 sm:px-8 py-6 space-y-12 select-text transition-all duration-300`}
    >
      {renderPages.map((pageText, idx) => {
        const pageNum = idx + 1;
        const matchingChapter = book.chapters?.find((c) => c.pageNumber === pageNum);
        const activeChapter = matchingChapter || book.chapters?.slice().reverse().find((c) => c.pageNumber <= pageNum) || book.chapters?.[0];
        const chapterIdx = activeChapter && book.chapters ? book.chapters.indexOf(activeChapter) + 1 : 1;
        const isChapterStart = !!matchingChapter || pageNum === 1;
        const rawParagraphs = pageText ? pageText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : [];
        const isCurrentPageBookmarked = isBookmarked && currentPage === pageNum;

        return (
          <article
            key={pageNum}
            ref={(el) => (pageRefs.current[idx] = el)}
            data-page-num={pageNum}
            id={`continuous-page-${pageNum}`}
            className={`p-8 sm:p-14 rounded-3xl border relative transition-all duration-300 ${themeStyles.card}`}
            style={{ boxShadow: themeStyles.shadow }}
          >
            {/* Hanging Ribbon for Bookmarked Page */}
            {isCurrentPageBookmarked && (
              <div
                onClick={onToggleBookmark}
                className={`absolute top-0 right-10 sm:right-14 w-7 sm:w-8 h-20 ${themeStyles.ribbon} shadow-lg z-30 flex flex-col justify-between items-center cursor-pointer transition-all hover:h-24 select-none`}
                title="Bookmarked Page - Click to remove"
              >
                <Bookmark className="w-4 h-4 mt-2 fill-current" />
                <div className="w-0 h-0 border-x-[14px] sm:border-x-[16px] border-x-transparent border-b-[10px] border-b-transparent mb-[-10px]" />
              </div>
            )}

            {/* Chapter Headpiece or Running Header */}
            {isChapterStart ? (
              <div className="text-center space-y-3 pt-2 pb-6 border-b border-black/5 mb-8">
                <div className="flex items-center justify-center gap-4">
                  <span className="h-[1px] w-14 bg-current opacity-25" />
                  <span className="font-editorial text-2xl sm:text-3xl font-semibold tracking-wider uppercase">
                    Chapter {chapterIdx}
                  </span>
                  <span className="h-[1px] w-14 bg-current opacity-25" />
                </div>

                <div className="flex items-center justify-center gap-2 text-xs opacity-40 select-none">
                  <span>—</span>
                  <span>◇</span>
                  <span>—</span>
                </div>

                <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight pt-1">
                  {activeChapter?.title || 'Chapter ' + chapterIdx}
                </h2>

                <div className={`${themeStyles.accent} opacity-80 text-lg select-none py-1 flex items-center justify-center gap-2`}>
                  <span className="text-xs opacity-40">❖</span>
                  <span>❖</span>
                  <span className="text-xs opacity-40">❖</span>
                </div>
              </div>
            ) : (
              <div className={`flex items-center justify-between pb-4 mb-6 border-b ${themeStyles.runningHeader} select-none`}>
                <span className="text-xs sm:text-sm font-serif uppercase tracking-widest font-semibold truncate max-w-[45%]">
                  {book.title}
                </span>
                <span className="text-xs opacity-40">❖</span>
                <span className="text-xs sm:text-sm font-serif uppercase tracking-wider italic truncate max-w-[45%]">
                  {activeChapter?.title || 'Chapter ' + chapterIdx}
                </span>
              </div>
            )}

            {/* Paragraphs with Book Indentation */}
            <div
              className={`font-reading leading-relaxed ${
                settings.paragraphStyle === 'spaced' ? 'space-y-5' : 'space-y-1.5'
              }`}
              style={fontStyle}
            >
              {rawParagraphs.map((para, pIdx) => {
                const pageHighlights = (book.highlights || []).filter(h => h.pageNumber === pageNum);
                const isFirstParaOfChapter = pIdx === 0 && isChapterStart && settings.showDropCap !== false;
                if (isFirstParaOfChapter) {
                  const firstLetter = para.charAt(0);
                  const restOfText = para.slice(1);
                  return (
                    <p key={pIdx} className={`leading-relaxed relative ${alignClass}`}>
                      <span
                        className={`float-left text-5xl sm:text-6xl font-editorial font-bold ${themeStyles.accent} pr-3 pt-1 leading-none select-none drop-shadow-xs`}
                      >
                        {firstLetter}
                      </span>
                      {renderHighlightedText(restOfText, pageHighlights)}
                    </p>
                  );
                }

                return (
                  <p
                    key={pIdx}
                    className={`leading-relaxed ${alignClass} ${
                      settings.paragraphStyle === 'spaced' ? '' : pIdx === 0 && isChapterStart ? '' : 'book-indent-para'
                    }`}
                  >
                    {renderHighlightedText(para, pageHighlights)}
                  </p>
                );
              })}
            </div>

            {/* Page Bottom Marker */}
            <div className="pt-10 text-center select-none space-y-1">
              <div className={`${themeStyles.accent} opacity-60 text-sm font-serif select-none`}>
                ❦
              </div>
              <p className="text-xs sm:text-sm font-mono opacity-45 tracking-widest">
                — {pageNum} of {totalPages} —
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
};

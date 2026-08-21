import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ReaderSettings, Book } from '../../types/book';
import { Bookmark } from 'lucide-react';

interface Props {
  book: Book;
  pageContent: string;
  pageNumber: number;
  totalPages: number;
  settings: ReaderSettings;
  turnDirection?: 'next' | 'prev' | null;
  onTextSelect?: (selectedText: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export const SinglePageView: React.FC<Props> = ({
  book,
  pageContent,
  pageNumber,
  totalPages,
  settings,
  turnDirection,
  onTextSelect,
  isBookmarked,
  onToggleBookmark,
}) => {
  // Determine if this page starts a chapter
  const matchingChapter = book.chapters?.find(c => c.pageNumber === pageNumber);
  const activeChapter = matchingChapter || book.chapters?.slice().reverse().find(c => c.pageNumber <= pageNumber) || book.chapters?.[0];
  const chapterIndex = activeChapter && book.chapters ? book.chapters.indexOf(activeChapter) + 1 : 1;
  const isChapterStart = !!matchingChapter || pageNumber === 1;

  // Split into clean paragraphs
  const rawParagraphs = pageContent ? pageContent.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean) : [];

  // Theme styling rules matching realistic book paper
  const themeStyles = {
    light: {
      casing: 'bg-[#E3DFD4] border-[#C8C2B3]',
      card: 'bg-[#FAF7EE] text-[#1E201E] border-[#E8E3D5]',
      accent: 'text-[#5E6AD2]',
      ribbon: 'bg-[#E11D48] text-white',
      shadow: '0 25px 60px -15px rgba(0, 0, 0, 0.16), 0 0 0 1px rgba(0, 0, 0, 0.05)',
      pageEdge: 'bg-[#EFECE0]',
      runningHeader: 'text-[#8A8880] border-[#E8E3D5]',
      gutter: 'linear-gradient(to right, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.02) 6%, transparent 18%)',
    },
    sepia: {
      casing: 'bg-[#D6C5A9] border-[#BFA987]',
      card: 'bg-[#F5EEDC] text-[#362719] border-[#E2D5BE]',
      accent: 'text-[#8C5E3C]',
      ribbon: 'bg-[#B91C1C] text-white',
      shadow: '0 25px 60px -15px rgba(60, 40, 20, 0.22), 0 0 0 1px rgba(60, 40, 20, 0.06)',
      pageEdge: 'bg-[#ECE0C8]',
      runningHeader: 'text-[#8C7A65] border-[#E2D5BE]',
      gutter: 'linear-gradient(to right, rgba(70,40,10,0.08) 0%, rgba(70,40,10,0.02) 6%, transparent 18%)',
    },
    dark: {
      casing: 'bg-[#141518] border-[#252830]',
      card: 'bg-[#22242B] text-[#DEDFE5] border-[#31343D]',
      accent: 'text-[#8A95FF]',
      ribbon: 'bg-[#6366F1] text-white',
      shadow: '0 25px 60px -15px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.05)',
      pageEdge: 'bg-[#191B20]',
      runningHeader: 'text-[#7D8190] border-[#31343D]',
      gutter: 'linear-gradient(to right, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.1) 6%, transparent 18%)',
    },
    oled: {
      casing: 'bg-[#000000] border-[#18181A]',
      card: 'bg-[#0E0E10] text-[#D0D0D4] border-[#222226]',
      accent: 'text-[#9AA5FF]',
      ribbon: 'bg-[#818CF8] text-white',
      shadow: '0 25px 60px -15px rgba(0, 0, 0, 0.98), 0 0 0 1px rgba(255, 255, 255, 0.06)',
      pageEdge: 'bg-[#060607]',
      runningHeader: 'text-[#686870] border-[#222226]',
      gutter: 'linear-gradient(to right, rgba(255,255,255,0.04) 0%, transparent 18%)',
    },
  }[settings.theme];

  // Font family mapping
  const fontStyle = {
    fontFamily: settings.fontFamily,
    fontSize: `${Math.max(18, settings.fontSize)}px`,
    lineHeight: settings.lineHeight || 1.75,
    letterSpacing: `${settings.letterSpacing || 0}px`,
    textAlign: settings.alignment as any,
  };

  const maxWidthClass = {
    narrow: 'max-w-xl',
    medium: 'max-w-2xl',
    wide: 'max-w-3xl',
  }[settings.pageWidth || 'medium'];

  const paddingClass = {
    compact: 'p-5 sm:p-9',
    normal: 'p-7 sm:p-14',
    spacious: 'p-8 sm:p-18',
  }[settings.margins || 'normal'];

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 2 && onTextSelect) {
      onTextSelect(selection.toString().trim());
    }
  };

  // Calculate simulated physical page thickness
  const progressRatio = pageNumber / Math.max(1, totalPages);
  const leftStackDepth = Math.max(2, Math.min(10, Math.round(progressRatio * 10)));
  const rightStackDepth = Math.max(2, Math.min(10, Math.round((1 - progressRatio) * 10)));

  // Animation variants with subtle realistic turn and GPU acceleration
  const pageVariants = {
    initial: (direction: 'next' | 'prev' | null) => ({
      opacity: 0,
      x: direction === 'next' ? 30 : direction === 'prev' ? -30 : 0,
      rotateY: direction === 'next' ? 4 : direction === 'prev' ? -4 : 0,
      scale: 0.985,
    }),
    animate: {
      opacity: 1,
      x: 0,
      rotateY: 0,
      scale: 1,
      transition: {
        duration: 0.32,
        ease: [0.22, 1, 0.36, 1],
      },
    },
    exit: (direction: 'next' | 'prev' | null) => ({
      opacity: 0,
      x: direction === 'next' ? -30 : direction === 'prev' ? 30 : 0,
      rotateY: direction === 'next' ? -4 : direction === 'prev' ? 4 : 0,
      scale: 0.985,
      transition: {
        duration: 0.26,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  };

  return (
    <div className="w-full flex justify-center py-2 sm:py-6 px-2 sm:px-6 select-text transition-all duration-300 [perspective:1400px]">
      {/* Physical Book Container with Outer Hardcover Backing */}
      <div className={`relative w-full ${maxWidthClass} group`}>
        
        {/* Physical Hardcover Casing Frame */}
        <div 
          className={`absolute -inset-2.5 sm:-inset-3.5 rounded-[28px] ${themeStyles.casing} border shadow-2xl -z-30 transition-colors duration-300`}
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.08) 0%, transparent 60%)'
          }}
        />

        {/* Physical Stacked Pages Edging on Left & Right */}
        <div 
          className={`absolute top-2 bottom-2 -left-1.5 rounded-l-md opacity-80 ${themeStyles.pageEdge} -z-10 book-page-stack-left transition-all duration-300`}
          style={{ width: `${leftStackDepth + 2}px` }}
        />
        <div 
          className={`absolute top-2 bottom-2 -right-1.5 rounded-r-md opacity-80 ${themeStyles.pageEdge} -z-10 book-page-stack-right transition-all duration-300`}
          style={{ width: `${rightStackDepth + 2}px` }}
        />

        {/* Hanging Satin Bookmark Ribbon with spring animation */}
        <AnimatePresence>
          {isBookmarked && (
            <motion.div 
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              onClick={onToggleBookmark}
              className={`absolute top-0 right-10 sm:right-14 w-7 sm:w-8 h-20 ${themeStyles.ribbon} shadow-lg z-30 flex flex-col justify-between items-center cursor-pointer transition-all hover:h-24 select-none group/ribbon`}
              title="Bookmarked Page - Click to remove"
            >
              <Bookmark className="w-4 h-4 mt-2 fill-current" />
              <div className="w-0 h-0 border-x-[14px] sm:border-x-[16px] border-x-transparent border-b-[10px] border-b-transparent mb-[-10px] drop-shadow-xs" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Single Page Leaf */}
        <AnimatePresence mode="wait" custom={turnDirection}>
          <motion.div
            key={pageNumber}
            custom={turnDirection}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onMouseUp={handleMouseUp}
            className={`w-full min-h-[640px] sm:min-h-[760px] ${paddingClass} rounded-[22px] border flex flex-col justify-between relative transition-colors duration-300 ${themeStyles.card}`}
            style={{
              boxShadow: themeStyles.shadow,
              background: `${themeStyles.gutter}`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Interactive Dog-Ear Bookmark Corner Fold (Top Right) */}
            <div
              onClick={onToggleBookmark}
              className={`absolute top-0 right-0 w-8 h-8 cursor-pointer transition-all duration-200 z-20 ${
                isBookmarked ? 'opacity-100' : 'opacity-0 group-hover:opacity-40 hover:opacity-100'
              }`}
              title={isBookmarked ? 'Remove Bookmark' : 'Bookmark this page'}
            >
              <div className={`w-full h-full ${isBookmarked ? 'bg-[#5E6AD2]/35' : 'bg-black/10'} dog-ear-corner shadow-inner transition-transform hover:scale-110`} />
            </div>

            {/* Top Paper Header */}
            <div className="space-y-6">
              
              {/* 1. If CHAPTER START: Render classical chapter headpiece */}
              {isChapterStart ? (
                <div className="text-center space-y-3 pt-2 pb-3">
                  <div className="flex items-center justify-center gap-4">
                    <span className="h-[1px] w-14 bg-current opacity-25" />
                    <span className="font-editorial text-2xl sm:text-3xl font-semibold tracking-wider uppercase">
                      Chapter {chapterIndex}
                    </span>
                    <span className="h-[1px] w-14 bg-current opacity-25" />
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs opacity-40 select-none">
                    <span>—</span>
                    <span>◇</span>
                    <span>—</span>
                  </div>

                  <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight pt-1">
                    {activeChapter?.title || 'Chapter ' + chapterIndex}
                  </h1>

                  <div className={`${themeStyles.accent} opacity-80 text-lg select-none py-1 flex items-center justify-center gap-2.5`}>
                    <span className="text-xs opacity-40">❖</span>
                    <span>❖</span>
                    <span className="text-xs opacity-40">❖</span>
                  </div>
                </div>
              ) : (
                /* 2. If CONTINUATION PAGE: Render Classical Book Running Header */
                <div className={`flex items-center justify-between pb-3.5 border-b ${themeStyles.runningHeader} select-none`}>
                  <span className="text-xs sm:text-sm font-serif uppercase tracking-widest font-semibold truncate max-w-[45%]">
                    {book.title}
                  </span>
                  <span className="text-xs opacity-40">❖</span>
                  <span className="text-xs sm:text-sm font-serif uppercase tracking-wider italic truncate max-w-[45%]">
                    {activeChapter?.title || 'Chapter ' + chapterIndex}
                  </span>
                </div>
              )}

              {/* Page Body Paragraphs with Real Book Indentation & Drop Cap */}
              <div 
                className={`font-reading leading-relaxed ${settings.paragraphStyle === 'spaced' ? 'space-y-5' : 'space-y-1.5'}`} 
                style={fontStyle}
              >
                {rawParagraphs.map((paragraph, index) => {
                  const isFirstParaOfChapter = index === 0 && isChapterStart && settings.showDropCap !== false;
                  
                  if (isFirstParaOfChapter) {
                    const firstLetter = paragraph.charAt(0);
                    const restOfText = paragraph.slice(1);

                    return (
                      <p 
                        key={index} 
                        className="leading-relaxed text-justify relative"
                      >
                        <span className={`float-left text-5xl sm:text-6xl font-editorial font-bold ${themeStyles.accent} pr-3 pt-1 leading-none select-none drop-shadow-xs`}>
                          {firstLetter}
                        </span>
                        {restOfText}
                      </p>
                    );
                  }

                  return (
                    <p 
                      key={index} 
                      className={`leading-relaxed text-justify ${
                        settings.paragraphStyle === 'spaced' ? '' : (index === 0 && isChapterStart ? '' : 'book-indent-para')
                      }`}
                    >
                      {paragraph}
                    </p>
                  );
                })}
              </div>

            </div>

            {/* Bottom Page Folio & Star Ornament */}
            <div className="pt-8 pb-1 text-center select-none space-y-1.5">
              <div className={`${themeStyles.accent} opacity-70 text-base font-serif select-none`}>
                ✳
              </div>
              <p className="text-xs sm:text-sm font-mono opacity-55 tracking-widest">
                — {pageNumber} —
              </p>
            </div>

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

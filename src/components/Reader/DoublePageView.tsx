import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ReaderSettings, Book } from '../../types/book';
import { Bookmark } from 'lucide-react';

interface Props {
  book: Book;
  leftPageContent: string;
  leftPageNumber: number;
  rightPageContent?: string;
  rightPageNumber?: number;
  totalPages: number;
  settings: ReaderSettings;
  turnDirection?: 'next' | 'prev' | null;
  onTextSelect?: (selectedText: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export const DoublePageView: React.FC<Props> = ({
  book,
  leftPageContent,
  leftPageNumber,
  rightPageContent,
  rightPageNumber,
  totalPages,
  settings,
  turnDirection,
  onTextSelect,
  isBookmarked,
  onToggleBookmark,
}) => {
  // Check chapter starts for Left and Right pages
  const leftChapter = book.chapters?.find(c => c.pageNumber === leftPageNumber);
  const activeLeftChapter = leftChapter || book.chapters?.slice().reverse().find(c => c.pageNumber <= leftPageNumber) || book.chapters?.[0];
  const leftChapterIdx = activeLeftChapter && book.chapters ? book.chapters.indexOf(activeLeftChapter) + 1 : 1;
  const isLeftChapterStart = !!leftChapter || leftPageNumber === 1;

  const rightChapter = rightPageNumber ? book.chapters?.find(c => c.pageNumber === rightPageNumber) : null;
  const activeRightChapter = rightChapter || (rightPageNumber ? book.chapters?.slice().reverse().find(c => c.pageNumber <= rightPageNumber) : null);
  const rightChapterIdx = activeRightChapter && book.chapters ? book.chapters.indexOf(activeRightChapter) + 1 : 1;
  const isRightChapterStart = !!rightChapter;

  const leftParagraphs = leftPageContent ? leftPageContent.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean) : [];
  const rightParagraphs = rightPageContent ? rightPageContent.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean) : [];

  // Theme styling matching physical open book
  const themeStyles = {
    light: {
      casing: 'bg-[#E3DFD4] border-[#C8C2B3]',
      card: 'bg-[#FAF7EE] text-[#1E201E] border-[#E8E3D5]',
      accent: 'text-[#5E6AD2]',
      ribbon: 'bg-[#E11D48] text-white',
      shadow: '0 30px 70px -15px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(0, 0, 0, 0.05)',
      pageEdge: 'bg-[#EFECE0]',
      runningHeader: 'text-[#8A8880] border-[#E8E3D5]',
      crease: 'bg-black/10',
    },
    sepia: {
      casing: 'bg-[#D6C5A9] border-[#BFA987]',
      card: 'bg-[#F5EEDC] text-[#362719] border-[#E2D5BE]',
      accent: 'text-[#8C5E3C]',
      ribbon: 'bg-[#B91C1C] text-white',
      shadow: '0 30px 70px -15px rgba(60, 40, 20, 0.25), 0 0 0 1px rgba(60, 40, 20, 0.06)',
      pageEdge: 'bg-[#ECE0C8]',
      runningHeader: 'text-[#8C7A65] border-[#E2D5BE]',
      crease: 'bg-amber-950/20',
    },
    dark: {
      casing: 'bg-[#141518] border-[#252830]',
      card: 'bg-[#22242B] text-[#DEDFE5] border-[#31343D]',
      accent: 'text-[#8A95FF]',
      ribbon: 'bg-[#6366F1] text-white',
      shadow: '0 30px 70px -15px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.05)',
      pageEdge: 'bg-[#191B20]',
      runningHeader: 'text-[#7D8190] border-[#31343D]',
      crease: 'bg-black/50',
    },
    oled: {
      casing: 'bg-[#000000] border-[#18181A]',
      card: 'bg-[#0E0E10] text-[#D0D0D4] border-[#222226]',
      accent: 'text-[#9AA5FF]',
      ribbon: 'bg-[#818CF8] text-white',
      shadow: '0 30px 70px -15px rgba(0, 0, 0, 0.98), 0 0 0 1px rgba(255, 255, 255, 0.06)',
      pageEdge: 'bg-[#060607]',
      runningHeader: 'text-[#686870] border-[#222226]',
      crease: 'bg-white/10',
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
    narrow: 'max-w-4xl',
    medium: 'max-w-5xl lg:max-w-6xl',
    wide: 'max-w-6xl lg:max-w-7xl',
  }[settings.pageWidth || 'medium'];

  const paddingClass = {
    compact: 'p-5 sm:p-8 lg:p-10',
    normal: 'p-7 sm:p-12 lg:p-14',
    spacious: 'p-8 sm:p-14 lg:p-16',
  }[settings.margins || 'normal'];

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 2 && onTextSelect) {
      onTextSelect(selection.toString().trim());
    }
  };

  // Calculate physical page thickness
  const progressRatio = leftPageNumber / Math.max(1, totalPages);
  const leftStackDepth = Math.max(3, Math.min(12, Math.round(progressRatio * 12)));
  const rightStackDepth = Math.max(3, Math.min(12, Math.round((1 - progressRatio) * 12)));

  const spreadVariants = {
    initial: (direction: 'next' | 'prev' | null) => ({
      opacity: 0,
      x: direction === 'next' ? 24 : direction === 'prev' ? -24 : 0,
      scale: 0.99,
    }),
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.32,
        ease: [0.22, 1, 0.36, 1],
      },
    },
    exit: (direction: 'next' | 'prev' | null) => ({
      opacity: 0,
      x: direction === 'next' ? -24 : direction === 'prev' ? 24 : 0,
      scale: 0.99,
      transition: {
        duration: 0.24,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  };

  return (
    <div className="w-full flex justify-center py-2 sm:py-6 px-2 sm:px-6 select-text transition-all duration-300 [perspective:1600px]">
      {/* 3D Realistic Open Book Spread */}
      <div className={`relative w-full ${maxWidthClass} group`}>
        
        {/* Physical Hardcover Backing Casing */}
        <div 
          className={`absolute -inset-2.5 sm:-inset-4 rounded-[32px] ${themeStyles.casing} border shadow-2xl -z-30 transition-colors duration-300`}
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.08) 0%, transparent 60%)'
          }}
        />

        {/* Stacked Pages Leaf Thickness on Left & Right */}
        <div 
          className={`absolute top-2.5 bottom-2.5 -left-2 rounded-l-md opacity-80 ${themeStyles.pageEdge} -z-10 book-page-stack-left transition-all duration-300`}
          style={{ width: `${leftStackDepth + 3}px` }}
        />
        <div 
          className={`absolute top-2.5 bottom-2.5 -right-2 rounded-r-md opacity-80 ${themeStyles.pageEdge} -z-10 book-page-stack-right transition-all duration-300`}
          style={{ width: `${rightStackDepth + 3}px` }}
        />

        {/* Hanging Satin Bookmark Ribbon on Right Page */}
        <AnimatePresence>
          {isBookmarked && (
            <motion.div 
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              onClick={onToggleBookmark}
              className={`absolute top-0 right-12 sm:right-20 w-7 sm:w-8 h-20 ${themeStyles.ribbon} shadow-lg z-30 flex flex-col justify-between items-center cursor-pointer transition-all hover:h-24 select-none group/ribbon`}
              title="Bookmarked Page - Click to remove"
            >
              <Bookmark className="w-4 h-4 mt-2 fill-current" />
              <div className="w-0 h-0 border-x-[14px] sm:border-x-[16px] border-x-transparent border-b-[10px] border-b-transparent mb-[-10px] drop-shadow-xs" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Open Hardcover Book Spread */}
        <AnimatePresence mode="wait" custom={turnDirection}>
          <motion.div
            key={leftPageNumber}
            custom={turnDirection}
            variants={spreadVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onMouseUp={handleMouseUp}
            className={`w-full min-h-[640px] sm:min-h-[760px] rounded-[24px] border flex flex-col md:flex-row overflow-hidden relative transition-colors duration-300 ${themeStyles.card}`}
            style={{
              boxShadow: themeStyles.shadow,
            }}
          >
            {/* ================= LEFT PAGE (VERSO) ================= */}
            <div className={`flex-1 ${paddingClass} flex flex-col justify-between relative book-gutter-right border-b md:border-b-0 md:border-r border-black/5`}>
              <div className="space-y-6">
                
                {/* Left Page Header */}
                {isLeftChapterStart ? (
                  <div className="text-center space-y-3 pt-2 pb-3">
                    <div className="flex items-center justify-center gap-4">
                      <span className="h-[1px] w-12 bg-current opacity-25" />
                      <span className="font-editorial text-2xl sm:text-3xl font-semibold tracking-wider uppercase">
                        Chapter {leftChapterIdx}
                      </span>
                      <span className="h-[1px] w-12 bg-current opacity-25" />
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs opacity-40 select-none">
                      <span>—</span>
                      <span>◇</span>
                      <span>—</span>
                    </div>

                    <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight pt-1">
                      {activeLeftChapter?.title || 'Chapter ' + leftChapterIdx}
                    </h1>

                    <div className={`${themeStyles.accent} opacity-80 text-lg select-none py-1 flex items-center justify-center gap-2`}>
                      <span className="text-xs opacity-50">❖</span>
                      <span>❖</span>
                      <span className="text-xs opacity-50">❖</span>
                    </div>
                  </div>
                ) : (
                  <div className={`flex items-center justify-between pb-3 border-b ${themeStyles.runningHeader} select-none`}>
                    <span className="text-xs sm:text-sm font-serif uppercase tracking-widest font-semibold truncate max-w-[48%]">
                      {book.author}
                    </span>
                    <span className="text-xs opacity-40">❖</span>
                    <span className="text-xs sm:text-sm font-serif uppercase tracking-widest font-semibold truncate max-w-[48%]">
                      {book.title}
                    </span>
                  </div>
                )}

                {/* Left Prose Paragraphs */}
                <div 
                  className={`font-reading leading-relaxed ${settings.paragraphStyle === 'spaced' ? 'space-y-5' : 'space-y-1.5'}`} 
                  style={fontStyle}
                >
                  {leftParagraphs.map((para, idx) => {
                    const isFirstPara = idx === 0 && isLeftChapterStart && settings.showDropCap !== false;
                    if (isFirstPara) {
                      const firstLetter = para.charAt(0);
                      const restOfText = para.slice(1);
                      return (
                        <p key={idx} className="leading-relaxed text-justify relative">
                          <span className={`float-left text-5xl sm:text-6xl font-editorial font-bold ${themeStyles.accent} pr-3 pt-1 leading-none select-none drop-shadow-xs`}>
                            {firstLetter}
                          </span>
                          {restOfText}
                        </p>
                      );
                    }
                    return (
                      <p 
                        key={idx} 
                        className={`leading-relaxed text-justify ${
                          settings.paragraphStyle === 'spaced' ? '' : (idx === 0 && isLeftChapterStart ? '' : 'book-indent-para')
                        }`}
                      >
                        {para}
                      </p>
                    );
                  })}
                </div>

              </div>

              {/* Left Page Bottom Folio */}
              <div className="pt-6 text-center select-none space-y-1">
                <div className={`${themeStyles.accent} opacity-60 text-sm font-serif select-none`}>
                  ❦
                </div>
                <p className="text-xs sm:text-sm font-mono opacity-50 tracking-widest">
                  — {leftPageNumber} —
                </p>
              </div>
            </div>

            {/* ================= CENTER SPINE CREASE (3D BINDING) ================= */}
            <div className="hidden md:block w-[3px] bg-black/15 relative z-10 shadow-inner">
              <div className="absolute inset-y-0 -left-4 w-8 book-spine-crease pointer-events-none" />
            </div>

            {/* ================= RIGHT PAGE (RECTO) ================= */}
            <div className={`flex-1 ${paddingClass} flex flex-col justify-between relative book-gutter-left`}>
              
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

              <div className="space-y-6">
                
                {/* Right Page Header */}
                {isRightChapterStart ? (
                  <div className="text-center space-y-3 pt-2 pb-3">
                    <div className="flex items-center justify-center gap-4">
                      <span className="h-[1px] w-12 bg-current opacity-25" />
                      <span className="font-editorial text-2xl sm:text-3xl font-semibold tracking-wider uppercase">
                        Chapter {rightChapterIdx}
                      </span>
                      <span className="h-[1px] w-12 bg-current opacity-25" />
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs opacity-40 select-none">
                      <span>—</span>
                      <span>◇</span>
                      <span>—</span>
                    </div>

                    <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight pt-1">
                      {activeRightChapter?.title || 'Chapter ' + rightChapterIdx}
                    </h1>

                    <div className={`${themeStyles.accent} opacity-80 text-lg select-none py-1 flex items-center justify-center gap-2`}>
                      <span className="text-xs opacity-50">❖</span>
                      <span>❖</span>
                      <span className="text-xs opacity-50">❖</span>
                    </div>
                  </div>
                ) : (
                  <div className={`flex items-center justify-between pb-3 border-b ${themeStyles.runningHeader} select-none`}>
                    <span className="text-xs sm:text-sm font-serif uppercase tracking-widest font-semibold truncate max-w-[48%]">
                      {activeRightChapter?.title || activeLeftChapter?.title || 'Chapter ' + leftChapterIdx}
                    </span>
                    <span className="text-xs opacity-40">❖</span>
                    <span className="text-xs sm:text-sm font-serif uppercase tracking-widest opacity-60">
                      Recto
                    </span>
                  </div>
                )}

                {/* Right Prose Paragraphs */}
                {rightPageContent ? (
                  <div 
                    className={`font-reading leading-relaxed ${settings.paragraphStyle === 'spaced' ? 'space-y-5' : 'space-y-1.5'}`} 
                    style={fontStyle}
                  >
                    {rightParagraphs.map((para, idx) => {
                      const isFirstPara = idx === 0 && isRightChapterStart && settings.showDropCap !== false;
                      if (isFirstPara) {
                        const firstLetter = para.charAt(0);
                        const restOfText = para.slice(1);
                        return (
                          <p key={idx} className="leading-relaxed text-justify relative">
                            <span className={`float-left text-5xl sm:text-6xl font-editorial font-bold ${themeStyles.accent} pr-3 pt-1 leading-none select-none drop-shadow-xs`}>
                              {firstLetter}
                            </span>
                            {restOfText}
                          </p>
                        );
                      }
                      return (
                        <p 
                          key={idx} 
                          className={`leading-relaxed text-justify ${
                            settings.paragraphStyle === 'spaced' ? '' : (idx === 0 && isRightChapterStart ? '' : 'book-indent-para')
                          }`}
                        >
                          {para}
                        </p>
                      );
                    })}
                  </div>
                ) : (
                  <div className="h-64 flex flex-col items-center justify-center text-center opacity-40 italic font-serif">
                    <p className="text-base font-editorial">End of Book or Section</p>
                    <p className="text-xs mt-1 font-ui">Turn page to return to library or restart</p>
                  </div>
                )}

              </div>

              {/* Right Page Bottom Folio */}
              <div className="pt-6 text-center select-none space-y-1">
                <div className={`${themeStyles.accent} opacity-70 text-base font-serif select-none`}>
                  ✳
                </div>
                {rightPageNumber && (
                  <p className="text-xs sm:text-sm font-mono opacity-50 tracking-widest">
                    — {rightPageNumber} —
                  </p>
                )}
              </div>
            </div>

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

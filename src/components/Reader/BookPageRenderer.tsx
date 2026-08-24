import React from 'react';
import { Book, ReaderSettings } from '../../types/book';
import { Bookmark } from 'lucide-react';

interface BookPageRendererProps {
  book: Book;
  pageNumber: number;
  totalPages: number;
  content?: string;
  settings: ReaderSettings;
  isVerso?: boolean; // True if rendered as left page (verso) or back of sheet
  isBackFace?: boolean; // True if rendered on the back surface of a turning sheet
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onTextSelect?: (text: string) => void;
  className?: string;
}

export const BookPageRenderer: React.FC<BookPageRendererProps> = ({
  book,
  pageNumber,
  totalPages,
  content,
  settings,
  isVerso = false,
  isBackFace = false,
  isBookmarked = false,
  onToggleBookmark,
  onTextSelect,
  className = '',
}) => {
  // If this page is beyond the book or before page 1
  const isOutOfRange = pageNumber < 1 || pageNumber > totalPages;

  // Chapter calculation
  const matchingChapter = book.chapters?.find(c => c.pageNumber === pageNumber);
  const activeChapter = matchingChapter || book.chapters?.slice().reverse().find(c => c.pageNumber <= pageNumber) || book.chapters?.[0];
  const chapterIdx = activeChapter && book.chapters ? book.chapters.indexOf(activeChapter) + 1 : 1;
  const isChapterStart = (!!matchingChapter || pageNumber === 1) && !isBackFace;

  // Split into clean paragraphs
  const rawParagraphs = content ? content.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean) : [];

  // Theme styling
  const themeStyles = {
    light: {
      card: 'bg-[#FAF7EE] text-[#1E201E]',
      backCard: 'bg-[#F5F1E6] text-[#33312E]',
      accent: 'text-[#5E6AD2]',
      ribbon: 'bg-[#E11D48] text-white',
      runningHeader: 'text-[#8A8880] border-[#E8E3D5]',
      gutter: isVerso
        ? 'linear-gradient(to left, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.015) 8%, transparent 22%)'
        : 'linear-gradient(to right, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.015) 8%, transparent 22%)',
    },
    sepia: {
      card: 'bg-[#F5EEDC] text-[#362719]',
      backCard: 'bg-[#EDE3CE] text-[#423224]',
      accent: 'text-[#8C5E3C]',
      ribbon: 'bg-[#B91C1C] text-white',
      runningHeader: 'text-[#8C7A65] border-[#E2D5BE]',
      gutter: isVerso
        ? 'linear-gradient(to left, rgba(70,40,10,0.08) 0%, rgba(70,40,10,0.02) 8%, transparent 22%)'
        : 'linear-gradient(to right, rgba(70,40,10,0.08) 0%, rgba(70,40,10,0.02) 8%, transparent 22%)',
    },
    dark: {
      card: 'bg-[#22242B] text-[#DEDFE5]',
      backCard: 'bg-[#1C1E24] text-[#C5C7D0]',
      accent: 'text-[#8A95FF]',
      ribbon: 'bg-[#6366F1] text-white',
      runningHeader: 'text-[#7D8190] border-[#31343D]',
      gutter: isVerso
        ? 'linear-gradient(to left, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.1) 8%, transparent 22%)'
        : 'linear-gradient(to right, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.1) 8%, transparent 22%)',
    },
    oled: {
      card: 'bg-[#0E0E10] text-[#D0D0D4]',
      backCard: 'bg-[#08080A] text-[#B8B8BC]',
      accent: 'text-[#9AA5FF]',
      ribbon: 'bg-[#818CF8] text-white',
      runningHeader: 'text-[#686870] border-[#222226]',
      gutter: isVerso
        ? 'linear-gradient(to left, rgba(255,255,255,0.03) 0%, transparent 20%)'
        : 'linear-gradient(to right, rgba(255,255,255,0.03) 0%, transparent 20%)',
    },
  }[settings.theme];

  // Font styling
  const fontStyle = {
    fontFamily: settings.fontFamily || 'Newsreader',
    fontSize: `${settings.fontSize}px`,
    lineHeight: settings.lineHeight || 1.75,
    letterSpacing: `${settings.letterSpacing || 0}px`,
    textAlign: (settings.alignment === 'left' ? 'left' : 'justify') as any,
  };

  const alignClass = settings.alignment === 'left' ? 'text-left' : 'text-justify realistic-book-text';

  const paddingClass = {
    compact: 'p-4 sm:p-6 md:p-8',
    normal: 'p-4 sm:p-7 md:p-10',
    spacious: 'p-5 sm:p-9 md:p-12',
  }[settings.margins || 'normal'];

  const handleMouseUp = () => {
    if (isBackFace) return;
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 2 && onTextSelect) {
      onTextSelect(selection.toString().trim());
    }
  };

  if (isOutOfRange) {
    return (
      <div
        className={`w-full h-full min-h-[480px] sm:min-h-[560px] md:min-h-[640px] ${themeStyles.card} rounded-[20px] flex flex-col items-center justify-center p-6 sm:p-8 select-none ${className}`}
        style={{ background: themeStyles.gutter }}
      >
        <div className="text-center space-y-3 opacity-35">
          <div className="w-12 h-12 rounded-full border border-current flex items-center justify-center mx-auto text-lg font-serif">
            ❦
          </div>
          <p className="font-editorial text-lg sm:text-xl">{pageNumber < 1 ? 'Beginning of Volume' : 'End of Volume'}</p>
          <p className="text-xs font-mono">{book.title}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      onMouseUp={handleMouseUp}
      className={`w-full h-full min-h-[480px] sm:min-h-[560px] md:min-h-[640px] ${paddingClass} ${
        isBackFace ? themeStyles.backCard : themeStyles.card
      } rounded-[20px] flex flex-col justify-between relative overflow-hidden select-text transition-colors duration-200 ${className}`}
      style={{
        backgroundImage: themeStyles.gutter,
      }}
    >
      {/* Hanging Satin Bookmark Ribbon */}
      {isBookmarked && !isBackFace && onToggleBookmark && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark();
          }}
          className={`absolute top-0 right-8 sm:right-12 w-6 sm:w-7 h-16 ${themeStyles.ribbon} shadow-md z-30 flex flex-col justify-between items-center cursor-pointer transition-all hover:h-20 select-none group/ribbon`}
          title="Bookmarked Page - Click to remove"
        >
          <Bookmark className="w-3.5 h-3.5 mt-1.5 fill-current" />
          <div className="w-0 h-0 border-x-[12px] sm:border-x-[14px] border-x-transparent border-b-[8px] border-b-transparent mb-[-8px]" />
        </div>
      )}

      {/* Interactive Dog-Ear Bookmark Corner Fold (Top Right) */}
      {!isBackFace && onToggleBookmark && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark();
          }}
          className={`absolute top-0 right-0 w-8 h-8 cursor-pointer transition-all duration-200 z-20 ${
            isBookmarked ? 'opacity-100' : 'opacity-0 hover:opacity-100'
          }`}
          title={isBookmarked ? 'Remove Bookmark' : 'Bookmark this page'}
        >
          <div className={`w-full h-full ${isBookmarked ? 'bg-[#5E6AD2]/35' : 'bg-black/10'} dog-ear-corner shadow-inner transition-transform hover:scale-110`} />
        </div>
      )}

      {/* Top Header */}
      <div className="space-y-4">
        {isChapterStart ? (
          <div className="text-center space-y-2 pt-1 pb-2">
            <div className="flex items-center justify-center gap-3">
              <span className="h-[1px] w-10 bg-current opacity-25" />
              <span className="font-editorial text-xl sm:text-2xl font-semibold tracking-wider uppercase">
                Chapter {chapterIdx}
              </span>
              <span className="h-[1px] w-10 bg-current opacity-25" />
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs opacity-40 select-none">
              <span>—</span>
              <span>◇</span>
              <span>—</span>
            </div>

            <h1 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight pt-0.5">
              {activeChapter?.title || 'Chapter ' + chapterIdx}
            </h1>

            <div className={`${themeStyles.accent} opacity-75 text-sm select-none py-0.5 flex items-center justify-center gap-2`}>
              <span className="text-xs opacity-40">❖</span>
              <span>❖</span>
              <span className="text-xs opacity-40">❖</span>
            </div>
          </div>
        ) : (
          <div className={`flex items-center justify-between pb-2.5 border-b ${themeStyles.runningHeader} select-none`}>
            <span className="text-xs sm:text-sm font-serif uppercase tracking-widest font-semibold truncate max-w-[45%]">
              {isVerso ? book.author : book.title}
            </span>
            <span className="text-xs opacity-40">❖</span>
            <span className="text-xs sm:text-sm font-serif uppercase tracking-wider italic truncate max-w-[45%]">
              {isVerso ? book.title : (activeChapter?.title || 'Chapter ' + chapterIdx)}
            </span>
          </div>
        )}

        {/* Prose Paragraphs with Classical Indentation / Drop Cap */}
        <div
          className={`font-reading leading-relaxed ${settings.paragraphStyle === 'spaced' ? 'space-y-4' : 'space-y-1.5'}`}
          style={fontStyle}
        >
          {rawParagraphs.map((para, idx) => {
            const isFirstPara = idx === 0 && isChapterStart && settings.showDropCap !== false;
            if (isFirstPara) {
              const firstLetter = para.charAt(0);
              const restOfText = para.slice(1);
              return (
                <p key={idx} className={`leading-relaxed relative ${alignClass}`}>
                  <span className={`float-left text-4xl sm:text-5xl font-editorial font-bold ${themeStyles.accent} pr-2.5 pt-0.5 leading-none select-none drop-shadow-xs`}>
                    {firstLetter}
                  </span>
                  {restOfText}
                </p>
              );
            }
            return (
              <p
                key={idx}
                className={`leading-relaxed ${alignClass} ${
                  settings.paragraphStyle === 'spaced' ? '' : (idx === 0 && isChapterStart ? '' : 'book-indent-para')
                }`}
              >
                {para}
              </p>
            );
          })}
        </div>
      </div>

      {/* Bottom Page Folio */}
      <div className="pt-6 pb-1 text-center select-none space-y-1">
        <div className={`${themeStyles.accent} opacity-60 text-sm font-serif select-none`}>
          {isVerso ? '❦' : '✳'}
        </div>
        <p className="text-xs sm:text-sm font-mono opacity-50 tracking-widest">
          — {pageNumber} —
        </p>
      </div>
    </div>
  );
};

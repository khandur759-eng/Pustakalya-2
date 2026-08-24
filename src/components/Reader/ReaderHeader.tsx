import React, { useState } from 'react';
import {
  ChevronLeft,
  Search,
  List,
  Bookmark as BookmarkIcon,
  MoreVertical,
  Maximize,
  Volume2,
  Keyboard,
  Sun,
  Moon,
  Columns,
  Square,
  Scroll,
  BookOpen,
  ChevronDown,
  Sparkles,
  Share2,
  Check,
  Eye,
  FileText
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Book } from '../../types/book';

interface Props {
  book: Book;
  currentPage: number;
  onOpenSearch: () => void;
  onOpenTOC: () => void;
  onOpenSettings: () => void;
  onToggleSpeech: () => void;
  onToggleFullscreen: () => void;
  onToggleFocusMode: () => void;
  isFocusMode: boolean;
  onOpenShortcuts: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onOpenExportNotes?: () => void;
}

export const ReaderHeader: React.FC<Props> = ({
  book,
  currentPage,
  onOpenSearch,
  onOpenTOC,
  onOpenSettings,
  onToggleSpeech,
  onToggleFullscreen,
  onToggleFocusMode,
  isFocusMode,
  onOpenShortcuts,
  isBookmarked,
  onToggleBookmark,
  onOpenExportNotes,
}) => {
  const { closeReader, readerSettings, updateReaderSettings } = useApp();
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  const toggleThemeQuick = () => {
    const cycle = {
      light: 'sepia',
      sepia: 'dark',
      dark: 'oled',
      oled: 'light',
    }[readerSettings.theme] as typeof readerSettings.theme;
    updateReaderSettings({ theme: cycle });
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`Currently reading "${book.title}" by ${book.author} on Pustakalya`);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2000);
    }
  };

  const isDarkTheme = readerSettings.theme === 'dark' || readerSettings.theme === 'oled';

  const themeUi = {
    light: {
      text: 'text-[#1F2421]',
      textMuted: 'text-[#787670]',
      button: 'text-[#52504C] hover:text-[#1F2421] hover:bg-black/5',
      pillBg: 'bg-white/90 backdrop-blur-md border-[#E8E6DF] text-[#1F2421]',
      menuBg: 'bg-white border-[#E8E6DF] text-[#1F2421]',
      menuItemHover: 'hover:bg-[#FAF9F5]',
    },
    sepia: {
      text: 'text-[#362719]',
      textMuted: 'text-[#7A634E]',
      button: 'text-[#5C4533] hover:text-[#362719] hover:bg-black/5',
      pillBg: 'bg-[#EDE3CE]/90 backdrop-blur-md border-[#D8C7AA] text-[#362719]',
      menuBg: 'bg-[#F5EEDC] border-[#D8C7AA] text-[#362719]',
      menuItemHover: 'hover:bg-[#EDE3CE]',
    },
    dark: {
      text: 'text-[#F1F2F6]',
      textMuted: 'text-[#9DA1B4]',
      button: 'text-[#A0A4B8] hover:text-[#F1F2F6] hover:bg-white/10',
      pillBg: 'bg-[#22242B]/90 backdrop-blur-md border-[#383B46] text-[#F1F2F6]',
      menuBg: 'bg-[#22242B] border-[#383B46] text-[#F1F2F6]',
      menuItemHover: 'hover:bg-[#2D3039]',
    },
    oled: {
      text: 'text-[#FFFFFF]',
      textMuted: 'text-[#909098]',
      button: 'text-[#A0A0A8] hover:text-[#FFFFFF] hover:bg-white/10',
      pillBg: 'bg-[#121216]/90 backdrop-blur-md border-[#26262C] text-[#FFFFFF]',
      menuBg: 'bg-[#121216] border-[#26262C] text-[#FFFFFF]',
      menuItemHover: 'hover:bg-[#1E1E24]',
    },
  }[readerSettings.theme];

  return (
    <div className="w-full flex flex-col items-center select-none z-30 transition-all">
      {/* Top Header Bar */}
      <header className="w-full bg-transparent px-3 sm:px-10 py-3 flex items-center justify-between transition-all">
        
        {/* Left Back to Library Button ("< Library") */}
        <button
          id="btn-reader-back-library"
          onClick={closeReader}
          className={`flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base font-medium ${themeUi.button} p-2 -ml-1.5 sm:-ml-2 rounded-full active:scale-95 transition-all cursor-pointer`}
        >
          <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
          <span className="hidden sm:inline font-ui">Library</span>
        </button>

        {/* Center Book Title & Author */}
        <div className="text-center truncate px-2 sm:px-4 max-w-[50%] sm:max-w-md">
          <h2 className={`font-editorial text-base sm:text-xl font-bold ${themeUi.text} truncate`}>
            {book.title}
          </h2>
          <p className={`text-xs ${themeUi.textMuted} truncate font-ui mt-0.5`}>
            {book.author}
          </p>
        </div>

        {/* Right Header Tools (Search, Contents, Aa, Bookmark, More) */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Search inside book */}
          <button
            id="btn-reader-search"
            onClick={onOpenSearch}
            className={`p-2 sm:p-2.5 rounded-full ${themeUi.button} active:scale-95 transition-all cursor-pointer`}
            title="Search in book (/)"
            aria-label="Search in book"
          >
            <Search className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
          </button>

          {/* Table of Contents (Desktop) */}
          <button
            id="btn-reader-toc-header"
            onClick={onOpenTOC}
            className={`hidden sm:flex p-2 sm:p-2.5 rounded-full ${themeUi.button} active:scale-95 transition-all cursor-pointer`}
            title="Table of Contents"
            aria-label="Table of Contents"
          >
            <List className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
          </button>

          {/* Focus Mode quick button */}
          <button
            id="btn-reader-focus-mode"
            onClick={onToggleFocusMode}
            className={`hidden sm:flex p-2 sm:p-2.5 rounded-full transition-all cursor-pointer active:scale-95 ${
              isFocusMode
                ? 'text-[#5E6AD2] bg-[#5E6AD2]/15'
                : themeUi.button
            }`}
            title="Focus Mode (Z)"
            aria-label="Focus mode"
          >
            <Eye className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
          </button>

          {/* Typography Settings (Aa) */}
          <button
            id="btn-reader-typography"
            onClick={onOpenSettings}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-full ${themeUi.button} font-serif font-bold text-base sm:text-xl transition-all cursor-pointer active:scale-95`}
            title="Reading Typography & Layout (Aa)"
            aria-label="Typography settings"
          >
            Aa
          </button>

          {/* Bookmark toggle ribbon */}
          <button
            id="btn-reader-bookmark"
            onClick={onToggleBookmark}
            className={`p-2 sm:p-2.5 rounded-full transition-all cursor-pointer active:scale-95 ${
              isBookmarked
                ? 'text-[#5E6AD2] bg-[#5E6AD2]/15 scale-105'
                : themeUi.button
            }`}
            title={isBookmarked ? 'Bookmarked' : 'Bookmark this page (B)'}
            aria-label="Toggle bookmark"
          >
            <BookmarkIcon className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2] ${isBookmarked ? 'fill-[#5E6AD2]' : ''}`} />
          </button>

          {/* More options menu (3 dots) */}
          <div className="relative">
            <button
              id="btn-reader-more-options"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className={`p-2 sm:p-2.5 rounded-full ${themeUi.button} active:scale-95 transition-all cursor-pointer`}
              title="More Options"
              aria-label="More options"
            >
              <MoreVertical className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            </button>

            {showMoreMenu && (
              <div
                className={`absolute right-0 mt-2 w-64 ${themeUi.menuBg} rounded-3xl border shadow-2xl p-2 space-y-1 z-50 animate-in fade-in zoom-in-95`}
                onClick={() => setShowMoreMenu(false)}
              >
                <button
                  onClick={onToggleFocusMode}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-2xl ${themeUi.menuItemHover} transition-colors cursor-pointer`}
                >
                  <Eye className="w-5 h-5 text-[#5E6AD2]" />
                  <span>Focus Mode (Z)</span>
                </button>

                <button
                  onClick={onToggleFullscreen}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-2xl ${themeUi.menuItemHover} transition-colors cursor-pointer`}
                >
                  <Maximize className="w-5 h-5 text-[#5E6AD2]" />
                  <span>Fullscreen Mode (F)</span>
                </button>

                <button
                  onClick={onToggleSpeech}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-2xl ${themeUi.menuItemHover} transition-colors cursor-pointer`}
                >
                  <Volume2 className="w-5 h-5 text-[#5E6AD2]" />
                  <span>Read Aloud (Voice)</span>
                </button>

                <button
                  onClick={handleShare}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-2xl ${themeUi.menuItemHover} transition-colors cursor-pointer`}
                >
                  <Share2 className="w-5 h-5 text-[#5E6AD2]" />
                  <span>{copiedToast ? 'Copied to Clipboard!' : 'Share Book'}</span>
                </button>

                <button
                  onClick={onOpenShortcuts}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-2xl ${themeUi.menuItemHover} transition-colors cursor-pointer`}
                >
                  <Keyboard className="w-5 h-5 text-[#5E6AD2]" />
                  <span>Keyboard Shortcuts</span>
                </button>

                {onOpenExportNotes && (
                  <button
                    onClick={onOpenExportNotes}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-2xl ${themeUi.menuItemHover} transition-colors cursor-pointer border-t border-black/5 dark:border-white/5 pt-3`}
                  >
                    <FileText className="w-5 h-5 text-[#5E6AD2]" />
                    <span>Export Notes & Marginalia</span>
                  </button>
                )}
              </div>
            )}
          </div>

        </div>

      </header>

      {/* Sub-Header Floating Controls Bar */}
      <div className="w-full max-w-xl px-4 py-1 flex items-center justify-between">
        
        {/* Left Quick Theme / Brightness Round Button */}
        <button
          id="btn-sub-theme-toggle"
          onClick={toggleThemeQuick}
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full ${themeUi.pillBg} border shadow-xs flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer`}
          title="Toggle Theme (Light / Sepia / Dark / OLED)"
          aria-label="Toggle theme"
        >
          {isDarkTheme ? (
            <Moon className="w-5 h-5 sm:w-6 sm:h-6 text-[#8A95FF]" />
          ) : (
            <Sun className="w-5 h-5 sm:w-6 sm:h-6 text-[#F59E0B]" />
          )}
        </button>

        {/* Center Page View Mode Pill Dropdown */}
        <div className="relative">
          <button
            id="btn-sub-pageview-pill"
            onClick={() => setShowLayoutMenu(!showLayoutMenu)}
            className={`flex items-center gap-2 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full ${themeUi.pillBg} border shadow-xs text-xs sm:text-base font-semibold hover:shadow-sm active:scale-95 transition-all cursor-pointer`}
            aria-label="Page view options"
          >
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-[#5E6AD2]" />
            <span>
              {readerSettings.pageView === 'double' ? 'Double Spread' : readerSettings.pageView === 'continuous' ? 'Continuous Scroll' : 'Single Page'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#787670]" />
          </button>

          {showLayoutMenu && (
            <div
              className={`absolute left-1/2 -translate-x-1/2 mt-2 w-52 ${themeUi.menuBg} rounded-2xl border shadow-xl p-1.5 space-y-1 z-50 animate-in fade-in zoom-in-95`}
              onClick={() => setShowLayoutMenu(false)}
            >
              <button
                onClick={() => updateReaderSettings({ pageView: 'single' })}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  readerSettings.pageView === 'single'
                    ? 'bg-[#5E6AD2]/10 text-[#5E6AD2] font-bold'
                    : `${themeUi.menuItemHover}`
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Square className="w-4.5 h-4.5" />
                  <span>Single Page</span>
                </div>
                {readerSettings.pageView === 'single' && <Check className="w-4 h-4" />}
              </button>

              <button
                onClick={() => updateReaderSettings({ pageView: 'double' })}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  readerSettings.pageView === 'double'
                    ? 'bg-[#5E6AD2]/10 text-[#5E6AD2] font-bold'
                    : `${themeUi.menuItemHover}`
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Columns className="w-4.5 h-4.5" />
                  <span>Double Spread</span>
                </div>
                {readerSettings.pageView === 'double' && <Check className="w-4 h-4" />}
              </button>

              <button
                onClick={() => updateReaderSettings({ pageView: 'continuous' })}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  readerSettings.pageView === 'continuous'
                    ? 'bg-[#5E6AD2]/10 text-[#5E6AD2] font-bold'
                    : `${themeUi.menuItemHover}`
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Scroll className="w-4.5 h-4.5" />
                  <span>Continuous Scroll</span>
                </div>
                {readerSettings.pageView === 'continuous' && <Check className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>

        {/* Right Table of Contents Round Button */}
        <button
          id="btn-sub-toc-toggle"
          onClick={onOpenTOC}
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full ${themeUi.pillBg} border shadow-xs flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer`}
          title="Table of Contents"
          aria-label="Table of contents"
        >
          <List className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
        </button>

      </div>
    </div>
  );
};

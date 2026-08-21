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
  Eye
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

  return (
    <div className="w-full flex flex-col items-center select-none z-30 transition-all">
      {/* Top Header Bar */}
      <header className="w-full bg-transparent px-4 sm:px-10 py-3.5 flex items-center justify-between transition-all">
        
        {/* Left Back to Library Button ("< Library") */}
        <button
          id="btn-reader-back-library"
          onClick={closeReader}
          className="flex items-center gap-2 text-base sm:text-lg font-medium text-[#52504C] hover:text-[#1F2421] p-2 -ml-2 rounded-full hover:bg-black/5 active:scale-95 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-7 h-7 stroke-[2.2]" />
          <span className="hidden sm:inline font-ui">Library</span>
        </button>

        {/* Center Book Title & Author */}
        <div className="text-center truncate px-4">
          <h2 className="font-editorial text-lg sm:text-2xl font-bold text-[#1F2421] truncate max-w-xs sm:max-w-md">
            {book.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#787670] truncate font-ui mt-0.5">
            {book.author}
          </p>
        </div>

        {/* Right Header Tools (Search, Contents, Aa, Bookmark, More) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Search inside book */}
          <button
            id="btn-reader-search"
            onClick={onOpenSearch}
            className="p-2.5 rounded-full text-[#52504C] hover:text-[#1F2421] hover:bg-black/5 active:scale-95 transition-all cursor-pointer"
            title="Search in book (/)"
            aria-label="Search in book"
          >
            <Search className="w-6 h-6 stroke-[2]" />
          </button>

          {/* Table of Contents (Desktop) */}
          <button
            id="btn-reader-toc-header"
            onClick={onOpenTOC}
            className="hidden sm:flex p-2.5 rounded-full text-[#52504C] hover:text-[#1F2421] hover:bg-black/5 active:scale-95 transition-all cursor-pointer"
            title="Table of Contents"
            aria-label="Table of Contents"
          >
            <List className="w-6 h-6 stroke-[2]" />
          </button>

          {/* Focus Mode quick button */}
          <button
            id="btn-reader-focus-mode"
            onClick={onToggleFocusMode}
            className={`hidden sm:flex p-2.5 rounded-full transition-all cursor-pointer active:scale-95 ${
              isFocusMode
                ? 'text-[#5E6AD2] bg-[#5E6AD2]/15'
                : 'text-[#52504C] hover:text-[#1F2421] hover:bg-black/5'
            }`}
            title="Focus Mode (Z)"
            aria-label="Focus mode"
          >
            <Eye className="w-6 h-6 stroke-[2]" />
          </button>

          {/* Typography Settings (Aa) */}
          <button
            id="btn-reader-typography"
            onClick={onOpenSettings}
            className="px-3.5 py-1.5 rounded-full text-[#52504C] hover:text-[#1F2421] hover:bg-black/5 font-serif font-bold text-lg sm:text-xl transition-all cursor-pointer active:scale-95"
            title="Reading Typography & Layout (Aa)"
            aria-label="Typography settings"
          >
            Aa
          </button>

          {/* Bookmark toggle ribbon */}
          <button
            id="btn-reader-bookmark"
            onClick={onToggleBookmark}
            className={`p-2.5 rounded-full transition-all cursor-pointer active:scale-95 ${
              isBookmarked
                ? 'text-[#5E6AD2] bg-[#5E6AD2]/15 scale-105'
                : 'text-[#52504C] hover:text-[#1F2421] hover:bg-black/5'
            }`}
            title={isBookmarked ? 'Bookmarked' : 'Bookmark this page (B)'}
            aria-label="Toggle bookmark"
          >
            <BookmarkIcon className={`w-6 h-6 stroke-[2] ${isBookmarked ? 'fill-[#5E6AD2]' : ''}`} />
          </button>

          {/* More options menu (3 dots) */}
          <div className="relative">
            <button
              id="btn-reader-more-options"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="p-2.5 rounded-full text-[#52504C] hover:text-[#1F2421] hover:bg-black/5 active:scale-95 transition-all cursor-pointer"
              title="More Options"
              aria-label="More options"
            >
              <MoreVertical className="w-6 h-6 stroke-[2]" />
            </button>

            {showMoreMenu && (
              <div
                className="absolute right-0 mt-2 w-64 bg-white rounded-3xl border border-[#E8E6DF] shadow-2xl p-2 space-y-1 z-50 animate-in fade-in zoom-in-95"
                onClick={() => setShowMoreMenu(false)}
              >
                <button
                  onClick={onToggleFocusMode}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#1F2421] rounded-2xl hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                >
                  <Eye className="w-5 h-5 text-[#5E6AD2]" />
                  <span>Focus Mode (Z)</span>
                </button>

                <button
                  onClick={onToggleFullscreen}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#1F2421] rounded-2xl hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                >
                  <Maximize className="w-5 h-5 text-[#5E6AD2]" />
                  <span>Fullscreen Mode (F)</span>
                </button>

                <button
                  onClick={onToggleSpeech}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#1F2421] rounded-2xl hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                >
                  <Volume2 className="w-5 h-5 text-[#5E6AD2]" />
                  <span>Read Aloud (Voice)</span>
                </button>

                <button
                  onClick={handleShare}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#1F2421] rounded-2xl hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                >
                  <Share2 className="w-5 h-5 text-[#5E6AD2]" />
                  <span>{copiedToast ? 'Copied to Clipboard!' : 'Share Book'}</span>
                </button>

                <button
                  onClick={onOpenShortcuts}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#1F2421] rounded-2xl hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                >
                  <Keyboard className="w-5 h-5 text-[#5E6AD2]" />
                  <span>Keyboard Shortcuts</span>
                </button>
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
          className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-[#E8E6DF] shadow-xs flex items-center justify-center text-[#52504C] hover:text-[#1F2421] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Toggle Theme (Light / Sepia / Dark / OLED)"
          aria-label="Toggle theme"
        >
          {isDarkTheme ? (
            <Moon className="w-6 h-6 text-[#5E6AD2]" />
          ) : (
            <Sun className="w-6 h-6 text-[#FF9500]" />
          )}
        </button>

        {/* Center Page View Mode Pill Dropdown */}
        <div className="relative">
          <button
            id="btn-sub-pageview-pill"
            onClick={() => setShowLayoutMenu(!showLayoutMenu)}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-white/90 backdrop-blur-md border border-[#E8E6DF] shadow-xs text-sm sm:text-base font-semibold text-[#1F2421] hover:bg-white hover:shadow-sm active:scale-95 transition-all cursor-pointer"
            aria-label="Page view options"
          >
            <BookOpen className="w-5 h-5 text-[#5E6AD2]" />
            <span>
              {readerSettings.pageView === 'double' ? 'Double Spread' : readerSettings.pageView === 'continuous' ? 'Continuous Scroll' : 'Single Page'}
            </span>
            <ChevronDown className="w-4 h-4 text-[#787670]" />
          </button>

          {showLayoutMenu && (
            <div
              className="absolute left-1/2 -translate-x-1/2 mt-2 w-52 bg-white rounded-2xl border border-[#E8E6DF] shadow-xl p-1.5 space-y-1 z-50 animate-in fade-in zoom-in-95"
              onClick={() => setShowLayoutMenu(false)}
            >
              <button
                onClick={() => updateReaderSettings({ pageView: 'single' })}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  readerSettings.pageView === 'single'
                    ? 'bg-[#5E6AD2]/10 text-[#5E6AD2] font-bold'
                    : 'text-[#1F2421] hover:bg-[#FAF9F5]'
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
                    : 'text-[#1F2421] hover:bg-[#FAF9F5]'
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
                    : 'text-[#1F2421] hover:bg-[#FAF9F5]'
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
          className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-[#E8E6DF] shadow-xs flex items-center justify-center text-[#52504C] hover:text-[#1F2421] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Table of Contents"
          aria-label="Table of contents"
        >
          <List className="w-6 h-6 stroke-[2]" />
        </button>

      </div>
    </div>
  );
};

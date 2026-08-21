import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Columns,
  Square,
  Scroll,
  Maximize2,
  List,
  Clock,
  MoreHorizontal,
  BookOpen,
  Eye
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Book } from '../../types/book';
import { ReadingProgressModal } from './ReadingProgressModal';

interface Props {
  book: Book;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onOpenSettings: () => void;
  onOpenTOC: () => void;
  onToggleFullscreen: () => void;
  onToggleSpeech: () => void;
  onToggleFocusMode?: () => void;
}

export const ReaderFooter: React.FC<Props> = ({
  book,
  currentPage,
  totalPages,
  onPageChange,
  onOpenSettings,
  onOpenTOC,
  onToggleFullscreen,
  onToggleSpeech,
  onToggleFocusMode,
}) => {
  const { readerSettings, updateReaderSettings } = useApp();
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);

  const progressPercent = Math.min(100, Math.round((currentPage / Math.max(1, totalPages)) * 100));

  const togglePageView = () => {
    const cycle = {
      single: 'double',
      double: 'continuous',
      continuous: 'single',
    }[readerSettings.pageView || 'single'] as typeof readerSettings.pageView;
    updateReaderSettings({ pageView: cycle });
  };

  const toggleThemeQuick = () => {
    const cycle = {
      light: 'sepia',
      sepia: 'dark',
      dark: 'oled',
      oled: 'light',
    }[readerSettings.theme] as typeof readerSettings.theme;
    updateReaderSettings({ theme: cycle });
  };

  const isDarkTheme = readerSettings.theme === 'dark' || readerSettings.theme === 'oled';

  return (
    <div className="w-full select-none z-30 transition-all">
      
      {/* ================= DESKTOP / TABLET DOCK ================= */}
      <div className="hidden sm:flex max-w-5xl mx-auto items-center justify-between gap-6 px-8 py-3.5 bg-white/95 backdrop-blur-lg rounded-3xl border border-[#E8E6DF] shadow-xl">
        
        {/* Left Mini Book Thumbnail & Info */}
        <div className="flex items-center gap-4 shrink-0 min-w-0 max-w-[260px]">
          <div className="w-11 h-14 rounded-lg overflow-hidden shrink-0 border border-[#E2DFD6] bg-[#F1EFEA] shadow-xs">
            {book.coverUrl ? (
              <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full p-1 flex flex-col justify-center items-center text-center" style={{ backgroundColor: book.coverColor }}>
                <BookOpen className="w-5 h-5 text-[#4B5563]" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h4 className="font-editorial text-base font-bold text-[#1F2421] truncate">
              {book.title}
            </h4>
            <p className="text-xs text-[#787670] truncate font-ui mt-0.5">
              {book.author}
            </p>
          </div>
        </div>

        {/* Center Progress Slider Scrubber */}
        <div className="flex-1 flex items-center gap-5 max-w-lg">
          <input
            id="reader-page-slider"
            type="range"
            min={1}
            max={Math.max(1, totalPages)}
            value={currentPage}
            onChange={(e) => onPageChange(Number(e.target.value))}
            className="flex-1 accent-[#5E6AD2] cursor-pointer h-2 bg-[#EFECE6] rounded-full hover:accent-[#4E5AC0]"
          />

          <div className="text-right shrink-0">
            <span className="text-base font-mono font-bold text-[#1F2421]">
              {progressPercent}%
            </span>
            <p className="text-xs font-mono text-[#8A8880]">
              {currentPage} of {totalPages} pages
            </p>
          </div>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-2 shrink-0 text-[#52504C]">
          {/* Quick Theme toggle */}
          <button
            id="btn-reader-theme-toggle"
            onClick={toggleThemeQuick}
            className="p-2.5 rounded-full hover:bg-black/5 hover:text-[#1F2421] transition-all cursor-pointer active:scale-95"
            title="Toggle theme (Light / Sepia / Dark / OLED)"
            aria-label="Toggle theme"
          >
            {isDarkTheme ? (
              <Moon className="w-6 h-6 text-[#5E6AD2]" />
            ) : (
              <Sun className="w-6 h-6 text-[#FF9500]" />
            )}
          </button>

          {/* Page View Mode (Single / Double / Continuous) */}
          <button
            id="btn-reader-pageview-toggle"
            onClick={togglePageView}
            className="p-2.5 rounded-full hover:bg-black/5 hover:text-[#1F2421] transition-all cursor-pointer active:scale-95"
            title={`Current: ${readerSettings.pageView} · Click to cycle view modes`}
            aria-label="Toggle page view mode"
          >
            {readerSettings.pageView === 'double' ? (
              <Columns className="w-6 h-6 stroke-[2]" />
            ) : readerSettings.pageView === 'continuous' ? (
              <Scroll className="w-6 h-6 stroke-[2]" />
            ) : (
              <Square className="w-6 h-6 stroke-[2]" />
            )}
          </button>

          {/* Focus Mode button */}
          {onToggleFocusMode && (
            <button
              id="btn-reader-footer-focus"
              onClick={onToggleFocusMode}
              className="p-2.5 rounded-full hover:bg-black/5 hover:text-[#1F2421] transition-all cursor-pointer active:scale-95"
              title="Focus Mode (Z)"
              aria-label="Focus mode"
            >
              <Eye className="w-6 h-6 stroke-[2]" />
            </button>
          )}

          {/* Fullscreen Mode */}
          <button
            id="btn-reader-fullscreen"
            onClick={onToggleFullscreen}
            className="p-2.5 rounded-full hover:bg-black/5 hover:text-[#1F2421] transition-all cursor-pointer active:scale-95"
            title="Fullscreen mode (F)"
            aria-label="Toggle fullscreen"
          >
            <Maximize2 className="w-6 h-6 stroke-[2]" />
          </button>
        </div>

      </div>

      {/* ================= MOBILE BOTTOM BAR ================= */}
      <div className="sm:hidden bg-white/95 backdrop-blur-xl border-t border-[#E8E6DF] p-4 pb-7 space-y-3.5 shadow-2xl rounded-t-3xl">
        {/* Slider row with page count & percent */}
        <div className="space-y-1.5 px-1">
          <input
            type="range"
            min={1}
            max={Math.max(1, totalPages)}
            value={currentPage}
            onChange={(e) => onPageChange(Number(e.target.value))}
            className="w-full accent-[#5E6AD2] cursor-pointer h-2 bg-[#EFECE6] rounded-full"
          />
          <div className="flex items-center justify-between text-xs font-mono text-[#787670] pt-0.5">
            <span className="font-medium text-[#52504C]">{currentPage} of {totalPages}</span>
            <span className="font-bold text-sm text-[#1F2421]">{progressPercent}%</span>
          </div>
        </div>

        {/* 5 Bottom Action Tabs */}
        <div className="flex items-center justify-between pt-1 text-[#555] px-2">
          {/* 1. Contents */}
          <button
            onClick={onOpenTOC}
            className="flex flex-col items-center gap-1 p-1 hover:text-[#1F2421] transition-colors cursor-pointer active:scale-95"
          >
            <List className="w-6 h-6 stroke-[2]" />
            <span className="text-[11px] font-medium">Contents</span>
          </button>

          {/* 2. Progress */}
          <button
            onClick={() => setIsProgressModalOpen(true)}
            className="flex flex-col items-center gap-1 p-1 hover:text-[#1F2421] transition-colors cursor-pointer active:scale-95"
          >
            <Clock className="w-6 h-6 stroke-[2]" />
            <span className="text-[11px] font-medium">Progress</span>
          </button>

          {/* 3. Theme */}
          <button
            onClick={toggleThemeQuick}
            className="flex flex-col items-center gap-1 p-1 hover:text-[#1F2421] transition-colors cursor-pointer active:scale-95"
          >
            <Sun className="w-6 h-6 stroke-[2]" />
            <span className="text-[11px] font-medium">Theme</span>
          </button>

          {/* 4. Layout */}
          <button
            onClick={togglePageView}
            className="flex flex-col items-center gap-1 p-1 hover:text-[#1F2421] transition-colors cursor-pointer active:scale-95"
          >
            {readerSettings.pageView === 'double' ? (
              <Columns className="w-6 h-6 stroke-[2]" />
            ) : readerSettings.pageView === 'continuous' ? (
              <Scroll className="w-6 h-6 stroke-[2]" />
            ) : (
              <Square className="w-6 h-6 stroke-[2]" />
            )}
            <span className="text-[11px] font-medium">Layout</span>
          </button>

          {/* 5. More */}
          <button
            onClick={onOpenSettings}
            className="flex flex-col items-center gap-1 p-1 hover:text-[#1F2421] transition-colors cursor-pointer active:scale-95"
          >
            <MoreHorizontal className="w-6 h-6 stroke-[2]" />
            <span className="text-[11px] font-medium">More</span>
          </button>
        </div>
      </div>

      {/* Reading Progress & Analytics Modal */}
      <ReadingProgressModal
        isOpen={isProgressModalOpen}
        onClose={() => setIsProgressModalOpen(false)}
        book={book}
        currentPage={currentPage}
        totalPages={totalPages}
      />

    </div>
  );
};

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

  const themeUi = {
    light: {
      dockBg: 'bg-white/95 backdrop-blur-lg border-[#E8E6DF]',
      text: 'text-[#1F2421]',
      textMuted: 'text-[#787670]',
      button: 'text-[#52504C] hover:text-[#1F2421] hover:bg-black/5',
      sliderTrack: 'bg-[#EFECE6]',
      mobileBg: 'bg-white/95 backdrop-blur-xl border-[#E8E6DF]',
    },
    sepia: {
      dockBg: 'bg-[#EDE3CE]/95 backdrop-blur-lg border-[#D8C7AA]',
      text: 'text-[#362719]',
      textMuted: 'text-[#7A634E]',
      button: 'text-[#5C4533] hover:text-[#362719] hover:bg-black/5',
      sliderTrack: 'bg-[#DFD3BA]',
      mobileBg: 'bg-[#EDE3CE]/95 backdrop-blur-xl border-[#D8C7AA]',
    },
    dark: {
      dockBg: 'bg-[#22242B]/95 backdrop-blur-lg border-[#383B46]',
      text: 'text-[#F1F2F6]',
      textMuted: 'text-[#9DA1B4]',
      button: 'text-[#A0A4B8] hover:text-[#F1F2F6] hover:bg-white/10',
      sliderTrack: 'bg-[#31343E]',
      mobileBg: 'bg-[#22242B]/95 backdrop-blur-xl border-[#383B46]',
    },
    oled: {
      dockBg: 'bg-[#121216]/95 backdrop-blur-lg border-[#26262C]',
      text: 'text-[#FFFFFF]',
      textMuted: 'text-[#909098]',
      button: 'text-[#A0A0A8] hover:text-[#FFFFFF] hover:bg-white/10',
      sliderTrack: 'bg-[#222228]',
      mobileBg: 'bg-[#121216]/95 backdrop-blur-xl border-[#26262C]',
    },
  }[readerSettings.theme];

  return (
    <div className="w-full select-none z-30 transition-all">
      
      {/* ================= DESKTOP / TABLET DOCK ================= */}
      <div className={`hidden sm:flex max-w-5xl mx-auto items-center justify-between gap-6 px-6 sm:px-8 py-3 sm:py-3.5 ${themeUi.dockBg} rounded-3xl border shadow-xl`}>
        
        {/* Left Mini Book Thumbnail & Info */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0 min-w-0 max-w-[240px] sm:max-w-[260px]">
          <div className="w-10 h-13 sm:w-11 sm:h-14 rounded-lg overflow-hidden shrink-0 border border-black/10 bg-[#F1EFEA] shadow-xs">
            {book.coverUrl ? (
              <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full p-1 flex flex-col justify-center items-center text-center" style={{ backgroundColor: book.coverColor }}>
                <BookOpen className="w-5 h-5 text-[#4B5563]" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h4 className={`font-editorial text-sm sm:text-base font-bold ${themeUi.text} truncate`}>
              {book.title}
            </h4>
            <p className={`text-xs ${themeUi.textMuted} truncate font-ui mt-0.5`}>
              {book.author}
            </p>
          </div>
        </div>

        {/* Center Progress Slider Scrubber */}
        <div className="flex-1 flex items-center gap-4 sm:gap-5 max-w-lg">
          <input
            id="reader-page-slider"
            type="range"
            min={1}
            max={Math.max(1, totalPages)}
            value={currentPage}
            onChange={(e) => onPageChange(Number(e.target.value))}
            className={`flex-1 accent-[#5E6AD2] cursor-pointer h-2 ${themeUi.sliderTrack} rounded-full hover:accent-[#4E5AC0]`}
          />

          <div className="text-right shrink-0">
            <span className={`text-sm sm:text-base font-mono font-bold ${themeUi.text}`}>
              {progressPercent}%
            </span>
            <p className={`text-[11px] sm:text-xs font-mono ${themeUi.textMuted}`}>
              {currentPage} of {totalPages}
            </p>
          </div>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Quick Theme toggle */}
          <button
            id="btn-reader-theme-toggle"
            onClick={toggleThemeQuick}
            className={`p-2 sm:p-2.5 rounded-full ${themeUi.button} transition-all cursor-pointer active:scale-95`}
            title="Toggle theme (Light / Sepia / Dark / OLED)"
            aria-label="Toggle theme"
          >
            {isDarkTheme ? (
              <Moon className="w-5 h-5 sm:w-6 sm:h-6 text-[#8A95FF]" />
            ) : (
              <Sun className="w-5 h-5 sm:w-6 sm:h-6 text-[#F59E0B]" />
            )}
          </button>

          {/* Page View Mode (Single / Double / Continuous) */}
          <button
            id="btn-reader-pageview-toggle"
            onClick={togglePageView}
            className={`p-2 sm:p-2.5 rounded-full ${themeUi.button} transition-all cursor-pointer active:scale-95`}
            title={`Current: ${readerSettings.pageView} · Click to cycle view modes`}
            aria-label="Toggle page view mode"
          >
            {readerSettings.pageView === 'double' ? (
              <Columns className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            ) : readerSettings.pageView === 'continuous' ? (
              <Scroll className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            ) : (
              <Square className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            )}
          </button>

          {/* Focus Mode button */}
          {onToggleFocusMode && (
            <button
              id="btn-reader-footer-focus"
              onClick={onToggleFocusMode}
              className={`p-2 sm:p-2.5 rounded-full ${themeUi.button} transition-all cursor-pointer active:scale-95`}
              title="Focus Mode (Z)"
              aria-label="Focus mode"
            >
              <Eye className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            </button>
          )}

          {/* Fullscreen Mode */}
          <button
            id="btn-reader-fullscreen"
            onClick={onToggleFullscreen}
            className={`p-2 sm:p-2.5 rounded-full ${themeUi.button} transition-all cursor-pointer active:scale-95`}
            title="Fullscreen mode (F)"
            aria-label="Toggle fullscreen"
          >
            <Maximize2 className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
          </button>
        </div>

      </div>

      {/* ================= MOBILE BOTTOM BAR ================= */}
      <div className={`sm:hidden ${themeUi.mobileBg} border-t p-3.5 pb-6 space-y-3 shadow-2xl rounded-t-3xl`}>
        {/* Slider row with page count & percent */}
        <div className="space-y-1.5 px-1">
          <input
            type="range"
            min={1}
            max={Math.max(1, totalPages)}
            value={currentPage}
            onChange={(e) => onPageChange(Number(e.target.value))}
            className={`w-full accent-[#5E6AD2] cursor-pointer h-2 ${themeUi.sliderTrack} rounded-full`}
          />
          <div className="flex items-center justify-between text-xs font-mono pt-0.5">
            <span className={`font-medium ${themeUi.textMuted}`}>{currentPage} of {totalPages}</span>
            <span className={`font-bold text-sm ${themeUi.text}`}>{progressPercent}%</span>
          </div>
        </div>

        {/* 5 Bottom Action Tabs */}
        <div className="flex items-center justify-between pt-0.5 px-2">
          {/* 1. Contents */}
          <button
            onClick={onOpenTOC}
            className={`flex flex-col items-center gap-1 p-1 ${themeUi.button} transition-colors cursor-pointer active:scale-95`}
          >
            <List className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            <span className="text-[10px] font-medium">Contents</span>
          </button>

          {/* 2. Progress */}
          <button
            onClick={() => setIsProgressModalOpen(true)}
            className={`flex flex-col items-center gap-1 p-1 ${themeUi.button} transition-colors cursor-pointer active:scale-95`}
          >
            <Clock className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            <span className="text-[10px] font-medium">Progress</span>
          </button>

          {/* 3. Theme */}
          <button
            onClick={toggleThemeQuick}
            className={`flex flex-col items-center gap-1 p-1 ${themeUi.button} transition-colors cursor-pointer active:scale-95`}
          >
            {isDarkTheme ? (
              <Moon className="w-5 h-5 sm:w-6 sm:h-6 text-[#8A95FF]" />
            ) : (
              <Sun className="w-5 h-5 sm:w-6 sm:h-6 text-[#F59E0B]" />
            )}
            <span className="text-[10px] font-medium">Theme</span>
          </button>

          {/* 4. Layout */}
          <button
            onClick={togglePageView}
            className={`flex flex-col items-center gap-1 p-1 ${themeUi.button} transition-colors cursor-pointer active:scale-95`}
          >
            {readerSettings.pageView === 'double' ? (
              <Columns className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            ) : readerSettings.pageView === 'continuous' ? (
              <Scroll className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            ) : (
              <Square className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            )}
            <span className="text-[10px] font-medium">Layout</span>
          </button>

          {/* 5. More */}
          <button
            onClick={onOpenSettings}
            className={`flex flex-col items-center gap-1 p-1 ${themeUi.button} transition-colors cursor-pointer active:scale-95`}
          >
            <MoreHorizontal className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            <span className="text-[10px] font-medium">Settings</span>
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

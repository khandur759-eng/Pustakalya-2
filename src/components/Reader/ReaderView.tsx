import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, BookOpen, Eye, X, LogOut } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { ReaderHeader } from './ReaderHeader';
import { ReaderFooter } from './ReaderFooter';
import { SinglePageView } from './SinglePageView';
import { DoublePageView } from './DoublePageView';
import { ContinuousPageView } from './ContinuousPageView';
import { ReaderSettingsModal } from './ReaderSettingsModal';
import { TableOfContentsModal } from './TableOfContentsModal';
import { InBookSearchModal } from './InBookSearchModal';
import { SpeechPlayer } from './SpeechPlayer';
import { HighlightPopover } from './HighlightPopover';
import { ExportAnnotationsModal } from './ExportAnnotationsModal';
import { KeyboardShortcutsModal } from '../KeyboardShortcutsModal';
import { Highlight, RibbonColor } from '../../types/book';
import { playPageTurnSound } from '../../utils/audio';

export const ReaderView: React.FC = () => {
  const {
    books,
    activeBook,
    activeBookPages,
    isLoadingBookPages,
    readerSettings,
    updateBookProgress,
    addBookmark,
    removeBookmark,
    addHighlight,
    openBook,
    closeReader,
    isShortcutsOpen,
    setIsShortcutsOpen,
  } = useApp();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTOCOpen, setIsTOCOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSpeechOpen, setIsSpeechOpen] = useState(false);
  const [isExportNotesOpen, setIsExportNotesOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [selectedText, setSelectedText] = useState<string | null>(null);
  
  // Page turn animation direction ('next' | 'prev')
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev' | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const hideControlsTimer = useRef<NodeJS.Timeout | null>(null);
  const lastWheelTime = useRef<number>(0);

  // Auto fallback if reader is rendered without activeBook
  useEffect(() => {
    if (!activeBook && books.length > 0) {
      const defaultBook = books.find(b => b.currentPage > 1) || books[0];
      if (defaultBook) {
        openBook(defaultBook.id, defaultBook.currentPage || 1);
      }
    }
  }, [activeBook, books, openBook]);

  // Opening animation & initial auto-hide controls timer
  useEffect(() => {
    // Show controls initially, then fade after 2.2 seconds if auto-hide is enabled
    if (readerSettings.autoHideControls !== false) {
      hideControlsTimer.current = setTimeout(() => {
        setControlsVisible(false);
      }, 2200);
    }
    return () => {
      if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    };
  }, [readerSettings.autoHideControls]);

  // Reset auto-hide timer whenever user interacts or moves mouse
  const resetHideControlsTimer = useCallback(() => {
    if (!controlsVisible) {
      setControlsVisible(true);
    }
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    
    // Auto-hide after 3.2s of inactivity if not focusing modals
    if (
      readerSettings.autoHideControls !== false &&
      !isSettingsOpen &&
      !isTOCOpen &&
      !isSearchOpen &&
      !isSpeechOpen &&
      !isShortcutsOpen
    ) {
      hideControlsTimer.current = setTimeout(() => {
        setControlsVisible(false);
      }, 3200);
    }
  }, [
    controlsVisible,
    readerSettings.autoHideControls,
    isSettingsOpen,
    isTOCOpen,
    isSearchOpen,
    isSpeechOpen,
    isShortcutsOpen,
  ]);

  if (!activeBook) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#FAF9F5] text-[#1F2421] p-6">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <BookOpen className="w-14 h-14 text-[#5E6AD2] animate-bounce" />
          <h2 className="font-editorial text-3xl font-bold">Opening Reader...</h2>
          <p className="text-base text-[#787670]">Preparing your reading environment and typographic layout.</p>
          <button
            onClick={closeReader}
            className="mt-4 px-6 py-2.5 rounded-full border border-[#E8E6DF] text-sm font-semibold text-[#787670] hover:text-[#1F2421] hover:bg-black/5 cursor-pointer transition-all"
          >
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const totalPages = Math.max(1, activeBookPages.length > 0 ? activeBookPages.length : activeBook.totalPages);
  const currentPage = Math.max(1, Math.min(totalPages, activeBook.currentPage || 1));

  // Determine current page content
  const pageViewMode = readerSettings.pageView || 'single';
  const isDoublePage = pageViewMode === 'double';
  const isContinuous = pageViewMode === 'continuous';

  const leftPageNum = isDoublePage ? (currentPage % 2 === 0 ? currentPage - 1 : currentPage) : currentPage;
  const rightPageNum = isDoublePage && leftPageNum + 1 <= totalPages ? leftPageNum + 1 : undefined;

  const currentLeftChapter = activeBook.chapters?.slice().reverse().find(c => c.pageNumber <= leftPageNum);
  const leftFallback = `${currentLeftChapter ? currentLeftChapter.title : 'Chapter ' + leftPageNum}\n\n${activeBook.description || `Reading ${activeBook.title} by ${activeBook.author}.`}\n\n"Every journey of learning begins with an open mind."\n\nPage ${leftPageNum} • ${activeBook.title}`;

  const currentRightChapter = rightPageNum ? activeBook.chapters?.slice().reverse().find(c => c.pageNumber <= rightPageNum) : null;
  const rightFallback = rightPageNum ? `${currentRightChapter ? currentRightChapter.title : 'Chapter ' + rightPageNum}\n\n${activeBook.description || `Reading ${activeBook.title} by ${activeBook.author}.`}\n\nPage ${rightPageNum} • ${activeBook.title}` : undefined;

  const leftContent = activeBookPages[leftPageNum - 1] || leftFallback;
  const rightContent = rightPageNum ? (activeBookPages[rightPageNum - 1] || rightFallback) : undefined;

  // Turn page forward / backward with animated direction
  const handleNextPage = useCallback(() => {
    if (isContinuous) return;
    const step = isDoublePage ? 2 : 1;
    const nextPage = Math.min(totalPages, currentPage + step);
    if (nextPage !== currentPage) {
      setTurnDirection('next');
      setTimeout(() => setTurnDirection(null), 320);
      updateBookProgress(activeBook.id, nextPage);

      // Check if finished book celebration
      if (nextPage >= totalPages) {
        confetti({
          particleCount: 120,
          spread: 85,
          origin: { y: 0.6 },
        });
      }
    }
  }, [isContinuous, isDoublePage, totalPages, currentPage, updateBookProgress, activeBook.id]);

  const handlePrevPage = useCallback(() => {
    if (isContinuous) return;
    const step = isDoublePage ? 2 : 1;
    const prevPage = Math.max(1, currentPage - step);
    if (prevPage !== currentPage) {
      setTurnDirection('prev');
      setTimeout(() => setTurnDirection(null), 320);
      updateBookProgress(activeBook.id, prevPage);
    }
  }, [isContinuous, isDoublePage, currentPage, updateBookProgress, activeBook.id]);

  const handleJumpToPage = useCallback((pageNum: number) => {
    updateBookProgress(activeBook.id, pageNum);
  }, [activeBook.id, updateBookProgress]);

  // Check if current page is bookmarked
  const currentBookmark = activeBook.bookmarks?.find(
    bm => bm.pageNumber === currentPage || (isDoublePage && bm.pageNumber === rightPageNum)
  );

  const handleToggleBookmark = (ribbonColor: RibbonColor = 'crimson') => {
    if (currentBookmark) {
      removeBookmark(currentBookmark.id);
    } else {
      addBookmark(activeBook.id, currentPage, undefined, ribbonColor);
    }
  };

  const handleToggleRibbon = (color: RibbonColor) => {
    const existing = activeBook.bookmarks?.find(b => b.ribbonColor === color);
    if (existing) {
      if (existing.pageNumber === currentPage) {
        removeBookmark(existing.id);
      } else {
        // Move ribbon to current page
        removeBookmark(existing.id);
        addBookmark(activeBook.id, currentPage, undefined, color);
      }
    } else {
      addBookmark(activeBook.id, currentPage, undefined, color);
    }
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Focus mode toggle
  const toggleFocusMode = () => {
    setIsFocusMode(prev => !prev);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        handleNextPage();
        resetHideControlsTimer();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrevPage();
        resetHideControlsTimer();
      } else if (e.key.toLowerCase() === 'b') {
        handleToggleBookmark();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 'z') {
        toggleFocusMode();
      } else if (e.key.toLowerCase() === 't') {
        setIsTOCOpen(prev => !prev);
      } else if (e.key.toLowerCase() === 's' || e.key.toLowerCase() === 'a') {
        setIsSettingsOpen(prev => !prev);
      } else if (e.key.toLowerCase() === 'v') {
        setIsSpeechOpen(prev => !prev);
      } else if (e.key === '/') {
        e.preventDefault();
        setIsSearchOpen(true);
      } else if (e.key === 'Escape') {
        if (isSearchOpen) setIsSearchOpen(false);
        else if (isTOCOpen) setIsTOCOpen(false);
        else if (isSettingsOpen) setIsSettingsOpen(false);
        else if (isShortcutsOpen) setIsShortcutsOpen(false);
        else if (isExportNotesOpen) setIsExportNotesOpen(false);
        else if (isFocusMode) setIsFocusMode(false);
        else if (isFullscreen) setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNextPage, handlePrevPage, handleToggleBookmark, isFullscreen, isFocusMode, isSearchOpen, isTOCOpen, isSettingsOpen, isShortcutsOpen, isExportNotesOpen, resetHideControlsTimer]);

  // Mouse wheel navigation with debounce
  const handleWheel = (e: React.WheelEvent) => {
    if (isContinuous) return;
    const now = Date.now();
    if (now - lastWheelTime.current < 400) return;

    if (Math.abs(e.deltaY) > 35 || Math.abs(e.deltaX) > 35) {
      lastWheelTime.current = now;
      if (e.deltaY > 0 || e.deltaX > 0) {
        handleNextPage();
      } else {
        handlePrevPage();
      }
      resetHideControlsTimer();
    }
  };

  // Touch swipe gestures with real-time feedback
  const handleTouchStart = () => {
    resetHideControlsTimer();
  };

  const handleHighlight = (color: Highlight['color'], note?: string) => {
    if (selectedText) {
      addHighlight(activeBook.id, currentPage, selectedText, color, note);
      setSelectedText(null);
    }
  };

  // Theme backgrounds
  const themeBackgrounds = {
    light: 'bg-[#FAF9F5] text-[#1F2421]',
    sepia: 'bg-[#F2EAD8] text-[#362719]',
    dark: 'bg-[#18191C] text-[#DEDFE5]',
    oled: 'bg-[#000000] text-[#D0D0D4]',
  }[readerSettings.theme];

  const shouldShowControls = controlsVisible && !isFocusMode;

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={resetHideControlsTimer}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      className={`min-h-screen w-full flex flex-col justify-between relative transition-colors duration-300 ${themeBackgrounds} overflow-x-hidden select-none`}
    >
      {/* Top Header with smooth slide-in/out */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 transform ${
          shouldShowControls
            ? 'translate-y-0 opacity-100'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
        onMouseEnter={() => {
          if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
        }}
      >
        <ReaderHeader
          book={activeBook}
          currentPage={currentPage}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenTOC={() => setIsTOCOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onToggleSpeech={() => setIsSpeechOpen(!isSpeechOpen)}
          onToggleFullscreen={toggleFullscreen}
          onToggleFocusMode={toggleFocusMode}
          isFocusMode={isFocusMode}
          onOpenShortcuts={() => setIsShortcutsOpen(true)}
          isBookmarked={!!currentBookmark}
          onToggleBookmark={handleToggleBookmark}
          onOpenExportNotes={() => setIsExportNotesOpen(true)}
        />
      </header>

      {/* Focus Mode Discreet Exit Sign Icon (Small, top-right, low opacity) */}
      <AnimatePresence>
        {isFocusMode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className="fixed top-3 right-3 sm:top-4 sm:right-5 z-50 pointer-events-auto"
          >
            <button
              id="btn-exit-focus-mode"
              onClick={() => setIsFocusMode(false)}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/25 dark:bg-white/15 hover:bg-black/80 dark:hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-md border border-white/10 shadow-xs opacity-35 hover:opacity-100 active:scale-95 transition-all duration-200 cursor-pointer"
              title="Exit Focus Mode (Esc)"
              aria-label="Exit Focus Mode"
            >
              <LogOut className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2] rotate-180" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Reading Stage & Interactive Turn Zones */}
      <main 
        className={`flex-1 flex items-center justify-center relative w-full transition-all duration-300 ${
          isFocusMode
            ? 'p-0 m-0 w-full min-h-screen py-4 sm:py-6'
            : isContinuous
            ? 'px-2 sm:px-4 pt-16 sm:pt-20 pb-20'
            : 'px-2 sm:px-4 pt-20 sm:pt-22 pb-24 sm:pb-28'
        }`}
      >
        
        {/* ================= DESKTOP SIDE TURN BUTTONS ================= */}
        {!isContinuous && (
          <div 
            className={`hidden md:flex absolute left-0 top-0 bottom-0 w-[12%] z-20 items-center justify-start pl-6 group/left select-none pointer-events-none ${
              currentPage <= 1 ? 'opacity-0' : ''
            }`}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrevPage();
              }}
              className="w-12 h-12 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-xl flex items-center justify-center text-[#333] dark:text-white opacity-0 group-hover/left:opacity-90 hover:!opacity-100 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer pointer-events-auto"
              title="Previous Page (Click or ArrowLeft)"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>
          </div>
        )}

        {/* ================= DESKTOP CENTER ZONE (TOGGLES AUTO-HIDE CONTROLS) ================= */}
        <div 
          onClick={() => {
            if (isFocusMode) {
              setIsFocusMode(false);
            } else {
              setControlsVisible(prev => !prev);
            }
          }}
          className="w-full flex justify-center z-10"
        >
          {/* Main Book Content */}
          <div
            className="w-full flex justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {isLoadingBookPages ? (
              <div className="flex flex-col items-center justify-center py-28 text-[#787670]">
                <BookOpen className="w-12 h-12 animate-pulse text-[#5E6AD2] mb-3" />
                <p className="font-editorial text-2xl font-semibold">Opening "{activeBook.title}"...</p>
                <p className="text-sm font-ui mt-1 opacity-70">Formatting pages and typography...</p>
              </div>
            ) : isContinuous ? (
              <ContinuousPageView
                book={activeBook}
                pages={activeBookPages}
                currentPage={currentPage}
                totalPages={totalPages}
                settings={readerSettings}
                onPageVisible={(pageNum) => updateBookProgress(activeBook.id, pageNum)}
                onTextSelect={setSelectedText}
                isBookmarked={!!currentBookmark}
                onToggleBookmark={handleToggleBookmark}
              />
            ) : isDoublePage ? (
              <DoublePageView
                book={activeBook}
                leftPageContent={leftContent}
                leftPageNumber={leftPageNum}
                rightPageContent={rightContent}
                rightPageNumber={rightPageNum}
                totalPages={totalPages}
                pages={activeBookPages}
                settings={readerSettings}
                isFocusMode={isFocusMode}
                turnDirection={turnDirection}
                onPageChange={handleJumpToPage}
                onTextSelect={setSelectedText}
                isBookmarked={!!currentBookmark}
                onToggleBookmark={handleToggleBookmark}
                onToggleRibbon={handleToggleRibbon}
              />
            ) : (
              <SinglePageView
                book={activeBook}
                pageContent={leftContent}
                pageNumber={currentPage}
                totalPages={totalPages}
                pages={activeBookPages}
                settings={readerSettings}
                isFocusMode={isFocusMode}
                turnDirection={turnDirection}
                onPageChange={handleJumpToPage}
                onTextSelect={setSelectedText}
                isBookmarked={!!currentBookmark}
                onToggleBookmark={handleToggleBookmark}
                onToggleRibbon={handleToggleRibbon}
              />
            )}
          </div>
        </div>

        {/* ================= DESKTOP RIGHT TURN BUTTON ================= */}
        {!isContinuous && (
          <div 
            className={`hidden md:flex absolute right-0 top-0 bottom-0 w-[12%] z-20 items-center justify-end pr-6 group/right select-none pointer-events-none ${
              currentPage >= totalPages ? 'opacity-0' : ''
            }`}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNextPage();
              }}
              className="w-12 h-12 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-xl flex items-center justify-center text-[#333] dark:text-white opacity-0 group-hover/right:opacity-90 hover:!opacity-100 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer pointer-events-auto"
              title="Next Page (Click, Space, or ArrowRight)"
            >
              <ChevronRight className="w-6 h-6 stroke-[2.5]" />
            </button>
          </div>
        )}

      </main>

      {/* Bottom Footer Controls with slide-in/out */}
      <footer
        className={`fixed bottom-0 left-0 right-0 z-40 pb-3 px-3 sm:px-6 transition-all duration-300 transform ${
          shouldShowControls
            ? 'translate-y-0 opacity-100'
            : 'translate-y-full opacity-0 pointer-events-none'
        }`}
        onMouseEnter={() => {
          if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
        }}
      >
        <ReaderFooter
          book={activeBook}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handleJumpToPage}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenTOC={() => setIsTOCOpen(true)}
          onToggleFullscreen={toggleFullscreen}
          onToggleSpeech={() => setIsSpeechOpen(!isSpeechOpen)}
          onToggleFocusMode={toggleFocusMode}
        />
      </footer>

      {/* Speech Audio Narration Controller */}
      <SpeechPlayer
        textToRead={leftContent + (rightContent ? '\n\n' + rightContent : '')}
        isOpen={isSpeechOpen}
        onClose={() => setIsSpeechOpen(false)}
      />

      {/* Highlight Popover Selection Toolbar */}
      {selectedText && (
        <HighlightPopover
          selectedText={selectedText}
          onHighlight={handleHighlight}
          onClose={() => setSelectedText(null)}
        />
      )}

      {/* Modals */}
      <ExportAnnotationsModal
        book={activeBook}
        isOpen={isExportNotesOpen}
        onClose={() => setIsExportNotesOpen(false)}
      />

      <ReaderSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <TableOfContentsModal
        isOpen={isTOCOpen}
        onClose={() => setIsTOCOpen(false)}
        book={activeBook}
        currentPage={currentPage}
        onJumpToPage={handleJumpToPage}
      />

      <InBookSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        book={activeBook}
        pages={activeBookPages}
        onJumpToPage={handleJumpToPage}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

    </motion.div>
  );
};

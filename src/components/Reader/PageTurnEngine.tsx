import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Book, ReaderSettings } from '../../types/book';
import { BookPageRenderer } from './BookPageRenderer';
import { playPageTurnSound } from '../../utils/audio';

export interface PageTurnEngineProps {
  book: Book;
  currentPage: number;
  totalPages: number;
  pages: string[];
  settings: ReaderSettings;
  mode: 'single' | 'double';
  onPageChange: (newPage: number) => void;
  onTextSelect?: (selectedText: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  className?: string;
}

export const PageTurnEngine: React.FC<PageTurnEngineProps> = ({
  book,
  currentPage,
  totalPages,
  pages,
  settings,
  mode,
  onPageChange,
  onTextSelect,
  isBookmarked,
  onToggleBookmark,
  className = '',
}) => {
  // Current active animation state: null | 'forward' | 'backward'
  const [animatingDirection, setAnimatingDirection] = useState<'forward' | 'backward' | null>(null);
  const [turnProgress, setTurnProgress] = useState<number>(0); // 0.0 to 1.0
  const [cornerTilt, setCornerTilt] = useState<number>(0); // -1.0 (top corner) to +1.0 (bottom corner)
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; time: number; corner: number; direction: 'forward' | 'backward' } | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Check prefers-reduced-motion
  const prefersReducedMotion = typeof window !== 'undefined' 
    && window.matchMedia 
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pages determination based on Single vs Double mode
  const isDouble = mode === 'double';
  const leftPageNum = isDouble ? (currentPage % 2 === 0 ? currentPage - 1 : currentPage) : currentPage;
  const rightPageNum = isDouble ? leftPageNum + 1 : currentPage;

  const getPageContent = (num: number) => {
    if (num < 1 || num > totalPages) return '';
    return pages[num - 1] || '';
  };

  // Turn triggers (Forward and Backward) with smooth physics
  const startAnimatedTurn = useCallback((direction: 'forward' | 'backward') => {
    if (animatingDirection !== null || isDragging) return;

    if (direction === 'forward') {
      const step = isDouble ? 2 : 1;
      if (currentPage + step > totalPages && currentPage >= totalPages) return;
    } else {
      const step = isDouble ? 2 : 1;
      if (currentPage - step < 1 && currentPage <= 1) return;
    }

    if (prefersReducedMotion) {
      const step = isDouble ? 2 : 1;
      const targetPage = direction === 'forward' 
        ? Math.min(totalPages, currentPage + step)
        : Math.max(1, currentPage - step);
      onPageChange(targetPage);
      return;
    }

    if (settings.pageTurnSound) {
      playPageTurnSound();
    }

    setAnimatingDirection(direction);
    setCornerTilt(0);
    const startTime = performance.now();
    const duration = 460; // 460ms natural page-turn speed

    const stepAnimation = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const rawP = Math.min(1, elapsed / duration);
      
      // Natural paper page-turn easing curve: slow lift, brisk fold over spine, gentle settle
      // Cubic bezier-like easing (0.25, 1, 0.35, 1)
      const easedP = rawP < 0.5 
        ? 4 * rawP * rawP * rawP 
        : 1 - Math.pow(-2 * rawP + 2, 3) / 2;

      setTurnProgress(easedP);

      if (rawP < 1) {
        animFrameRef.current = requestAnimationFrame(stepAnimation);
      } else {
        // Completed turn
        const step = isDouble ? 2 : 1;
        const finalPage = direction === 'forward' 
          ? Math.min(totalPages, currentPage + step)
          : Math.max(1, currentPage - step);

        onPageChange(finalPage);
        setAnimatingDirection(null);
        setTurnProgress(0);
      }
    };

    animFrameRef.current = requestAnimationFrame(stepAnimation);
  }, [animatingDirection, isDragging, isDouble, currentPage, totalPages, prefersReducedMotion, settings.pageTurnSound, onPageChange]);

  // Clean up animation frames
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Pointer / Touch Dragging Implementation
  const handlePointerDown = (e: React.PointerEvent) => {
    if (animatingDirection !== null || e.button !== 0) return;
    const target = e.target as HTMLElement;
    // Don't drag if user is selecting text or clicking a button/bookmark
    if (target.closest('button') || target.closest('.group\\/ribbon') || target.closest('.dog-ear-corner')) {
      return;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const width = rect.width;
    const height = rect.height;

    // Detect if initiating turn forward (from right 40%) or backward (from left 40%)
    const isRightSide = x > width * 0.5;
    const direction = isRightSide ? 'forward' : 'backward';

    // Verify bounds
    const step = isDouble ? 2 : 1;
    if (direction === 'forward' && currentPage >= totalPages) return;
    if (direction === 'backward' && currentPage <= 1) return;

    // Determine corner tilt factor (-1 top corner, 0 middle, +1 bottom corner)
    const cornerFactor = ((y / height) - 0.5) * 2;

    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      corner: cornerFactor,
      direction,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const width = rect.width;

    // Start dragging threshold (5px movement)
    if (!isDragging && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      setIsDragging(true);
      setAnimatingDirection(dragStartRef.current.direction);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }

    if (isDragging) {
      const isFwd = dragStartRef.current.direction === 'forward';
      const travel = isFwd ? -dx : dx;
      const rawProgress = Math.max(0, Math.min(1, travel / (width * 0.55)));
      setTurnProgress(rawProgress);

      // Live corner tilt
      const currentYFactor = (((e.clientY - rect.top) / rect.height) - 0.5) * 2;
      setCornerTilt(currentYFactor * 0.6);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragStartRef.current) return;

    const start = dragStartRef.current;
    const wasDragging = isDragging;
    const currentP = turnProgress;
    const elapsed = performance.now() - start.time;
    const dx = e.clientX - start.x;
    const velocity = Math.abs(dx) / Math.max(1, elapsed); // px per ms

    dragStartRef.current = null;
    setIsDragging(false);

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (!wasDragging) {
      // Was a simple click!
      setAnimatingDirection(null);
      setTurnProgress(0);
      return;
    }

    // Decide whether to complete or cancel
    const shouldComplete = currentP > 0.32 || velocity > 0.45;
    const targetP = shouldComplete ? 1.0 : 0.0;
    const startTime = performance.now();
    const initialP = currentP;
    const animDuration = Math.max(160, Math.min(360, (1 - Math.abs(targetP - initialP)) * 360));

    if (settings.pageTurnSound && shouldComplete) {
      playPageTurnSound();
    }

    const settleAnimation = (time: number) => {
      const elapsedAnim = time - startTime;
      const progressFactor = Math.min(1, elapsedAnim / animDuration);
      // Smooth spring-like ease out
      const eased = 1 - Math.pow(1 - progressFactor, 3);
      const newP = initialP + (targetP - initialP) * eased;

      setTurnProgress(newP);

      if (progressFactor < 1) {
        animFrameRef.current = requestAnimationFrame(settleAnimation);
      } else {
        if (shouldComplete) {
          const step = isDouble ? 2 : 1;
          const finalPage = start.direction === 'forward' 
            ? Math.min(totalPages, currentPage + step)
            : Math.max(1, currentPage - step);
          onPageChange(finalPage);
        }
        setAnimatingDirection(null);
        setTurnProgress(0);
        setCornerTilt(0);
      }
    };

    animFrameRef.current = requestAnimationFrame(settleAnimation);
  };

  const handlePointerCancel = () => {
    if (isDragging) {
      setIsDragging(false);
      setAnimatingDirection(null);
      setTurnProgress(0);
      setCornerTilt(0);
    }
    dragStartRef.current = null;
  };

  // Expose global keyboard and turn zone handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        startAnimatedTurn('forward');
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        startAnimatedTurn('backward');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [startAnimatedTurn]);

  // Dynamic calculations for the 3D sheet rotation & curvature
  // p goes from 0.0 to 1.0
  const p = turnProgress;
  const isForward = animatingDirection === 'forward';
  const isBackward = animatingDirection === 'backward';
  const isTurning = animatingDirection !== null && p > 0;

  // Rotation angles:
  // Forward: 0deg -> -180deg
  // Backward: 0deg -> +180deg
  const baseAngle = isForward ? -p * 180 : p * 180;
  
  // Natural paper lift in Z space: max lift of ~50px at middle of turn (p = 0.5)
  const zLift = Math.sin(p * Math.PI) * 55;
  
  // Dynamic corner peel rotation: subtle twist around Z axis
  const zTwist = cornerTilt * Math.sin(p * Math.PI) * 4.5;

  // Dynamic curvature segments (5 vertical slices)
  // Each segment has progressive rotation & dynamic light gradients
  const segments = [0, 1, 2, 3, 4];
  const sliceCount = segments.length;

  // Cast shadow calculations on the stationary page underneath
  const shadowOpacity = Math.sin(p * Math.PI) * (settings.theme === 'dark' || settings.theme === 'oled' ? 0.65 : 0.35);
  const shadowWidth = Math.sin(p * Math.PI) * 110 + 20; // px
  const shadowBlur = Math.sin(p * Math.PI) * 24 + 6; // px
  const shadowOffset = isForward ? (1 - p) * 100 : p * 100; // % across the page

  // Specular / Diffuse lighting on the turning sheet:
  const curlHighlightPos = Math.round(p * 100);
  const sheetLighting = isForward
    ? `linear-gradient(to right, 
        rgba(0,0,0,${Math.sin(p * Math.PI) * 0.12}) 0%, 
        rgba(255,255,255,${Math.sin(p * Math.PI) * 0.18}) ${curlHighlightPos}%, 
        rgba(0,0,0,${Math.sin(p * Math.PI) * 0.16}) 100%)`
    : `linear-gradient(to left, 
        rgba(0,0,0,${Math.sin(p * Math.PI) * 0.12}) 0%, 
        rgba(255,255,255,${Math.sin(p * Math.PI) * 0.18}) ${curlHighlightPos}%, 
        rgba(0,0,0,${Math.sin(p * Math.PI) * 0.16}) 100%)`;

  // Page contents
  // In Double Page:
  // Current spread: Left = leftPageNum, Right = rightPageNum
  // Turning forward: Turning sheet front is rightPageNum; back is rightPageNum + 1 (new left); revealed underlying right is rightPageNum + 2
  // Turning backward: Turning sheet front is leftPageNum - 1 (new right); back is leftPageNum; revealed underlying left is leftPageNum - 2
  const turningFrontPageNum = isDouble
    ? (isForward ? rightPageNum : leftPageNum - 1)
    : (isForward ? currentPage : currentPage - 1);

  const turningBackPageNum = isDouble
    ? (isForward ? rightPageNum + 1 : leftPageNum)
    : (isForward ? currentPage + 1 : currentPage);

  const revealedPageNum = isDouble
    ? (isForward ? rightPageNum + 2 : leftPageNum - 2)
    : (isForward ? currentPage + 1 : currentPage - 1);

  // Stack depths calculation
  const progressRatio = currentPage / Math.max(1, totalPages);
  const leftStackDepth = Math.max(2, Math.min(10, Math.round(progressRatio * 10)));
  const rightStackDepth = Math.max(2, Math.min(10, Math.round((1 - progressRatio) * 10)));

  // Outer casing style per theme
  const casingStyles = {
    light: 'bg-[#E6E1D5] border-[#C8C2B3] text-[#2D3748]',
    sepia: 'bg-[#D8C7AA] border-[#BFA987] text-[#4A3B2C]',
    dark: 'bg-[#15171C] border-[#2A2E38] text-[#E2E8F0]',
    oled: 'bg-[#000000] border-[#1C1C20] text-[#FFFFFF]',
  }[settings.theme];

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={`relative w-full select-none touch-pan-y ${className}`}
      style={{ perspective: isDouble ? '2200px' : '1600px' }}
    >
      {/* Physical Hardcover Backing Frame Casing */}
      <div 
        className={`absolute -inset-2 sm:-inset-3.5 md:-inset-4 rounded-[26px] sm:rounded-[32px] ${casingStyles} border shadow-2xl -z-30 transition-colors duration-300 pointer-events-none`}
        style={{
          backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.09) 0%, transparent 70%)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(0, 0, 0, 0.05)',
        }}
      />

      {/* Physical Headband (Woven fabric silk spine ribbon on top & bottom) */}
      <div className="hidden sm:block absolute -top-2.5 left-1/2 -translate-x-1/2 w-9 h-2.5 rounded-t-sm bg-gradient-to-r from-[#991B1B] via-[#F59E0B] to-[#991B1B] shadow-sm -z-20 pointer-events-none" />
      <div className="hidden sm:block absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-9 h-2.5 rounded-b-sm bg-gradient-to-r from-[#991B1B] via-[#F59E0B] to-[#991B1B] shadow-sm -z-20 pointer-events-none" />

      {/* Invisible Click Zones (15% Left and Right) */}
      <div
        onClick={() => startAnimatedTurn('backward')}
        className={`absolute left-0 top-0 bottom-0 w-[15%] z-30 cursor-pointer ${
          currentPage <= 1 ? 'pointer-events-none' : ''
        }`}
        title="Previous Page (Click or ArrowLeft)"
      />
      <div
        onClick={() => startAnimatedTurn('forward')}
        className={`absolute right-0 top-0 bottom-0 w-[15%] z-30 cursor-pointer ${
          currentPage >= totalPages ? 'pointer-events-none' : ''
        }`}
        title="Next Page (Click or ArrowRight)"
      />

      {/* ========================================================================= */}
      {/* 1. DOUBLE PAGE SPREAD MODE */}
      {/* ========================================================================= */}
      {isDouble ? (
        <div className="relative w-full flex flex-col md:flex-row items-stretch rounded-[24px] border border-black/10 dark:border-white/10 shadow-2xl bg-[#FAF7EE] dark:bg-[#22242B] transition-colors duration-300">
          
          {/* Stacked Pages Thickness on Left & Right */}
          <div 
            className="hidden md:block absolute top-2.5 bottom-2.5 -left-2 rounded-l-md opacity-80 bg-[#EFECE0] dark:bg-[#191B20] -z-10 book-page-stack-left transition-all duration-300"
            style={{ width: `${leftStackDepth + 3}px` }}
          />
          <div 
            className="hidden md:block absolute top-2.5 bottom-2.5 -right-2 rounded-r-md opacity-80 bg-[#EFECE0] dark:bg-[#191B20] -z-10 book-page-stack-right transition-all duration-300"
            style={{ width: `${rightStackDepth + 3}px` }}
          />

          {/* ================= STATIONARY LEFT PAGE (VERSO) ================= */}
          <div className="flex-1 relative border-b md:border-b-0 md:border-r border-black/5 overflow-hidden rounded-l-[24px]">
            <BookPageRenderer
              book={book}
              pageNumber={isBackward && isTurning ? revealedPageNum : leftPageNum}
              totalPages={totalPages}
              content={getPageContent(isBackward && isTurning ? revealedPageNum : leftPageNum)}
              settings={settings}
              isVerso={true}
              isBookmarked={isBookmarked && (isBackward && isTurning ? revealedPageNum : leftPageNum) === currentPage}
              onToggleBookmark={onToggleBookmark}
              onTextSelect={onTextSelect}
            />

            {/* Left Page Shadow (Cast during backward turn onto left page) */}
            {isBackward && isTurning && (
              <div
                className="absolute inset-y-0 pointer-events-none transition-opacity"
                style={{
                  left: `${shadowOffset}%`,
                  width: `${shadowWidth}px`,
                  background: 'linear-gradient(to right, rgba(0,0,0,0.5) 0%, transparent 100%)',
                  opacity: shadowOpacity,
                  filter: `blur(${shadowBlur}px)`,
                }}
              />
            )}
          </div>

          {/* ================= 3D CENTER SPINE CREASE ================= */}
          <div className="hidden md:block w-[3px] bg-black/15 dark:bg-black/50 relative z-20 shadow-inner">
            <div className="absolute inset-y-0 -left-4 w-8 book-spine-crease pointer-events-none" />
          </div>

          {/* ================= STATIONARY RIGHT PAGE (RECTO) ================= */}
          <div className="flex-1 relative overflow-hidden rounded-r-[24px]">
            <BookPageRenderer
              book={book}
              pageNumber={isForward && isTurning ? revealedPageNum : rightPageNum}
              totalPages={totalPages}
              content={getPageContent(isForward && isTurning ? revealedPageNum : rightPageNum)}
              settings={settings}
              isVerso={false}
              isBookmarked={isBookmarked && (isForward && isTurning ? revealedPageNum : rightPageNum) === currentPage}
              onToggleBookmark={onToggleBookmark}
              onTextSelect={onTextSelect}
            />

            {/* Right Page Shadow (Cast during forward turn onto right page) */}
            {isForward && isTurning && (
              <div
                className="absolute inset-y-0 pointer-events-none transition-opacity"
                style={{
                  left: `${shadowOffset - 20}%`,
                  width: `${shadowWidth}px`,
                  background: 'linear-gradient(to left, rgba(0,0,0,0.5) 0%, transparent 100%)',
                  opacity: shadowOpacity,
                  filter: `blur(${shadowBlur}px)`,
                }}
              />
            )}
          </div>

          {/* ================= PHYSICAL TURNING SHEET (3D LEAF) ================= */}
          {isTurning && (
            <div
              className={`absolute top-0 bottom-0 w-1/2 z-30 pointer-events-none`}
              style={{
                left: isForward ? '50%' : '0%',
                transformOrigin: isForward ? 'left center' : 'right center',
                transformStyle: 'preserve-3d',
                transform: `rotateY(${baseAngle}deg) translateZ(${zLift}px) rotateZ(${zTwist}deg)`,
                willChange: 'transform',
              }}
            >
              {/* Turning Sheet Outer Edge Thickness Highlight & Shadow */}
              <div 
                className="absolute inset-y-0 w-[1.5px] bg-white/40 dark:bg-white/20 z-40"
                style={{ [isForward ? 'right' : 'left']: '-1.5px' }}
              />

              {/* Dynamic Curvature Lighting Overlay */}
              <div
                className="absolute inset-0 z-30 pointer-events-none"
                style={{ background: sheetLighting }}
              />

              {/* FRONT SURFACE OF TURNING LEAF (Visible for 0deg -> 90deg) */}
              <div
                className="absolute inset-0 rounded-[20px] overflow-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(0deg)',
                }}
              >
                <BookPageRenderer
                  book={book}
                  pageNumber={turningFrontPageNum}
                  totalPages={totalPages}
                  content={getPageContent(turningFrontPageNum)}
                  settings={settings}
                  isVerso={!isForward}
                  isBookmarked={false}
                />
              </div>

              {/* BACK SURFACE OF TURNING LEAF (Visible for 90deg -> 180deg) */}
              <div
                className="absolute inset-0 rounded-[20px] overflow-hidden shadow-xl"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
              >
                <BookPageRenderer
                  book={book}
                  pageNumber={turningBackPageNum}
                  totalPages={totalPages}
                  content={getPageContent(turningBackPageNum)}
                  settings={settings}
                  isVerso={isForward}
                  isBackFace={true}
                  isBookmarked={false}
                />
              </div>

            </div>
          )}

        </div>
      ) : (
        /* ========================================================================= */
        /* 2. SINGLE PAGE MODE */
        /* ========================================================================= */
        <div className="relative w-full rounded-[22px] border border-black/10 dark:border-white/10 shadow-2xl bg-[#FAF7EE] dark:bg-[#22242B] transition-colors duration-300 overflow-hidden">
          
          {/* Stacked Pages Thickness on Left & Right */}
          <div 
            className="absolute top-2.5 bottom-2.5 -left-1.5 rounded-l-md opacity-80 bg-[#EFECE0] dark:bg-[#191B20] -z-10 book-page-stack-left transition-all duration-300"
            style={{ width: `${leftStackDepth + 2}px` }}
          />
          <div 
            className="absolute top-2.5 bottom-2.5 -right-1.5 rounded-r-md opacity-80 bg-[#EFECE0] dark:bg-[#191B20] -z-10 book-page-stack-right transition-all duration-300"
            style={{ width: `${rightStackDepth + 2}px` }}
          />

          {/* ================= STATIONARY UNDERLYING PAGE ================= */}
          <div className="relative w-full">
            <BookPageRenderer
              book={book}
              pageNumber={isTurning ? revealedPageNum : currentPage}
              totalPages={totalPages}
              content={getPageContent(isTurning ? revealedPageNum : currentPage)}
              settings={settings}
              isVerso={false}
              isBookmarked={isBookmarked && (isTurning ? revealedPageNum : currentPage) === currentPage}
              onToggleBookmark={onToggleBookmark}
              onTextSelect={onTextSelect}
            />

            {/* Dynamic Moving Cast Shadow on revealed page */}
            {isTurning && (
              <div
                className="absolute inset-y-0 pointer-events-none transition-opacity"
                style={{
                  left: `${isForward ? shadowOffset : (100 - shadowOffset)}%`,
                  width: `${shadowWidth}px`,
                  background: 'linear-gradient(to right, rgba(0,0,0,0.4) 0%, transparent 100%)',
                  opacity: shadowOpacity,
                  filter: `blur(${shadowBlur}px)`,
                }}
              />
            )}
          </div>

          {/* ================= PHYSICAL TURNING SHEET (SINGLE PAGE 3D LEAF) ================= */}
          {isTurning && (
            <div
              className="absolute inset-0 z-30 pointer-events-none"
              style={{
                transformOrigin: isForward ? 'left center' : 'right center',
                transformStyle: 'preserve-3d',
                transform: `rotateY(${baseAngle}deg) translateZ(${zLift}px) rotateZ(${zTwist}deg)`,
                willChange: 'transform',
              }}
            >
              {/* Dynamic Curvature Lighting Overlay */}
              <div
                className="absolute inset-0 z-30 pointer-events-none"
                style={{ background: sheetLighting }}
              />

              {/* Edge Thickness */}
              <div 
                className="absolute inset-y-0 w-[1.5px] bg-white/40 dark:bg-white/20 z-40"
                style={{ [isForward ? 'right' : 'left']: '-1.5px' }}
              />

              {/* FRONT SURFACE */}
              <div
                className="absolute inset-0 rounded-[20px] overflow-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(0deg)',
                }}
              >
                <BookPageRenderer
                  book={book}
                  pageNumber={turningFrontPageNum}
                  totalPages={totalPages}
                  content={getPageContent(turningFrontPageNum)}
                  settings={settings}
                  isVerso={false}
                  isBookmarked={false}
                />
              </div>

              {/* BACK SURFACE */}
              <div
                className="absolute inset-0 rounded-[20px] overflow-hidden shadow-2xl"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
              >
                <BookPageRenderer
                  book={book}
                  pageNumber={turningBackPageNum}
                  totalPages={totalPages}
                  content={getPageContent(turningBackPageNum)}
                  settings={settings}
                  isVerso={true}
                  isBackFace={true}
                  isBookmarked={false}
                />
              </div>

            </div>
          )}

        </div>
      )}
    </div>
  );
};

import React from 'react';
import { Book, ReaderSettings } from '../../types/book';
import { RealisticBook } from './RealisticBook';

interface Props {
  book: Book;
  leftPageContent: string;
  leftPageNumber: number;
  rightPageContent?: string;
  rightPageNumber?: number;
  totalPages: number;
  pages?: string[];
  settings: ReaderSettings;
  isFocusMode?: boolean;
  turnDirection?: 'next' | 'prev' | null;
  onPageChange?: (newPage: number) => void;
  onTextSelect?: (selectedText: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onToggleRibbon?: (color: any) => void;
}

export const DoublePageView: React.FC<Props> = ({
  book,
  leftPageContent,
  leftPageNumber,
  rightPageContent,
  rightPageNumber,
  totalPages,
  pages = [],
  settings,
  isFocusMode = false,
  onPageChange,
  onTextSelect,
  isBookmarked,
  onToggleBookmark,
  onToggleRibbon,
}) => {
  const maxWidthClass = isFocusMode
    ? 'max-w-6xl'
    : {
        narrow: 'max-w-4xl',
        medium: 'max-w-5xl lg:max-w-6xl',
        wide: 'max-w-6xl lg:max-w-7xl',
      }[settings.pageWidth || 'medium'];

  // All pages fallback
  const allPages = pages.length > 0 ? pages : Array.from({ length: totalPages }, (_, i) => {
    if (i + 1 === leftPageNumber) return leftPageContent;
    if (i + 1 === rightPageNumber) return rightPageContent || '';
    return `Page ${i + 1}`;
  });

  return (
    <div className={`w-full flex justify-center select-text transition-all duration-300 ${
      isFocusMode ? 'py-1 px-1 sm:px-4' : 'py-2 sm:py-6 px-1 sm:px-6'
    }`}>
      <div className={`relative w-full ${maxWidthClass} group`}>
        {/* Genuine 3D Realistic Page-Flipping Book Spread */}
        <RealisticBook
          book={book}
          currentPage={leftPageNumber}
          totalPages={totalPages}
          pages={allPages}
          settings={settings}
          isDouble={true}
          isFocusMode={isFocusMode}
          onPageChange={onPageChange || (() => {})}
          onTextSelect={onTextSelect}
          isBookmarked={isBookmarked}
          onToggleBookmark={onToggleBookmark}
          onToggleRibbon={onToggleRibbon}
        />
      </div>
    </div>
  );
};

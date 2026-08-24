import React from 'react';
import { Book, ReaderSettings } from '../../types/book';
import { RealisticBook } from './RealisticBook';

interface Props {
  book: Book;
  pageContent: string;
  pageNumber: number;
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

export const SinglePageView: React.FC<Props> = ({
  book,
  pageContent,
  pageNumber,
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
    ? 'max-w-4xl'
    : {
        narrow: 'max-w-xl',
        medium: 'max-w-2xl',
        wide: 'max-w-3xl',
      }[settings.pageWidth || 'medium'];

  // All pages fallback
  const allPages = pages.length > 0 ? pages : Array.from({ length: totalPages }, (_, i) => i + 1 === pageNumber ? pageContent : `Page ${i + 1}`);

  return (
    <div className={`w-full flex justify-center select-text transition-all duration-300 ${
      isFocusMode ? 'py-1 px-1 sm:px-4' : 'py-2 sm:py-6 px-1 sm:px-6'
    }`}>
      <div className={`relative w-full ${maxWidthClass} group`}>
        {/* Genuine 3D Realistic Page-Flipping Book */}
        <RealisticBook
          book={book}
          currentPage={pageNumber}
          totalPages={totalPages}
          pages={allPages}
          settings={settings}
          isDouble={false}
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

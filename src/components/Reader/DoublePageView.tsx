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
  turnDirection?: 'next' | 'prev' | null;
  onPageChange?: (newPage: number) => void;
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
  pages = [],
  settings,
  onPageChange,
  onTextSelect,
  isBookmarked,
  onToggleBookmark,
}) => {
  const maxWidthClass = {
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
    <div className="w-full flex justify-center py-2 sm:py-6 px-2 sm:px-6 select-text transition-all duration-300">
      <div className={`relative w-full ${maxWidthClass} group`}>
        {/* 3D Realistic Open Book Spread */}
        <RealisticBook
          book={book}
          currentPage={leftPageNumber}
          totalPages={totalPages}
          pages={allPages}
          settings={settings}
          mode="double"
          onPageChange={onPageChange || (() => {})}
          onTextSelect={onTextSelect}
          isBookmarked={isBookmarked}
          onToggleBookmark={onToggleBookmark}
        />
      </div>
    </div>
  );
};


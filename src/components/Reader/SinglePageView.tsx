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
  turnDirection?: 'next' | 'prev' | null;
  onPageChange?: (newPage: number) => void;
  onTextSelect?: (selectedText: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export const SinglePageView: React.FC<Props> = ({
  book,
  pageContent,
  pageNumber,
  totalPages,
  pages = [],
  settings,
  onPageChange,
  onTextSelect,
  isBookmarked,
  onToggleBookmark,
}) => {
  // Theme casing styling
  const casingStyles = {
    light: 'bg-[#E3DFD4] border-[#C8C2B3]',
    sepia: 'bg-[#D6C5A9] border-[#BFA987]',
    dark: 'bg-[#141518] border-[#252830]',
    oled: 'bg-[#000000] border-[#18181A]',
  }[settings.theme];

  const maxWidthClass = {
    narrow: 'max-w-xl',
    medium: 'max-w-2xl',
    wide: 'max-w-3xl',
  }[settings.pageWidth || 'medium'];

  // All pages fallback
  const allPages = pages.length > 0 ? pages : Array.from({ length: totalPages }, (_, i) => i + 1 === pageNumber ? pageContent : `Page ${i + 1}`);

  return (
    <div className="w-full flex justify-center py-2 sm:py-6 px-2 sm:px-6 select-text transition-all duration-300">
      <div className={`relative w-full ${maxWidthClass} group`}>
        {/* Realistic Book Engine */}
        <RealisticBook
          book={book}
          currentPage={pageNumber}
          totalPages={totalPages}
          pages={allPages}
          settings={settings}
          mode="single"
          onPageChange={onPageChange || (() => {})}
          onTextSelect={onTextSelect}
          isBookmarked={isBookmarked}
          onToggleBookmark={onToggleBookmark}
        />
      </div>
    </div>
  );
};


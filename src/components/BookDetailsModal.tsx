import React, { useState } from 'react';
import {
  X,
  Play,
  Heart,
  BookOpen,
  Bookmark as BookmarkIcon,
  Download,
  FolderPlus,
  Trash2,
  Share2,
  Check,
  Sparkles,
  Clock,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Book } from '../types/book';

export const BookDetailsModal: React.FC = () => {
  const {
    selectedBookForDetails,
    setSelectedBookForDetails,
    openBook,
    toggleFavorite,
    deleteBook,
    collections,
    toggleBookInCollection,
  } = useApp();

  const [copied, setCopied] = useState(false);
  const [showCollectionDropdown, setShowCollectionDropdown] = useState(false);

  if (!selectedBookForDetails) return null;
  const book = selectedBookForDetails;

  const handleRead = () => {
    const page = book.currentPage || 1;
    setSelectedBookForDetails(null);
    openBook(book.id, page);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`Reading "${book.title}" by ${book.author} on Pustakalya`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to remove "${book.title}" from your library?`)) {
      deleteBook(book.id);
      setSelectedBookForDetails(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-3xl w-full p-7 sm:p-10 shadow-2xl overflow-hidden relative max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setSelectedBookForDetails(null)}
          className="absolute top-6 right-6 w-11 h-11 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] text-[#787670] hover:text-[#1F2421] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex flex-col sm:flex-row gap-8 items-start">
          
          {/* Book Cover */}
          <div className="w-44 sm:w-56 aspect-[2/3] rounded-2xl overflow-hidden shrink-0 border border-[#E4E1D8] shadow-md bg-[#F3F4F6] relative mx-auto sm:mx-0">
            {book.coverUrl ? (
              <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
            ) : (
              <div 
                className="w-full h-full p-5 flex flex-col justify-between"
                style={{ backgroundColor: book.coverColor || '#E2E8F0' }}
              >
                <span className="text-xs uppercase font-mono font-bold text-[#6B7280]">{book.format}</span>
                <h3 className="font-editorial text-lg font-bold text-[#1F2421]">{book.title}</h3>
                <p className="text-sm text-[#4B5563]">{book.author}</p>
              </div>
            )}
          </div>

          {/* Details with 2x Typography */}
          <div className="flex-1 space-y-5 min-w-0">
            <div>
              <span className="text-xs uppercase font-mono font-bold px-3 py-1 rounded-full bg-[#5E6AD2]/10 text-[#5E6AD2]">
                {book.format} Format
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1F2421] mt-2">
                {book.title}
              </h2>
              <p className="text-base sm:text-lg text-[#787670] font-medium mt-0.5">
                By {book.author}
              </p>
            </div>

            {/* Quick stats pills */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#787670] font-mono py-2 border-y border-[#F3F1EC]">
              <span>{book.totalPages} Pages</span>
              <span>&bull;</span>
              <span>{book.fileSize || '2.4 MB'}</span>
              <span>&bull;</span>
              <span className="text-[#5E6AD2] font-bold">{book.progressPercent}% Read</span>
            </div>

            {/* Progress Bar */}
            {book.progressPercent > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-ui">
                  <span className="text-[#787670]">Current Reading Position</span>
                  <span className="font-bold text-[#1F2421]">Page {book.currentPage || 1} of {book.totalPages}</span>
                </div>
                <div className="h-3 rounded-full bg-[#EFECE6] overflow-hidden">
                  <div
                    className="h-full bg-[#5E6AD2] rounded-full transition-all"
                    style={{ width: `${Math.max(5, book.progressPercent)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Description */}
            <p className="text-sm sm:text-base text-[#52504C] leading-relaxed font-reading">
              {book.description || 'An inspiring literary work ready to read in Pustakalya.'}
            </p>

            {/* Collections Assigned */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-[#787670]">Collections</span>
                <button
                  onClick={() => setShowCollectionDropdown(!showCollectionDropdown)}
                  className="text-sm text-[#5E6AD2] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>Manage Collections</span>
                </button>
              </div>

              {/* Tag Badges */}
              <div className="flex flex-wrap gap-2">
                {book.collections.length > 0 ? (
                  book.collections.map((colName) => (
                    <span
                      key={colName}
                      className="px-3.5 py-1 text-xs font-semibold rounded-full bg-[#FAF9F5] border border-[#E4E1D8] text-[#555]"
                    >
                      {colName}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#A09E96] italic">Not added to any collection yet</span>
                )}
              </div>

              {/* Dropdown to toggle collections */}
              {showCollectionDropdown && (
                <div className="mt-3 p-3 bg-[#FAF9F5] rounded-2xl border border-[#E8E6DF] space-y-1.5 animate-in fade-in">
                  <p className="text-xs font-bold text-[#787670] mb-1">Click to add/remove:</p>
                  {collections.map((col) => {
                    const isIn = book.collections.includes(col.name);
                    return (
                      <button
                        key={col.id}
                        onClick={() => toggleBookInCollection(book.id, col.name)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                          isIn ? 'bg-[#5E6AD2]/10 text-[#5E6AD2]' : 'hover:bg-white text-[#555]'
                        }`}
                      >
                        <span>{col.name}</span>
                        {isIn && <Check className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#F0EFEA]">
              <button
                onClick={handleRead}
                className="flex-1 flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#5E6AD2] hover:bg-[#4E5AC0] text-white text-base font-semibold shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>{book.currentPage > 1 ? 'Resume Reading' : 'Start Reading'}</span>
              </button>

              <button
                onClick={() => toggleFavorite(book.id)}
                className={`p-3.5 rounded-full border transition-all cursor-pointer ${
                  book.isFavorite
                    ? 'border-rose-300 bg-rose-50 text-rose-500'
                    : 'border-[#E4E1D8] text-[#787670] hover:text-rose-500 hover:bg-[#FAF9F5]'
                }`}
                title={book.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart className={`w-6 h-6 ${book.isFavorite ? 'fill-rose-500' : ''}`} />
              </button>

              <button
                onClick={handleShare}
                className="p-3.5 rounded-full border border-[#E4E1D8] text-[#787670] hover:text-[#1F2421] hover:bg-[#FAF9F5] transition-all cursor-pointer"
                title="Share book link"
              >
                {copied ? <Check className="w-6 h-6 text-emerald-600" /> : <Share2 className="w-6 h-6" />}
              </button>

              <button
                onClick={handleDelete}
                className="p-3.5 rounded-full border border-[#E4E1D8] text-[#787670] hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                title="Delete book"
              >
                <Trash2 className="w-6 h-6" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

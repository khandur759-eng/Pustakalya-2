import React, { useState } from 'react';
import {
  LayoutGrid,
  List as ListIcon,
  Search,
  Plus,
  Heart,
  Clock,
  BookOpen,
  CheckCircle2,
  Trash2,
  Bookmark,
  Play
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Book } from '../types/book';

export const LibraryView: React.FC = () => {
  const {
    books,
    openBook,
    toggleFavorite,
    deleteBook,
    setSelectedBookForDetails,
    setIsUploadOpen,
    collections,
    libraryCategory,
    setLibraryCategory,
    libraryFormatFilter,
    setLibraryFormatFilter,
    libraryStatusFilter,
    setLibraryStatusFilter,
    librarySort,
    setLibrarySort,
    librarySearchQuery,
    setLibrarySearchQuery,
    selectedCollectionId,
    setSelectedCollectionId,
  } = useApp();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter books
  const filteredBooks = books.filter(book => {
    // Search query
    if (librarySearchQuery.trim()) {
      const q = librarySearchQuery.toLowerCase();
      const matchTitle = book.title.toLowerCase().includes(q);
      const matchAuthor = book.author.toLowerCase().includes(q);
      const matchDesc = book.description?.toLowerCase().includes(q);
      if (!matchTitle && !matchAuthor && !matchDesc) return false;
    }

    // Main Category filter
    if (libraryCategory === 'favorites' && !book.isFavorite) return false;
    if (libraryCategory === 'recent' && !book.lastReadAt && book.currentPage <= 1) return false;
    if (libraryCategory === 'downloads' && !book.isDownloaded) return false;

    // Collection filter
    if (selectedCollectionId) {
      const col = collections.find(c => c.id === selectedCollectionId);
      if (col && !book.collections.includes(col.name)) return false;
    }

    // Format filter
    if (libraryFormatFilter !== 'all' && book.format !== libraryFormatFilter) return false;

    // Status filter
    if (libraryStatusFilter === 'in_progress' && (book.progressPercent === 0 || book.progressPercent >= 100)) return false;
    if (libraryStatusFilter === 'completed' && book.progressPercent < 100) return false;
    if (libraryStatusFilter === 'unread' && book.progressPercent > 0) return false;

    return true;
  });

  // Sort books
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (librarySort === 'recent') {
      const timeA = a.lastReadAt ? new Date(a.lastReadAt).getTime() : 0;
      const timeB = b.lastReadAt ? new Date(b.lastReadAt).getTime() : 0;
      return timeB - timeA;
    }
    if (librarySort === 'title') {
      return a.title.localeCompare(b.title);
    }
    if (librarySort === 'author') {
      return a.author.localeCompare(b.author);
    }
    if (librarySort === 'progress') {
      return b.progressPercent - a.progressPercent;
    }
    if (librarySort === 'date_added') {
      return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
    }
    return 0;
  });

  return (
    <div className="py-6 sm:py-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header Bar with 2x Typography & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-5 border-b border-[#E8E6DF]">
        <div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#1F2421]">
            Your Library
          </h1>
          <p className="text-base sm:text-lg text-[#787670] mt-1 font-ui">
            {sortedBooks.length} {sortedBooks.length === 1 ? 'book' : 'books'} curated & imported
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Add Book Button */}
          <button
            id="btn-upload-library"
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-2 px-6 py-3 text-base font-semibold text-white bg-[#5E6AD2] hover:bg-[#4E5AC0] rounded-full shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.2]" />
            <span>Import Book</span>
          </button>

          {/* Grid / List View Toggle with 2x Icons */}
          <div className="flex items-center bg-[#F1EFEA] p-1.5 rounded-full border border-[#E4E1D8]">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-full transition-all cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#787670] hover:text-[#1F2421]'
              }`}
              title="Grid view"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-full transition-all cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#787670] hover:text-[#1F2421]'
              }`}
              title="List view"
            >
              <ListIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="space-y-4">
        
        {/* Search & Sort Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Input with 2x scale */}
          <div className="relative w-full md:w-[420px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8A8880]" />
            <input
              id="library-search-input"
              type="text"
              placeholder="Search by title, author, or keyword..."
              value={librarySearchQuery}
              onChange={(e) => setLibrarySearchQuery(e.target.value)}
              className="w-full pl-12 pr-5 py-3 text-base rounded-full bg-white border border-[#E5E2DA] focus:outline-none focus:border-[#5E6AD2] focus:ring-2 focus:ring-[#5E6AD2]/20 transition-all shadow-xs"
            />
          </div>

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <span className="text-sm text-[#787670] font-medium whitespace-nowrap">Sort by:</span>
            <select
              id="library-sort-select"
              value={librarySort}
              onChange={(e) => setLibrarySort(e.target.value)}
              className="text-sm sm:text-base bg-white border border-[#E5E2DA] rounded-full px-4 py-2.5 text-[#1F2421] font-medium focus:outline-none focus:border-[#5E6AD2] cursor-pointer shadow-xs"
            >
              <option value="recent">Recently Read</option>
              <option value="title">Title (A-Z)</option>
              <option value="author">Author</option>
              <option value="progress">Reading Progress</option>
              <option value="date_added">Date Added</option>
            </select>
          </div>
        </div>

        {/* Category & Status Filter Chips with 2x typography */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2 pt-1">
          <button
            onClick={() => {
              setLibraryCategory('all');
              setSelectedCollectionId(null);
            }}
            className={`px-5 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer ${
              libraryCategory === 'all' && !selectedCollectionId
                ? 'bg-[#1F2421] text-white shadow-xs'
                : 'bg-white border border-[#E5E2DA] text-[#6C6B66] hover:border-[#5E6AD2]/50 hover:text-[#1F2421]'
            }`}
          >
            All Books
          </button>
          <button
            onClick={() => {
              setLibraryCategory('favorites');
              setSelectedCollectionId(null);
            }}
            className={`px-5 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer ${
              libraryCategory === 'favorites'
                ? 'bg-[#1F2421] text-white shadow-xs'
                : 'bg-white border border-[#E5E2DA] text-[#6C6B66] hover:border-[#5E6AD2]/50 hover:text-[#1F2421]'
            }`}
          >
            Favorites
          </button>
          <button
            onClick={() => {
              setLibraryCategory('recent');
              setSelectedCollectionId(null);
            }}
            className={`px-5 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer ${
              libraryCategory === 'recent'
                ? 'bg-[#1F2421] text-white shadow-xs'
                : 'bg-white border border-[#E5E2DA] text-[#6C6B66] hover:border-[#5E6AD2]/50 hover:text-[#1F2421]'
            }`}
          >
            Recently Read
          </button>
          <button
            onClick={() => {
              setLibraryCategory('downloads');
              setSelectedCollectionId(null);
            }}
            className={`px-5 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer ${
              libraryCategory === 'downloads'
                ? 'bg-[#1F2421] text-white shadow-xs'
                : 'bg-white border border-[#E5E2DA] text-[#6C6B66] hover:border-[#5E6AD2]/50 hover:text-[#1F2421]'
            }`}
          >
            Downloads
          </button>

          <span className="h-5 w-[1px] bg-[#E0DED7] mx-1.5 shrink-0" />

          {/* Formats */}
          {['all', 'epub', 'pdf', 'txt', 'markdown'].map((fmt) => (
            <button
              key={fmt}
              onClick={() => setLibraryFormatFilter(fmt)}
              className={`px-4 py-2 text-xs uppercase font-mono font-bold rounded-full transition-all whitespace-nowrap cursor-pointer ${
                libraryFormatFilter === fmt
                  ? 'bg-[#5E6AD2] text-white'
                  : 'bg-white border border-[#E5E2DA] text-[#6C6B66] hover:text-[#1F2421]'
              }`}
            >
              {fmt === 'all' ? 'All Formats' : fmt}
            </button>
          ))}

          <span className="h-5 w-[1px] bg-[#E0DED7] mx-1.5 shrink-0" />

          {/* Status */}
          <select
            value={libraryStatusFilter}
            onChange={(e) => setLibraryStatusFilter(e.target.value)}
            className="text-sm bg-white border border-[#E5E2DA] rounded-full px-4 py-2 text-[#6C6B66] font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">Status: All</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="unread">Unread</option>
          </select>
        </div>

      </div>

      {/* Empty State */}
      {sortedBooks.length === 0 && (
        <div className="bg-white rounded-3xl border border-[#E8E6DF] p-16 text-center my-8 shadow-xs">
          <BookOpen className="w-16 h-16 mx-auto text-[#A09E96] mb-4 stroke-[1.2]" />
          <h3 className="font-editorial text-3xl font-bold text-[#1F2421]">No books found</h3>
          <p className="text-base text-[#787670] max-w-md mx-auto mt-2 mb-6">
            Try adjusting your search query or filters, or import a new book from your device.
          </p>
          <button
            onClick={() => setIsUploadOpen(true)}
            className="px-8 py-3.5 bg-[#5E6AD2] text-white text-base font-semibold rounded-full shadow-sm hover:bg-[#4E5AC0] transition-all cursor-pointer"
          >
            Import a Book
          </button>
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && sortedBooks.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 pt-2">
          {sortedBooks.map((book) => (
            <div
              key={book.id}
              id={`grid-book-${book.id}`}
              onClick={() => setSelectedBookForDetails(book)}
              className="group flex flex-col justify-between cursor-pointer select-none"
            >
              {/* Cover Card */}
              <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden border border-[#E4E1D8] shadow-xs group-hover:shadow-md group-hover:-translate-y-1.5 transition-all duration-300 bg-white">
                {book.coverUrl ? (
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="w-full h-full p-4 flex flex-col justify-between"
                    style={{ backgroundColor: book.coverColor || '#F3F4F6' }}
                  >
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#6B7280] font-mono font-bold">
                        {book.format}
                      </span>
                      <h3 className="font-editorial text-base font-bold text-[#1F2421] mt-2 line-clamp-3 leading-snug">
                        {book.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[#4B5563] truncate">
                      {book.author}
                    </p>
                  </div>
                )}

                {/* Format Tag */}
                <span className="absolute top-2.5 left-2.5 text-[10px] uppercase tracking-wider font-mono font-bold px-2.5 py-0.5 rounded-md bg-white/90 text-[#1F2421] backdrop-blur-xs border border-black/5 shadow-2xs">
                  {book.format}
                </span>

                {/* Favorite Toggle */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(book.id);
                  }}
                  className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
                    book.isFavorite
                      ? 'bg-rose-50 text-rose-500 shadow-xs'
                      : 'bg-white/80 text-[#8A8880] hover:text-rose-500 hover:bg-white opacity-0 group-hover:opacity-100'
                  }`}
                  aria-label="Toggle favorite"
                >
                  <Heart className={`w-5 h-5 ${book.isFavorite ? 'fill-rose-500' : ''}`} />
                </button>

                {/* Reading Progress Bar */}
                {book.progressPercent > 0 && (
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/15">
                    <div
                      className="h-full bg-[#5E6AD2]"
                      style={{ width: `${book.progressPercent}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Title, Author, Stats with 2x Typography */}
              <div className="pt-3 px-1 space-y-1">
                <h3 className="font-editorial text-lg font-bold text-[#1F2421] truncate group-hover:text-[#5E6AD2] transition-colors">
                  {book.title}
                </h3>
                <p className="text-sm text-[#787670] truncate font-ui">
                  {book.author}
                </p>
                <div className="flex items-center justify-between text-xs text-[#8A8880] font-mono pt-0.5">
                  <span>{book.totalPages} pages</span>
                  {book.progressPercent > 0 ? (
                    <span className="text-[#5E6AD2] font-semibold">{book.progressPercent}%</span>
                  ) : (
                    <span>Unread</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && sortedBooks.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#E8E6DF] divide-y divide-[#F0EFEA] overflow-hidden shadow-xs">
          {sortedBooks.map((book) => (
            <div
              key={book.id}
              id={`list-book-${book.id}`}
              onClick={() => setSelectedBookForDetails(book)}
              className="p-5 sm:p-6 flex items-center justify-between gap-6 hover:bg-[#FAF9F5] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-5 min-w-0">
                {/* Mini cover */}
                <div className="w-16 h-22 rounded-xl overflow-hidden shrink-0 border border-[#E0DED7] bg-[#F3F4F6] shadow-2xs">
                  {book.coverUrl ? (
                    <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full p-2 flex flex-col justify-center items-center text-center" style={{ backgroundColor: book.coverColor }}>
                      <BookOpen className="w-5 h-5 text-[#4B5563]" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-editorial text-xl font-bold text-[#1F2421] truncate group-hover:text-[#5E6AD2] transition-colors">
                      {book.title}
                    </h3>
                    <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-[#F1EFEA] text-[#6C6B66] font-bold">
                      {book.format}
                    </span>
                  </div>
                  <p className="text-sm text-[#787670]">{book.author}</p>
                </div>
              </div>

              {/* Progress & Actions */}
              <div className="flex items-center gap-5 sm:gap-7 shrink-0">
                <div className="hidden sm:block text-right">
                  <div className="text-sm font-mono font-bold text-[#1F2421]">
                    {book.progressPercent}% read
                  </div>
                  <div className="text-xs text-[#8A8880] font-mono mt-0.5">
                    Page {book.currentPage || 1} of {book.totalPages}
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(book.id);
                  }}
                  className={`p-3 rounded-full transition-colors cursor-pointer ${
                    book.isFavorite ? 'text-rose-500' : 'text-[#8A8880] hover:text-rose-500 hover:bg-[#FAF9F5]'
                  }`}
                  aria-label="Toggle favorite"
                >
                  <Heart className={`w-6 h-6 ${book.isFavorite ? 'fill-rose-500' : ''}`} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openBook(book.id, book.currentPage || 1);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#5E6AD2] hover:bg-[#4E5AC0] text-white text-sm font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Read</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

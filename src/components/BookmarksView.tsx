import React, { useState } from 'react';
import { Bookmark as BookmarkIcon, BookOpen, Trash2, ArrowRight, Highlighter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Bookmark, Highlight } from '../types/book';

export const BookmarksView: React.FC = () => {
  const { books, openBook, removeBookmark, removeHighlight } = useApp();
  const [selectedBookFilter, setSelectedBookFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'highlights'>('bookmarks');

  // Aggregate all bookmarks
  const allBookmarks: { bookmark: Bookmark; bookTitle: string; bookAuthor: string }[] = [];
  const allHighlights: { highlight: Highlight; bookTitle: string; bookAuthor: string }[] = [];

  books.forEach(b => {
    if (b.bookmarks) {
      b.bookmarks.forEach(bm => {
        allBookmarks.push({ bookmark: bm, bookTitle: b.title, bookAuthor: b.author });
      });
    }
    if (b.highlights) {
      b.highlights.forEach(hl => {
        allHighlights.push({ highlight: hl, bookTitle: b.title, bookAuthor: b.author });
      });
    }
  });

  const filteredBookmarks = allBookmarks.filter(item =>
    selectedBookFilter === 'all' ? true : item.bookmark.bookId === selectedBookFilter
  );

  const filteredHighlights = allHighlights.filter(item =>
    selectedBookFilter === 'all' ? true : item.highlight.bookId === selectedBookFilter
  );

  const handleJump = (bookId: string, pageNumber: number) => {
    openBook(bookId, pageNumber);
  };

  return (
    <div className="py-6 sm:py-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header with 2x scale */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-5 border-b border-[#E8E6DF]">
        <div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#1F2421]">
            Saved Notes & Bookmarks
          </h1>
          <p className="text-base sm:text-lg text-[#787670] mt-1 font-ui">
            Quickly return to favorite passages, marked pages, and annotated thoughts
          </p>
        </div>

        {/* Tab switcher with 2x typography */}
        <div className="flex items-center bg-[#F1EFEA] p-1.5 rounded-full border border-[#E4E1D8]">
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`px-5 py-2 text-sm font-semibold rounded-full transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'bookmarks' ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#787670]'
            }`}
          >
            <BookmarkIcon className="w-4.5 h-4.5" />
            <span>Bookmarks ({allBookmarks.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('highlights')}
            className={`px-5 py-2 text-sm font-semibold rounded-full transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'highlights' ? 'bg-white text-[#1F2421] shadow-xs' : 'text-[#787670]'
            }`}
          >
            <Highlighter className="w-4.5 h-4.5" />
            <span>Highlights ({allHighlights.length})</span>
          </button>
        </div>
      </div>

      {/* Book filter selector */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2">
        <button
          onClick={() => setSelectedBookFilter('all')}
          className={`px-5 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer ${
            selectedBookFilter === 'all'
              ? 'bg-[#1F2421] text-white shadow-xs'
              : 'bg-white border border-[#E5E2DA] text-[#6C6B66] hover:border-[#5E6AD2]/50'
          }`}
        >
          All Books
        </button>
        {books.map(b => (
          <button
            key={b.id}
            onClick={() => setSelectedBookFilter(b.id)}
            className={`px-5 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer ${
              selectedBookFilter === b.id
                ? 'bg-[#5E6AD2] text-white shadow-xs'
                : 'bg-white border border-[#E5E2DA] text-[#6C6B66] hover:border-[#5E6AD2]/50'
            }`}
          >
            {b.title}
          </button>
        ))}
      </div>

      {/* Bookmarks Tab */}
      {activeTab === 'bookmarks' && (
        <>
          {filteredBookmarks.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E8E6DF] p-16 text-center shadow-xs">
              <BookmarkIcon className="w-16 h-16 mx-auto text-[#A09E96] mb-4 stroke-[1.2]" />
              <h3 className="font-editorial text-3xl font-bold text-[#1F2421]">No bookmarks found</h3>
              <p className="text-base text-[#787670] max-w-md mx-auto mt-2">
                While reading any book in the reader, click the bookmark icon (or press 'B') to save a page here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBookmarks.map(({ bookmark, bookTitle, bookAuthor }) => (
                <div
                  key={bookmark.id}
                  onClick={() => handleJump(bookmark.bookId, bookmark.pageNumber)}
                  className="bg-white rounded-3xl border border-[#E8E6DF] p-6 hover:border-[#5E6AD2]/50 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#5E6AD2]/10 text-[#5E6AD2]">
                        Page {bookmark.pageNumber}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeBookmark(bookmark.id);
                        }}
                        className="text-[#8A8880] hover:text-rose-500 p-2 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete bookmark"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <h4 className="font-editorial text-xl font-bold text-[#1F2421] group-hover:text-[#5E6AD2] transition-colors line-clamp-2">
                      {bookTitle}
                    </h4>

                    {bookmark.chapterTitle && (
                      <p className="text-xs text-[#5E6AD2] font-semibold">{bookmark.chapterTitle}</p>
                    )}

                    {bookmark.note && (
                      <p className="text-sm text-[#555] bg-[#FAF9F5] p-3 rounded-2xl border border-[#E8E6DF] italic">
                        "{bookmark.note}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#F0EFEA] mt-4 text-xs text-[#787670]">
                    <span>{bookAuthor}</span>
                    <span className="flex items-center gap-1 font-semibold text-[#5E6AD2]">
                      Jump to page <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Highlights Tab */}
      {activeTab === 'highlights' && (
        <>
          {filteredHighlights.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E8E6DF] p-16 text-center shadow-xs">
              <Highlighter className="w-16 h-16 mx-auto text-[#A09E96] mb-4 stroke-[1.2]" />
              <h3 className="font-editorial text-3xl font-bold text-[#1F2421]">No highlights yet</h3>
              <p className="text-base text-[#787670] max-w-md mx-auto mt-2">
                Select text while reading any book to highlight memorable quotes and save notes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredHighlights.map(({ highlight, bookTitle, bookAuthor }) => (
                <div
                  key={highlight.id}
                  onClick={() => handleJump(highlight.bookId, highlight.pageNumber)}
                  className="bg-white rounded-3xl border border-[#E8E6DF] p-6 hover:border-[#5E6AD2]/50 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] text-[#787670]">
                        Page {highlight.pageNumber}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeHighlight(highlight.id);
                        }}
                        className="text-[#8A8880] hover:text-rose-500 p-2 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete highlight"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <blockquote className="font-editorial text-xl italic text-[#1F2421] pl-3 border-l-3 border-[#5E6AD2]">
                      "{highlight.text}"
                    </blockquote>

                    {highlight.note && (
                      <p className="text-sm text-[#555] bg-[#FAF9F5] p-3 rounded-2xl border border-[#E8E6DF]">
                        Note: {highlight.note}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#F0EFEA] mt-4 text-xs text-[#787670]">
                    <span className="font-semibold">{bookTitle}</span>
                    <span className="flex items-center gap-1 font-semibold text-[#5E6AD2]">
                      Open in reader <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

    </div>
  );
};

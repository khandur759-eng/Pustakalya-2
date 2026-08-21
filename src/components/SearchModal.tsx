import React, { useState, useEffect } from 'react';
import { Search, X, BookOpen, Layers, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, books, collections, setSelectedBookForDetails, setSelectedCollectionId, setActiveTab } = useApp();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const q = query.toLowerCase().trim();

  const matchedBooks = q
    ? books.filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.description?.toLowerCase().includes(q))
    : [];

  const matchedCollections = q
    ? collections.filter(c => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 bg-black/40 backdrop-blur-2xs animate-in fade-in"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 max-h-[85vh] flex flex-col animate-in zoom-in-95"
        onClick={e => e.stopPropagation()}
      >
        {/* Input Bar with 2x scale */}
        <div className="relative">
          <Search className="absolute left-4.5 top-1/2 -translate-y-1/2 w-6 h-6 text-[#8A8880]" />
          <input
            id="global-search-input"
            type="text"
            autoFocus
            placeholder="Search books, authors, genres, collections..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full pl-14 pr-12 py-4 text-lg rounded-2xl bg-[#FAF9F5] border border-[#E4E1D8] focus:outline-none focus:border-[#5E6AD2] focus:ring-2 focus:ring-[#5E6AD2]/20 font-ui"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-[#8A8880] hover:text-[#1F2421] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto space-y-5 pr-1">
          {!q ? (
            <div className="py-8 text-center text-sm text-[#8A8880] space-y-2">
              <p className="text-base font-medium text-[#1F2421]">Type to instantly search titles, authors, and notes</p>
              <p className="font-mono text-xs">Press Esc to close</p>
            </div>
          ) : matchedBooks.length === 0 && matchedCollections.length === 0 ? (
            <div className="py-10 text-center text-base text-[#8A8880]">
              No results found for "{query}"
            </div>
          ) : (
            <>
              {/* Books */}
              {matchedBooks.length > 0 && (
                <div className="space-y-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#8A8880] font-bold px-2">
                    Books ({matchedBooks.length})
                  </span>
                  <div className="space-y-2">
                    {matchedBooks.map(book => (
                      <div
                        key={book.id}
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSelectedBookForDetails(book);
                        }}
                        className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-[#FAF9F5] cursor-pointer transition-colors group border border-transparent hover:border-[#E8E6DF]"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 h-16 rounded-xl overflow-hidden shrink-0 border border-[#E0DED7] bg-[#F1EFEA]">
                            {book.coverUrl ? (
                              <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-indigo-50">
                                <BookOpen className="w-5 h-5 text-[#5E6AD2]" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-editorial text-lg font-bold text-[#1F2421] truncate group-hover:text-[#5E6AD2] transition-colors">
                              {book.title}
                            </h4>
                            <p className="text-sm text-[#787670] truncate">{book.author}</p>
                          </div>
                        </div>

                        <span className="text-xs font-mono font-semibold text-[#8A8880] shrink-0 bg-[#FAF9F5] px-3 py-1 rounded-full border border-[#E8E6DF]">
                          {book.progressPercent > 0 ? `${book.progressPercent}%` : 'Unread'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Collections */}
              {matchedCollections.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-[#F0EFEA]">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#8A8880] font-bold px-2">
                    Collections ({matchedCollections.length})
                  </span>
                  <div className="space-y-2">
                    {matchedCollections.map(col => (
                      <div
                        key={col.id}
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSelectedCollectionId(col.id);
                          setActiveTab('collections');
                        }}
                        className="flex items-center gap-3 p-3 rounded-2xl hover:bg-[#FAF9F5] cursor-pointer border border-transparent hover:border-[#E8E6DF]"
                      >
                        <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: col.color }} />
                        <span className="text-base font-editorial font-bold text-[#1F2421]">{col.name}</span>
                        {col.description && <span className="text-xs text-[#787670] truncate">— {col.description}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

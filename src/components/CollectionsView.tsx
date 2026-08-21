import React, { useState } from 'react';
import { Layers, Plus, BookOpen, Trash2, FolderHeart, ChevronRight, X, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CollectionsView: React.FC = () => {
  const {
    collections,
    createCollection,
    deleteCollection,
    books,
    setSelectedCollectionId,
    setActiveTab,
    setSelectedBookForDetails,
  } = useApp();

  const [isCreating, setIsCreating] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [newColColor, setNewColColor] = useState('#818CF8');
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);

  const colors = [
    '#818CF8', // Indigo
    '#34D399', // Emerald
    '#FBBF24', // Amber
    '#F472B6', // Rose
    '#60A5FA', // Blue
    '#A78BFA', // Purple
    '#F87171', // Red
    '#2DD4BF', // Teal
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    createCollection(newColName, newColDesc, newColColor);
    setNewColName('');
    setNewColDesc('');
    setIsCreating(false);
  };

  const selectedCol = collections.find(c => c.id === activeCollectionId);
  const collectionBooks = selectedCol
    ? books.filter(b => b.collections.includes(selectedCol.name))
    : [];

  return (
    <div className="py-6 sm:py-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-5 border-b border-[#E8E6DF]">
        <div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#1F2421]">
            Collections
          </h1>
          <p className="text-base sm:text-lg text-[#787670] mt-1 font-ui">
            Curate and organize your reading journey by themes and genres
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 px-6 py-3 text-base font-semibold text-white bg-[#5E6AD2] hover:bg-[#4E5AC0] rounded-full shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer w-fit"
        >
          <Plus className="w-5 h-5 stroke-[2.2]" />
          <span>New Collection</span>
        </button>
      </div>

      {/* New Collection Modal */}
      {isCreating && (
        <div className="bg-white p-7 sm:p-8 rounded-3xl border border-[#E8E6DF] shadow-xl max-w-lg space-y-5 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEA]">
            <h3 className="font-editorial text-2xl font-bold text-[#1F2421]">Create New Collection</h3>
            <button onClick={() => setIsCreating(false)} className="text-[#8A8880] hover:text-[#1F2421] p-1 cursor-pointer">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleCreate} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-[#1F2421] mb-1.5">Collection Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Stoic Philosophy, Sci-Fi Masterpieces"
                value={newColName}
                onChange={e => setNewColName(e.target.value)}
                className="w-full px-4 py-3 text-base rounded-2xl border border-[#E4E1D8] focus:outline-none focus:border-[#5E6AD2] focus:ring-2 focus:ring-[#5E6AD2]/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1F2421] mb-1.5">Description (optional)</label>
              <input
                type="text"
                placeholder="A brief note about this collection"
                value={newColDesc}
                onChange={e => setNewColDesc(e.target.value)}
                className="w-full px-4 py-3 text-base rounded-2xl border border-[#E4E1D8] focus:outline-none focus:border-[#5E6AD2] focus:ring-2 focus:ring-[#5E6AD2]/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1F2421] mb-2.5">Accent Color</label>
              <div className="flex items-center gap-3">
                {colors.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColColor(c)}
                    className={`w-9 h-9 rounded-full transition-transform cursor-pointer ${newColColor === c ? 'scale-115 ring-3 ring-offset-2 ring-[#5E6AD2]' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-5 py-2.5 text-sm font-semibold text-[#787670] hover:text-[#1F2421] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#5E6AD2] rounded-full hover:bg-[#4E5AC0] cursor-pointer shadow-xs"
              >
                Create Collection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* If viewing a single collection */}
      {selectedCol ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveCollectionId(null)}
              className="flex items-center gap-2 text-base font-semibold text-[#5E6AD2] hover:text-[#4E5AC0] cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to all collections</span>
            </button>

            <button
              onClick={() => {
                deleteCollection(selectedCol.id);
                setActiveCollectionId(null);
              }}
              className="flex items-center gap-2 text-sm text-rose-500 hover:text-rose-700 font-semibold p-2 rounded-xl hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete collection</span>
            </button>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8E6DF] space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full" style={{ backgroundColor: selectedCol.color || '#5E6AD2' }} />
              <h2 className="font-editorial text-3xl font-bold text-[#1F2421]">{selectedCol.name}</h2>
            </div>
            {selectedCol.description && (
              <p className="text-base text-[#787670]">{selectedCol.description}</p>
            )}
            <p className="text-sm font-mono text-[#8A8880] pt-1">{collectionBooks.length} books in this collection</p>
          </div>

          {/* Books in collection */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {collectionBooks.map(book => (
              <div
                key={book.id}
                onClick={() => setSelectedBookForDetails(book)}
                className="group cursor-pointer space-y-2"
              >
                <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-[#E8E6DF] shadow-xs group-hover:shadow-md transition-all">
                  {book.coverUrl ? (
                    <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full p-4 flex flex-col justify-between" style={{ backgroundColor: book.coverColor }}>
                      <span className="text-xs font-mono font-bold uppercase">{book.format}</span>
                      <h4 className="font-editorial text-base font-bold">{book.title}</h4>
                      <p className="text-xs text-[#555]">{book.author}</p>
                    </div>
                  )}
                </div>
                <h4 className="font-editorial text-base font-bold text-[#1F2421] truncate">{book.title}</h4>
                <p className="text-xs text-[#787670] truncate">{book.author}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Grid of All Collections */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map(col => {
            const count = books.filter(b => b.collections.includes(col.name)).length;
            return (
              <div
                key={col.id}
                onClick={() => setActiveCollectionId(col.id)}
                className="p-7 rounded-3xl bg-white border border-[#E8E6DF] hover:border-[#5E6AD2]/50 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xs"
                      style={{ backgroundColor: col.color || '#5E6AD2' }}
                    >
                      <Layers className="w-6 h-6 stroke-[2]" />
                    </div>
                    <span className="text-xs font-mono font-bold text-[#787670] bg-[#FAF9F5] px-3 py-1 rounded-full border border-[#E8E6DF]">
                      {count} {count === 1 ? 'book' : 'books'}
                    </span>
                  </div>

                  <h3 className="font-editorial text-2xl font-bold text-[#1F2421] group-hover:text-[#5E6AD2] transition-colors">
                    {col.name}
                  </h3>

                  {col.description && (
                    <p className="text-sm text-[#787670] line-clamp-2">{col.description}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-5 border-t border-[#F0EFEA] mt-5 text-sm font-semibold text-[#5E6AD2]">
                  <span>Explore collection</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

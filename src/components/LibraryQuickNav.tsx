import React from 'react';
import { BookCopy, Heart, Clock, DownloadCloud, Bookmark } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LibraryQuickNav: React.FC = () => {
  const { books, setActiveTab, setLibraryCategory, setSelectedCollectionId } = useApp();

  const totalBooks = books.length;
  const totalFavorites = books.filter(b => b.isFavorite).length;
  const totalRecent = books.filter(b => b.lastReadAt || b.currentPage > 1).length;
  const totalDownloads = books.filter(b => b.isDownloaded).length;
  const totalBookmarks = books.reduce((acc, b) => acc + (b.bookmarks?.length || 0), 0);

  const navCards = [
    {
      id: 'card-all-books',
      categoryKey: 'all',
      title: 'All Books',
      count: totalBooks,
      icon: BookCopy,
      color: 'text-[#5E6AD2] bg-[#5E6AD2]/10',
      isBookmarkTab: false,
    },
    {
      id: 'card-favorites',
      categoryKey: 'favorites',
      title: 'Favorites',
      count: totalFavorites,
      icon: Heart,
      color: 'text-[#E11D48] bg-[#E11D48]/10',
      isBookmarkTab: false,
    },
    {
      id: 'card-recently-read',
      categoryKey: 'recent',
      title: 'Recently Read',
      count: totalRecent,
      icon: Clock,
      color: 'text-[#D97706] bg-[#D97706]/10',
      isBookmarkTab: false,
    },
    {
      id: 'card-downloads',
      categoryKey: 'downloads',
      title: 'Downloads',
      count: totalDownloads,
      icon: DownloadCloud,
      color: 'text-[#0D9488] bg-[#0D9488]/10',
      isBookmarkTab: false,
    },
    {
      id: 'card-bookmarks',
      categoryKey: 'bookmarks',
      title: 'Bookmarks',
      count: totalBookmarks,
      icon: Bookmark,
      color: 'text-[#7C3AED] bg-[#7C3AED]/10',
      isBookmarkTab: true,
    },
  ];

  const handleCardClick = (card: typeof navCards[0]) => {
    setSelectedCollectionId(null);
    if (card.isBookmarkTab) {
      setActiveTab('bookmarks');
    } else {
      setLibraryCategory(card.categoryKey);
      setActiveTab('library');
    }
  };

  return (
    <div className="my-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {navCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <button
              key={card.id}
              id={card.id}
              onClick={() => handleCardClick(card)}
              className="flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E6DF] hover:border-[#5E6AD2]/40 hover:shadow-md transition-all duration-200 group text-left cursor-pointer active:scale-98"
            >
              <div className="space-y-1">
                <p className="text-sm sm:text-base font-semibold text-[#1F2421] group-hover:text-[#5E6AD2] transition-colors">
                  {card.title}
                </p>
                <p className="text-xs sm:text-sm font-mono text-[#787670]">
                  {card.count} {card.count === 1 ? 'item' : 'items'}
                </p>
              </div>

              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${card.color} group-hover:scale-110 transition-transform`}>
                <IconComponent className="w-6 h-6 stroke-[2]" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

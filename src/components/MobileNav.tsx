import React from 'react';
import { Home, BookOpen, Layers, Bookmark, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, setIsProfileOpen } = useApp();

  if (activeTab === 'reader') {
    return null; // Reader has its own bottom docked controls
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-lg border-t border-[#E8E6DF] px-6 py-3 pb-6 flex items-center justify-around shadow-2xl">
      <button
        id="mobile-nav-home"
        onClick={() => setActiveTab('home')}
        className={`flex flex-col items-center gap-1.5 p-2 transition-all cursor-pointer ${
          activeTab === 'home' ? 'text-[#5E6AD2] font-bold scale-105' : 'text-[#787670]'
        }`}
      >
        <Home className="w-7 h-7 stroke-[2]" />
        <span className="text-xs font-semibold">Home</span>
      </button>

      <button
        id="mobile-nav-library"
        onClick={() => setActiveTab('library')}
        className={`flex flex-col items-center gap-1.5 p-2 transition-all cursor-pointer ${
          activeTab === 'library' ? 'text-[#5E6AD2] font-bold scale-105' : 'text-[#787670]'
        }`}
      >
        <BookOpen className="w-7 h-7 stroke-[2]" />
        <span className="text-xs font-semibold">Library</span>
      </button>

      <button
        id="mobile-nav-collections"
        onClick={() => setActiveTab('collections')}
        className={`flex flex-col items-center gap-1.5 p-2 transition-all cursor-pointer ${
          activeTab === 'collections' ? 'text-[#5E6AD2] font-bold scale-105' : 'text-[#787670]'
        }`}
      >
        <Layers className="w-7 h-7 stroke-[2]" />
        <span className="text-xs font-semibold">Collections</span>
      </button>

      <button
        id="mobile-nav-bookmarks"
        onClick={() => setActiveTab('bookmarks')}
        className={`flex flex-col items-center gap-1.5 p-2 transition-all cursor-pointer ${
          activeTab === 'bookmarks' ? 'text-[#5E6AD2] font-bold scale-105' : 'text-[#787670]'
        }`}
      >
        <Bookmark className="w-7 h-7 stroke-[2]" />
        <span className="text-xs font-semibold">Bookmarks</span>
      </button>

      <button
        id="mobile-nav-profile"
        onClick={() => setIsProfileOpen(true)}
        className="flex flex-col items-center gap-1.5 p-2 text-[#787670] hover:text-[#1F2421] transition-all cursor-pointer"
      >
        <User className="w-7 h-7 stroke-[2]" />
        <span className="text-xs font-semibold">Profile</span>
      </button>
    </div>
  );
};

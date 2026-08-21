import React from 'react';
import { BookOpen, Search, Bell, Plus, Bookmark as BookmarkIcon, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Header: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    setIsSearchOpen,
    setIsNotificationsOpen,
    setIsProfileOpen,
    setIsUploadOpen,
    books,
  } = useApp();

  const totalBookmarks = books.reduce((acc, b) => acc + (b.bookmarks?.length || 0), 0);

  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F5]/95 backdrop-blur-lg border-b border-[#E8E6DF]/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-22 flex items-center justify-between gap-4">
        
        {/* Brand Logo with Crisp Alignment & 2x Scale */}
        <div 
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          id="brand-logo"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#5E6AD2]/10 border border-[#5E6AD2]/20 flex items-center justify-center text-[#5E6AD2] group-hover:scale-105 group-hover:bg-[#5E6AD2]/15 transition-all duration-300 shrink-0">
            <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2]" />
          </div>
          <span className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2421] whitespace-nowrap">
            Pustakalya
          </span>
        </div>

        {/* Desktop Navigation Links with Clean Pill Layout */}
        <nav className="hidden lg:flex items-center gap-1.5 bg-[#F3F1EC]/90 p-1.5 rounded-full border border-[#E8E6DF] shrink-0">
          <button
            id="nav-home"
            onClick={() => setActiveTab('home')}
            className={`px-4 sm:px-5 py-2 text-sm sm:text-base font-medium rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === 'home'
                ? 'bg-white text-[#1F2421] shadow-xs font-bold'
                : 'text-[#6C6B66] hover:text-[#1F2421] hover:bg-white/60'
            }`}
          >
            Home
          </button>
          <button
            id="nav-library"
            onClick={() => setActiveTab('library')}
            className={`px-4 sm:px-5 py-2 text-sm sm:text-base font-medium rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === 'library'
                ? 'bg-white text-[#1F2421] shadow-xs font-bold'
                : 'text-[#6C6B66] hover:text-[#1F2421] hover:bg-white/60'
            }`}
          >
            Library
          </button>
          <button
            id="nav-collections"
            onClick={() => setActiveTab('collections')}
            className={`px-4 sm:px-5 py-2 text-sm sm:text-base font-medium rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === 'collections'
                ? 'bg-white text-[#1F2421] shadow-xs font-bold'
                : 'text-[#6C6B66] hover:text-[#1F2421] hover:bg-white/60'
            }`}
          >
            Collections
          </button>
          <button
            id="nav-bookmarks"
            onClick={() => setActiveTab('bookmarks')}
            className={`px-4 sm:px-5 py-2 text-sm sm:text-base font-medium rounded-full whitespace-nowrap transition-all duration-200 flex items-center gap-2 cursor-pointer ${
              activeTab === 'bookmarks'
                ? 'bg-white text-[#1F2421] shadow-xs font-bold'
                : 'text-[#6C6B66] hover:text-[#1F2421] hover:bg-white/60'
            }`}
          >
            <span>Bookmarks</span>
            {totalBookmarks > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#5E6AD2]/15 text-[#5E6AD2] font-bold font-mono">
                {totalBookmarks}
              </span>
            )}
          </button>
        </nav>

        {/* Right Actions: Add Book, Search, Notifications, Avatar */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Upload Button */}
          <button
            id="btn-upload-header"
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base font-semibold text-white bg-[#5E6AD2] hover:bg-[#4E5AC0] active:scale-95 rounded-full shadow-sm hover:shadow transition-all duration-200 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2] shrink-0" />
            <span className="inline">Add Book</span>
          </button>

          {/* Search Trigger */}
          <button
            id="btn-search-header"
            onClick={() => setIsSearchOpen(true)}
            className="p-2.5 sm:p-3 rounded-full text-[#5B5A56] hover:text-[#1F2421] hover:bg-[#EFECE6] active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
            title="Search books and authors (⌘K)"
            aria-label="Search"
          >
            <Search className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
          </button>

          {/* Notifications Trigger */}
          <button
            id="btn-notifications-header"
            onClick={() => setIsNotificationsOpen(true)}
            className="relative p-2.5 sm:p-3 rounded-full text-[#5B5A56] hover:text-[#1F2421] hover:bg-[#EFECE6] active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
            title="Reading goals & streak alerts"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            <span className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-2.5 h-2.5 rounded-full bg-[#5E6AD2] ring-2 ring-[#FAF9F5]" />
          </button>

          {/* Profile Avatar */}
          <button
            id="btn-profile-header"
            onClick={() => setIsProfileOpen(true)}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden ring-2 ring-[#D8D5CD] hover:ring-[#5E6AD2] transition-all duration-200 cursor-pointer active:scale-95 shrink-0 ml-0.5"
            title="Profile & Reading Statistics"
            aria-label="Profile"
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=160"
              alt="User profile"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>
    </header>
  );
};

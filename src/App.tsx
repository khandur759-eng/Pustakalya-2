import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { HeroSection } from './components/HeroSection';
import { ContinueReadingCard } from './components/ContinueReadingCard';
import { LibraryQuickNav } from './components/LibraryQuickNav';
import { RecentlyAddedCarousel } from './components/RecentlyAddedCarousel';
import { QuoteSection } from './components/QuoteSection';
import { LibraryView } from './components/LibraryView';
import { CollectionsView } from './components/CollectionsView';
import { BookmarksView } from './components/BookmarksView';
import { ProfileView } from './components/ProfileView';
import { ReaderView } from './components/Reader/ReaderView';
import { UploadModal } from './components/UploadModal';
import { BookDetailsModal } from './components/BookDetailsModal';
import { SearchModal } from './components/SearchModal';
import { NotificationsModal } from './components/NotificationsModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';

const AppContent: React.FC = () => {
  const { isReaderActive, activeTab, isShortcutsOpen, setIsShortcutsOpen } = useApp();

  const isReading = isReaderActive || activeTab === 'reader';

  return (
    <AnimatePresence mode="wait">
      {isReading ? (
        <motion.div
          key="reader"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="w-full min-h-screen"
        >
          <ReaderView />
        </motion.div>
      ) : (
        <motion.div
          key="library-app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="min-h-screen bg-[#FBF9F5] text-[#1F2421] flex flex-col selection:bg-[#5E6AD2]/15 selection:text-[#1F2421]"
        >
          {/* Top Main Navigation Header */}
          <Header />

          {/* Main Container Content */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-20 sm:pb-12">
            {activeTab === 'home' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                {/* Top greeting hero banner */}
                <HeroSection />

                {/* Continue Reading Featured Card Slider */}
                <ContinueReadingCard />

                {/* Quick Filter Categories: All, Favorites, Recent, Downloads */}
                <LibraryQuickNav />

                {/* Recently Added Books horizontal carousel with scroll controls */}
                <RecentlyAddedCarousel />

                {/* Quote of the day banner with Stephen King quote & book illustration */}
                <QuoteSection />
              </div>
            )}

            {activeTab === 'library' && (
              <div className="animate-in fade-in duration-300">
                <LibraryView />
              </div>
            )}

            {activeTab === 'collections' && (
              <div className="animate-in fade-in duration-300">
                <CollectionsView />
              </div>
            )}

            {activeTab === 'bookmarks' && (
              <div className="animate-in fade-in duration-300">
                <BookmarksView />
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="animate-in fade-in duration-300">
                <ProfileView />
              </div>
            )}
          </main>

          {/* Mobile Bottom Docked Navigation */}
          <MobileNav />

          {/* Floating Modals */}
          <UploadModal />
          <BookDetailsModal />
          <SearchModal />
          <NotificationsModal />
          <KeyboardShortcutsModal
            isOpen={isShortcutsOpen}
            onClose={() => setIsShortcutsOpen(false)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

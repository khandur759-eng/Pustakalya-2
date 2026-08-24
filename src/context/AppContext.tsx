import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  Book,
  Bookmark,
  Collection,
  DrawingStroke,
  Highlight,
  PageAnnotation,
  ReaderSettings,
  ReadingQuote,
  ReadingStats,
  RibbonColor,
} from '../types/book';
import {
  DEFAULT_READER_SETTINGS,
  INITIAL_QUOTES,
  deleteBookContent,
  getBookContent,
  loadBooksMeta,
  loadCollections,
  loadReaderSettings,
  loadReadingStats,
  saveBookContent,
  saveBooksMeta,
  saveCollections,
  saveReaderSettings,
  saveReadingStats,
} from '../services/db';
import { SAMPLE_BOOKS, getBookPagesForReader } from '../services/sampleBooks';
import { parseBookFile } from '../services/bookParser';

export type ActiveTab = 'home' | 'library' | 'collections' | 'bookmarks' | 'reader';

interface AppContextType {
  books: Book[];
  activeBook: Book | null;
  activeBookPages: string[];
  isLoadingBookPages: boolean;
  isReaderActive: boolean;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  
  // Library view options
  libraryCategory: string;
  setLibraryCategory: (cat: string) => void;
  libraryFormatFilter: string;
  setLibraryFormatFilter: (fmt: string) => void;
  libraryStatusFilter: string;
  setLibraryStatusFilter: (status: string) => void;
  librarySort: string;
  setLibrarySort: (sort: string) => void;
  librarySearchQuery: string;
  setLibrarySearchQuery: (query: string) => void;
  selectedCollectionId: string | null;
  setSelectedCollectionId: (id: string | null) => void;

  // Settings & Themes
  readerSettings: ReaderSettings;
  updateReaderSettings: (partial: Partial<ReaderSettings>) => void;

  // Reading Actions
  openBook: (bookId: string, pageNumber?: number) => Promise<void>;
  closeReader: () => void;
  updateBookProgress: (bookId: string, page: number) => void;
  toggleFavorite: (bookId: string) => void;
  addBookmark: (bookId: string, page: number, note?: string, ribbonColor?: RibbonColor) => void;
  removeBookmark: (bookmarkId: string) => void;
  addHighlight: (bookId: string, page: number, text: string, color: Highlight['color'], note?: string) => void;
  removeHighlight: (highlightId: string) => void;
  savePageAnnotation: (bookId: string, page: number, strokes: DrawingStroke[]) => void;
  deletePageAnnotation: (bookId: string, page: number) => void;

  // Collections
  collections: Collection[];
  createCollection: (name: string, description?: string, color?: string) => void;
  deleteCollection: (id: string) => void;
  toggleBookInCollection: (bookId: string, collectionName: string) => void;

  // Books CRUD & Import
  importBookFile: (file: File) => Promise<Book>;
  deleteBook: (bookId: string) => Promise<void>;
  selectedBookForDetails: Book | null;
  setSelectedBookForDetails: (book: Book | null) => void;

  // Quotes & Stats
  quotes: ReadingQuote[];
  currentQuoteIndex: number;
  nextQuote: () => void;
  stats: ReadingStats;
  updateStats: (partial: Partial<ReadingStats>) => void;

  // Modals
  isUploadOpen: boolean;
  setIsUploadOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;
  isProfileOpen: boolean;
  setIsProfileOpen: (open: boolean) => void;
  isShortcutsOpen: boolean;
  setIsShortcutsOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Books list initialization
  const [books, setBooks] = useState<Book[]>(() => {
    const saved = loadBooksMeta();
    if (saved && saved.length > 0) return saved;
    return SAMPLE_BOOKS;
  });

  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [activeBookPages, setActiveBookPages] = useState<string[]>([]);
  const [isLoadingBookPages, setIsLoadingBookPages] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Library state
  const [libraryCategory, setLibraryCategory] = useState<string>('all');
  const [libraryFormatFilter, setLibraryFormatFilter] = useState<string>('all');
  const [libraryStatusFilter, setLibraryStatusFilter] = useState<string>('all');
  const [librarySort, setLibrarySort] = useState<string>('recent');
  const [librarySearchQuery, setLibrarySearchQuery] = useState<string>('');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<Book | null>(null);

  // Settings
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(() => loadReaderSettings());

  // Collections
  const [collections, setCollections] = useState<Collection[]>(() => loadCollections());

  // Quotes & Stats
  const [quotes] = useState<ReadingQuote[]>(INITIAL_QUOTES);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState<number>(0);
  const [stats, setStats] = useState<ReadingStats>(() => loadReadingStats());

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // Sync books metadata to localStorage whenever modified
  useEffect(() => {
    saveBooksMeta(books);
  }, [books]);

  // Sync reader settings
  useEffect(() => {
    saveReaderSettings(readerSettings);
  }, [readerSettings]);

  // Sync collections
  useEffect(() => {
    saveCollections(collections);
  }, [collections]);

  // Sync stats
  useEffect(() => {
    saveReadingStats(stats);
  }, [stats]);

  // Seed sample books contents to IndexedDB once
  useEffect(() => {
    const seedSampleContents = async () => {
      for (const sample of SAMPLE_BOOKS) {
        const existing = await getBookContent(sample.id);
        if (!existing || existing.length < 5) {
          const generatedPages = getBookPagesForReader(sample, sample.pagesContent);
          await saveBookContent(sample.id, generatedPages);
        }
      }
    };
    seedSampleContents();
  }, []);

  const updateReaderSettings = useCallback((partial: Partial<ReaderSettings>) => {
    setReaderSettings(prev => ({ ...prev, ...partial }));
  }, []);

  // Open book into reader view
  const openBook = useCallback(async (bookId: string, pageNumber?: number) => {
    const targetBook = books.find(b => b.id === bookId);
    if (!targetBook) return;

    setIsLoadingBookPages(true);
    let rawPages = await getBookContent(bookId);

    // Fallback if not in IndexedDB yet or needs enrichment
    if (!rawPages || rawPages.length === 0) {
      const sample = SAMPLE_BOOKS.find(s => s.id === bookId);
      rawPages = sample?.pagesContent || [];
    }

    const pages = getBookPagesForReader(targetBook, rawPages);
    await saveBookContent(bookId, pages);

    const maxPage = Math.max(1, pages.length);
    const startPage = pageNumber !== undefined 
      ? Math.max(1, Math.min(maxPage, pageNumber))
      : Math.max(1, Math.min(maxPage, targetBook.currentPage || 1));

    const updatedBook: Book = {
      ...targetBook,
      currentPage: startPage,
      totalPages: maxPage,
      lastReadAt: new Date().toISOString(),
      progressPercent: Math.min(100, Math.round((startPage / maxPage) * 100)),
    };

    setBooks(prev => prev.map(b => (b.id === bookId ? updatedBook : b)));
    setActiveBook(updatedBook);
    setActiveBookPages(pages);
    setIsLoadingBookPages(false);
    setActiveTab('reader');
  }, [books]);

  const handleSetActiveTab = useCallback((tab: ActiveTab) => {
    if (tab === 'reader' && !activeBook) {
      const defaultBook = books.find(b => b.currentPage > 1) || books[0];
      if (defaultBook) {
        openBook(defaultBook.id, defaultBook.currentPage || 1);
        return;
      }
    }
    setActiveTab(tab);
  }, [activeBook, books, openBook]);

  const closeReader = useCallback(() => {
    setActiveTab('library');
  }, []);

  const updateBookProgress = useCallback((bookId: string, page: number) => {
    setBooks(prev =>
      prev.map(b => {
        if (b.id !== bookId) return b;
        const total = Math.max(1, b.totalPages);
        const clampedPage = Math.max(1, Math.min(total, page));
        const progress = Math.min(100, Math.round((clampedPage / total) * 100));
        return {
          ...b,
          currentPage: clampedPage,
          progressPercent: progress,
          lastReadAt: new Date().toISOString(),
        };
      })
    );

    setActiveBook(prev => {
      if (!prev || prev.id !== bookId) return prev;
      const total = Math.max(1, prev.totalPages);
      const clampedPage = Math.max(1, Math.min(total, page));
      return {
        ...prev,
        currentPage: clampedPage,
        progressPercent: Math.min(100, Math.round((clampedPage / total) * 100)),
        lastReadAt: new Date().toISOString(),
      };
    });
  }, []);

  const toggleFavorite = useCallback((bookId: string) => {
    setBooks(prev =>
      prev.map(b => {
        if (b.id !== bookId) return b;
        return { ...b, isFavorite: !b.isFavorite };
      })
    );
    setActiveBook(prev => {
      if (!prev || prev.id !== bookId) return prev;
      return { ...prev, isFavorite: !prev.isFavorite };
    });
  }, []);

  const addBookmark = useCallback((bookId: string, page: number, note?: string, ribbonColor?: RibbonColor) => {
    const target = books.find(b => b.id === bookId);
    if (!target) return;

    // Find current chapter
    const currentChapter = target.chapters
      .filter(c => c.pageNumber <= page)
      .sort((a, b) => b.pageNumber - a.pageNumber)[0]?.title || `Page ${page}`;

    const newBookmark: Bookmark = {
      id: `bm-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      bookId,
      pageNumber: page,
      chapterTitle: currentChapter,
      note: note || `Bookmark at page ${page}`,
      ribbonColor: ribbonColor || 'crimson',
      createdAt: new Date().toISOString(),
    };

    setBooks(prev =>
      prev.map(b => {
        if (b.id !== bookId) return b;
        return { ...b, bookmarks: [newBookmark, ...b.bookmarks] };
      })
    );
    setActiveBook(prev => {
      if (!prev || prev.id !== bookId) return prev;
      return { ...prev, bookmarks: [newBookmark, ...prev.bookmarks] };
    });
  }, [books]);

  const removeBookmark = useCallback((bookmarkId: string) => {
    setBooks(prev =>
      prev.map(b => ({
        ...b,
        bookmarks: b.bookmarks.filter(bm => bm.id !== bookmarkId),
      }))
    );
    setActiveBook(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        bookmarks: prev.bookmarks.filter(bm => bm.id !== bookmarkId),
      };
    });
  }, []);

  const savePageAnnotation = useCallback((bookId: string, page: number, strokes: DrawingStroke[]) => {
    const newAnnotation: PageAnnotation = {
      id: `ann-${bookId}-${page}-${Date.now()}`,
      bookId,
      pageNumber: page,
      strokes,
      createdAt: new Date().toISOString(),
    };

    setBooks(prev =>
      prev.map(b => {
        if (b.id !== bookId) return b;
        const existing = (b.annotations || []).filter(a => a.pageNumber !== page);
        return {
          ...b,
          annotations: strokes.length > 0 ? [...existing, newAnnotation] : existing,
        };
      })
    );

    setActiveBook(prev => {
      if (!prev || prev.id !== bookId) return prev;
      const existing = (prev.annotations || []).filter(a => a.pageNumber !== page);
      return {
        ...prev,
        annotations: strokes.length > 0 ? [...existing, newAnnotation] : existing,
      };
    });
  }, []);

  const deletePageAnnotation = useCallback((bookId: string, page: number) => {
    setBooks(prev =>
      prev.map(b => {
        if (b.id !== bookId) return b;
        return {
          ...b,
          annotations: (b.annotations || []).filter(a => a.pageNumber !== page),
        };
      })
    );
    setActiveBook(prev => {
      if (!prev || prev.id !== bookId) return prev;
      return {
        ...prev,
        annotations: (prev.annotations || []).filter(a => a.pageNumber !== page),
      };
    });
  }, []);

  const addHighlight = useCallback((bookId: string, page: number, text: string, color: Highlight['color'], note?: string) => {
    const newHighlight: Highlight = {
      id: `hl-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      bookId,
      pageNumber: page,
      text,
      color,
      note,
      createdAt: new Date().toISOString(),
    };

    setBooks(prev =>
      prev.map(b => {
        if (b.id !== bookId) return b;
        return { ...b, highlights: [newHighlight, ...b.highlights] };
      })
    );
    setActiveBook(prev => {
      if (!prev || prev.id !== bookId) return prev;
      return { ...prev, highlights: [newHighlight, ...prev.highlights] };
    });
  }, []);

  const removeHighlight = useCallback((highlightId: string) => {
    setBooks(prev =>
      prev.map(b => ({
        ...b,
        highlights: b.highlights.filter(hl => hl.id !== highlightId),
      }))
    );
    setActiveBook(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        highlights: prev.highlights.filter(hl => hl.id !== highlightId),
      };
    });
  }, []);

  // Collections
  const createCollection = useCallback((name: string, description?: string, color?: string) => {
    const colors = ['#818CF8', '#34D399', '#FBBF24', '#F472B6', '#60A5FA', '#A78BFA'];
    const assignedColor = color || colors[Math.floor(Math.random() * colors.length)];
    const newCol: Collection = {
      id: `col-${Date.now()}`,
      name: name.trim(),
      description: description?.trim() || '',
      color: assignedColor,
      createdAt: new Date().toISOString(),
    };
    setCollections(prev => [...prev, newCol]);
  }, []);

  const deleteCollection = useCallback((id: string) => {
    const targetCol = collections.find(c => c.id === id);
    if (!targetCol) return;
    setCollections(prev => prev.filter(c => c.id !== id));
    // Remove collection from books
    setBooks(prev =>
      prev.map(b => ({
        ...b,
        collections: b.collections.filter(cn => cn !== targetCol.name),
      }))
    );
  }, [collections]);

  const toggleBookInCollection = useCallback((bookId: string, collectionName: string) => {
    setBooks(prev =>
      prev.map(b => {
        if (b.id !== bookId) return b;
        const exists = b.collections.includes(collectionName);
        const newCols = exists
          ? b.collections.filter(c => c !== collectionName)
          : [...b.collections, collectionName];
        return { ...b, collections: newCols };
      })
    );
  }, []);

  // Import Book
  const importBookFile = useCallback(async (file: File): Promise<Book> => {
    const result = await parseBookFile(file);
    const { book, rawPages } = result;

    // Save pages array to IndexedDB
    await saveBookContent(book.id, rawPages);

    // Save book meta
    setBooks(prev => [book, ...prev]);

    // Update stats
    setStats(prev => ({
      ...prev,
      booksInProgress: prev.booksInProgress + 1,
    }));

    return book;
  }, []);

  const deleteBook = useCallback(async (bookId: string) => {
    await deleteBookContent(bookId);
    setBooks(prev => prev.filter(b => b.id !== bookId));
    if (activeBook?.id === bookId) {
      setActiveBook(null);
      setActiveTab('library');
    }
  }, [activeBook]);

  const nextQuote = useCallback(() => {
    setCurrentQuoteIndex(prev => (prev + 1) % quotes.length);
  }, [quotes.length]);

  const updateStats = useCallback((partial: Partial<ReadingStats>) => {
    setStats(prev => ({ ...prev, ...partial }));
  }, []);

  const isReaderActive = activeTab === 'reader' && !!activeBook;

  return (
    <AppContext.Provider
      value={{
        books,
        activeBook,
        activeBookPages,
        isLoadingBookPages,
        isReaderActive,
        activeTab,
        setActiveTab: handleSetActiveTab,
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
        readerSettings,
        updateReaderSettings,
        openBook,
        closeReader,
        updateBookProgress,
        toggleFavorite,
        addBookmark,
        removeBookmark,
        addHighlight,
        removeHighlight,
        savePageAnnotation,
        deletePageAnnotation,
        collections,
        createCollection,
        deleteCollection,
        toggleBookInCollection,
        importBookFile,
        deleteBook,
        selectedBookForDetails,
        setSelectedBookForDetails,
        quotes,
        currentQuoteIndex,
        nextQuote,
        stats,
        updateStats,
        isUploadOpen,
        setIsUploadOpen,
        isSearchOpen,
        setIsSearchOpen,
        isNotificationsOpen,
        setIsNotificationsOpen,
        isProfileOpen,
        setIsProfileOpen,
        isShortcutsOpen,
        setIsShortcutsOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

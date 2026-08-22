import { Book, Collection, ReaderSettings, ReadingQuote, ReadingStats } from '../types/book';

const DB_NAME = 'PustakalyaDB';
const DB_VERSION = 1;
const STORE_BOOKS_DATA = 'books_data';

// Default Reader Settings
export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  fontFamily: 'Newsreader',
  fontSize: 18,
  lineHeight: 1.75,
  letterSpacing: 0,
  alignment: 'justify',
  theme: 'light',
  pageView: 'double',
  pageWidth: 'medium',
  margins: 'normal',
  brightness: 100,
  showDropCap: true,
  paragraphStyle: 'indent',
  pageTurnSound: false,
  autoHideControls: true,
};

// Initial Quotes
export const INITIAL_QUOTES: ReadingQuote[] = [
  {
    quote: "Books are a uniquely portable magic.",
    author: "Stephen King",
    bookTitle: "On Writing",
  },
  {
    quote: "A reader lives a thousand lives before he dies. The man who never reads lives only one.",
    author: "George R.R. Martin",
    bookTitle: "A Dance with Dragons",
  },
  {
    quote: "There is no friend as loyal as a book.",
    author: "Ernest Hemingway",
  },
  {
    quote: "I cannot remember the books I've read any more than the meals I have eaten; even so, they have made me.",
    author: "Ralph Waldo Emerson",
  },
  {
    quote: "The more that you read, the more things you will know. The more that you learn, the more places you'll go.",
    author: "Dr. Seuss",
  },
  {
    quote: "When you want something, all the universe conspires in helping you to achieve it.",
    author: "Paulo Coelho",
    bookTitle: "The Alchemist",
  }
];

// Open IndexedDB
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_BOOKS_DATA)) {
        db.createObjectStore(STORE_BOOKS_DATA, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Store large book content (e.g. raw pages array or parsed file payload)
export async function saveBookContent(bookId: string, pages: string[]): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BOOKS_DATA, 'readwrite');
      const store = tx.objectStore(STORE_BOOKS_DATA);
      store.put({ id: bookId, pages });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Failed to save to IndexedDB, fallback memory/cache:', err);
  }
}

// Retrieve book content from IndexedDB
export async function getBookContent(bookId: string): Promise<string[] | null> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BOOKS_DATA, 'readonly');
      const store = tx.objectStore(STORE_BOOKS_DATA);
      const req = store.get(bookId);
      req.onsuccess = () => {
        resolve(req.result ? req.result.pages : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to read from IndexedDB:', err);
    return null;
  }
}

// Delete book content from IndexedDB
export async function deleteBookContent(bookId: string): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BOOKS_DATA, 'readwrite');
      const store = tx.objectStore(STORE_BOOKS_DATA);
      store.delete(bookId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Failed to delete from IndexedDB:', err);
  }
}

// LocalStorage helpers
const STORAGE_KEYS = {
  BOOKS_META: 'pustakalya_books_meta_v1',
  SETTINGS: 'pustakalya_reader_settings_v1',
  COLLECTIONS: 'pustakalya_collections_v1',
  RECENT_SEARCHES: 'pustakalya_recent_searches_v1',
  STATS: 'pustakalya_reading_stats_v1',
  USER_PROFILE: 'pustakalya_user_profile_v1',
  CURRENT_QUOTE_INDEX: 'pustakalya_quote_idx_v1',
};

export function loadBooksMeta(): Book[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKS_META);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading books from localStorage', e);
  }
  return [];
}

export function saveBooksMeta(books: Book[]): void {
  try {
    // Keep metadata lean: omit huge pagesContent from localStorage (handled by IndexedDB or in-memory)
    const lean = books.map(b => {
      const { pagesContent, ...rest } = b;
      return rest;
    });
    localStorage.setItem(STORAGE_KEYS.BOOKS_META, JSON.stringify(lean));
  } catch (e) {
    console.error('Error saving books metadata to localStorage', e);
  }
}

export function loadReaderSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) return { ...DEFAULT_READER_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Error loading settings', e);
  }
  return DEFAULT_READER_SETTINGS;
}

export function saveReaderSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings', e);
  }
}

export function loadCollections(): Collection[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COLLECTIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading collections', e);
  }
  return [
    { id: 'col-1', name: 'Philosophy', description: 'Deep thinking & timeless ideas', color: '#818CF8', createdAt: new Date().toISOString() },
    { id: 'col-2', name: 'Psychology & Mind', description: 'Human behavior and cognitive models', color: '#34D399', createdAt: new Date().toISOString() },
    { id: 'col-3', name: 'Personal Growth', description: 'Mindset, habits and performance', color: '#FBBF24', createdAt: new Date().toISOString() },
    { id: 'col-4', name: 'Classics & Fiction', description: 'Timeless literary masterpieces', color: '#F472B6', createdAt: new Date().toISOString() },
  ];
}

export function saveCollections(collections: Collection[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(collections));
  } catch (e) {
    console.error('Error saving collections', e);
  }
}

export function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore
  }
  return ['The Alchemist', 'Paulo Coelho', 'Sapiens', 'Psychology of Money'];
}

export function saveRecentSearches(searches: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(searches.slice(0, 10)));
  } catch (e) {
    // ignore
  }
}

export function loadReadingStats(): ReadingStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STATS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore
  }
  return {
    totalReadingMinutes: 480,
    booksRead: 12,
    booksInProgress: 4,
    streakDays: 9,
    yearlyGoal: 24,
    yearlyCompleted: 12,
  };
}

export function saveReadingStats(stats: ReadingStats): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  } catch (e) {
    // ignore
  }
}

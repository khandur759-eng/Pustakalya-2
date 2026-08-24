export type BookFormat = 'epub' | 'pdf' | 'txt' | 'html' | 'markdown' | 'docx';

export interface Chapter {
  id: string;
  title: string;
  pageNumber: number;
  content?: string;
}

export type RibbonColor = 'crimson' | 'navy' | 'emerald' | 'gold';

export interface DrawingStroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  tool: 'pen' | 'highlighter' | 'pencil';
  opacity?: number;
}

export interface PageAnnotation {
  id: string;
  bookId: string;
  pageNumber: number;
  strokes: DrawingStroke[];
  createdAt: string;
}

export interface Bookmark {
  id: string;
  bookId: string;
  pageNumber: number;
  chapterTitle?: string;
  note?: string;
  ribbonColor?: RibbonColor;
  createdAt: string;
}

export interface Highlight {
  id: string;
  bookId: string;
  pageNumber: number;
  text: string;
  color: 'lavender' | 'amber' | 'mint' | 'rose';
  note?: string;
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  coverColor?: string;
  description: string;
  format: BookFormat;
  totalPages: number;
  currentPage: number;
  progressPercent: number;
  lastReadAt?: string;
  dateAdded: string;
  isFavorite: boolean;
  isDownloaded: boolean;
  collections: string[];
  chapters: Chapter[];
  pagesContent?: string[]; // Array of page texts for custom pagination
  bookmarks: Bookmark[];
  highlights: Highlight[];
  annotations?: PageAnnotation[];
  fileSize?: string;
  rating?: number;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  color?: string;
  createdAt: string;
}

export type ReaderTheme = 'light' | 'sepia' | 'dark' | 'oled';
export type PageViewMode = 'single' | 'double' | 'continuous';
export type TextAlignment = 'left' | 'justify';
export type PageWidthMode = 'narrow' | 'medium' | 'wide';
export type MarginMode = 'compact' | 'normal' | 'spacious';
export type ParagraphStyle = 'indent' | 'spaced';

export interface ReaderSettings {
  fontFamily: 'Newsreader' | 'Lora' | 'Playfair Display' | 'Plus Jakarta Sans' | 'JetBrains Mono';
  fontSize: number; // in px, e.g. 18
  lineHeight: number; // e.g. 1.7
  letterSpacing: number; // e.g. 0
  alignment: TextAlignment;
  theme: ReaderTheme;
  pageView: PageViewMode;
  pageWidth: PageWidthMode;
  margins: MarginMode;
  brightness: number; // 50 - 100
  showDropCap: boolean;
  paragraphStyle?: ParagraphStyle;
  pageTurnSound?: boolean;
  autoHideControls?: boolean;
}

export interface ReadingStats {
  totalReadingMinutes: number;
  booksRead: number;
  booksInProgress: number;
  streakDays: number;
  yearlyGoal: number; // e.g. 24
  yearlyCompleted: number; // e.g. 12
}

export interface ReadingQuote {
  quote: string;
  author: string;
  bookTitle?: string;
}

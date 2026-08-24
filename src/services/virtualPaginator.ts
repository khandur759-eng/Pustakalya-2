import { Chapter } from '../types/book';

export interface PaginationOptions {
  fontSize: number; // e.g. 18
  lineHeight: number; // e.g. 1.65
  pageWidth: number; // in px
  pageHeight: number; // in px
  marginSize?: number; // in px
}

/**
 * Calculates approximately how many words/characters comfortably fill a physical book page
 * without clipping, overflowing, or generating vertical scrollbars.
 */
export function calculatePageCapacity(options: {
  fontSize: number;
  lineHeight: number;
  isMobile: boolean;
  isDouble: boolean;
}): { maxChars: number; maxParagraphs: number } {
  const { fontSize, lineHeight, isMobile, isDouble } = options;

  // Base character budget per page based on typography scale
  let baseChars = 1450;
  if (isMobile) {
    baseChars = 750;
  } else if (isDouble) {
    baseChars = 1100;
  }

  // Adjust for font size & line height
  const fontRatio = 18 / Math.max(12, Math.min(28, fontSize));
  const lineRatio = 1.6 / Math.max(1.2, Math.min(2.4, lineHeight));

  const maxChars = Math.round(baseChars * fontRatio * lineRatio);
  const maxParagraphs = isMobile ? 3 : 5;

  return { maxChars, maxParagraphs };
}

/**
 * Splits raw chapter or book text into cleanly paginated pages with zero overflow
 */
export function paginateChapterContent(
  chapters: Chapter[],
  options: { fontSize: number; lineHeight: number; isMobile: boolean; isDouble: boolean }
): { pages: string[]; chapterPageMap: { chapterId: string; pageNumber: number }[] } {
  const { maxChars } = calculatePageCapacity(options);
  const pages: string[] = [];
  const chapterPageMap: { chapterId: string; pageNumber: number }[] = [];

  chapters.forEach((chapter, chIdx) => {
    const rawText = chapter.content || `Chapter ${chIdx + 1}\n\n${chapter.title}\n\nContent for this chapter.`;
    const paragraphs = rawText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

    let currentPageParagraphs: string[] = [];
    let currentLength = 0;
    let isFirstPageOfChapter = true;

    // Record chapter starting page
    chapterPageMap.push({
      chapterId: chapter.id,
      pageNumber: pages.length + 1,
    });

    paragraphs.forEach((p, pIdx) => {
      // If adding this paragraph exceeds target page budget, flush current page
      if (currentLength + p.length > maxChars && currentPageParagraphs.length > 0) {
        pages.push(currentPageParagraphs.join('\n\n'));
        currentPageParagraphs = [];
        currentLength = 0;
        isFirstPageOfChapter = false;
      }

      // If a single paragraph is enormous, split at sentence boundary
      if (p.length > maxChars * 1.2) {
        const sentences = p.match(/[^.!?]+[.!?]+(\s|$)/g) || [p];
        sentences.forEach(s => {
          if (currentLength + s.length > maxChars && currentPageParagraphs.length > 0) {
            pages.push(currentPageParagraphs.join('\n\n'));
            currentPageParagraphs = [];
            currentLength = 0;
          }
          if (currentPageParagraphs.length === 0) {
            currentPageParagraphs.push(s.trim());
          } else {
            currentPageParagraphs[currentPageParagraphs.length - 1] += ' ' + s.trim();
          }
          currentLength += s.length;
        });
      } else {
        // Prepend chapter heading on the first page of a chapter
        if (isFirstPageOfChapter && currentPageParagraphs.length === 0 && !p.startsWith('CHAPTER') && !p.startsWith('Chapter')) {
          currentPageParagraphs.push(`${chapter.title}\n\n${p}`);
        } else {
          currentPageParagraphs.push(p);
        }
        currentLength += p.length;
      }
    });

    if (currentPageParagraphs.length > 0) {
      pages.push(currentPageParagraphs.join('\n\n'));
    }
  });

  return {
    pages: pages.length > 0 ? pages : ['No readable content available.'],
    chapterPageMap,
  };
}

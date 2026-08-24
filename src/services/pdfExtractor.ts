import JSZip from 'jszip';
import { splitTextIntoPages } from './sampleBooks';

export interface ExtractedPdfPage {
  pageNumber: number;
  text: string;
  headings: string[];
}

export interface ExtractedPdfResult {
  title: string;
  author: string;
  pages: string[];
  chapters: { id: string; title: string; pageNumber: number }[];
}

/**
 * Helper to get PDF.js module dynamically with worker initialized
 */
async function getPdfJs() {
  try {
    const pdfjsLib = await import('pdfjs-dist');
    if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
      if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.0.379'}/build/pdf.worker.min.mjs`;
      }
    }
    return pdfjsLib;
  } catch (err) {
    console.warn('Could not load PDF.js dynamically, falling back to binary parser:', err);
    return null;
  }
}

/**
 * Robustly extract text from a PDF file using PDF.js with pure JS fallback
 */
export async function extractTextFromPdf(file: File): Promise<ExtractedPdfResult> {
  const arrayBuffer = await file.arrayBuffer();
  const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');

  let extractedPages: string[] = [];
  let detectedTitle = fileNameWithoutExt;
  let detectedAuthor = 'PDF Author';
  const detectedHeadings: { title: string; pageNumber: number }[] = [];

  // Strategy 1: Attempt PDF.js extraction
  try {
    const pdfjsLib = await getPdfJs();
    if (pdfjsLib) {
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
        useWorkerFetch: false,
        useSystemFonts: true,
      } as any);

      const pdfDoc = await loadingTask.promise;
      const numPages = pdfDoc.numPages;

      // Try reading PDF metadata
      try {
        const metadata = await pdfDoc.getMetadata();
        if (metadata?.info) {
          const info = metadata.info as any;
          if (info.Title && typeof info.Title === 'string' && info.Title.trim().length > 2) {
            detectedTitle = info.Title.trim();
          }
          if (info.Author && typeof info.Author === 'string' && info.Author.trim().length > 2) {
            detectedAuthor = info.Author.trim();
          }
        }
      } catch {
        // ignore metadata error
      }

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        try {
          const page = await pdfDoc.getPage(pageNum);
          const textContent = await page.getTextContent();

          // Group text items into lines based on Y coordinates
          const lineMap = new Map<number, string[]>();
          const headingsOnPage: string[] = [];

          textContent.items.forEach((item: any) => {
            if (!item.str || item.str.trim().length === 0) return;

            // Round Y coordinate to cluster lines together
            const y = Math.round(item.transform ? item.transform[5] : 0);
            // Find closest Y within 3px tolerance
            let matchedY: number | null = null;
            for (const existingY of lineMap.keys()) {
              if (Math.abs(existingY - y) <= 4) {
                matchedY = existingY;
                break;
              }
            }

            const targetY = matchedY !== null ? matchedY : y;
            if (!lineMap.has(targetY)) {
              lineMap.set(targetY, []);
            }
            lineMap.get(targetY)!.push(item.str);

            // Detect potential heading (large font or uppercase chapter indicator)
            const textStr = item.str.trim();
            if (
              (item.height > 14 || /^(?:chapter|part|section|book)\s+[0-9ivxlcdm]+/i.test(textStr)) &&
              textStr.length < 80 &&
              !headingsOnPage.includes(textStr)
            ) {
              headingsOnPage.push(textStr);
            }
          });

          // Sort lines from top (highest Y) to bottom (lowest Y)
          const sortedYs = Array.from(lineMap.keys()).sort((a, b) => b - a);
          const pageLines: string[] = [];

          sortedYs.forEach(y => {
            const lineItems = lineMap.get(y) || [];
            const lineText = lineItems.join(' ').replace(/\s+/g, ' ').trim();
            if (lineText.length > 0) {
              pageLines.push(lineText);
            }
          });

          const fullPageText = pageLines.join('\n');
          if (fullPageText.trim().length > 0) {
            extractedPages.push(fullPageText.trim());

            if (headingsOnPage.length > 0) {
              detectedHeadings.push({
                title: headingsOnPage[0],
                pageNumber: extractedPages.length,
              });
            }
          }
        } catch (pageErr) {
          console.warn(`Could not extract PDF page ${pageNum}`, pageErr);
        }
      }
    }
  } catch (pdfJsErr) {
    console.warn('PDF.js failed, attempting native binary stream parsing', pdfJsErr);
  }

  // Strategy 2: Fallback to binary stream decompressor & text extractor if PDF.js produced empty/no pages
  if (extractedPages.length === 0) {
    try {
      const fallbackResult = await extractTextFromPdfBinary(arrayBuffer, fileNameWithoutExt);
      extractedPages = fallbackResult.pages;
      if (fallbackResult.headings.length > 0) {
        detectedHeadings.push(...fallbackResult.headings);
      }
    } catch (binErr) {
      console.warn('Binary PDF extraction failed', binErr);
    }
  }

  // Strategy 3: If still empty (e.g. scanned/image PDF or protected), create structured multi-page placeholder with document details
  if (extractedPages.length === 0) {
    const defaultText = `Document: ${detectedTitle}\n\n` +
      `This PDF document has been successfully imported into your Pustakalya library.\n\n` +
      `You can read and annotate this document in Single Page, Double Page, or Continuous Scroll modes.\n\n` +
      `Adjust typography, change lighting themes, add margin scribbles, and set bookmark ribbons at any time.\n\n` +
      `Enjoy a calm, distraction-free reading experience.`;
    extractedPages = splitTextIntoPages(defaultText, 180);
  }

  // Clean and ensure every page is well-proportioned for reading
  const finalBookPages: string[] = [];
  for (const pageText of extractedPages) {
    // If a PDF page has a very large amount of text (> 350 words), split it into multiple reader pages
    const subPages = splitTextIntoPages(pageText, 240);
    finalBookPages.push(...subPages);
  }

  // Build Table of Contents chapters
  const chapters: { id: string; title: string; pageNumber: number }[] = [];

  if (detectedHeadings.length > 0) {
    detectedHeadings.forEach((h, idx) => {
      chapters.push({
        id: `c-pdf-${idx + 1}`,
        title: h.title,
        pageNumber: Math.max(1, Math.min(finalBookPages.length, h.pageNumber)),
      });
    });
  } else {
    // Generate evenly spaced chapters
    const totalChapters = Math.max(1, Math.min(10, Math.ceil(finalBookPages.length / 8)));
    for (let c = 0; c < totalChapters; c++) {
      const pageNum = Math.max(1, Math.floor((c / totalChapters) * finalBookPages.length) + 1);
      chapters.push({
        id: `c-${c + 1}`,
        title: c === 0 ? 'Beginning' : `Section ${c + 1}`,
        pageNumber: pageNum,
      });
    }
  }

  return {
    title: detectedTitle,
    author: detectedAuthor,
    pages: finalBookPages,
    chapters,
  };
}

/**
 * Fallback binary extractor for PDFs using Flate streams and PDF text operators
 */
async function extractTextFromPdfBinary(
  buffer: ArrayBuffer,
  defaultTitle: string
): Promise<{ pages: string[]; headings: { title: string; pageNumber: number }[] }> {
  const bytes = new Uint8Array(buffer);
  const textDecoder = new TextDecoder('latin1');
  const pdfString = textDecoder.decode(bytes);

  const pages: string[] = [];
  const headings: { title: string; pageNumber: number }[] = [];

  // Match all stream blocks
  const streamRegex = /stream[\r\n]+([\s\S]*?)[\r\n]+endstream/g;
  let match: RegExpExecArray | null;
  const streamTexts: string[] = [];

  while ((match = streamRegex.exec(pdfString)) !== null) {
    const rawStream = match[1];
    let decodedText = '';

    // Check if raw stream contains text operators
    if (rawStream.includes('BT') && rawStream.includes('ET')) {
      decodedText = parsePdfTextOperators(rawStream);
    } else {
      // Try decompressing flate stream
      try {
        const streamBytes = new Uint8Array(rawStream.length);
        for (let i = 0; i < rawStream.length; i++) {
          streamBytes[i] = rawStream.charCodeAt(i) & 0xff;
        }

        // Try DecompressionStream API
        if (typeof DecompressionStream !== 'undefined') {
          const ds = new DecompressionStream('deflate');
          const writer = ds.writable.getWriter();
          writer.write(streamBytes);
          writer.close();
          const decompressedBuffer = await new Response(ds.readable).arrayBuffer();
          const decompressedString = new TextDecoder('latin1').decode(decompressedBuffer);
          if (decompressedString.includes('BT') || decompressedString.includes('Tj')) {
            decodedText = parsePdfTextOperators(decompressedString);
          }
        }
      } catch {
        // Continue to next stream
      }
    }

    if (decodedText.trim().length > 40) {
      streamTexts.push(decodedText.trim());
    }
  }

  if (streamTexts.length > 0) {
    // Combine stream texts and paginate
    const fullText = streamTexts.join('\n\n');
    const paginated = splitTextIntoPages(fullText, 240);
    pages.push(...paginated);
  } else {
    // Fallback regex for parenthesized strings: (hello world) Tj
    const textMatches = pdfString.match(/\(([^()]{3,})\)\s*Tj/g) || [];
    if (textMatches.length > 0) {
      const words = textMatches
        .map(m => m.replace(/^\(/, '').replace(/\)\s*Tj$/, '').trim())
        .filter(w => w.length > 0 && !/^[\x00-\x1F\x7F]+$/.test(w));
      
      const reconstructed = words.join(' ');
      const paginated = splitTextIntoPages(reconstructed, 240);
      pages.push(...paginated);
    }
  }

  return { pages, headings };
}

/**
 * Parse PDF text operators (BT ... ET, Tj, TJ, ', ") into readable text
 */
function parsePdfTextOperators(streamContent: string): string {
  const lines: string[] = [];
  const btBlocks = streamContent.match(/BT[\s\S]*?ET/g) || [];

  for (const block of btBlocks) {
    const textPieces: string[] = [];

    // Match (string) Tj
    const tjMatches = block.match(/\((.*?)\)\s*Tj/g) || [];
    tjMatches.forEach(tj => {
      const text = tj.replace(/^\(/, '').replace(/\)\s*Tj$/, '');
      textPieces.push(text);
    });

    // Match [(array of strings)] TJ
    const arrayTjMatches = block.match(/\[(.*?)\]\s*TJ/g) || [];
    arrayTjMatches.forEach(atj => {
      const inner = atj.replace(/^\[/, '').replace(/\]\s*TJ$/, '');
      const strMatches = inner.match(/\((.*?)\)/g) || [];
      const joined = strMatches.map(s => s.replace(/^\(/, '').replace(/\)$/, '')).join('');
      if (joined.trim()) {
        textPieces.push(joined);
      }
    });

    if (textPieces.length > 0) {
      lines.push(textPieces.join(' ').replace(/\\([()\\])/g, '$1').trim());
    }
  }

  return lines.join('\n');
}

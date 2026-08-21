import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Book } from '../types/book';

export const UploadModal: React.FC = () => {
  const { isUploadOpen, setIsUploadOpen, importBookFile, openBook } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressStatus, setProgressStatus] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importedBook, setImportedBook] = useState<Book | null>(null);

  if (!isUploadOpen) return null;

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setImportedBook(null);
    setIsProcessing(true);
    setProgressStatus(`Reading ${file.name}...`);

    try {
      await new Promise(r => setTimeout(r, 200));
      setProgressStatus('Extracting book structure, chapters & metadata...');
      
      const book = await importBookFile(file);
      
      setProgressStatus('Generating clean pagination and reading layout...');
      await new Promise(r => setTimeout(r, 200));

      setImportedBook(book);
      setIsProcessing(false);
    } catch (err: any) {
      console.error('Import failed', err);
      setIsProcessing(false);
      setErrorMsg(err?.message || 'Could not parse this file. Please make sure it is a valid EPUB, PDF, or text file.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const handleStartReadingNow = () => {
    if (importedBook) {
      setIsUploadOpen(false);
      openBook(importedBook.id, 1);
    }
  };

  const handleClose = () => {
    setIsUploadOpen(false);
    setImportedBook(null);
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-xl w-full p-8 sm:p-10 shadow-2xl relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-6 right-6 w-11 h-11 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] text-[#787670] hover:text-[#1F2421] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="space-y-6">
          <div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1F2421]">
              Import a Book
            </h2>
            <p className="text-sm sm:text-base text-[#787670] mt-1.5 font-ui">
              Upload your own books to read in Pustakalya's calm, distraction-free environment.
            </p>
          </div>

          {/* Success State */}
          {importedBook ? (
            <div className="p-7 bg-[#F4F9F4] rounded-3xl border border-[#D1E7D1] space-y-5 animate-in fade-in">
              <div className="flex items-center gap-4 text-emerald-800">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="font-editorial text-2xl font-bold">Book Ready to Read!</h3>
                  <p className="text-sm text-emerald-700">"{importedBook.title}" was added to your library.</p>
                </div>
              </div>

              <div className="p-4 bg-white rounded-2xl border border-[#E0EFE0] flex items-center justify-between text-sm font-mono text-[#555]">
                <span>Format: {importedBook.format.toUpperCase()}</span>
                <span>{importedBook.totalPages} Pages</span>
                <span>{importedBook.chapters.length} Chapters</span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleClose}
                  className="flex-1 py-3 rounded-full border border-[#D1E7D1] text-sm font-semibold text-[#2E6B34] hover:bg-emerald-50 cursor-pointer"
                >
                  Done
                </button>
                <button
                  id="btn-read-imported-now"
                  onClick={handleStartReadingNow}
                  className="flex-1 py-3 rounded-full bg-[#5E6AD2] hover:bg-[#4E5AC0] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95"
                >
                  <span>Read Now</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            /* Upload Zone */
            <div>
              <div
                onDragOver={e => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                  isDragging
                    ? 'border-[#5E6AD2] bg-[#5E6AD2]/5 scale-[1.01]'
                    : 'border-[#E4E1D8] bg-[#FAF9F5] hover:border-[#5E6AD2]/60 hover:bg-[#FAF9F5]/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".epub,.pdf,.txt,.md"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {isProcessing ? (
                  <div className="space-y-4 py-4">
                    <Loader2 className="w-12 h-12 mx-auto text-[#5E6AD2] animate-spin" />
                    <p className="text-base font-semibold text-[#1F2421]">{progressStatus}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-full bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center mx-auto shadow-xs">
                      <UploadCloud className="w-8 h-8 stroke-[2]" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-[#1F2421]">
                        Drop your book file here or <span className="text-[#5E6AD2] underline">browse</span>
                      </p>
                      <p className="text-sm text-[#787670] mt-1.5 font-mono">
                        Supports EPUB, PDF, TXT, and Markdown files
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="mt-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>
          )}

          {/* Tips info */}
          <div className="pt-2 flex items-center justify-between text-xs text-[#8A8880] font-mono">
            <span>Client-side private processing</span>
            <span>Zero cloud tracking</span>
          </div>
        </div>
      </div>
    </div>
  );
};

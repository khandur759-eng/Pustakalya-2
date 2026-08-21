import React, { useState } from 'react';
import { Quote, RefreshCw, Copy, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const QuoteSection: React.FC = () => {
  const { quotes, currentQuoteIndex, nextQuote } = useApp();
  const [copied, setCopied] = useState(false);
  const currentQuote = quotes[currentQuoteIndex] || quotes[0];

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`"${currentQuote.quote}" — ${currentQuote.author}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="my-8 sm:my-10 pb-8 sm:pb-12">
      <div className="relative rounded-3xl bg-white border border-[#E8E6DF] p-7 sm:p-10 overflow-hidden shadow-xs hover:border-[#D5D2C9] transition-all">
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          
          {/* Quote Text with 2x scale */}
          <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center">
                  <Quote className="w-6 h-6 stroke-[2]" />
                </div>
                <button
                  onClick={nextQuote}
                  id="btn-refresh-quote"
                  className="text-sm font-semibold text-[#787670] hover:text-[#5E6AD2] flex items-center gap-1.5 transition-colors cursor-pointer py-1 px-2.5 rounded-full hover:bg-[#FAF9F5]"
                  title="Next inspiring quote"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Inspire Me</span>
                </button>
              </div>

              <button
                onClick={handleCopy}
                className="text-sm font-semibold text-[#787670] hover:text-[#1F2421] flex items-center gap-1.5 transition-colors cursor-pointer py-1 px-3 rounded-full hover:bg-[#FAF9F5]"
                title="Copy quote"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#10B981]" />
                    <span className="text-[#10B981]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <blockquote className="font-editorial text-2xl sm:text-3xl lg:text-4xl text-[#1F2421] font-normal leading-relaxed italic">
              "{currentQuote.quote}"
            </blockquote>

            <p className="text-base sm:text-lg text-[#787670] font-medium font-ui">
              — {currentQuote.author} {currentQuote.bookTitle && <span className="italic text-[#A09E96]">({currentQuote.bookTitle})</span>}
            </p>
          </div>

          {/* Right Side Bookshelf Graphic */}
          <div className="shrink-0 w-full md:w-72 h-44 rounded-2xl overflow-hidden border border-[#EAE7DF] relative bg-[#F7F5F0] shadow-xs">
            <img
              src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600"
              alt="Books on shelf"
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/30 via-transparent to-white/10" />
          </div>

        </div>

      </div>
    </section>
  );
};

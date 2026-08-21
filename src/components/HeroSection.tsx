import React from 'react';
import { ArrowRight, Sparkles, BookOpen, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HeroSection: React.FC = () => {
  const { books, openBook, stats } = useApp();

  // Find most recent or first book
  const continueBook = books.find(b => b.currentPage > 1) || books[0];

  const handleStartReading = () => {
    if (continueBook) {
      openBook(continueBook.id, continueBook.currentPage || 1);
    }
  };

  return (
    <section className="relative pt-6 sm:pt-10 pb-6 sm:pb-10 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* Left Editorial Content with 2x Scale */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#5E6AD2]/10 border border-[#5E6AD2]/20 text-[#5E6AD2] text-sm font-semibold">
              <Sparkles className="w-5 h-5 stroke-[2]" />
              <span>Personal Reading Haven</span>
            </div>

            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-[#1F2421] leading-[1.1]">
              Every Page <br />
              Tells a <span className="text-[#5E6AD2] italic font-normal">Story.</span>
            </h1>
            <p className="text-xl sm:text-2xl text-[#6C6B66] font-normal tracking-wide pt-1">
              Read. Feel. Remember.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-5">
            <button
              id="btn-hero-start-reading"
              onClick={handleStartReading}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#5E6AD2] text-white text-lg font-semibold hover:bg-[#4E5AC0] active:scale-95 shadow-md hover:shadow-lg transition-all duration-200 group cursor-pointer"
            >
              <span>Start Reading</span>
              <ArrowRight className="w-6 h-6 stroke-[2.2] group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="flex items-center gap-4 text-sm font-medium text-[#787670]">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-5 h-5 text-[#5E6AD2]" />
                {books.length} Titles
              </span>
              <span className="flex items-center gap-1.5 text-[#FF7A00]">
                <Flame className="w-5 h-5" />
                {stats.streakDays} Day Streak
              </span>
            </div>
          </div>
        </div>

        {/* Right Editorial Visual */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-lg">
            {/* Soft ambient glow */}
            <div className="absolute -inset-4 bg-gradient-to-tr from-[#EBE8DF]/50 via-[#F3F0E6]/40 to-transparent rounded-3xl -z-10 blur-xl opacity-80" />
            
            <div className="relative rounded-3xl overflow-hidden border border-[#E8E5DC] shadow-md bg-[#F3EFE6]/50 p-3 sm:p-4">
              <img
                src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=1000"
                alt="Open book with serene lighting"
                className="w-full h-64 sm:h-80 lg:h-96 object-cover rounded-2xl"
              />
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-white/40 shadow-lg">
                <p className="font-editorial text-lg sm:text-xl font-bold text-[#1F2421]">"{continueBook?.title || 'Meditations'}"</p>
                <p className="text-xs sm:text-sm text-[#787670] mt-0.5">{continueBook?.author || 'Marcus Aurelius'}</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

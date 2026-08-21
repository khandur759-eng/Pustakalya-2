import React, { useState } from 'react';
import {
  User,
  Flame,
  Clock,
  BookOpen,
  Trophy,
  Target,
  Download,
  Calendar,
  Sparkles,
  ChevronRight,
  Bookmark,
  Edit2
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfileView: React.FC = () => {
  const { stats, updateStats, books, collections, setActiveTab } = useApp();
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState((stats.yearlyGoal || 24).toString());

  const completedBooks = books.filter(b => b.progressPercent >= 100).length;
  const inProgressBooks = books.filter(b => b.progressPercent > 0 && b.progressPercent < 100).length;
  const totalPagesRead = books.reduce((acc, b) => acc + (b.currentPage || 0), 0);

  const yearlyGoal = stats.yearlyGoal || 24;
  const goalPercent = Math.min(100, Math.round((completedBooks / Math.max(1, yearlyGoal)) * 100));

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(goalInput, 10);
    if (!isNaN(parsed) && parsed > 0) {
      updateStats({ yearlyGoal: parsed });
      setIsEditingGoal(false);
    }
  };

  const handleExportData = () => {
    const data = {
      stats,
      books,
      collections,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pustakalya-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="py-6 sm:py-8 max-w-5xl mx-auto space-y-8">
      
      {/* Profile Header with 2x scale */}
      <div className="bg-white rounded-3xl border border-[#E8E6DF] p-7 sm:p-10 flex flex-col sm:flex-row items-center sm:items-start gap-8 shadow-xs">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-[#5E6AD2]/30 shrink-0 bg-[#FAF9F5] shadow-xs">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300"
            alt="Aviral"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1F2421]">
              Aviral
            </h1>
            <span className="text-xs sm:text-sm font-mono font-bold px-4 py-1.5 rounded-full bg-[#5E6AD2]/10 text-[#5E6AD2] w-fit mx-auto sm:mx-0">
              Reader Member since 2024
            </span>
          </div>
          <p className="text-base sm:text-lg text-[#787670] font-reading">
            Cultivating mindful daily reading habits with Pustakalya.
          </p>
        </div>
      </div>

      {/* Core Stats Bento Grid with 2x scale */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        
        {/* Books Read */}
        <div className="bg-white rounded-3xl border border-[#E8E6DF] p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#787670]">Finished</span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-5">
            <span className="font-editorial text-4xl font-bold text-[#1F2421]">
              {completedBooks}
            </span>
            <p className="text-xs text-[#787670] mt-1 font-ui">{inProgressBooks} currently reading</p>
          </div>
        </div>

        {/* Reading Streak */}
        <div className="bg-white rounded-3xl border border-[#E8E6DF] p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#787670]">Daily Streak</span>
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-5 h-5 fill-current" />
            </div>
          </div>
          <div className="mt-5">
            <span className="font-editorial text-4xl font-bold text-[#1F2421]">
              {stats.streakDays || 12} <span className="text-base font-normal font-ui text-[#787670]">days</span>
            </span>
            <p className="text-xs text-amber-700 mt-1 font-ui">Consistency is key</p>
          </div>
        </div>

        {/* Total Minutes */}
        <div className="bg-white rounded-3xl border border-[#E8E6DF] p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#787670]">Reading Time</span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-[#5E6AD2] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-5">
            <span className="font-editorial text-4xl font-bold text-[#1F2421]">
              {Math.round((stats.totalReadingMinutes || 480) / 60)} <span className="text-base font-normal font-ui text-[#787670]">hrs</span>
            </span>
            <p className="text-xs text-[#787670] mt-1 font-ui">{totalPagesRead} pages turned</p>
          </div>
        </div>

        {/* Total in Library */}
        <div className="bg-white rounded-3xl border border-[#E8E6DF] p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#787670]">Personal Library</span>
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-5">
            <span className="font-editorial text-4xl font-bold text-[#1F2421]">
              {books.length} <span className="text-base font-normal font-ui text-[#787670]">books</span>
            </span>
            <p className="text-xs text-[#787670] mt-1 font-ui">{collections.length} collections</p>
          </div>
        </div>

      </div>

      {/* 2026 Reading Goal Card with 2x scale */}
      <div className="bg-white rounded-3xl border border-[#E8E6DF] p-7 sm:p-10 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center">
              <Target className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-bold text-[#1F2421]">
                2026 Reading Challenge
              </h3>
              <p className="text-sm text-[#787670]">
                {completedBooks} of {yearlyGoal} books finished ({goalPercent}%)
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsEditingGoal(!isEditingGoal)}
            className="text-sm text-[#5E6AD2] hover:text-[#4E5AC0] font-semibold flex items-center gap-1.5 cursor-pointer py-1 px-3 rounded-full hover:bg-[#FAF9F5]"
          >
            <Edit2 className="w-4 h-4" />
            <span>{isEditingGoal ? 'Cancel' : 'Adjust Target'}</span>
          </button>
        </div>

        {isEditingGoal && (
          <form onSubmit={handleSaveGoal} className="flex gap-3 max-w-sm pt-2">
            <input
              type="number"
              min={1}
              max={200}
              value={goalInput}
              onChange={e => setGoalInput(e.target.value)}
              className="px-4 py-2.5 text-base rounded-2xl border border-[#E8E6DF] w-28 focus:outline-none focus:border-[#5E6AD2]"
            />
            <button
              type="submit"
              className="px-6 py-2.5 text-sm bg-[#5E6AD2] text-white rounded-2xl font-semibold hover:bg-[#4E5AC0] cursor-pointer"
            >
              Save Target
            </button>
          </form>
        )}

        {/* Progress Bar */}
        <div className="h-4 rounded-full bg-[#EFECE6] overflow-hidden">
          <div
            className="h-full bg-[#5E6AD2] rounded-full transition-all duration-500"
            style={{ width: `${goalPercent}%` }}
          />
        </div>
      </div>

      {/* Backup & Library Tools */}
      <div className="bg-white rounded-3xl border border-[#E8E6DF] p-7 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-5">
        <div>
          <h4 className="font-editorial text-xl font-bold text-[#1F2421]">
            Library Backup & Export
          </h4>
          <p className="text-sm text-[#787670] mt-1">
            Download your reading progress, notes, and collection data as JSON.
          </p>
        </div>

        <button
          onClick={handleExportData}
          className="flex items-center gap-2.5 px-6 py-3 rounded-full border border-[#E4E1D8] text-sm font-semibold text-[#1F2421] hover:bg-[#FAF9F5] active:scale-95 transition-all cursor-pointer shadow-2xs"
        >
          <Download className="w-5 h-5 text-[#5E6AD2]" />
          <span>Export Library Data</span>
        </button>
      </div>

    </div>
  );
};

import React, { useState } from 'react';
import { X, Bell, Flame, Target, BookOpen, Clock, CheckCircle2, Award, Volume2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotificationsModal: React.FC = () => {
  const { isNotificationsOpen, setIsNotificationsOpen, stats, updateStats } = useApp();
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState('20:00');

  if (!isNotificationsOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in"
      onClick={() => setIsNotificationsOpen(false)}
    >
      <div
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-lg w-full p-8 shadow-2xl space-y-6 animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#F0EFEA]">
          <div className="flex items-center gap-3 text-[#1F2421]">
            <div className="w-12 h-12 rounded-2xl bg-[#5E6AD2]/10 border border-[#5E6AD2]/20 flex items-center justify-center text-[#5E6AD2]">
              <Bell className="w-7 h-7 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-bold">Reading Alerts & Goals</h3>
              <p className="text-sm text-[#787670]">Streaks, daily milestones & reading habits</p>
            </div>
          </div>
          <button
            onClick={() => setIsNotificationsOpen(false)}
            className="w-10 h-10 rounded-full bg-[#FAF9F5] flex items-center justify-center text-[#787670] hover:text-[#1F2421] hover:bg-[#EFECE6] transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Reading Streak Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#FFF8F0] to-[#FFF3E6] border border-[#FEE6CE] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FF7A00]/15 flex items-center justify-center text-[#FF7A00]">
              <Flame className="w-8 h-8 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-2xl font-bold text-[#1F2421]">{stats.streakDays} Day Streak!</span>
                <span className="px-2 py-0.5 rounded-full bg-[#FF7A00]/20 text-[#FF7A00] text-xs font-bold font-mono">ACTIVE</span>
              </div>
              <p className="text-sm text-[#787670] mt-0.5">Read for at least 15 minutes today to keep your streak burning.</p>
            </div>
          </div>
        </div>

        {/* Daily Reminder Setting */}
        <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E8E6DF] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-[#5E6AD2]" />
              <div>
                <h4 className="text-base font-semibold text-[#1F2421]">Daily Reading Reminder</h4>
                <p className="text-xs text-[#787670]">Receive a gentle alert to relax and read</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#D8D5CD] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#5E6AD2]"></div>
            </label>
          </div>

          {reminderEnabled && (
            <div className="flex items-center justify-between pt-2 border-t border-[#E8E6DF]/60">
              <span className="text-sm text-[#52504C]">Preferred Time:</span>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#D8D5CD] bg-white text-sm font-mono text-[#1F2421] focus:ring-2 focus:ring-[#5E6AD2]"
              />
            </div>
          )}
        </div>

        {/* Recent Achievements */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[#787670]">Recent Milestones</h4>
          
          <div className="space-y-2">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E8E6DF]">
              <Award className="w-6 h-6 text-[#10B981] shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1F2421]">Stoic Scholar</p>
                <p className="text-xs text-[#787670]">Completed 5 chapters of Meditations</p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E8E6DF]">
              <Sparkles className="w-6 h-6 text-[#5E6AD2] shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1F2421]">Dedicated Reader</p>
                <p className="text-xs text-[#787670]">Read over 120 total minutes this week</p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#5E6AD2]">100%</span>
            </div>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={() => setIsNotificationsOpen(false)}
          className="w-full py-3.5 rounded-2xl bg-[#1F2421] hover:bg-black text-white text-base font-semibold transition-all cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
};

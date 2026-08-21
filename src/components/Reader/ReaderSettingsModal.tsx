import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Type,
  AlignLeft,
  AlignJustify,
  Columns,
  Square,
  Scroll,
  Volume2,
  Sparkles,
  Layout,
  Maximize2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReaderTheme, PageViewMode, TextAlignment, PageWidthMode, MarginMode } from '../../types/book';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const ReaderSettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { readerSettings, updateReaderSettings } = useApp();

  if (!isOpen) return null;

  const fontOptions: { label: string; value: typeof readerSettings.fontFamily }[] = [
    { label: 'Newsreader (Classic Serif)', value: 'Newsreader' },
    { label: 'Lora (Literary Warmth)', value: 'Lora' },
    { label: 'Playfair (Display Elegance)', value: 'Playfair Display' },
    { label: 'Plus Jakarta (Modern Sans)', value: 'Plus Jakarta Sans' },
    { label: 'JetBrains (Clean Mono)', value: 'JetBrains Mono' },
  ];

  const themes: { id: ReaderTheme; label: string; bg: string; text: string; border: string }[] = [
    { id: 'light', label: 'Book White', bg: '#FAF9F5', text: '#242320', border: '#E2E0D8' },
    { id: 'sepia', label: 'Warm Sepia', bg: '#F4ECD8', text: '#3E2F1E', border: '#DFCBB0' },
    { id: 'dark', label: 'Night Charcoal', bg: '#1E1F24', text: '#DCDFE4', border: '#33353D' },
    { id: 'oled', label: 'OLED Pure Black', bg: '#000000', text: '#C8C8CC', border: '#222225' },
  ];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-2xs"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white rounded-3xl border border-[#E8E6DF] max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEA]">
          <div className="flex items-center gap-3 text-[#1F2421]">
            <div className="w-10 h-10 rounded-2xl bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center">
              <Type className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-bold">Reading Appearance</h3>
              <p className="text-xs text-[#787670] font-ui">Customize typography, layout, and paper atmosphere</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] flex items-center justify-center text-[#787670] hover:text-[#1F2421] cursor-pointer active:scale-95 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Themes Selector */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold text-[#787670] uppercase tracking-wider font-mono">
            Theme & Paper Tone
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {themes.map(t => (
              <button
                key={t.id}
                onClick={() => updateReaderSettings({ theme: t.id })}
                className={`py-3.5 px-3 rounded-2xl text-xs font-bold border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                  readerSettings.theme === t.id
                    ? 'ring-3 ring-[#5E6AD2] ring-offset-2 scale-102 shadow-xs'
                    : 'opacity-85 hover:opacity-100 hover:scale-101'
                }`}
                style={{ backgroundColor: t.bg, color: t.text, borderColor: t.border }}
              >
                <div className="w-5 h-5 rounded-full border border-black/15 shadow-2xs" style={{ backgroundColor: t.bg }} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Font Family */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold text-[#787670] uppercase tracking-wider font-mono">
            Typography Font
          </label>
          <div className="grid grid-cols-1 gap-2">
            {fontOptions.map(f => (
              <button
                key={f.value}
                onClick={() => updateReaderSettings({ fontFamily: f.value })}
                className={`w-full px-4 py-2.5 rounded-2xl text-left text-sm font-semibold border transition-all flex items-center justify-between cursor-pointer ${
                  readerSettings.fontFamily === f.value
                    ? 'bg-[#5E6AD2]/10 border-[#5E6AD2] text-[#5E6AD2]'
                    : 'bg-white border-[#E8E6DF] text-[#1F2421] hover:bg-[#FAF9F5]'
                }`}
                style={{ fontFamily: f.value }}
              >
                <span>{f.label}</span>
                <span className="text-xs opacity-60 font-serif">Ag</span>
              </button>
            ))}
          </div>
        </div>

        {/* Font Size & Line Spacing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Font Size */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#787670]">Font Size ({readerSettings.fontSize}px)</label>
            <div className="flex items-center gap-2.5 bg-[#FAF9F5] p-2 rounded-2xl border border-[#E8E6DF]">
              <button
                onClick={() => updateReaderSettings({ fontSize: Math.max(14, readerSettings.fontSize - 1) })}
                className="w-9 h-9 rounded-xl bg-white border border-[#E4E1D8] text-sm font-bold text-[#1F2421] hover:bg-[#F3F1EC] active:scale-95 cursor-pointer shadow-2xs"
              >
                A-
              </button>
              <input
                type="range"
                min={14}
                max={28}
                value={readerSettings.fontSize}
                onChange={e => updateReaderSettings({ fontSize: Number(e.target.value) })}
                className="flex-1 accent-[#5E6AD2] cursor-pointer"
              />
              <button
                onClick={() => updateReaderSettings({ fontSize: Math.min(28, readerSettings.fontSize + 1) })}
                className="w-9 h-9 rounded-xl bg-white border border-[#E4E1D8] text-base font-bold text-[#1F2421] hover:bg-[#F3F1EC] active:scale-95 cursor-pointer shadow-2xs"
              >
                A+
              </button>
            </div>
          </div>

          {/* Line Height */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#787670]">Line Height ({readerSettings.lineHeight})</label>
            <div className="flex items-center gap-1.5 bg-[#FAF9F5] p-2 rounded-2xl border border-[#E8E6DF]">
              {[1.4, 1.7, 2.0].map(lh => (
                <button
                  key={lh}
                  onClick={() => updateReaderSettings({ lineHeight: lh })}
                  className={`flex-1 py-1.5 text-xs font-mono font-bold rounded-xl transition-all cursor-pointer ${
                    readerSettings.lineHeight === lh
                      ? 'bg-white text-[#5E6AD2] shadow-xs'
                      : 'text-[#787670] hover:text-[#1F2421]'
                  }`}
                >
                  {lh === 1.4 ? 'Tight' : lh === 1.7 ? 'Norm' : 'Spacious'}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Page Layout Mode (Single / Double / Continuous) */}
        <div className="space-y-2 pt-1">
          <label className="text-xs font-bold text-[#787670] uppercase tracking-wider font-mono">Page Mode</label>
          <div className="grid grid-cols-3 gap-2 bg-[#FAF9F5] p-2 rounded-2xl border border-[#E8E6DF]">
            <button
              onClick={() => updateReaderSettings({ pageView: 'single' })}
              className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                readerSettings.pageView === 'single'
                  ? 'bg-white text-[#5E6AD2] shadow-xs'
                  : 'text-[#787670] hover:text-[#1F2421]'
              }`}
            >
              <Square className="w-4 h-4" />
              <span>Single</span>
            </button>
            <button
              onClick={() => updateReaderSettings({ pageView: 'double' })}
              className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                readerSettings.pageView === 'double'
                  ? 'bg-white text-[#5E6AD2] shadow-xs'
                  : 'text-[#787670] hover:text-[#1F2421]'
              }`}
            >
              <Columns className="w-4 h-4" />
              <span>Double</span>
            </button>
            <button
              onClick={() => updateReaderSettings({ pageView: 'continuous' })}
              className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                readerSettings.pageView === 'continuous'
                  ? 'bg-white text-[#5E6AD2] shadow-xs'
                  : 'text-[#787670] hover:text-[#1F2421]'
              }`}
            >
              <Scroll className="w-4 h-4" />
              <span>Continuous</span>
            </button>
          </div>
        </div>

        {/* Margins & Page Width */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Margins */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#787670]">Margins</label>
            <div className="flex items-center gap-1.5 bg-[#FAF9F5] p-2 rounded-2xl border border-[#E8E6DF]">
              {(['compact', 'normal', 'spacious'] as MarginMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => updateReaderSettings({ margins: m })}
                  className={`flex-1 py-1.5 text-xs capitalize font-bold rounded-xl transition-all cursor-pointer ${
                    (readerSettings.margins || 'normal') === m
                      ? 'bg-white text-[#5E6AD2] shadow-xs'
                      : 'text-[#787670] hover:text-[#1F2421]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Page Width */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#787670]">Page Width</label>
            <div className="flex items-center gap-1.5 bg-[#FAF9F5] p-2 rounded-2xl border border-[#E8E6DF]">
              {(['narrow', 'medium', 'wide'] as PageWidthMode[]).map(w => (
                <button
                  key={w}
                  onClick={() => updateReaderSettings({ pageWidth: w })}
                  className={`flex-1 py-1.5 text-xs capitalize font-bold rounded-xl transition-all cursor-pointer ${
                    (readerSettings.pageWidth || 'medium') === w
                      ? 'bg-white text-[#5E6AD2] shadow-xs'
                      : 'text-[#787670] hover:text-[#1F2421]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Paragraph Style & Toggles */}
        <div className="space-y-4 pt-2 border-t border-[#F0EFEA]">
          {/* Paragraph Style */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#787670] uppercase tracking-wider font-mono">
              Paragraph Layout
            </label>
            <div className="flex items-center gap-2 bg-[#FAF9F5] p-2 rounded-2xl border border-[#E8E6DF]">
              <button
                onClick={() => updateReaderSettings({ paragraphStyle: 'indent' })}
                className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  (readerSettings.paragraphStyle || 'indent') === 'indent'
                    ? 'bg-white text-[#5E6AD2] shadow-xs ring-1 ring-[#5E6AD2]/20'
                    : 'text-[#787670] hover:text-[#1F2421]'
                }`}
              >
                <span>Classic Book Indent</span>
              </button>
              <button
                onClick={() => updateReaderSettings({ paragraphStyle: 'spaced' })}
                className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  readerSettings.paragraphStyle === 'spaced'
                    ? 'bg-white text-[#5E6AD2] shadow-xs ring-1 ring-[#5E6AD2]/20'
                    : 'text-[#787670] hover:text-[#1F2421]'
                }`}
              >
                <span>Modern Spaced</span>
              </button>
            </div>
          </div>

          {/* Feature Toggles */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between text-sm sm:text-base">
              <div>
                <span className="font-semibold text-[#1F2421] block">Ornamental Drop Cap</span>
                <span className="text-xs text-[#787670]">Large illuminated initial letter on chapter openings</span>
              </div>
              <button
                onClick={() => updateReaderSettings({ showDropCap: !readerSettings.showDropCap })}
                className={`w-12 h-6.5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                  readerSettings.showDropCap ? 'bg-[#5E6AD2]' : 'bg-[#DCD9D1]'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5.5 h-5.5 rounded-full bg-white transition-transform shadow-xs ${
                    readerSettings.showDropCap ? 'left-6' : 'left-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between text-sm sm:text-base pt-1">
              <div>
                <span className="font-semibold text-[#1F2421] block">Paper Page Turn Sound</span>
                <span className="text-xs text-[#787670]">Tactile paper rustle audio when flipping pages</span>
              </div>
              <button
                onClick={() => updateReaderSettings({ pageTurnSound: readerSettings.pageTurnSound === false ? true : false })}
                className={`w-12 h-6.5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                  readerSettings.pageTurnSound !== false ? 'bg-[#5E6AD2]' : 'bg-[#DCD9D1]'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5.5 h-5.5 rounded-full bg-white transition-transform shadow-xs ${
                    readerSettings.pageTurnSound !== false ? 'left-6' : 'left-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between text-sm sm:text-base pt-1">
              <div>
                <span className="font-semibold text-[#1F2421] block">Auto-Hide Controls</span>
                <span className="text-xs text-[#787670]">Fade out headers & footers while quietly reading</span>
              </div>
              <button
                onClick={() => updateReaderSettings({ autoHideControls: readerSettings.autoHideControls === false ? true : false })}
                className={`w-12 h-6.5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                  readerSettings.autoHideControls !== false ? 'bg-[#5E6AD2]' : 'bg-[#DCD9D1]'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5.5 h-5.5 rounded-full bg-white transition-transform shadow-xs ${
                    readerSettings.autoHideControls !== false ? 'left-6' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

      </motion.div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Volume2, FastForward, Rewind, X } from 'lucide-react';

interface Props {
  textToRead: string;
  isOpen: boolean;
  onClose: () => void;
}

export const SpeechPlayer: React.FC<Props> = ({ textToRead, isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState(1);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!isOpen) return null;

  const handlePlayPause = () => {
    if (!('speechSynthesis' in window)) {
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
    } else {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      } else {
        window.speechSynthesis.cancel();
        const cleanText = textToRead.replace(/\n+/g, ' ');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = rate;
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
      }
      setIsPlaying(true);
    }
  };

  const handleStop = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-white/98 backdrop-blur-md rounded-3xl border border-[#E8E6DF] p-4 sm:p-5 shadow-2xl flex items-center gap-5 animate-in slide-in-from-bottom-4">
      <div className="flex items-center gap-3 text-sm font-bold text-[#1F2421]">
        <div className="w-9 h-9 rounded-xl bg-[#5E6AD2]/10 text-[#5E6AD2] flex items-center justify-center">
          <Volume2 className="w-5 h-5" />
        </div>
        <span>Audio Read Aloud</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handlePlayPause}
          className="w-11 h-11 rounded-full bg-[#5E6AD2] text-white flex items-center justify-center hover:bg-[#4E5AC0] active:scale-95 transition-all cursor-pointer shadow-xs"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>

        <button
          onClick={handleStop}
          className="w-10 h-10 rounded-full bg-[#FAF9F5] border border-[#E8E6DF] text-[#787670] hover:text-[#1F2421] flex items-center justify-center transition-all cursor-pointer"
        >
          <Square className="w-4 h-4 fill-current" />
        </button>

        <button
          onClick={() => setRate(prev => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1))}
          className="px-3 py-1.5 rounded-xl bg-[#F3F1EC] text-xs font-mono font-bold text-[#5E6AD2] cursor-pointer hover:bg-[#EBE8E0]"
        >
          {rate}x
        </button>
      </div>

      <button onClick={onClose} className="text-[#8A8880] hover:text-[#1F2421] ml-2 cursor-pointer p-1">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
};

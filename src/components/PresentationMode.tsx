import React, { useEffect } from 'react';
import { TranslationResult, AvatarId } from '../types';
import { VirtualTeacher } from './VirtualTeacher';
import { Volume2, Repeat, Bell, X } from 'lucide-react';
import { playClassroomSound } from '../utils/audio';

interface PresentationModeProps {
  sentence: TranslationResult;
  avatarId: AvatarId;
  isSpeaking: boolean;
  mouthIntensity: number;
  onClose: () => void;
  onPlaySpeech: (rate?: number) => void;
  onRepeatTwice: () => void;
  speedRate: number;
  setSpeedRate: (rate: number) => void;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({
  sentence,
  avatarId,
  isSpeaking,
  mouthIntensity,
  onClose,
  onPlaySpeech,
  onRepeatTwice,
  speedRate,
  setSpeedRate,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.code === 'Space') {
        e.preventDefault();
        onPlaySpeech(speedRate);
      } else if (e.key === 's' || e.key === 'S') {
        setSpeedRate(0.75);
        onPlaySpeech(0.75);
      } else if (e.key === 'b' || e.key === 'B') {
        playClassroomSound('bell');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPlaySpeech, speedRate, setSpeedRate]);

  return (
    <div className="fixed inset-0 z-50 bg-[#092b1e] text-emerald-50 flex flex-col justify-between p-4 sm:p-8 select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-emerald-800/80 pb-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-amber-300">
            📺 Trình chiếu lớp học
          </span>
          <span className="text-xs text-emerald-300/70 hidden md:inline">
            Phím tắt: Space (Phát âm) • S (Chậm 0.75x) • B (Chuông) • Esc (Thoát)
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 px-3 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/60 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>Thoát</span>
        </button>
      </div>

      {/* Main Stage */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-auto py-6">
        {/* Virtual Teacher */}
        <div className="md:col-span-4 flex items-center justify-center">
          <VirtualTeacher
            avatarId={avatarId}
            isSpeaking={isSpeaking}
            mouthIntensity={mouthIntensity}
            size="large"
            gesture={isSpeaking ? 'pointing' : 'idle'}
          />
        </div>

        {/* Huge Target Text */}
        <div className="md:col-span-8 flex flex-col justify-center text-left pl-0 md:pl-6 space-y-3">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-amber-300 leading-tight font-['Fredoka'] drop-shadow-md">
            {sentence.english}
          </h1>

          <div className="text-base sm:text-xl font-mono text-emerald-200">
            {sentence.ipa}
          </div>

          <div className="text-lg sm:text-2xl text-slate-100 font-bold pt-2 border-t border-emerald-800/80">
            {sentence.vietnameseMeaning}
          </div>
        </div>
      </div>

      {/* Bottom Controls with Speed Slider */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-3 border-t border-emerald-800/80">
        <button
          onClick={() => onPlaySpeech(speedRate)}
          className={`px-6 py-2.5 rounded-2xl font-black text-sm sm:text-base flex items-center gap-2 transition-all cursor-pointer shadow-lg ${
            isSpeaking
              ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-300/40 animate-pulse'
              : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
          }`}
        >
          <Volume2 className="w-5 h-5" />
          <span>{isSpeaking ? 'Đang phát...' : 'Phát âm'}</span>
        </button>

        {/* Speed Slider */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-emerald-950/80 border border-emerald-700/60">
          <span className="text-base">🐢</span>
          <input
            type="range"
            min="0.5"
            max="1.3"
            step="0.05"
            value={speedRate}
            onChange={(e) => setSpeedRate(parseFloat(e.target.value))}
            className="w-24 sm:w-32 h-2 bg-emerald-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <span className="text-base">🐇</span>
          <span className="font-mono text-xs font-bold text-amber-300 w-12 text-right">
            {speedRate.toFixed(2)}x
          </span>
        </div>

        <button
          onClick={onRepeatTwice}
          className="px-4 py-2.5 rounded-2xl bg-emerald-900/90 hover:bg-emerald-800 text-emerald-100 border border-emerald-700/60 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Repeat className="w-4 h-4 text-emerald-400" />
          <span>Lặp lại</span>
        </button>

        <button
          onClick={() => playClassroomSound('bell')}
          className="p-2.5 rounded-2xl bg-emerald-900/90 hover:bg-emerald-800 text-amber-300 border border-emerald-700/60 transition-colors cursor-pointer"
          title="Rung chuông"
        >
          <Bell className="w-5 h-5 fill-amber-400" />
        </button>
      </div>
    </div>
  );
};

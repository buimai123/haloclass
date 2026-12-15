import React, { useState } from 'react';
import { TranslationResult } from '../types';
import { VoiceSelector } from './VoiceSelector';
import {
  Volume2,
  Repeat,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  Maximize2,
  Copy,
  Check,
  Mic,
} from 'lucide-react';

interface ClassroomBoardProps {
  currentSentence: TranslationResult | null;
  boardTheme: 'blackboard' | 'whiteboard';
  onToggleTheme: () => void;
  isSpeaking: boolean;
  onPlaySpeech: (rate?: number) => void;
  onRepeatTwice: () => void;
  onOpenStudentPractice: () => void;
  onOpenPresentationMode: () => void;
  isSaved: boolean;
  onToggleSave: () => void;
  onPlayWord: (word: string) => void;
  speedRate: number;
  setSpeedRate: (rate: number) => void;
  selectedVoiceURI: string;
  onSelectVoice: (voiceURI: string, voiceName: string, lang: string) => void;
}

export const ClassroomBoard: React.FC<ClassroomBoardProps> = ({
  currentSentence,
  boardTheme,
  onToggleTheme,
  isSpeaking,
  onPlaySpeech,
  onRepeatTwice,
  onOpenStudentPractice,
  onOpenPresentationMode,
  isSaved,
  onToggleSave,
  onPlayWord,
  speedRate,
  setSpeedRate,
  selectedVoiceURI,
  onSelectVoice,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!currentSentence) return;
    navigator.clipboard.writeText(currentSentence.english);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!currentSentence) {
    return (
      <div className="w-full rounded-3xl p-6 bg-gradient-to-br from-emerald-900 to-teal-950 text-emerald-100 flex flex-col items-center justify-center min-h-[240px] text-center border-4 border-amber-800/60 shadow-lg">
        <Sparkles className="w-7 h-7 text-amber-300 mb-2 animate-bounce" />
        <p className="text-base font-bold text-amber-200 font-['Fredoka']">
          Bảng lớp học đã sẵn sàng!
        </p>
        <p className="text-xs text-emerald-200/80 mt-1">
          Chạm vào thẻ câu hoặc bấm Micro để bắt đầu
        </p>
      </div>
    );
  }

  const isGreen = boardTheme === 'blackboard';

  return (
    <div
      className={`relative w-full rounded-3xl p-4 sm:p-5 border-4 transition-all shadow-lg flex flex-col justify-between ${
        isGreen
          ? 'bg-gradient-to-br from-[#0c3b28] via-[#092e20] to-[#0c3b28] border-amber-800/70 text-emerald-50 shadow-emerald-950/30'
          : 'bg-gradient-to-br from-white via-slate-50 to-amber-50/40 border-amber-300/80 text-slate-900 shadow-amber-100'
      }`}
    >
      {/* Top Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-white/15 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full font-bold text-xs shadow-xs ${
              isGreen
                ? 'bg-emerald-800/90 text-amber-300 border border-emerald-600/60'
                : 'bg-amber-100 text-amber-900 border border-amber-300'
            }`}
          >
            {currentSentence.category || 'Khẩu lệnh'}
          </span>

          <button
            onClick={onToggleTheme}
            className={`text-xs font-semibold px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
              isGreen
                ? 'text-emerald-300 hover:text-white hover:bg-emerald-800/50'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            {isGreen ? '🌿 Bảng xanh' : '📋 Bảng trắng'}
          </button>
        </div>

        {/* Voice Selector in Header Toolbar */}
        <div className="flex items-center gap-2">
          <VoiceSelector
            selectedVoiceURI={selectedVoiceURI}
            onSelectVoice={onSelectVoice}
            speedRate={speedRate}
          />

          <button
            onClick={handleCopy}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isGreen
                ? 'text-emerald-300 hover:text-white hover:bg-emerald-800/60'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Sao chép"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            onClick={onToggleSave}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isSaved
                ? 'text-amber-400'
                : isGreen
                ? 'text-emerald-300 hover:text-white hover:bg-emerald-800/60'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Lưu yêu thích"
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4 text-amber-400" /> : <Bookmark className="w-4 h-4" />}
          </button>

          <button
            onClick={onOpenPresentationMode}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
              isGreen
                ? 'bg-emerald-800 hover:bg-emerald-700 text-amber-300 border border-emerald-600/60'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Chiếu TV</span>
          </button>
        </div>
      </div>

      {/* Main English Target Phrase */}
      <div className="my-1.5">
        <h2
          className={`text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-snug font-['Fredoka'] drop-shadow-xs ${
            isGreen ? 'text-amber-300' : 'text-indigo-950'
          }`}
        >
          {currentSentence.english}
        </h2>

        {/* Phonetic IPA & Meaning */}
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs sm:text-sm">
          <span className={`font-mono font-bold ${isGreen ? 'text-emerald-200' : 'text-slate-500'}`}>
            {currentSentence.ipa}
          </span>
          <span className={`font-bold ${isGreen ? 'text-slate-100' : 'text-slate-800'}`}>
            • {currentSentence.vietnameseMeaning}
          </span>
        </div>
      </div>

      {/* Vocabulary Breakdown Chips */}
      {currentSentence.breakdown && currentSentence.breakdown.length > 0 && (
        <div className="my-2 flex flex-wrap gap-1.5">
          {currentSentence.breakdown.map((item, idx) => (
            <button
              key={idx}
              onClick={() => onPlayWord(item.word)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                isGreen
                  ? 'bg-emerald-800/80 hover:bg-emerald-700 text-amber-200 border border-emerald-600/50'
                  : 'bg-white hover:bg-amber-50 text-slate-800 border border-slate-200'
              }`}
              title={`Nghe: ${item.word}`}
            >
              <Volume2 className="w-3 h-3 text-amber-400" />
              <span>{item.word}</span>
              <span className="opacity-70 font-normal text-[11px]">({item.meaning})</span>
            </button>
          ))}
        </div>
      )}

      {/* Interactive Controls & Speed Slider */}
      <div className="mt-3 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
        {/* Left Side: Main Play & Drill Buttons */}
        <div className="flex items-center gap-2">
          {/* Main Play Button */}
          <button
            onClick={() => onPlaySpeech(speedRate)}
            className={`px-5 py-2.5 rounded-2xl font-black text-sm sm:text-base flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-md ${
              isSpeaking
                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-300/40 animate-pulse'
                : 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 shadow-amber-500/20'
            }`}
          >
            <Volume2 className={`w-5 h-5 ${isSpeaking ? 'animate-bounce' : ''}`} />
            <span>{isSpeaking ? 'Đang phát...' : 'Phát âm'}</span>
          </button>

          {/* Repeat Twice */}
          <button
            onClick={onRepeatTwice}
            className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              isGreen
                ? 'bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 border border-emerald-600/60'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
            title="Lặp lại 2 lần"
          >
            <Repeat className="w-4 h-4 text-emerald-400" />
            <span>Lặp x2</span>
          </button>

          {/* Student Practice */}
          <button
            onClick={onOpenStudentPractice}
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Mic className="w-4 h-4 text-amber-300" />
            <span>Học sinh nói</span>
          </button>
        </div>

        {/* Right Side: Speed Slider */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl border ${
            isGreen
              ? 'bg-emerald-950/80 border-emerald-700/60 text-emerald-100'
              : 'bg-white border-slate-200 text-slate-800 shadow-2xs'
          }`}
          title="Tốc độ phát âm"
        >
          <span className="text-base select-none" title="Chậm">🐢</span>

          <input
            type="range"
            min="0.5"
            max="1.3"
            step="0.05"
            value={speedRate}
            onChange={(e) => setSpeedRate(parseFloat(e.target.value))}
            className="w-20 sm:w-28 h-2 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />

          <span className="text-base select-none" title="Nhanh">🐇</span>

          <button
            type="button"
            onClick={() => setSpeedRate(1.0)}
            className={`font-mono text-xs font-extrabold px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
              speedRate === 1.0
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-black/20 text-amber-300 border-white/10 hover:bg-black/30'
            }`}
            title="Bấm để đặt lại 1.0x"
          >
            {speedRate.toFixed(2)}x
          </button>
        </div>
      </div>
    </div>
  );
};

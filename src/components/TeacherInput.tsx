import React, { useState, useEffect, useRef } from 'react';
import { GradeLevel, TeacherTone } from '../types';
import { Mic, MicOff, ArrowUp, Loader2, X } from 'lucide-react';
import { playClassroomSound } from '../utils/audio';

interface TeacherInputProps {
  onTranslate: (text: string, gradeLevel: GradeLevel, tone: TeacherTone) => Promise<void>;
  isLoading: boolean;
  gradeLevel: GradeLevel;
  setGradeLevel: (grade: GradeLevel) => void;
  tone: TeacherTone;
  setTone: (tone: TeacherTone) => void;
}

export const TeacherInput: React.FC<TeacherInputProps> = ({
  onTranslate,
  isLoading,
  gradeLevel,
  setGradeLevel,
  tone,
}) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [micSupported, setMicSupported] = useState(true);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'vi-VN';

    recognition.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setInputText(currentTranscript);
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const toggleMic = () => {
    if (!micSupported) {
      alert('Trình duyệt chưa hỗ trợ nhận diện giọng nói trực tiếp.');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setInputText('');
      playClassroomSound('click');
      try {
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (err) {
        console.warn('Mic start failed:', err);
      }
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onTranslate(inputText.trim(), gradeLevel, tone);
  };

  return (
    <div className="w-full bg-white rounded-2xl p-2.5 sm:p-3 border border-slate-200/90 shadow-xs flex flex-col gap-2">
      {/* Top Level Selector */}
      <div className="flex items-center justify-between px-1">
        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200/60 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setGradeLevel('primary')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
              gradeLevel === 'primary'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Tiểu học
          </button>
          <button
            type="button"
            onClick={() => setGradeLevel('secondary')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
              gradeLevel === 'secondary'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            THCS - THPT
          </button>
        </div>

        {isRecording && (
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-600"></span>
            <span>Đang nghe...</span>
          </div>
        )}
      </div>

      {/* Main Modern Input Dock */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        {/* Sleek Mic Button */}
        <button
          type="button"
          onClick={toggleMic}
          className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
            isRecording
              ? 'bg-rose-500 text-white ring-3 ring-rose-200 animate-pulse'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
          title="Nói tiếng Việt"
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Input Field */}
        <div className="relative flex-1">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isRecording
                ? 'Đang nghe lời bạn nói...'
                : 'Nhập hoặc nói câu tiếng Việt...'
            }
            className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none pr-8 bg-slate-50/50"
          />

          {inputText && (
            <button
              type="button"
              onClick={() => setInputText('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sleek Send Button */}
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
            !inputText.trim() || isLoading
              ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
          }`}
          title="Dịch và phát âm"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ArrowUp className="w-5 h-5" />
          )}
        </button>
      </form>
    </div>
  );
};

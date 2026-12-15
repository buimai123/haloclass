import React, { useState, useEffect, useRef } from 'react';
import { TranslationResult, StudentEvaluation, GradeLevel } from '../types';
import { X, Mic, MicOff, Volume2, Star, Loader2, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playClassroomSound } from '../utils/audio';

interface StudentPracticeModalProps {
  sentence: TranslationResult;
  isOpen: boolean;
  onClose: () => void;
  onPlaySample: () => void;
  gradeLevel: GradeLevel;
}

export const StudentPracticeModal: React.FC<StudentPracticeModalProps> = ({
  sentence,
  isOpen,
  onClose,
  onPlaySample,
  gradeLevel,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<StudentEvaluation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!isOpen) {
      setSpokenText('');
      setEvaluation(null);
      setIsRecording(false);
      setErrorMsg(null);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMsg('Trình duyệt chưa hỗ trợ nhận diện giọng nói.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let text = '';
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setSpokenText(text);
    };

    recognition.onerror = (event: any) => {
      console.warn('Student mic error:', event.error);
      setIsRecording(false);
      if (event.error === 'not-allowed') {
        setErrorMsg('Microphone bị chặn. Hãy cho phép quyền truy cập.');
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
  }, [isOpen]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setEvaluation(null);
      setErrorMsg(null);
      setSpokenText('');
      playClassroomSound('click');
      try {
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (err) {
        console.warn('Student recognition start failed:', err);
      }
    }
  };

  const handleEvaluate = async () => {
    if (!spokenText.trim() || isEvaluating) return;

    setIsEvaluating(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/evaluate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetText: sentence.english,
          spokenText: spokenText.trim(),
          studentGrade: gradeLevel,
        }),
      });

      const data = await response.json();
      if (data && data.stars) {
        setEvaluation({
          ...data,
          spokenText: spokenText.trim(),
        });

        playClassroomSound('star');
        if (data.stars >= 4) {
          confetti({
            particleCount: 60,
            spread: 60,
            origin: { y: 0.6 },
          });
        }
      } else {
        throw new Error('Lỗi đánh giá');
      }
    } catch (err: any) {
      const targetWords = sentence.english.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/);
      const studentWords = spokenText.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/);
      let matchCount = 0;
      targetWords.forEach((w) => {
        if (studentWords.includes(w)) matchCount++;
      });
      const ratio = targetWords.length > 0 ? matchCount / targetWords.length : 1;
      const stars = ratio >= 0.8 ? 5 : ratio >= 0.6 ? 4 : ratio >= 0.4 ? 3 : 2;

      setEvaluation({
        stars,
        cheerEnglish: stars >= 4 ? 'Great job!' : 'Keep practicing!',
        feedbackVietnamese: `Độ chính xác: ${Math.round(ratio * 100)}%`,
        matchingAccuracy: Math.round(ratio * 100),
        spokenText: spokenText.trim(),
      });
      playClassroomSound('star');
    } finally {
      setIsEvaluating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl p-5 shadow-2xl border border-slate-100 flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <h3 className="text-sm font-bold text-slate-900">
            Học sinh luyện phát âm
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Target Phrase Box */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
          <div className="text-base sm:text-lg font-bold text-slate-900 font-['Fredoka']">
            {sentence.english}
          </div>
          <div className="text-xs font-mono text-slate-500 mt-0.5">
            {sentence.ipa}
          </div>

          <button
            type="button"
            onClick={onPlaySample}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Nghe mẫu</span>
          </button>
        </div>

        {/* Student Mic Recording Area */}
        <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50/50 border border-slate-200/60 gap-2.5">
          <button
            type="button"
            onClick={toggleRecording}
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer ${
              isRecording
                ? 'bg-rose-500 text-white ring-4 ring-rose-200 animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          <span className="text-xs font-semibold text-slate-600">
            {isRecording ? 'Đang lắng nghe học sinh...' : 'Bấm để học sinh đọc'}
          </span>

          {spokenText && (
            <div className="w-full p-2 rounded-lg bg-white border border-slate-200 text-center text-xs font-semibold text-slate-800">
              "{spokenText}"
            </div>
          )}
        </div>

        {/* Evaluation Result */}
        {evaluation && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-5 h-5 ${
                    s <= evaluation.stars
                      ? 'fill-amber-400 text-amber-500'
                      : 'text-slate-200 fill-slate-100'
                  }`}
                />
              ))}
            </div>

            <div className="text-sm font-bold text-slate-900">
              {evaluation.cheerEnglish}
            </div>

            <p className="text-xs text-slate-600 font-medium">
              {evaluation.feedbackVietnamese}
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="text-xs text-rose-600 bg-rose-50 p-2 rounded-lg text-center">
            {errorMsg}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          {spokenText && !evaluation && (
            <button
              onClick={handleEvaluate}
              disabled={isEvaluating}
              className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang chấm điểm...</span>
                </>
              ) : (
                <span>Đánh giá</span>
              )}
            </button>
          )}

          {evaluation && (
            <button
              onClick={() => {
                setEvaluation(null);
                setSpokenText('');
              }}
              className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Thử lại</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium text-xs cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

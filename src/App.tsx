/**
 * ClassroomSpeak AI - Trợ Lý Tiếng Anh Giao Tiếp Lớp Học
 * @license Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  AvatarId,
  GradeLevel,
  TeacherTone,
  TranslationResult,
  ClassroomPresetPhrase,
} from './types';
import { VirtualTeacher } from './components/VirtualTeacher';
import { ClassroomBoard } from './components/ClassroomBoard';
import { TeacherInput } from './components/TeacherInput';
import { QuickDeck } from './components/QuickDeck';
import { PhraseLibrary } from './components/PhraseLibrary';
import { StudentPracticeModal } from './components/StudentPracticeModal';
import { PresentationMode } from './components/PresentationMode';
import { playClassroomSpeech, stopAllAudio, playClassroomSound } from './utils/audio';
import confetti from 'canvas-confetti';
import {
  GraduationCap,
  Tv,
  Heart,
  Bell,
  Zap,
  BookOpen,
} from 'lucide-react';

const INITIAL_SENTENCE: TranslationResult = {
  english: 'Good morning class! Hope you have a wonderful day!',
  ipa: '/ɡʊd ˈmɔːrnɪŋ klæs! hoʊp juː hæv ə ˈwʌndərfəl deɪ/',
  vietnameseMeaning: 'Chào cả lớp, chúc các em một ngày học tập thật tuyệt vời!',
  pronunciationTip: 'Lên giọng ở cuối câu.',
  breakdown: [
    { word: 'Good morning', ipa: '/ɡʊd ˈmɔːrnɪŋ/', meaning: 'chào buổi sáng' },
    { word: 'class', ipa: '/klæs/', meaning: 'cả lớp' },
  ],
  alternatives: ['Hello everyone!'],
  studentResponse: 'Good morning teacher!',
  category: 'Chào hỏi',
};

export default function App() {
  const [avatarId, setAvatarId] = useState<AvatarId>('emma');
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('primary');
  const [tone, setTone] = useState<TeacherTone>('friendly');
  const [currentSentence, setCurrentSentence] = useState<TranslationResult>(INITIAL_SENTENCE);
  const [boardTheme, setBoardTheme] = useState<'blackboard' | 'whiteboard'>('blackboard');

  // Speaking speed rate (0.5x to 1.3x)
  const [speedRate, setSpeedRate] = useState<number>(1.0);

  // Speaking state & mouth sync
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mouthIntensity, setMouthIntensity] = useState(0);
  const [teacherGesture, setTeacherGesture] = useState<
    'idle' | 'pointing' | 'cheering' | 'listening' | 'shushing' | 'waving'
  >('idle');

  // Active View Tab: 'quick' vs 'library'
  const [activeTab, setActiveTab] = useState<'quick' | 'library'>('quick');

  const [geminiVoice, setGeminiVoice] = useState<'Kore' | 'Puck' | 'Zephyr'>('Kore');
  const [activePhraseId, setActivePhraseId] = useState<string>('disc-1');

  // Saved Favorites (persisted)
  const [savedPhraseIds, setSavedPhraseIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('classroomspeak_saved_ids');
      return stored ? JSON.parse(stored) : ['disc-1', 'inst-1', 'prs-1'];
    } catch {
      return ['disc-1', 'inst-1', 'prs-1'];
    }
  });

  const [isStudentPracticeOpen, setIsStudentPracticeOpen] = useState(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('classroomspeak_saved_ids', JSON.stringify(savedPhraseIds));
    } catch (e) {
      console.warn(e);
    }
  }, [savedPhraseIds]);

  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  // Selected English Voice (Microsoft David, Zira, Google US/UK, etc.)
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>(() => {
    try {
      return localStorage.getItem('classroomspeak_voice_uri') || '';
    } catch {
      return '';
    }
  });

  const [selectedVoiceName, setSelectedVoiceName] = useState<string>(() => {
    try {
      return localStorage.getItem('classroomspeak_voice_name') || 'Microsoft David';
    } catch {
      return 'Microsoft David';
    }
  });

  const handleSelectVoice = (uri: string, name: string, _lang: string) => {
    setSelectedVoiceURI(uri);
    setSelectedVoiceName(name);
    try {
      localStorage.setItem('classroomspeak_voice_uri', uri);
      localStorage.setItem('classroomspeak_voice_name', name);
    } catch (e) {
      console.warn(e);
    }
  };

  const playSentenceAudio = useCallback(
    async (textToSpeak?: string, customRate?: number) => {
      const targetText = textToSpeak || currentSentence?.english;
      if (!targetText) return;

      const effectiveRate = customRate !== undefined ? customRate : speedRate;
      const voice = selectedVoiceName || (avatarId === 'david' ? 'Microsoft David' : avatarId === 'leo' ? 'Microsoft Mark' : 'Microsoft Zira');

      setIsSpeaking(true);
      setTeacherGesture('pointing');

      await playClassroomSpeech({
        text: targetText,
        voiceURI: selectedVoiceURI,
        voiceName: voice,
        rate: effectiveRate,
        preferSystemVoice: true,
        onStart: () => {
          setIsSpeaking(true);
          setTeacherGesture('pointing');
        },
        onSpeakingTick: (intensity) => {
          setMouthIntensity(intensity);
        },
        onEnd: () => {
          setIsSpeaking(false);
          setMouthIntensity(0);
          setTeacherGesture('idle');
        },
        onError: () => {
          setIsSpeaking(false);
          setMouthIntensity(0);
          setTeacherGesture('idle');
        },
      });
    },
    [avatarId, currentSentence, speedRate, selectedVoiceURI, selectedVoiceName]
  );

  const handleRepeatTwice = async () => {
    if (!currentSentence?.english || isSpeaking) return;
    await playSentenceAudio(currentSentence.english, speedRate);
    setTimeout(async () => {
      await playSentenceAudio(currentSentence.english, Math.max(0.6, speedRate * 0.85));
    }, 600);
  };

  const handlePlayWord = (word: string) => {
    playSentenceAudio(word, Math.max(0.6, speedRate * 0.85));
  };

  const handleTranslate = async (
    text: string,
    targetGrade: GradeLevel,
    targetTone: TeacherTone
  ) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/translate-classroom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          gradeLevel: targetGrade,
          tone: targetTone,
        }),
      });

      const data = await response.json();
      if (data && data.english) {
        const newResult: TranslationResult = {
          ...data,
          timestamp: Date.now(),
        };
        setCurrentSentence(newResult);
        setActivePhraseId('');

        setTimeout(() => {
          playSentenceAudio(newResult.english, speedRate);
        }, 150);
      }
    } catch (err) {
      console.error('Translation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPresetPhrase = (phrase: ClassroomPresetPhrase, autoSpeak: boolean = true) => {
    setActivePhraseId(phrase.id);

    const converted: TranslationResult = {
      english: phrase.english,
      ipa: phrase.ipa,
      vietnameseMeaning: phrase.vietnamese,
      pronunciationTip: phrase.tip || '',
      breakdown: [],
      alternatives: [],
      studentResponse: 'Yes, teacher!',
      category: phrase.category,
      timestamp: Date.now(),
    };

    setCurrentSentence(converted);

    if (autoSpeak) {
      setTimeout(() => {
        playSentenceAudio(phrase.english, speedRate);
      }, 50);
    }
  };

  const handleToggleSaveId = (id: string) => {
    setSavedPhraseIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCheerClass = () => {
    playClassroomSound('cheer');
    setTeacherGesture('cheering');
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
    });
    setTimeout(() => setTeacherGesture('idle'), 2000);
  };

  const isCurrentSaved =
    Boolean(activePhraseId && savedPhraseIds.includes(activePhraseId)) ||
    savedPhraseIds.includes(currentSentence?.english || '');

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/60 via-sky-50/40 to-indigo-50/50 text-slate-800 font-sans flex flex-col selection:bg-amber-400 selection:text-slate-900 pb-6">
      {/* Modern, Friendly Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-amber-200/60 px-3 sm:px-6 py-2.5 shadow-2xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          {/* Logo & App Name */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-sm shadow-indigo-300">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-black text-slate-900 tracking-tight font-['Fredoka']">
                HaloClass AI
              </span>
            </div>
          </div>

          {/* Cheerful Avatar Selector */}
          <div className="flex items-center p-1 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs font-bold">
            <button
              onClick={() => {
                setAvatarId('emma');
                setGeminiVoice('Kore');
              }}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                avatarId === 'emma'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>👩‍🏫</span>
              <span>Cô Emma</span>
            </button>
            <button
              onClick={() => {
                setAvatarId('david');
                setGeminiVoice('Puck');
              }}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                avatarId === 'david'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>👨‍🏫</span>
              <span>Thầy David</span>
            </button>
            <button
              onClick={() => {
                setAvatarId('leo');
                setGeminiVoice('Zephyr');
              }}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                avatarId === 'leo'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🐻</span>
              <span>Gấu Leo</span>
            </button>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => playClassroomSound('bell')}
              className="p-2 rounded-xl bg-amber-100/70 hover:bg-amber-200 text-amber-800 border border-amber-300/80 transition-colors cursor-pointer"
              title="Rung chuông lớp học"
            >
              <Bell className="w-4 h-4 fill-amber-500 text-amber-600" />
            </button>

            <button
              onClick={handleCheerClass}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors flex items-center gap-1 cursor-pointer"
              title="Khen ngợi học sinh"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span className="hidden sm:inline">Khen</span>
            </button>

            <button
              onClick={() => setIsPresentationOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Tv className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chiếu TV</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-6xl mx-auto w-full px-3 sm:px-6 pt-3 flex-1 flex flex-col gap-3.5">
        {/* Stage: Virtual Teacher + Smart Blackboard */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          {/* Virtual Teacher Column (Bright, Friendly card) */}
          <div className="md:col-span-4 bg-gradient-to-b from-white via-amber-50/30 to-white rounded-3xl p-3 border border-amber-200/70 shadow-sm flex flex-col items-center justify-center relative">
            <VirtualTeacher
              avatarId={avatarId}
              isSpeaking={isSpeaking}
              mouthIntensity={mouthIntensity}
              gesture={teacherGesture}
              size="compact"
              onTeacherClick={() => {
                playSentenceAudio(undefined, speedRate);
              }}
            />
          </div>

          {/* Smart Board Column */}
          <div className="md:col-span-8">
            <ClassroomBoard
              currentSentence={currentSentence}
              boardTheme={boardTheme}
              onToggleTheme={() =>
                setBoardTheme((prev) => (prev === 'blackboard' ? 'whiteboard' : 'blackboard'))
              }
              isSpeaking={isSpeaking}
              onPlaySpeech={(rate) => playSentenceAudio(undefined, rate || speedRate)}
              onRepeatTwice={handleRepeatTwice}
              onOpenStudentPractice={() => setIsStudentPracticeOpen(true)}
              onOpenPresentationMode={() => setIsPresentationOpen(true)}
              isSaved={isCurrentSaved}
              onToggleSave={() => {
                if (currentSentence?.english) {
                  handleToggleSaveId(activePhraseId || currentSentence.english);
                }
              }}
              onPlayWord={handlePlayWord}
              speedRate={speedRate}
              setSpeedRate={setSpeedRate}
              selectedVoiceURI={selectedVoiceURI}
              onSelectVoice={handleSelectVoice}
            />
          </div>
        </div>

        {/* Input Bar */}
        <TeacherInput
          onTranslate={handleTranslate}
          isLoading={isLoading}
          gradeLevel={gradeLevel}
          setGradeLevel={setGradeLevel}
          tone={tone}
          setTone={setTone}
        />

        {/* Segmented Mode Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white border border-slate-200/80 shadow-2xs self-start text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('quick')}
            className={`px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'quick'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Khẩu lệnh nhanh</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'library'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Thư viện câu</span>
          </button>
        </div>

        {/* Tab 1: Cheerful Quick Soundboard Deck */}
        {activeTab === 'quick' && (
          <QuickDeck
            onSelectPhrase={handleSelectPresetPhrase}
            activePhraseId={activePhraseId}
            isSpeaking={isSpeaking}
          />
        )}

        {/* Tab 2: Full Categorized Phrase Library */}
        {activeTab === 'library' && (
          <PhraseLibrary
            onSelectPhrase={handleSelectPresetPhrase}
            savedPhraseIds={savedPhraseIds}
            onToggleSaveId={handleToggleSaveId}
            isSpeaking={isSpeaking}
            activePhraseId={activePhraseId}
          />
        )}
      </main>

      {/* Student Practice Modal */}
      {currentSentence && (
        <StudentPracticeModal
          sentence={currentSentence}
          isOpen={isStudentPracticeOpen}
          onClose={() => setIsStudentPracticeOpen(false)}
          onPlaySample={() => playSentenceAudio(undefined, speedRate)}
          gradeLevel={gradeLevel}
        />
      )}

      {/* Fullscreen TV / Projector Mode with Speed Slider */}
      {isPresentationOpen && currentSentence && (
        <PresentationMode
          sentence={currentSentence}
          avatarId={avatarId}
          isSpeaking={isSpeaking}
          mouthIntensity={mouthIntensity}
          onClose={() => setIsPresentationOpen(false)}
          onPlaySpeech={(rate) => playSentenceAudio(undefined, rate || speedRate)}
          onRepeatTwice={handleRepeatTwice}
          speedRate={speedRate}
          setSpeedRate={setSpeedRate}
        />
      )}
    </div>
  );
}

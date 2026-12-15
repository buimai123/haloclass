import React, { useState } from 'react';
import { ClassroomPresetPhrase } from '../types';
import { Volume2 } from 'lucide-react';

interface QuickDeckProps {
  onSelectPhrase: (phrase: ClassroomPresetPhrase, autoSpeak?: boolean) => void;
  activePhraseId?: string;
  isSpeaking: boolean;
}

interface QuickTile {
  id: string;
  category: 'all' | 'discipline' | 'instruction' | 'interaction' | 'praise' | 'wrapup';
  icon: string;
  title: string;
  english: string;
  ipa: string;
  bgClass: string;
  borderClass: string;
  accentClass: string;
}

const QUICK_TILES: QuickTile[] = [
  // Trật tự & Chú ý (Sunshine Gold & Amber)
  {
    id: 'disc-1',
    category: 'discipline',
    icon: '🤫',
    title: 'Giữ trật tự',
    english: 'Quiet, please!',
    ipa: '/ˈkwaɪət, pliːz/',
    bgClass: 'bg-amber-50 hover:bg-amber-100/70',
    borderClass: 'border-amber-300',
    accentClass: 'text-amber-900',
  },
  {
    id: 'disc-2',
    category: 'discipline',
    icon: '👀',
    title: 'Nhìn lên bảng',
    english: 'Look at the board',
    ipa: '/lʊk æt ðə bɔːrd/',
    bgClass: 'bg-amber-50 hover:bg-amber-100/70',
    borderClass: 'border-amber-300',
    accentClass: 'text-amber-900',
  },
  {
    id: 'disc-3',
    category: 'discipline',
    icon: '👂',
    title: 'Lắng nghe cô',
    english: 'Listen to me, please',
    ipa: '/ˈlɪsən tuː miː/',
    bgClass: 'bg-amber-50 hover:bg-amber-100/70',
    borderClass: 'border-amber-300',
    accentClass: 'text-amber-900',
  },
  {
    id: 'disc-4',
    category: 'discipline',
    icon: '🛑',
    title: 'Dừng nói chuyện',
    english: 'Stop talking, please',
    ipa: '/stɒp ˈtɔːkɪŋ/',
    bgClass: 'bg-amber-50 hover:bg-amber-100/70',
    borderClass: 'border-amber-300',
    accentClass: 'text-amber-900',
  },

  // Chỉ dẫn học tập (Fresh Spring Emerald & Mint)
  {
    id: 'inst-1',
    category: 'instruction',
    icon: '📖',
    title: 'Mở sách ra',
    english: 'Open your books',
    ipa: '/ˈoʊpən jɔːr bʊks/',
    bgClass: 'bg-emerald-50 hover:bg-emerald-100/70',
    borderClass: 'border-emerald-300',
    accentClass: 'text-emerald-950',
  },
  {
    id: 'inst-3',
    category: 'instruction',
    icon: '🗣️',
    title: 'Đọc to lên',
    english: 'Read out loud',
    ipa: '/riːd aʊt laʊd/',
    bgClass: 'bg-emerald-50 hover:bg-emerald-100/70',
    borderClass: 'border-emerald-300',
    accentClass: 'text-emerald-950',
  },
  {
    id: 'inst-2',
    category: 'instruction',
    icon: '✍️',
    title: 'Ghi vào vở',
    english: 'Write in notebook',
    ipa: '/raɪt ɪn ˈnoʊtˌbʊk/',
    bgClass: 'bg-emerald-50 hover:bg-emerald-100/70',
    borderClass: 'border-emerald-300',
    accentClass: 'text-emerald-950',
  },
  {
    id: 'grp-1',
    category: 'instruction',
    icon: '👥',
    title: 'Làm theo cặp',
    english: 'Work in pairs',
    ipa: '/wɜːrk ɪn pɛərz/',
    bgClass: 'bg-emerald-50 hover:bg-emerald-100/70',
    borderClass: 'border-emerald-300',
    accentClass: 'text-emerald-950',
  },

  // Tương tác & Hỏi đáp (Joyful Sky Blue & Cyan)
  {
    id: 'qa-1',
    category: 'interaction',
    icon: '🙋',
    title: 'Giơ tay phát biểu',
    english: 'Raise your hand',
    ipa: '/reɪz jɔːr hænd/',
    bgClass: 'bg-sky-50 hover:bg-sky-100/70',
    borderClass: 'border-sky-300',
    accentClass: 'text-sky-950',
  },
  {
    id: 'qa-3',
    category: 'interaction',
    icon: '🔁',
    title: 'Nhắc lại theo cô',
    english: 'Repeat after me',
    ipa: '/rɪˈpiːt ˈæftər miː/',
    bgClass: 'bg-sky-50 hover:bg-sky-100/70',
    borderClass: 'border-sky-300',
    accentClass: 'text-sky-950',
  },
  {
    id: 'qa-4',
    category: 'interaction',
    icon: '❓',
    title: 'Hiểu bài chưa?',
    english: 'Do you understand?',
    ipa: '/duː juː ˌʌndərˈstænd/',
    bgClass: 'bg-sky-50 hover:bg-sky-100/70',
    borderClass: 'border-sky-300',
    accentClass: 'text-sky-950',
  },
  {
    id: 'qa-2',
    category: 'interaction',
    icon: '👋',
    title: 'Ai xung phong?',
    english: 'Who wants to volunteer?',
    ipa: '/huː wɒnts tuː ˌvɒlənˈtɪər/',
    bgClass: 'bg-sky-50 hover:bg-sky-100/70',
    borderClass: 'border-sky-300',
    accentClass: 'text-sky-950',
  },

  // Khen ngợi (Playful Rose & Pink)
  {
    id: 'prs-1',
    category: 'praise',
    icon: '🌟',
    title: 'Rất tốt, xuất sắc!',
    english: 'Great job! Excellent!',
    ipa: '/ɡreɪt dʒɒb! ˈɛksələnt/',
    bgClass: 'bg-rose-50 hover:bg-rose-100/70',
    borderClass: 'border-rose-300',
    accentClass: 'text-rose-950',
  },
  {
    id: 'prs-2',
    category: 'praise',
    icon: '🎯',
    title: 'Chính xác!',
    english: "That's correct!",
    ipa: '/ðæts kəˈrɛkt/',
    bgClass: 'bg-rose-50 hover:bg-rose-100/70',
    borderClass: 'border-rose-300',
    accentClass: 'text-rose-950',
  },
  {
    id: 'prs-4',
    category: 'praise',
    icon: '👏',
    title: 'Vỗ tay khen bạn',
    english: 'A round of applause!',
    ipa: '/ə raʊnd ɒv əˈplɔːz/',
    bgClass: 'bg-rose-50 hover:bg-rose-100/70',
    borderClass: 'border-rose-300',
    accentClass: 'text-rose-950',
  },

  // Kết thúc (Soft Lavender)
  {
    id: 'cls-1',
    category: 'wrapup',
    icon: '⏰',
    title: 'Hết giờ, gấp sách',
    english: 'Time is up! Close books',
    ipa: '/taɪm ɪz ʌp! kloʊz bʊks/',
    bgClass: 'bg-purple-50 hover:bg-purple-100/70',
    borderClass: 'border-purple-300',
    accentClass: 'text-purple-950',
  },
];

const CATEGORY_TABS = [
  { key: 'all', label: 'Tất cả', icon: '✨' },
  { key: 'discipline', label: 'Trật tự', icon: '🤫' },
  { key: 'instruction', label: 'Chỉ dẫn', icon: '📖' },
  { key: 'interaction', label: 'Tương tác', icon: '🙋' },
  { key: 'praise', label: 'Khen ngợi', icon: '🌟' },
  { key: 'wrapup', label: 'Kết thúc', icon: '⏰' },
] as const;

export const QuickDeck: React.FC<QuickDeckProps> = ({
  onSelectPhrase,
  activePhraseId,
  isSpeaking,
}) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filteredTiles =
    activeFilter === 'all'
      ? QUICK_TILES
      : QUICK_TILES.filter((t) => t.category === activeFilter);

  return (
    <div className="w-full space-y-3">
      {/* Cheerful Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORY_TABS.map((tab) => {
          const isSelected = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 cursor-pointer shadow-2xs ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-sm scale-105'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grid of Cheerful & Tactile Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {filteredTiles.map((tile) => {
          const isActive = activePhraseId === tile.id;

          return (
            <button
              key={tile.id}
              type="button"
              onClick={() =>
                onSelectPhrase(
                  {
                    id: tile.id,
                    category: 'instruction',
                    vietnamese: tile.title,
                    english: tile.english,
                    ipa: tile.ipa,
                  },
                  true
                )
              }
              className={`group relative text-left p-3.5 rounded-2xl border-2 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-between gap-2.5 shadow-xs hover:shadow-sm ${
                isActive
                  ? 'bg-amber-100/90 border-amber-500 ring-2 ring-amber-300 shadow-md scale-[1.02]'
                  : `${tile.bgClass} ${tile.borderClass}`
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl shrink-0">{tile.icon}</span>
                <div className="min-w-0">
                  <div className={`text-xs sm:text-sm font-extrabold ${tile.accentClass} truncate`}>
                    {tile.title}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold text-slate-600 font-['Fredoka'] truncate">
                    {tile.english}
                  </div>
                </div>
              </div>

              {/* Minimal audio play badge */}
              <div
                className={`w-7 h-7 shrink-0 rounded-xl flex items-center justify-center transition-all ${
                  isActive && isSpeaking
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                    : 'bg-white/80 text-slate-500 group-hover:bg-indigo-600 group-hover:text-white'
                }`}
              >
                <Volume2
                  className={`w-3.5 h-3.5 ${
                    isActive && isSpeaking ? 'animate-bounce' : ''
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

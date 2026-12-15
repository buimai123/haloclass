import React, { useState, useMemo } from 'react';
import { ClassroomPresetPhrase, CategoryKey } from '../types';
import { CATEGORIES, PRESET_PHRASES } from '../data/presetPhrases';
import { Search, Volume2, Bookmark, BookmarkCheck } from 'lucide-react';

interface PhraseLibraryProps {
  onSelectPhrase: (phrase: ClassroomPresetPhrase, autoSpeak?: boolean) => void;
  savedPhraseIds: string[];
  onToggleSaveId: (id: string) => void;
  isSpeaking: boolean;
  activePhraseId?: string;
}

export const PhraseLibrary: React.FC<PhraseLibraryProps> = ({
  onSelectPhrase,
  savedPhraseIds,
  onToggleSaveId,
  isSpeaking,
  activePhraseId,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);

  const filteredPhrases = useMemo(() => {
    return PRESET_PHRASES.filter((item) => {
      if (onlySaved && !savedPhraseIds.includes(item.id)) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          item.vietnamese.toLowerCase().includes(q) ||
          item.english.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery, onlySaved, savedPhraseIds]);

  return (
    <div className="w-full bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-xs flex flex-col gap-3">
      {/* Search & Filter Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm..."
            className="w-full text-xs sm:text-sm pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-600 outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setOnlySaved(!onlySaved)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            onlySaved
              ? 'bg-amber-400 text-slate-900 font-bold'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {onlySaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
          <span>Đã lưu ({savedPhraseIds.length})</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isSelected = !onlySaved && selectedCategory === cat.key;
          return (
            <button
              key={cat.key}
              onClick={() => {
                setOnlySaved(false);
                setSelectedCategory(cat.key as CategoryKey);
              }}
              className={`whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Phrase List Grid */}
      {filteredPhrases.length === 0 ? (
        <div className="text-center py-8 text-slate-400 text-xs">
          Không có kết quả
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[360px] overflow-y-auto pr-1">
          {filteredPhrases.map((phrase) => {
            const isSaved = savedPhraseIds.includes(phrase.id);
            const isActive = activePhraseId === phrase.id;

            return (
              <div
                key={phrase.id}
                onClick={() => onSelectPhrase(phrase, true)}
                className={`group p-3 rounded-xl border transition-all text-left flex items-center justify-between gap-2 cursor-pointer ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-50/70'
                    : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-500 truncate">
                    {phrase.vietnamese}
                  </div>
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {phrase.english}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSaveId(phrase.id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-amber-500 rounded-lg hover:bg-slate-100"
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <div
                    className={`p-1.5 rounded-lg transition-colors ${
                      isActive && isSpeaking
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-400 group-hover:text-slate-700'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

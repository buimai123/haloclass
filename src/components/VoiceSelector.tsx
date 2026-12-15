import React, { useState, useEffect } from 'react';
import { Volume2, Play, Check, ChevronDown } from 'lucide-react';
import { getAvailableEnglishVoices, registerVoicesChangedListener, playClassroomSpeech } from '../utils/audio';

interface VoiceSelectorProps {
  selectedVoiceURI: string;
  onSelectVoice: (voiceURI: string, voiceName: string, lang: string) => void;
  speedRate: number;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({
  selectedVoiceURI,
  onSelectVoice,
  speedRate,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [testingURI, setTestingURI] = useState<string | null>(null);

  useEffect(() => {
    registerVoicesChangedListener((available) => {
      setVoices(available);

      // Default to Microsoft David or Google US English or first en-US if none selected
      if (!selectedVoiceURI && available.length > 0) {
        const preferred =
          available.find((v) => v.name.includes('Microsoft David')) ||
          available.find((v) => v.name.includes('Google US English')) ||
          available.find((v) => v.name.includes('Microsoft Zira')) ||
          available.find((v) => v.lang.startsWith('en-US')) ||
          available[0];

        if (preferred) {
          onSelectVoice(preferred.voiceURI, preferred.name, preferred.lang);
        }
      }
    });
  }, [selectedVoiceURI, onSelectVoice]);

  // Current voice label
  const currentVoice = voices.find((v) => v.voiceURI === selectedVoiceURI);
  const displayLabel = currentVoice
    ? currentVoice.name.replace(' - English (United States)', ' (en-US)').replace(' - English (United Kingdom)', ' (en-GB)')
    : selectedVoiceURI || 'Microsoft David (en-US)';

  const handleTestVoice = (voice: SpeechSynthesisVoice, e: React.MouseEvent) => {
    e.stopPropagation();
    setTestingURI(voice.voiceURI);
    playClassroomSpeech({
      text: 'Good morning everyone! Welcome to our English lesson.',
      voiceURI: voice.voiceURI,
      voiceName: voice.name,
      lang: voice.lang,
      rate: speedRate,
      onEnd: () => setTestingURI(null),
      onError: () => setTestingURI(null),
    });
  };

  return (
    <div className="relative inline-block text-left">
      {/* Dropdown Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5 hover:border-indigo-500 shadow-2xs transition-all cursor-pointer max-w-[220px] sm:max-w-[280px]"
        title="Chọn giọng đọc chuẩn tiếng Anh"
      >
        <span className="text-sm">🎙️</span>
        <span className="truncate">{displayLabel}</span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-auto" />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 sm:left-0 sm:right-auto mt-1.5 w-72 sm:w-80 rounded-2xl bg-white border border-slate-200 shadow-xl z-50 p-2 flex flex-col gap-1 max-h-72 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
            <div className="text-[11px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider border-b border-slate-100 flex items-center justify-between">
              <span>Giọng đọc Tiếng Anh ({voices.length})</span>
              <span className="text-indigo-600 lowercase font-normal">bấm ▶ để thử</span>
            </div>

            {voices.length === 0 ? (
              <div className="text-xs text-slate-400 p-3 text-center">
                Đang nạp giọng đọc tiếng Anh của hệ thống...
              </div>
            ) : (
              voices.map((v) => {
                const isSelected = selectedVoiceURI === v.voiceURI;
                const isTesting = testingURI === v.voiceURI;

                return (
                  <div
                    key={v.voiceURI}
                    onClick={() => {
                      onSelectVoice(v.voiceURI, v.name, v.lang);
                      setIsOpen(false);
                    }}
                    className={`group flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-50 text-indigo-950 font-bold border border-indigo-200'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1 pr-2">
                      <span className="text-sm shrink-0">
                        {v.lang.toLowerCase().includes('gb') ? '🇬🇧' : '🇺🇸'}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold">
                          {v.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {v.lang}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleTestVoice(v, e)}
                        className={`p-1 rounded-lg transition-colors ${
                          isTesting
                            ? 'bg-amber-500 text-white animate-bounce'
                            : 'text-slate-400 hover:text-indigo-600 hover:bg-white'
                        }`}
                        title="Nghe thử giọng này"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>

                      {isSelected && (
                        <Check className="w-4 h-4 text-indigo-600" />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { AvatarId } from '../types';
import { Volume2, Sparkles, Heart } from 'lucide-react';

interface VirtualTeacherProps {
  avatarId: AvatarId;
  isSpeaking: boolean;
  mouthIntensity: number; // 0 to 1
  gesture?: 'idle' | 'pointing' | 'cheering' | 'listening' | 'shushing' | 'waving';
  onTeacherClick?: () => void;
  size?: 'normal' | 'large' | 'compact';
}

export const VirtualTeacher: React.FC<VirtualTeacherProps> = ({
  avatarId,
  isSpeaking,
  mouthIntensity,
  gesture = 'idle',
  onTeacherClick,
  size = 'normal',
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [localGesture, setLocalGesture] = useState(gesture);

  // Auto blink simulation
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3800 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  // Update gesture from props or temporary interaction
  useEffect(() => {
    setLocalGesture(gesture);
  }, [gesture]);

  const handleAvatarClick = () => {
    setLocalGesture('cheering');
    setTimeout(() => setLocalGesture('idle'), 2200);
    onTeacherClick?.();
  };

  const currentGesture = isSpeaking ? (localGesture === 'idle' ? 'pointing' : localGesture) : localGesture;

  // Mouth calculation
  const mouthHeight = isSpeaking ? Math.max(4, Math.min(22, mouthIntensity * 24)) : 4;
  const mouthWidth = isSpeaking ? 16 + mouthIntensity * 8 : 18;

  // Render SVG Character depending on avatarId
  return (
    <div
      onClick={handleAvatarClick}
      className={`relative select-none flex flex-col items-center justify-center transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer group ${
        size === 'large' ? 'w-56 md:w-72' : size === 'compact' ? 'w-32 md:w-40' : 'w-40 md:w-52'
      }`}
    >
      {/* Speaking Aura Effect */}
      {isSpeaking && (
        <div className="absolute inset-0 bg-indigo-500/15 rounded-full blur-xl animate-pulse -z-10 pointer-events-none" />
      )}

      {/* Clean Status Indicator */}
      <div className="absolute -top-2 z-20 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 border border-slate-200/90 shadow-xs text-slate-700">
        {isSpeaking ? (
          <span className="text-indigo-600 font-bold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping" />
            Đang phát âm
          </span>
        ) : (
          <span className="text-slate-600">
            {avatarId === 'emma' ? 'Cô Emma' : avatarId === 'david' ? 'Thầy David' : 'Gấu Leo'}
          </span>
        )}
      </div>

      {/* Main Avatar Character Body */}
      <div className="w-full aspect-[4/5] relative flex items-center justify-center drop-shadow-xl">
        {avatarId === 'emma' && (
          <TeacherEmma
            isSpeaking={isSpeaking}
            mouthHeight={mouthHeight}
            mouthWidth={mouthWidth}
            isBlinking={isBlinking}
            gesture={currentGesture}
          />
        )}

        {avatarId === 'david' && (
          <TeacherDavid
            isSpeaking={isSpeaking}
            mouthHeight={mouthHeight}
            mouthWidth={mouthWidth}
            isBlinking={isBlinking}
            gesture={currentGesture}
          />
        )}

        {avatarId === 'leo' && (
          <TeacherLeo
            isSpeaking={isSpeaking}
            mouthHeight={mouthHeight}
            mouthWidth={mouthWidth}
            isBlinking={isBlinking}
            gesture={currentGesture}
          />
        )}
      </div>

      {/* Teacher Podium / Base */}
      <div className="w-3/4 h-3 bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 rounded-full shadow-inner mt-1 opacity-70" />
    </div>
  );
};

/* ---------------- CÔ EMMA (Warm Female Teacher) ---------------- */
function TeacherEmma({
  isSpeaking,
  mouthHeight,
  mouthWidth,
  isBlinking,
  gesture,
}: {
  isSpeaking: boolean;
  mouthHeight: number;
  mouthWidth: number;
  isBlinking: boolean;
  gesture: string;
}) {
  return (
    <svg viewBox="0 0 200 250" className="w-full h-full">
      <defs>
        <linearGradient id="emmaHair" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
        <linearGradient id="emmaJacket" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
        <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FED7AA" />
          <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>
      </defs>

      {/* Back Hair */}
      <path d="M 60 70 Q 100 20 140 70 Q 165 140 145 170 Q 100 160 55 170 Q 35 140 60 70 Z" fill="url(#emmaHair)" />

      {/* Body & Blazer */}
      <path d="M 65 160 Q 100 150 135 160 L 155 240 L 45 240 Z" fill="url(#emmaJacket)" />
      {/* Inner Blouse */}
      <path d="M 85 160 L 100 195 L 115 160 Z" fill="#F8FAFC" />
      {/* Gold Necklace */}
      <path d="M 90 170 Q 100 182 110 170" stroke="#F59E0B" strokeWidth="2.5" fill="none" />
      <circle cx="100" cy="183" r="2.5" fill="#F59E0B" />

      {/* Neck */}
      <rect x="91" y="140" width="18" height="24" rx="4" fill="url(#skinGrad)" />

      {/* Head */}
      <ellipse cx="100" cy="105" rx="36" ry="42" fill="url(#skinGrad)" />

      {/* Ears */}
      <ellipse cx="64" cy="106" rx="5" ry="9" fill="#FDBA74" />
      <ellipse cx="136" cy="106" rx="5" ry="9" fill="#FDBA74" />
      <circle cx="64" cy="112" r="2.5" fill="#F59E0B" />
      <circle cx="136" cy="112" r="2.5" fill="#F59E0B" />

      {/* Hair Front Bangs */}
      <path d="M 64 85 Q 100 55 136 85 Q 120 70 100 72 Q 78 70 64 85 Z" fill="url(#emmaHair)" />
      <path d="M 66 85 Q 75 115 72 135 Q 66 125 64 95 Z" fill="url(#emmaHair)" />
      <path d="M 134 85 Q 125 115 128 135 Q 134 125 136 95 Z" fill="url(#emmaHair)" />

      {/* Glasses */}
      <rect x="73" y="93" width="22" height="17" rx="5" fill="none" stroke="#B45309" strokeWidth="2.5" />
      <rect x="105" y="93" width="22" height="17" rx="5" fill="none" stroke="#B45309" strokeWidth="2.5" />
      <line x1="95" y1="100" x2="105" y2="100" stroke="#B45309" strokeWidth="2.5" />

      {/* Eyebrows */}
      <path d="M 74 88 Q 84 84 94 88" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M 106 88 Q 116 84 126 88" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* Eyes */}
      {isBlinking ? (
        <>
          <path d="M 78 102 Q 84 105 90 102" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M 110 102 Q 116 105 122 102" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="84" cy="101" r="5" fill="#1E293B" />
          <circle cx="86" cy="99" r="1.5" fill="#FFFFFF" />
          <circle cx="116" cy="101" r="5" fill="#1E293B" />
          <circle cx="118" cy="99" r="1.5" fill="#FFFFFF" />
        </>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="73" cy="114" rx="6" ry="3.5" fill="#FB7185" opacity="0.4" />
      <ellipse cx="127" cy="114" rx="6" ry="3.5" fill="#FB7185" opacity="0.4" />

      {/* Nose */}
      <path d="M 98 108 Q 100 115 97 117" stroke="#EA580C" strokeWidth="1.8" strokeLinecap="round" fill="none" />

      {/* Lip-Sync Animated Mouth */}
      {isSpeaking ? (
        <g transform={`translate(${100 - mouthWidth / 2}, ${127 - mouthHeight / 2})`}>
          <ellipse
            cx={mouthWidth / 2}
            cy={mouthHeight / 2}
            rx={mouthWidth / 2}
            ry={mouthHeight / 2}
            fill="#BE123C"
          />
          {mouthHeight > 8 && (
            <path
              d={`M ${mouthWidth * 0.2} ${mouthHeight * 0.3} Q ${mouthWidth / 2} ${mouthHeight * 0.2} ${mouthWidth * 0.8} ${mouthHeight * 0.3} L ${mouthWidth * 0.8} ${mouthHeight * 0.45} Q ${mouthWidth / 2} ${mouthHeight * 0.55} ${mouthWidth * 0.2} ${mouthHeight * 0.45} Z`}
              fill="#FFFFFF"
            />
          )}
        </g>
      ) : (
        <path d="M 91 126 Q 100 134 109 126" stroke="#BE123C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      )}

      {/* Dynamic Hand Gesture */}
      {gesture === 'pointing' && (
        <g className="animate-pulse">
          {/* Pointer stick */}
          <line x1="135" y1="185" x2="190" y2="125" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
          <circle cx="192" cy="123" r="5" fill="#F59E0B" />
          {/* Hand */}
          <circle cx="138" cy="185" r="9" fill="url(#skinGrad)" />
        </g>
      )}

      {gesture === 'cheering' && (
        <g>
          {/* Raised Arm & Thumbs up */}
          <path d="M 135 180 Q 155 160 160 130" stroke="url(#emmaJacket)" strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="160" cy="125" r="9" fill="url(#skinGrad)" />
          {/* Thumbs up thumb */}
          <path d="M 160 125 L 160 114" stroke="url(#skinGrad)" strokeWidth="5" strokeLinecap="round" />
          {/* Sparkle stars */}
          <text x="170" y="115" fontSize="16" fill="#F59E0B">✨</text>
        </g>
      )}

      {gesture === 'shushing' && (
        <g>
          {/* Finger over mouth */}
          <path d="M 100 150 L 100 125" stroke="url(#skinGrad)" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}

      {gesture === 'listening' && (
        <g>
          {/* Hand to ear */}
          <circle cx="140" cy="108" r="9" fill="url(#skinGrad)" />
          <text x="155" y="105" fontSize="14" fill="#3B82F6">👂</text>
        </g>
      )}
    </svg>
  );
}

/* ---------------- THẦY DAVID (Sharp Male Teacher) ---------------- */
function TeacherDavid({
  isSpeaking,
  mouthHeight,
  mouthWidth,
  isBlinking,
  gesture,
}: {
  isSpeaking: boolean;
  mouthHeight: number;
  mouthWidth: number;
  isBlinking: boolean;
  gesture: string;
}) {
  return (
    <svg viewBox="0 0 200 250" className="w-full h-full">
      <defs>
        <linearGradient id="davidHair" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="davidCardigan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
      </defs>

      {/* Body Cardigan */}
      <path d="M 60 160 Q 100 150 140 160 L 160 240 L 40 240 Z" fill="url(#davidCardigan)" />
      {/* Shirt & Tie */}
      <polygon points="90,160 100,185 110,160" fill="#FFFFFF" />
      <polygon points="98,162 102,162 104,200 96,200" fill="#DC2626" />

      {/* Neck */}
      <rect x="91" y="138" width="18" height="24" rx="4" fill="#FCD34D" />

      {/* Head */}
      <ellipse cx="100" cy="102" rx="34" ry="40" fill="#FDE68A" />

      {/* Ears */}
      <ellipse cx="64" cy="104" rx="5" ry="9" fill="#FCD34D" />
      <ellipse cx="136" cy="104" rx="5" ry="9" fill="#FCD34D" />

      {/* Modern Hair */}
      <path d="M 64 90 Q 68 55 100 52 Q 132 55 136 90 Q 125 70 100 70 Q 75 70 64 90 Z" fill="url(#davidHair)" />

      {/* Eyebrows */}
      <path d="M 74 86 Q 84 82 94 86" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <path d="M 106 86 Q 116 82 126 86" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none" />

      {/* Eyes */}
      {isBlinking ? (
        <>
          <line x1="77" y1="100" x2="89" y2="100" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="111" y1="100" x2="123" y2="100" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="83" cy="98" r="4.5" fill="#1E293B" />
          <circle cx="85" cy="96" r="1.5" fill="#FFFFFF" />
          <circle cx="117" cy="98" r="4.5" fill="#1E293B" />
          <circle cx="119" cy="96" r="1.5" fill="#FFFFFF" />
        </>
      )}

      {/* Nose */}
      <path d="M 99 104 L 102 112 L 98 114" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />

      {/* Animated Mouth */}
      {isSpeaking ? (
        <g transform={`translate(${100 - mouthWidth / 2}, ${125 - mouthHeight / 2})`}>
          <ellipse
            cx={mouthWidth / 2}
            cy={mouthHeight / 2}
            rx={mouthWidth / 2}
            ry={mouthHeight / 2}
            fill="#991B1B"
          />
          {mouthHeight > 8 && (
            <rect x={mouthWidth * 0.25} y={mouthHeight * 0.2} width={mouthWidth * 0.5} height={mouthHeight * 0.25} fill="#FFFFFF" rx="1" />
          )}
        </g>
      ) : (
        <path d="M 91 125 Q 100 132 109 125" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      )}

      {/* Teaching Prop / Gestures */}
      {gesture === 'pointing' && (
        <g>
          <line x1="135" y1="185" x2="185" y2="135" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <circle cx="187" cy="133" r="5" fill="#EF4444" />
          <circle cx="138" cy="185" r="8" fill="#FCD34D" />
        </g>
      )}

      {gesture === 'cheering' && (
        <g>
          <path d="M 135 175 Q 155 155 165 125" stroke="url(#davidCardigan)" strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="165" cy="120" r="9" fill="#FCD34D" />
          <text x="175" y="115" fontSize="16" fill="#F59E0B">🌟</text>
        </g>
      )}
    </svg>
  );
}

/* ---------------- THẦY GẤU LEO (Cute Mascot Teacher for Kids) ---------------- */
function TeacherLeo({
  isSpeaking,
  mouthHeight,
  mouthWidth,
  isBlinking,
  gesture,
}: {
  isSpeaking: boolean;
  mouthHeight: number;
  mouthWidth: number;
  isBlinking: boolean;
  gesture: string;
}) {
  return (
    <svg viewBox="0 0 200 250" className="w-full h-full">
      <defs>
        <linearGradient id="bearFur" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="bearShirt" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Bear Ears */}
      <circle cx="68" cy="65" r="22" fill="url(#bearFur)" />
      <circle cx="68" cy="65" r="13" fill="#FDE68A" />
      <circle cx="132" cy="65" r="22" fill="url(#bearFur)" />
      <circle cx="132" cy="65" r="13" fill="#FDE68A" />

      {/* Graduation / Teacher Cap */}
      <polygon points="100,28 145,45 100,58 55,45" fill="#1E293B" />
      <polygon points="75,50 125,50 120,68 80,68" fill="#0F172A" />
      <circle cx="100" cy="43" r="3" fill="#F59E0B" />
      <line x1="100" y1="43" x2="135" y2="52" stroke="#F59E0B" strokeWidth="2" />
      <circle cx="135" cy="54" r="3" fill="#F59E0B" />

      {/* Bear Head */}
      <ellipse cx="100" cy="105" rx="46" ry="42" fill="url(#bearFur)" />

      {/* Bear Body & School Uniform */}
      <path d="M 55 160 Q 100 145 145 160 L 160 240 L 40 240 Z" fill="#2563EB" />
      {/* Red Bow Tie */}
      <polygon points="90,160 100,165 90,170" fill="#EF4444" />
      <polygon points="110,160 100,165 110,170" fill="#EF4444" />
      <circle cx="100" cy="165" r="4" fill="#DC2626" />

      {/* Snout Area */}
      <ellipse cx="100" cy="116" rx="22" ry="18" fill="#FEF3C7" />

      {/* Nose */}
      <ellipse cx="100" cy="108" rx="8" ry="5.5" fill="#78350F" />
      <line x1="100" y1="113.5" x2="100" y2="119" stroke="#78350F" strokeWidth="2" />

      {/* Glasses */}
      <circle cx="80" cy="98" r="14" fill="none" stroke="#DC2626" strokeWidth="3" />
      <circle cx="120" cy="98" r="14" fill="none" stroke="#DC2626" strokeWidth="3" />
      <line x1="94" y1="98" x2="106" y2="98" stroke="#DC2626" strokeWidth="3" />

      {/* Bear Eyes */}
      {isBlinking ? (
        <>
          <path d="M 75 98 Q 80 101 85 98" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 115 98 Q 120 101 125 98" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="80" cy="98" r="4" fill="#1E293B" />
          <circle cx="82" cy="96" r="1.5" fill="#FFFFFF" />
          <circle cx="120" cy="98" r="4" fill="#1E293B" />
          <circle cx="122" cy="96" r="1.5" fill="#FFFFFF" />
        </>
      )}

      {/* Cheeks */}
      <circle cx="68" cy="118" r="6" fill="#F43F5E" opacity="0.4" />
      <circle cx="132" cy="118" r="6" fill="#F43F5E" opacity="0.4" />

      {/* Animated Lip-Sync Mouth */}
      {isSpeaking ? (
        <g transform={`translate(${100 - mouthWidth / 2}, ${123 - mouthHeight / 2})`}>
          <ellipse
            cx={mouthWidth / 2}
            cy={mouthHeight / 2}
            rx={mouthWidth / 2}
            ry={mouthHeight / 2}
            fill="#B91C1C"
          />
        </g>
      ) : (
        <path d="M 91 120 Q 100 128 109 120" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      )}

      {/* Paws / Gestures */}
      {gesture === 'pointing' && (
        <g>
          <line x1="140" y1="180" x2="190" y2="120" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
          <circle cx="192" cy="118" r="6" fill="#EF4444" />
          <circle cx="140" cy="180" r="11" fill="url(#bearFur)" />
        </g>
      )}

      {gesture === 'cheering' && (
        <g>
          <circle cx="160" cy="120" r="12" fill="url(#bearFur)" />
          <text x="170" y="115" fontSize="18" fill="#F59E0B">⭐</text>
        </g>
      )}
    </svg>
  );
}

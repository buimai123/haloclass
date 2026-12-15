/**
 * ClassroomSpeak Audio Engine
 * Handles standard English voice playback (Microsoft David, Zira, Mark, Google US/UK, etc.),
 * Gemini TTS audio playback, voice speed slider sync, and mouth lip-sync animations.
 */

export interface SpeechPlayOptions {
  text: string;
  voiceName?: string; // e.g. 'Microsoft David', 'Google US English', 'Kore', 'Puck'
  voiceURI?: string;  // Specific SpeechSynthesisVoice URI
  lang?: string;      // 'en-US' | 'en-GB'
  rate?: number;      // 0.5 to 1.3
  pitch?: number;     // 0.8 to 1.2
  onStart?: () => void;
  onSpeakingTick?: (intensity: number) => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
  preferSystemVoice?: boolean;
}

let activeAudioElement: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let animationFrameId: number | null = null;
let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    audioContext = new AudioCtx();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

/**
 * Stop any ongoing audio playback or speech synthesis
 */
export function stopAllAudio() {
  if (activeAudioElement) {
    activeAudioElement.pause();
    activeAudioElement.src = '';
    activeAudioElement = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    activeUtterance = null;
  }
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

/**
 * Retrieve all English voices available in the browser/OS
 * Filtered for en-US, en-GB, en-AU, en-CA, en-IN
 */
export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  const allVoices = window.speechSynthesis.getVoices();
  return allVoices.filter((v) => v.lang.toLowerCase().startsWith('en'));
}

/**
 * Register voice ready callback (handles async loading in Chromium browsers)
 */
export function registerVoicesChangedListener(callback: (voices: SpeechSynthesisVoice[]) => void) {
  if (!('speechSynthesis' in window)) return;
  const update = () => {
    callback(getAvailableEnglishVoices());
  };
  window.speechSynthesis.onvoiceschanged = update;
  // Trigger immediately in case already loaded
  update();
}

/**
 * Play speech via selected standard English voice (Microsoft David, Zira, Google US/UK, or Gemini)
 */
export async function playClassroomSpeech(options: SpeechPlayOptions): Promise<void> {
  const {
    text,
    voiceName,
    voiceURI,
    lang = 'en-US',
    rate = 1.0,
    pitch = 1.0,
    onStart,
    onSpeakingTick,
    onEnd,
    onError,
    preferSystemVoice = true,
  } = options;

  stopAllAudio();

  // If a specific browser/OS voice is specified or preferSystemVoice is true
  if (preferSystemVoice || (voiceName && !['Kore', 'Puck', 'Zephyr', 'Fenrir', 'Charon'].includes(voiceName))) {
    if ('speechSynthesis' in window) {
      playWithBrowserSpeech();
      return;
    }
  }

  // Otherwise, try Gemini TTS first
  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        voice: voiceName || 'Kore',
        style: rate < 0.9 
          ? 'Clear, very gentle, slow pedagogical English teacher pronunciation.'
          : 'Clear, lively, warm English teacher speaking distinctly to students.',
      }),
    });

    const data = await response.json();

    if (data.success && data.audioData) {
      const audioSrc = `data:${data.mimeType || 'audio/wav'};base64,${data.audioData}`;
      const audio = new Audio(audioSrc);
      audio.playbackRate = rate;
      activeAudioElement = audio;

      const startLipSync = () => {
        let tick = 0;
        const loop = () => {
          if (!activeAudioElement || activeAudioElement.paused || activeAudioElement.ended) return;
          tick += 0.25;
          const wave = Math.sin(tick) * 0.4 + Math.sin(tick * 2.3) * 0.3 + 0.4;
          const intensity = Math.max(0.1, Math.min(1.0, wave));
          onSpeakingTick?.(intensity);
          animationFrameId = requestAnimationFrame(loop);
        };
        animationFrameId = requestAnimationFrame(loop);
      };

      audio.onplay = () => {
        onStart?.();
        startLipSync();
      };

      audio.onended = () => {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        onSpeakingTick?.(0);
        onEnd?.();
        activeAudioElement = null;
      };

      audio.onerror = () => {
        playWithBrowserSpeech();
      };

      await audio.play();
      return;
    }
  } catch (err) {
    console.warn('Gemini TTS fallback:', err);
  }

  // Fallback to Browser Speech
  playWithBrowserSpeech();

  function playWithBrowserSpeech() {
    if (!('speechSynthesis' in window)) {
      onError?.(new Error('Trình duyệt không hỗ trợ tổng hợp giọng nói.'));
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = pitch;

    const voices = getAvailableEnglishVoices();

    // Match exact voice by voiceURI or name
    let selectedVoice: SpeechSynthesisVoice | undefined;

    if (voiceURI) {
      selectedVoice = voices.find((v) => v.voiceURI === voiceURI);
    }
    if (!selectedVoice && voiceName) {
      selectedVoice = voices.find(
        (v) => v.name.toLowerCase() === voiceName.toLowerCase() || v.name.toLowerCase().includes(voiceName.toLowerCase())
      );
    }
    // High-priority defaults: Microsoft David, Google US, Microsoft Zira, Samantha
    if (!selectedVoice) {
      selectedVoice =
        voices.find((v) => v.name.includes('Microsoft David')) ||
        voices.find((v) => v.name.includes('Google US English')) ||
        voices.find((v) => v.name.includes('Microsoft Zira')) ||
        voices.find((v) => v.name.includes('Microsoft Mark')) ||
        voices.find((v) => v.name.includes('Samantha')) ||
        voices.find((v) => v.lang.startsWith('en-US')) ||
        voices.find((v) => v.lang.startsWith('en'));
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    activeUtterance = utterance;

    // Mouth animation sync
    let animLoop = true;
    let tick = 0;
    const animateMouth = () => {
      if (!animLoop) return;
      tick += 0.28;
      const wave = Math.sin(tick) * 0.45 + Math.sin(tick * 1.8) * 0.25 + 0.35;
      const intensity = Math.max(0.1, Math.min(0.95, wave));
      onSpeakingTick?.(intensity);
      animationFrameId = requestAnimationFrame(animateMouth);
    };

    utterance.onstart = () => {
      onStart?.();
      animLoop = true;
      animateMouth();
    };

    utterance.onend = () => {
      animLoop = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      onSpeakingTick?.(0);
      onEnd?.();
      activeUtterance = null;
    };

    utterance.onerror = (event) => {
      animLoop = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      onSpeakingTick?.(0);
      onEnd?.();
      activeUtterance = null;
      onError?.(event);
    };

    window.speechSynthesis.speak(utterance);
  }
}

/**
 * Synthesizes classroom sound effects using Web Audio API
 */
export function playClassroomSound(type: 'bell' | 'cheer' | 'star' | 'click') {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    if (type === 'bell') {
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0.3, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.8);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, now + 0.25);
      gain2.gain.setValueAtTime(0.28, now + 0.25);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.25);
      osc2.stop(now + 1.2);
    } else if (type === 'star') {
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startTime = now + idx * 0.08;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.25, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.4);
      });
    } else if (type === 'cheer') {
      const freqs = [440, 554.37, 659.25, 880];
      freqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.9);
      });
    } else if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.04);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  } catch (err) {
    console.warn('Audio sound fx error:', err);
  }
}

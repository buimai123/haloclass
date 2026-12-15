export type AvatarId = 'emma' | 'david' | 'leo';

export type GradeLevel = 'primary' | 'secondary' | 'general';

export type TeacherTone = 'friendly' | 'disciplined' | 'encouraging' | 'instruction';

export type CategoryKey = 
  | 'all'
  | 'greeting'
  | 'discipline'
  | 'instruction'
  | 'group'
  | 'qa'
  | 'praise'
  | 'closing';

export interface VocabularyWord {
  word: string;
  ipa: string;
  meaning: string;
}

export interface TranslationResult {
  english: string;
  ipa: string;
  vietnameseMeaning: string;
  pronunciationTip: string;
  breakdown: VocabularyWord[];
  alternatives: string[];
  studentResponse: string;
  category: string;
  timestamp?: number;
}

export interface ClassroomPresetPhrase {
  id: string;
  category: CategoryKey;
  vietnamese: string;
  english: string;
  ipa: string;
  tip?: string;
  gradeLevel?: GradeLevel;
  audioVoice?: string;
}

export interface StudentEvaluation {
  stars: number;
  cheerEnglish: string;
  feedbackVietnamese: string;
  matchingAccuracy: number;
  spokenText: string;
}

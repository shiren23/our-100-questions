export interface UserIdentity {
  name: string;
  birthday: string; // YYYY-MM-DD
}

export interface UserSession extends UserIdentity {
  id: string; // generated hash
  partnerName: string;
  partnerBirthday: string;
}

export interface Question {
  id: number;
  text: string;
  category: 'Values' | 'Memories' | 'Future' | 'Daily' | 'Custom';
  isCustom?: boolean;
}

export interface Answer {
  questionId: number;
  content: string; // Markdown supported
  timestamp: number;
  lastEdited: number;
}

export interface AppData {
  answers: Record<number, Answer>;
  customQuestions: Question[];
  unlockedCount: number;
  lastAnswerDate: string | null; // YYYY-MM-DD
  dailyAnswerCount: number;
  theme: ThemeName;
  apiKey: string;
}

export type ThemeName = 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'indigo' | 'purple' | 'neutral';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  border: string;
  bgLight: string;
  name: string;
}

export type ViewState = 'login' | 'dashboard' | 'question' | 'settings';
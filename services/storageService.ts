import { AppData, UserSession, ThemeName } from '../types';

const DB_PREFIX = 'couples_100_q_';

export const generateUserId = (name: string, birthday: string): string => {
  // Simple hash for local differentiation, not security
  const cleanName = name.trim().toLowerCase();
  const cleanDate = birthday.trim();
  return btoa(`${cleanName}|${cleanDate}`);
};

const getStorageKey = (userId: string) => `${DB_PREFIX}${userId}`;

export const getInitialData = (): AppData => ({
  answers: {},
  customQuestions: [],
  unlockedCount: 1,
  lastAnswerDate: null,
  dailyAnswerCount: 0,
  theme: 'red',
  apiKey: '',
});

export const loadUserData = (userId: string): AppData => {
  const raw = localStorage.getItem(getStorageKey(userId));
  if (!raw) return getInitialData();
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse user data", e);
    return getInitialData();
  }
};

export const saveUserData = (userId: string, data: AppData) => {
  localStorage.setItem(getStorageKey(userId), JSON.stringify(data));
};

export const exportData = (userId: string, session: UserSession, data: AppData) => {
  const exportPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    user: session,
    data: data
  };
  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `our_memories_${session.name}_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importData = (file: File): Promise<{ session: UserSession, data: AppData } | null> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (json.version && json.data && json.user) {
          resolve({ session: json.user, data: json.data });
        } else {
          reject(new Error("Invalid backup file format"));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsText(file);
  });
};

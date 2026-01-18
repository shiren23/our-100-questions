import { Question, ThemeColors, ThemeName } from './types';

export const THEMES: Record<ThemeName, ThemeColors> = {
  red: { name: 'Love', primary: 'bg-rose-500', secondary: 'bg-rose-100', accent: 'text-rose-600', text: 'text-rose-900', border: 'border-rose-200', bgLight: 'bg-rose-50' },
  orange: { name: 'Warmth', primary: 'bg-orange-500', secondary: 'bg-orange-100', accent: 'text-orange-600', text: 'text-orange-900', border: 'border-orange-200', bgLight: 'bg-orange-50' },
  yellow: { name: 'Joy', primary: 'bg-amber-400', secondary: 'bg-amber-100', accent: 'text-amber-700', text: 'text-amber-900', border: 'border-amber-200', bgLight: 'bg-amber-50' },
  green: { name: 'Growth', primary: 'bg-emerald-500', secondary: 'bg-emerald-100', accent: 'text-emerald-600', text: 'text-emerald-900', border: 'border-emerald-200', bgLight: 'bg-emerald-50' },
  teal: { name: 'Fresh', primary: 'bg-teal-500', secondary: 'bg-teal-100', accent: 'text-teal-600', text: 'text-teal-900', border: 'border-teal-200', bgLight: 'bg-teal-50' },
  blue: { name: 'Trust', primary: 'bg-sky-500', secondary: 'bg-sky-100', accent: 'text-sky-600', text: 'text-sky-900', border: 'border-sky-200', bgLight: 'bg-sky-50' },
  indigo: { name: 'Deep', primary: 'bg-indigo-500', secondary: 'bg-indigo-100', accent: 'text-indigo-600', text: 'text-indigo-900', border: 'border-indigo-200', bgLight: 'bg-indigo-50' },
  purple: { name: 'Mystery', primary: 'bg-violet-500', secondary: 'bg-violet-100', accent: 'text-violet-600', text: 'text-violet-900', border: 'border-violet-200', bgLight: 'bg-violet-50' },
  neutral: { name: 'Minimal', primary: 'bg-gray-800', secondary: 'bg-gray-200', accent: 'text-gray-900', text: 'text-gray-900', border: 'border-gray-300', bgLight: 'bg-gray-50' },
};

export const INITIAL_QUESTIONS: Question[] = [
  { id: 1, text: "我们第一次见面时，你对我留下的最深刻印象是什么？", category: "Memories" },
  { id: 2, text: "你觉得爱情里最重要的一点是什么？", category: "Values" },
  { id: 3, text: "如果我们老了，你希望我们一起住在什么样的地方？", category: "Future" },
  { id: 4, text: "描述一下你理想中的完美一天。", category: "Daily" },
  { id: 5, text: "哪一次争吵让你觉得我们反而更亲近了？", category: "Memories" },
  { id: 6, text: "你最欣赏我身上的哪一个品质？", category: "Values" },
  { id: 7, text: "如果有机会穿越时空，你最想带我去哪个时代？", category: "Future" },
  { id: 8, text: "你觉得我在什么时候最迷人？", category: "Daily" },
  { id: 9, text: "我们共同经历的最疯狂的事情是什么？", category: "Memories" },
  { id: 10, text: "对于金钱和消费，我们的观念有哪些不同？", category: "Values" },
  // ... Ideally this would be 100 questions. Truncated for demo purposes but logic supports N.
];

// Generate placeholders for 11-100
for (let i = 11; i <= 100; i++) {
  INITIAL_QUESTIONS.push({
    id: i,
    text: `第 ${i} 个问题：这是一个预留的探索性问题，关于我们的生活、梦想或那些未曾触及的小秘密。`,
    category: "Daily"
  });
}

export const DAILY_LIMIT_SOFT = 1;
export const DAILY_LIMIT_HARD = 3;

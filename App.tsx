import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Heart, Lock, CheckCircle, Settings, Upload, Download, LogOut, MessageSquare, AlertCircle, Calendar, Sparkles, BookOpen, PenTool, ArrowLeft } from 'lucide-react';
import { UserSession, AppData, Question, ViewState, ThemeName, Answer } from './types';
import { INITIAL_QUESTIONS, DAILY_LIMIT_HARD, DAILY_LIMIT_SOFT, THEMES } from './constants';
import * as Storage from './services/storageService';
import * as Gemini from './services/geminiService';
import { ThemeWrapper, Button, Card } from './components/Layout';

// --- Sub-Components defined here to maintain single-file structure for App logic as requested ---

const LoginScreen: React.FC<{ onLogin: (session: UserSession) => void }> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [pName, setPName] = useState('');
  const [pBirthday, setPBirthday] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && birthday && pName && pBirthday) {
      const id = Storage.generateUserId(name, birthday);
      onLogin({
        name,
        birthday,
        partnerName: pName,
        partnerBirthday: pBirthday,
        id
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-rose-50 to-orange-50">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-500 text-white mb-4 animate-heartbeat shadow-xl shadow-rose-500/30">
          <Heart size={32} fill="currentColor" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">我们的100个问题</h1>
        <p className="text-gray-500">记录从相识到相守的点滴回忆</p>
      </div>

      <Card className="w-full max-w-md shadow-xl border-rose-100">
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">我的信息</h3>
            <input
              required
              type="text"
              placeholder="你的名字"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              required
              type="date"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
            />
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-2 text-sm text-gray-400">与</span>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">伴侣信息 (用于关联)</h3>
            <input
              required
              type="text"
              placeholder="TA的名字"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
              value={pName}
              onChange={(e) => setPName(e.target.value)}
            />
            <input
              required
              type="date"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
              value={pBirthday}
              onChange={(e) => setPBirthday(e.target.value)}
            />
          </div>

          <Button type="submit" theme="red" fullWidth className="py-4 text-lg">
            开启旅程
          </Button>
          <p className="text-xs text-center text-gray-400 mt-4">
            数据仅保存在本地浏览器中，请放心使用
          </p>
        </form>
      </Card>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [data, setData] = useState<AppData>(Storage.getInitialData());
  const [view, setView] = useState<ViewState>('login');
  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  
  // Load session from session storage (optional persistence across refresh)
  // For now, strict security, re-login on refresh as per typical local-first banking/secure apps
  // But we can persist the simple "isLogged" state if needed. Let's keep it simple.

  useEffect(() => {
    if (session) {
      const loadedData = Storage.loadUserData(session.id);
      setData(loadedData);
      setView('dashboard');
    }
  }, [session]);

  // Persist data whenever it changes
  useEffect(() => {
    if (session && data) {
      Storage.saveUserData(session.id, data);
    }
  }, [data, session]);

  const allQuestions = useMemo(() => {
    return [...INITIAL_QUESTIONS, ...data.customQuestions].sort((a, b) => a.id - b.id);
  }, [data.customQuestions]);

  const progress = useMemo(() => {
    const answered = Object.keys(data.answers).length;
    const total = allQuestions.length;
    return Math.round((answered / total) * 100);
  }, [data.answers, allQuestions]);

  const today = new Date().toISOString().split('T')[0];
  const isDailyLimitReached = data.lastAnswerDate === today && data.dailyAnswerCount >= DAILY_LIMIT_HARD;

  const handleSaveAnswer = (qId: number, text: string) => {
    setData(prev => {
      const isNewDay = prev.lastAnswerDate !== today;
      const newCount = isNewDay ? 1 : prev.dailyAnswerCount + 1;
      
      // Unlock next question if this was the last unlocked one
      let newUnlocked = prev.unlockedCount;
      if (qId === prev.unlockedCount && qId < allQuestions.length) {
        newUnlocked = prev.unlockedCount + 1;
      }

      return {
        ...prev,
        answers: {
          ...prev.answers,
          [qId]: {
            questionId: qId,
            content: text,
            timestamp: Date.now(),
            lastEdited: Date.now()
          }
        },
        unlockedCount: newUnlocked,
        lastAnswerDate: today,
        dailyAnswerCount: newCount
      };
    });
    setAiAdvice(null);
    setView('dashboard');
  };

  const handleAskAI = async (q: Question, draft: string) => {
    if (!data.apiKey) {
      setAiAdvice("请先在设置中配置 Gemini API Key");
      return;
    }
    setIsAiLoading(true);
    const advice = await Gemini.getLoveAdvisorAnalysis(data.apiKey, q, draft, session!.partnerName, session!.name);
    setAiAdvice(advice);
    setIsAiLoading(false);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    try {
      if (e.target.files[0].name.endsWith('.json')) {
        const result = await Storage.importData(e.target.files[0]);
        if (result) {
          // If importing user matches current session or we want to overwrite
          if (confirm(`导入 ${result.session.name} 的数据? 这将覆盖当前数据。`)) {
            setData(result.data);
            alert("数据导入成功！");
          }
        }
      } else if (e.target.files[0].name.endsWith('.txt')) {
        // AI Parse
        if (!data.apiKey) {
          alert("请先设置 API Key 以使用 AI 智能导入功能");
          return;
        }
        setIsAiLoading(true);
        const text = await e.target.files[0].text();
        const questions = await Gemini.parseCustomQuestions(data.apiKey, text);
        
        // Convert strings to Questions
        const startingId = allQuestions.length > 0 ? allQuestions[allQuestions.length - 1].id + 1 : 101;
        const newQuestions: Question[] = questions.map((q, idx) => ({
          id: startingId + idx,
          text: q,
          category: 'Custom',
          isCustom: true
        }));

        setData(prev => ({
          ...prev,
          customQuestions: [...prev.customQuestions, ...newQuestions]
        }));
        setIsAiLoading(false);
        alert(`成功解析并添加了 ${newQuestions.length} 个问题`);
      }
    } catch (err) {
      console.error(err);
      alert("导入失败，请检查文件格式");
      setIsAiLoading(false);
    }
  };

  // Render Logic

  if (!session) {
    return <LoginScreen onLogin={setSession} />;
  }

  const themeConfig = THEMES[data.theme];

  return (
    <ThemeWrapper themeName={data.theme}>
      <div className="max-w-md mx-auto min-h-screen relative pb-20 shadow-2xl bg-white/50 backdrop-blur-sm">
        
        {/* Header */}
        <header className={`sticky top-0 z-20 backdrop-blur-md bg-white/80 border-b ${themeConfig.border} px-6 py-4 flex justify-between items-center transition-colors duration-300`}>
          {view === 'dashboard' ? (
            <div className="flex items-center gap-2">
               <div className={`p-2 rounded-full ${themeConfig.primary} text-white`}>
                 <Heart size={16} fill="currentColor" />
               </div>
               <div>
                 <h2 className="font-bold text-gray-800 text-sm">第 {Math.min(data.unlockedCount, 100)} 天</h2>
                 <p className="text-xs text-gray-500">进度 {progress}%</p>
               </div>
            </div>
          ) : (
            <button onClick={() => setView('dashboard')} className={`p-2 rounded-full hover:${themeConfig.bgLight}`}>
              <ArrowLeft size={24} className={themeConfig.accent} />
            </button>
          )}
          
          {view === 'dashboard' && (
            <button onClick={() => setView('settings')} className={`p-2 rounded-full hover:${themeConfig.bgLight} transition-colors`}>
              <Settings size={24} className="text-gray-400" />
            </button>
          )}
        </header>

        {/* Content */}
        <main className="p-6">
          
          {view === 'dashboard' && (
            <div className="space-y-6">
              {/* Status Card */}
              {isDailyLimitReached ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <Calendar className="text-amber-500 mt-1" size={20} />
                  <div>
                    <h3 className="text-sm font-bold text-amber-800">今日已达上限</h3>
                    <p className="text-xs text-amber-600 mt-1">
                      贪多嚼不烂哦。每天 1-3 个问题，细水长流才是爱情的真谛。明天再来吧！
                    </p>
                  </div>
                </div>
              ) : (
                <div className={`${themeConfig.bgLight} border ${themeConfig.border} rounded-xl p-4 flex items-center gap-3`}>
                  <Sparkles className={themeConfig.accent} size={20} />
                  <p className={`text-sm ${themeConfig.text}`}>
                    今日已回答 <span className="font-bold">{data.lastAnswerDate === today ? data.dailyAnswerCount : 0}</span>/3 题。
                    {data.dailyAnswerCount === 0 && " 开始今天的对话吧！"}
                  </p>
                </div>
              )}

              {/* Timeline */}
              <div className="relative border-l-2 border-gray-100 ml-4 space-y-8 py-4">
                {allQuestions.map((q, idx) => {
                  const isAnswered = !!data.answers[q.id];
                  const isLocked = !isAnswered && q.id > data.unlockedCount;
                  const isCurrent = q.id === data.unlockedCount && !isAnswered;

                  return (
                    <div key={q.id} className="relative pl-8">
                      {/* Timeline Dot */}
                      <div className={`absolute -left-[9px] top-1 w-5 h-5 rounded-full border-4 flex items-center justify-center transition-colors duration-300 bg-white
                        ${isAnswered ? `${themeConfig.primary} border-transparent` : 
                          isLocked ? 'border-gray-200' : 
                          `border-${data.theme}-400 animate-pulse`}`}>
                          {isAnswered && <CheckCircle size={10} className="text-white" />}
                          {isLocked && <Lock size={10} className="text-gray-300" />}
                      </div>

                      <div 
                        onClick={() => {
                          if (!isLocked) {
                            setActiveQuestionId(q.id);
                            setView('question');
                          }
                        }}
                        className={`transition-all duration-300 ${isLocked ? 'opacity-50 pointer-events-none' : 'cursor-pointer transform hover:scale-[1.02]'}`}
                      >
                        <Card className={`p-4 ${isCurrent ? `ring-2 ring-${data.theme}-200 shadow-lg` : ''} ${isAnswered ? 'bg-gray-50' : ''}`}>
                          <div className="flex justify-between items-start mb-2">
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${isAnswered ? 'bg-gray-200 text-gray-500' : `${themeConfig.bgLight} ${themeConfig.accent}`}`}>
                              #{q.id} {q.category === 'Custom' ? '自定义' : q.category === 'Values' ? '价值观' : q.category === 'Memories' ? '回忆' : q.category === 'Future' ? '未来' : '日常'}
                            </span>
                            {isAnswered && <span className="text-xs text-gray-400">{new Date(data.answers[q.id].timestamp).toLocaleDateString()}</span>}
                          </div>
                          <h3 className={`font-medium ${isAnswered ? 'text-gray-500' : 'text-gray-800'}`}>{q.text}</h3>
                        </Card>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'question' && activeQuestionId && (() => {
            const question = allQuestions.find(q => q.id === activeQuestionId)!;
            const existingAnswer = data.answers[activeQuestionId];
            const [draft, setDraft] = useState(existingAnswer?.content || '');
            
            // Should be read-only if answered previously, unless we allow edits. 
            // Design says "Timeline", implies history. Let's allow edit but show history date.
            const isToday = data.lastAnswerDate === today;
            const canSubmit = !existingAnswer || (existingAnswer && true); // Always allow edit for MVP simplicity
            const isHardLimit = isDailyLimitReached && !existingAnswer; // Can't start NEW if limit reached

            return (
              <div className="animate-fade-in space-y-6">
                <div className="space-y-2">
                  <span className={`text-xs font-bold uppercase tracking-wider ${themeConfig.accent}`}>Question {question.id}</span>
                  <h2 className="text-2xl font-bold text-gray-900 leading-snug">{question.text}</h2>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-rose-100 transition-all">
                  <div className="bg-gray-50 px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex gap-2 text-gray-400">
                      <BookOpen size={16} />
                      <span className="text-xs font-medium">我的回答</span>
                    </div>
                    {/* Markdown hint or formatting tools could go here */}
                  </div>
                  <textarea
                    className="w-full h-48 p-4 resize-none outline-none text-gray-700 leading-relaxed"
                    placeholder={isHardLimit ? "今日答题次数已用完..." : "写下你的真心话..."}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    disabled={isHardLimit}
                  />
                </div>
                
                {/* AI Assistant Area */}
                <div className="flex gap-3">
                    <Button 
                      theme={data.theme} 
                      variant="primary" 
                      onClick={() => handleSaveAnswer(question.id, draft)}
                      disabled={!draft.trim() || isHardLimit}
                      className="flex-1"
                    >
                      {existingAnswer ? '更新回答' : '确认并解锁下一题'}
                    </Button>
                    
                    <button
                      onClick={() => handleAskAI(question, draft)}
                      disabled={isAiLoading || !draft.trim()}
                      className={`px-4 rounded-xl border ${themeConfig.border} bg-white flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-50`}
                      title="AI 恋爱顾问"
                    >
                      {isAiLoading ? (
                        <div className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Sparkles size={20} className={themeConfig.accent} />
                      )}
                    </button>
                </div>

                {aiAdvice && (
                   <div className="bg-gradient-to-r from-rose-50 to-orange-50 rounded-xl p-5 border border-rose-100 animate-fade-in relative">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="bg-rose-100 p-1 rounded-full">
                          <Heart size={14} className="text-rose-500" fill="currentColor" />
                        </div>
                        <span className="text-xs font-bold text-rose-700 uppercase">AI 恋爱顾问</span>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed italic">
                        "{aiAdvice}"
                      </p>
                      <button 
                        onClick={() => setAiAdvice(null)} 
                        className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                      >
                        &times;
                      </button>
                   </div>
                )}
              </div>
            );
          })()}

          {view === 'settings' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-bold text-gray-900">设置</h2>
              
              <section>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">AI 配置</h3>
                <Card>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gemini API Key
                  </label>
                  <input
                    type="password"
                    placeholder="sk-..."
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-rose-200 outline-none text-sm"
                    value={data.apiKey}
                    onChange={(e) => setData(prev => ({ ...prev, apiKey: e.target.value }))}
                  />
                  <p className="text-xs text-gray-400 mt-2">
                    用于启用恋爱顾问及自定义题库解析。Key 仅存储在本地。
                  </p>
                </Card>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">色彩主题</h3>
                <Card className="flex flex-wrap gap-3">
                  {(Object.keys(THEMES) as ThemeName[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setData(prev => ({ ...prev, theme: t }))}
                      className={`w-10 h-10 rounded-full ${THEMES[t].primary} transition-transform hover:scale-110 flex items-center justify-center ring-2 ring-offset-2 ${data.theme === t ? 'ring-gray-400' : 'ring-transparent'}`}
                    >
                      {data.theme === t && <CheckCircle size={16} className="text-white" />}
                    </button>
                  ))}
                </Card>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">数据管理</h3>
                <Card className="space-y-3">
                  <Button theme={data.theme} variant="outline" fullWidth icon={Download} onClick={() => Storage.exportData(session.id, session, data)}>
                    备份回忆 (.json)
                  </Button>
                  
                  <div className="relative">
                    <input
                      type="file"
                      accept=".json"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={handleImportFile}
                    />
                    <Button theme={data.theme} variant="outline" fullWidth icon={Upload}>
                      恢复备份
                    </Button>
                  </div>

                  <div className="relative border-t border-gray-100 pt-3 mt-3">
                     <p className="text-xs text-gray-500 mb-2">导入自定义题库 (.txt)</p>
                     <div className="relative">
                        <input
                          type="file"
                          accept=".txt"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          onChange={handleImportFile}
                        />
                        <Button theme={data.theme} variant="secondary" fullWidth icon={PenTool}>
                          {isAiLoading ? 'AI 解析中...' : '上传 .txt 题库'}
                        </Button>
                     </div>
                  </div>
                </Card>
              </section>

              <div className="pt-6">
                <Button theme={data.theme} variant="ghost" fullWidth icon={LogOut} onClick={() => {
                  if(confirm("确定要退出吗？")) {
                    setSession(null);
                    setView('login');
                  }
                }}>
                  退出登录
                </Button>
              </div>
            </div>
          )}

        </main>
      </div>
    </ThemeWrapper>
  );
}